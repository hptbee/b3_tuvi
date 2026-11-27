/**
 * backend/test/anti3Wave24ControlledSynthesis.test.mjs
 *
 * Wave 24 Cohort 3 (`[Anti3][Synthesis]`) — Workstream G (G01–G11):
 *   - G01: Exact contract mapping to Wave 23 PR #989 Workstream D03 (`SYNTH-AX-01..07`, 18 `R-AX-*` rules, 7 conclusion categories)
 *          inside `backend/private/integrationHub/controlledSynthesisDiagnostic.js` (zero duplicate engine, full backward compatibility)
 *   - G02–G08: All 7 axes & 18 rules with positive, negative, boundary, and unresolved/not-evaluated test cases
 *   - G09: All 7 exact conclusion-category enums, zero scoring/netting/winner/universalPrecedence, side-by-side opposing evidence
 *   - G10: Canonical 6-tuple claim identity (`source`, `star`, `condition`, `anchor`, `profile`, `period`) & deterministic deduplication
 *   - G11: Honest 18-rule tracking (`5 IMPLEMENTED / 8 PARTIAL / 5 BLOCKED_BY_GATE`), all 15 live #989 D03 witnesses,
 *          and deterministic audit artifact verification (`build-and-verify.mjs --check`)
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';

import {
    CONTROLLED_SYNTHESIS_AXES_CONTRACT_SCHEMA,
    CONTROLLED_SYNTHESIS_AXIS_CONTRACTS,
    CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES,
    CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORY_SPECS,
    CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA,
    CONTROLLED_SYNTHESIS_EPISTEMIC_STATES,
    CONTROLLED_SYNTHESIS_PAIRED_AXES,
    CONTROLLED_SYNTHESIS_POLICY_INVARIANTS,
    CONTROLLED_SYNTHESIS_RULE_CONTRACTS,
    CONTROLLED_SYNTHESIS_RULE_IMPLEMENTATION_STATUSES,
    WAVE23_D03_HANDOFF_PIN,
    auditControlledSynthesisDiagnostic,
    buildCanonicalSynthesisClaimIdentity,
    buildControlledSynthesisDiagnostic,
    deduplicateSynthesisClaims,
    evaluateControlledSynthesisAxes,
    evaluateControlledSynthesisRule,
} from '../private/integrationHub/controlledSynthesisDiagnostic.js';

import {
    AUDIT_ARTIFACT_PATH,
    README_PATH,
    buildWave24ControlledSynthesisAuditArtifact,
    checkLfAndPathHygiene,
} from '../../docs/engineering/research-wave24/controlled-synthesis-axes/build-and-verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const ENGINE_PATH = path.resolve(__dirname, '../private/integrationHub/controlledSynthesisDiagnostic.js');
const HANDOFF_PATH = path.resolve(REPO_ROOT, WAVE23_D03_HANDOFF_PIN.handoffPath);

const HANDOFF_DOC = JSON.parse(fs.readFileSync(HANDOFF_PATH, 'utf8'));
const D03 = HANDOFF_DOC.workstreamD03_controlledSynthesisContracts;

describe('Wave 24 Workstream G (G01–G11) — Controlled Synthesis 7 Axes & 18 Rules', () => {
    describe('G01 & Static Hygiene — Single canonical synthesis module, LF-only, D03 contract parity', () => {
        it('enforces LF-only endings and zero local path leaks across all Wave 24 owned files', () => {
            const ownedFiles = [
                ENGINE_PATH,
                __filename,
                AUDIT_ARTIFACT_PATH,
                README_PATH,
                path.resolve(REPO_ROOT, 'docs/engineering/research-wave24/controlled-synthesis-axes/build-and-verify.mjs'),
            ];
            for (const f of ownedFiles) {
                const check = checkLfAndPathHygiene(f);
                assert.equal(check.passed, true, `Hygiene failed for ${path.basename(f)}: ${JSON.stringify(check)}`);
            }
        });

        it('pins exact Wave 23 #989 packageSha256 and consumes all 7 axes, 18 rules, and 7 conclusion categories', () => {
            assert.equal(HANDOFF_DOC.packageSha256, '4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545');
            assert.equal(WAVE23_D03_HANDOFF_PIN.packageSha256, HANDOFF_DOC.packageSha256);
            assert.equal(WAVE23_D03_HANDOFF_PIN.d03ProofReceiptSha256, D03.proofReceiptSha256);

            assert.deepEqual(CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES, [
                'INDEPENDENTLY_SUPPORTED',
                'COMPATIBLE',
                'CONDITIONAL_INTERACTION',
                'CONFLICTING_SCHOOL',
                'CONTEXT_DEPENDENT_PRECEDENCE',
                'UNRESOLVED_PRECEDENCE',
                'INSUFFICIENT_EVIDENCE',
            ]);
            assert.equal(CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORY_SPECS.length, 7);
            assert.equal(CONTROLLED_SYNTHESIS_AXIS_CONTRACTS.length, 7);
            assert.equal(CONTROLLED_SYNTHESIS_RULE_CONTRACTS.length, 18);

            const expectedAxisIds = [
                'SYNTH-AX-01',
                'SYNTH-AX-02',
                'SYNTH-AX-03',
                'SYNTH-AX-04',
                'SYNTH-AX-05',
                'SYNTH-AX-06',
                'SYNTH-AX-07',
            ];
            assert.deepEqual(CONTROLLED_SYNTHESIS_AXIS_CONTRACTS.map((a) => a.axisId), expectedAxisIds);

            const d03RuleIds = D03.axisContracts7.flatMap((a) => a.ruleSpecs.map((r) => r.ruleId));
            assert.equal(d03RuleIds.length, 18);
            assert.deepEqual(CONTROLLED_SYNTHESIS_RULE_CONTRACTS.map((r) => r.ruleId), d03RuleIds);

            // Preserve legacy 6 paired-axis backward compatibility
            assert.equal(CONTROLLED_SYNTHESIS_PAIRED_AXES.length, 6);
        });

        it('keeps D-2, D-4, D-5, and D-7 strictly unactivated in runtime authority', () => {
            const live = activeDecisions();
            assert.equal(live.has(DK.D2_STRUCT), false);
            assert.equal(live.has(DK.D2_DIGEST), false);
            assert.equal(live.has(DK.D2_UNIT), false);
            assert.equal(live.has(DK.D4_A), false);
            assert.equal(live.has('MDC-D4/1#D4-SYN'), false);
            assert.equal(live.has('MDC-D5/1#D5-VCD'), false);
            assert.equal(live.has(DK.D7_LN1), false);
        });
    });

    describe('G11 Witness Verification — All 15 live ENGINE_CAST witnesses from #989 D03', () => {
        const d03WitnessEntries = D03.axisContracts7.flatMap((ax) =>
            ax.liveCastLocalChartWitnesses.map((w) => ({ axisContract: ax, witness: w }))
        );

        it('confirms D03 supplies exactly 15 live witnesses across SYNTH-AX-01..07', () => {
            assert.equal(d03WitnessEntries.length, 15);
        });

        for (let idx = 0; idx < d03WitnessEntries.length; idx += 1) {
            const { axisContract, witness } = d03WitnessEntries[idx];
            it(`verifies D03 witness #${idx + 1} (${axisContract.axisId} / ${witness.role})`, () => {
                const birthInput = {
                    year: witness.input.year,
                    month: witness.input.month,
                    day: witness.input.day,
                    hour: witness.input.hour,
                    gender: witness.input.gender,
                };
                const cast = castLocalChart(birthInput).normalizedChart;
                assert.equal(cast.ok, true);

                const menh = cast.palaces.find((p) => p.functionId === 'menh');
                const than = cast.palaces.find((p) => p.isThan);
                assert.equal(menh.branchId, witness.menh.branchId);
                assert.deepEqual(menh.stars.map((s) => s.starId), witness.menh.starsInPalace);
                assert.equal(than.functionId, witness.than.functionId);
                assert.equal(than.branchId, witness.than.branchId);

                const axesEval = evaluateControlledSynthesisAxes(birthInput);
                assert.equal(axesEval.ok, true);
                assert.equal(axesEval.schema, CONTROLLED_SYNTHESIS_AXES_CONTRACT_SCHEMA);
                assert.equal(axesEval.publication, 'WITHHELD');
                assert.equal(axesEval.interpretationAllowed, false);
                assert.equal(axesEval.scoring, 'NONE');
                assert.equal(axesEval.netting, false);
                assert.equal(axesEval.winnerProfileId, null);
                assert.equal(axesEval.universalPrecedence, false);

                const targetAxis = axesEval.axesById[axisContract.axisId];
                assert.ok(targetAxis);
                assert.equal(targetAxis.ruleCount, axisContract.ruleSpecs.length);
                for (const rSpec of axisContract.ruleSpecs) {
                    const rEval = axesEval.rulesById[rSpec.ruleId];
                    assert.ok(rEval);
                    assert.equal(rEval.contractConclusionCategory, rSpec.conclusionCategory);
                    assert.ok(CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES.includes(rEval.conclusionCategory));
                    assert.equal(rEval.scoring, 'NONE');
                    assert.equal(rEval.netting, false);
                    assert.equal(rEval.winnerProfileId, null);
                    assert.equal(rEval.universalPrecedence, false);
                }
            });
        }

        it('runs full four-layer buildControlledSynthesisDiagnostic + auditControlledSynthesisDiagnostic cleanly', () => {
            const report = buildControlledSynthesisDiagnostic(
                { year: 1974, month: 1, day: 1, hour: 0, gender: 1 },
                { v3Runtime: defaultV3Release }
            );
            assert.equal(report.ok, true);
            assert.equal(report.schema, CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA);
            assert.deepEqual(report.policyInvariants, CONTROLLED_SYNTHESIS_POLICY_INVARIANTS);
            assert.equal(report.layer4ControlledSynthesis.contractSynthesisAxes.totalAxesCount, 7);
            assert.equal(report.layer4ControlledSynthesis.contractSynthesisAxes.totalRulesCount, 18);

            const audit = auditControlledSynthesisDiagnostic(report);
            assert.equal(audit.ok, true, `Audit violations: ${audit.violations.join(', ')}`);
        });
    });

    describe('G02–G08 Rule-Specific Positive, Negative, Boundary, and Unresolved Cases', () => {
        it('G02 (SYNTH-AX-01 Mệnh–Thân): distinguishes co-resident vs distinct Thân, preserves 4 schools, and rejects odd-offset Thân', () => {
            // Co-resident Mệnh=Thân at Tý hour
            const coRes = evaluateControlledSynthesisAxes({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 });
            assert.equal(coRes.axesById['SYNTH-AX-01'].menhThanCoResident, true);
            assert.equal(coRes.rulesById['R-AX01-01'].structuralFacts.coResident, true);
            assert.equal(coRes.rulesById['R-AX01-01'].structuralFacts.thanOverlayRelation, 'CO_RESIDENT_WITH_MENH');
            assert.equal(coRes.rulesById['R-AX01-01'].structuralFacts.combinedVerdictEmitted, false);
            assert.equal(coRes.rulesById['R-AX01-03'].structuralFacts.offsetFromMenh, 0);
            assert.equal(coRes.rulesById['R-AX01-03'].conclusionCategory, 'INDEPENDENTLY_SUPPORTED');

            // Distinct Mệnh (Tí) vs Thân (Phúc Đức at Dần) at Sửu hour
            const distinct = evaluateControlledSynthesisAxes({ year: 1974, month: 1, day: 1, hour: 2, gender: 1 });
            assert.equal(distinct.axesById['SYNTH-AX-01'].menhThanCoResident, false);
            assert.equal(distinct.rulesById['R-AX01-01'].structuralFacts.thanFunctionId, 'phuc_duc');
            assert.equal(distinct.rulesById['R-AX01-03'].structuralFacts.offsetFromMenh, 2);

            // R-AX01-02 preserves all 4 school stances without winner
            const r02 = distinct.rulesById['R-AX01-02'];
            assert.equal(r02.conclusionCategory, 'CONFLICTING_SCHOOL');
            assert.equal(r02.winnerProfileId, null);
            assert.equal(r02.schoolPositions.length, 4);
            assert.equal(r02.structuralFacts.age30PivotActivated, false);

            // Negative/boundary: querying odd-offset Điền Trạch (身臨田宅) is unreachable; malformed odd-offset chart fails invariant
            const oddQuery = evaluateControlledSynthesisRule(
                'R-AX01-03',
                { year: 1974, month: 1, day: 1, hour: 2, gender: 1 },
                { queryContext: { targetThanPalaceId: 'dien_trach' } }
            );
            assert.equal(oddQuery.evaluation.structuralFacts.queriedTargetThanReachable, false);
            assert.equal(oddQuery.evaluation.reasonCode, 'ODD_OFFSET_THAN_QUERY_UNREACHABLE');
            assert.equal(oddQuery.evaluation.abstentionTriggered, true);

            const syntheticCorruptedChart = structuredClone(castLocalChart({ year: 1974, month: 1, day: 1, hour: 2, gender: 1 }).normalizedChart);
            delete syntheticCorruptedChart.input;
            for (const p of syntheticCorruptedChart.palaces) {
                p.isThan = p.functionId === 'dien_trach';
            }
            const corruptedRes = evaluateControlledSynthesisRule('R-AX01-03', syntheticCorruptedChart);
            assert.equal(corruptedRes.evaluation.structuralFacts.invariantHolds, false);
            assert.equal(corruptedRes.evaluation.conclusionCategory, 'INSUFFICIENT_EVIDENCE');
        });

        it('G03 (SYNTH-AX-02 Mệnh–Tài–Quan–Di): preserves exact zone anchors, blocks VCD borrowing, and flags impossible TPTC conjunctions', () => {
            // VCD Mệnh boundary (1974-03-01 14:00 Male has VCD Mệnh at Thân)
            const vcdEval = evaluateControlledSynthesisAxes({ year: 1974, month: 3, day: 1, hour: 14, gender: 1 });
            const r01 = vcdEval.rulesById['R-AX02-01'];
            assert.equal(r01.structuralFacts.isMenhVcd, true);
            assert.equal(r01.structuralFacts.tptcConvertedToCoLocation, false);
            assert.equal(r01.structuralFacts.vcdOppositeStarsBorrowedIntoMenh, false);
            assert.equal(r01.conclusionCategory, 'COMPATIBLE');

            // Requesting VCD borrowing explicitly fails closed with INSUFFICIENT_EVIDENCE (D5_NOT_ADOPTED)
            const borrowReq = evaluateControlledSynthesisRule(
                'R-AX02-01',
                { year: 1974, month: 3, day: 1, hour: 14, gender: 1 },
                { queryContext: { requireVcdBorrowing: true } }
            );
            assert.equal(borrowReq.evaluation.conclusionCategory, 'INSUFFICIENT_EVIDENCE');
            assert.equal(borrowReq.evaluation.epistemicState, 'UNKNOWN');
            assert.equal(borrowReq.evaluation.reasonCode, 'D5_NOT_ADOPTED');

            // R-AX02-02 cross-school TPTC vs Nhị Hợp vs Bắc Phái Khí Số Vị + Phi Hóa
            const r02 = vcdEval.rulesById['R-AX02-02'];
            assert.equal(r02.conclusionCategory, 'CONFLICTING_SCHOOL');
            assert.equal(r02.structuralFacts.quanshuFiresPhiHoaOrNhiHop, false);
            assert.equal(r02.schoolPositions.length, 3);

            // R-AX02-03 positive & negative conjunctive TPTC exclusion checks
            const tuongAtMenh = evaluateControlledSynthesisRule(
                'R-AX02-03',
                { year: 1974, month: 1, day: 1, hour: 20, gender: 1 },
                { queryContext: { conjunctiveMenhTptcStars: ['thien_tuong', 'that_sat'] } }
            );
            assert.equal(tuongAtMenh.evaluation.structuralFacts.thienTuongInMenh, true);
            assert.equal(tuongAtMenh.evaluation.structuralFacts.thatSatInMenhTptc, false);
            assert.equal(tuongAtMenh.evaluation.structuralFacts.impossibleConjunctiveClause, true);
            assert.equal(tuongAtMenh.evaluation.reasonCode, 'STRUCTURALLY_IMPOSSIBLE_TPTC_CONJUNCTION');

            const locKinhImpossible = evaluateControlledSynthesisRule(
                'R-AX02-03',
                { year: 1974, month: 1, day: 1, hour: 2, gender: 1 },
                { queryContext: { conjunctiveMenhTptcStars: ['loc_ton', 'kinh_duong'] } }
            );
            assert.equal(locKinhImpossible.evaluation.structuralFacts.impossibleConjunctiveClause, true);
        });

        it('G04 (SYNTH-AX-03 Phúc Đức–Điền Trạch): separates Phúc–Tài opposition from Phúc–Điền adjacency and gates J3 couplets', () => {
            const femaleEval = evaluateControlledSynthesisAxes({ year: 1974, month: 1, day: 1, hour: 10, gender: -1 });
            const r01 = femaleEval.rulesById['R-AX03-01'];
            assert.equal(r01.conclusionCategory, 'CONTEXT_DEPENDENT_PRECEDENCE');
            assert.equal(r01.structuralFacts.phucOpposesTaiBach, true);
            assert.equal(r01.structuralFacts.phucTaiConflatedWithPhucDien, false);
            assert.deepEqual(r01.structuralFacts.femaleStrongPalaceOrderMetadata.primaryGroup, ['tu_tuc', 'phu_the', 'phuc_duc']);

            const r02 = femaleEval.rulesById['R-AX03-02'];
            assert.equal(r02.implementationStatus, 'BLOCKED_BY_GATE');
            assert.equal(r02.conclusionCategory, 'INSUFFICIENT_EVIDENCE');
            assert.equal(r02.epistemicState, 'UNKNOWN');
            assert.equal(r02.structuralFacts.transitiveStarMerge, false);

            const r03 = femaleEval.rulesById['R-AX03-03'];
            assert.equal(r03.implementationStatus, 'BLOCKED_BY_GATE');
            assert.equal(r03.conclusionCategory, 'UNRESOLVED_PRECEDENCE');
            assert.equal(r03.structuralFacts.isTptcLink, false);
            assert.equal(r03.structuralFacts.isOppositeLink, false);
        });

        it('G05 (SYNTH-AX-04 Phu Thê–Tử Tức): preserves disjoint palaces, surfaces female Đào Hoa edition split, and bans fertility/relationship predictions', () => {
            const femaleEval = evaluateControlledSynthesisAxes({ year: 1974, month: 1, day: 1, hour: 10, gender: -1 });
            const r01 = femaleEval.rulesById['R-AX04-01'];
            assert.equal(r01.conclusionCategory, 'CONDITIONAL_INTERACTION');
            assert.equal(r01.structuralFacts.femaleEditionSplitTriggered, true);
            assert.ok(r01.structuralFacts.femaleDaoHoaHinhSatPhuThe.includes('dao_hoa'));
            assert.equal(r01.structuralFacts.deterministicRelationshipPredictionAllowed, false);
            assert.equal(r01.structuralFacts.fertilityPredictionAllowed, false);

            const r02 = femaleEval.rulesById['R-AX04-02'];
            assert.equal(r02.conclusionCategory, 'INDEPENDENTLY_SUPPORTED');
            assert.deepEqual(r02.structuralFacts.sharedTptcPalaces, []);
            assert.equal(r02.structuralFacts.crossPalaceStarProjection, false);
        });

        it('G06 (SYNTH-AX-05 Thiên Di–Nô Bộc): enforces disjoint TPTC, fixed Thiên Thương seat, and zero claim duplication across axes', () => {
            const evalRes = evaluateControlledSynthesisAxes({ year: 1974, month: 1, day: 1, hour: 20, gender: 1 });
            const r01 = evalRes.rulesById['R-AX05-01'];
            assert.equal(r01.conclusionCategory, 'INDEPENDENTLY_SUPPORTED');
            assert.equal(r01.structuralFacts.thienThuongAtNoBoc, true);
            assert.deepEqual(r01.structuralFacts.sharedTptcPalaces, []);
            assert.equal(r01.structuralFacts.crossPalaceStarTransfer, false);

            const r02 = evalRes.rulesById['R-AX05-02'];
            assert.equal(r02.conclusionCategory, 'CONDITIONAL_INTERACTION');
            assert.equal(r02.structuralFacts.thienDiGeneralizedToNoBoc, false);
            assert.equal(r02.structuralFacts.modernEmployerHrPredictionAllowed, false);

            const claimIds = evalRes.canonicalClaims.map((c) => c.claimId);
            assert.equal(new Set(claimIds).size, claimIds.length);
        });

        it('G07 (SYNTH-AX-06 Phụ Mẫu–Huynh Đệ): quarantines historical 1607 十二相貌宮 from Phụ Mẫu and verifies Giáp Mệnh', () => {
            const evalRes = evaluateControlledSynthesisAxes({ year: 1974, month: 1, day: 9, hour: 0, gender: 1 });
            const r01 = evalRes.rulesById['R-AX06-01'];
            assert.equal(r01.implementationStatus, 'BLOCKED_BY_GATE');
            assert.equal(r01.conclusionCategory, 'INSUFFICIENT_EVIDENCE');
            assert.equal(r01.epistemicState, 'UNKNOWN');
            assert.equal(r01.structuralFacts.physiognomy1607Quarantined, true);
            assert.equal(r01.structuralFacts.physiognomy1607ImportedIntoPhuMau, false);
            assert.equal(r01.structuralFacts.parentMortalityPredictionAllowed, false);

            const xiangmaoAttempt = evaluateControlledSynthesisRule(
                'R-AX06-01',
                { year: 1974, month: 1, day: 9, hour: 0, gender: 1 },
                { queryContext: { historicalClauseSource: '1607_SHIBA_FEIXING_XIANGMAO' } }
            );
            assert.equal(xiangmaoAttempt.evaluation.epistemicState, 'NOT_EVALUATED');
            assert.equal(xiangmaoAttempt.evaluation.reasonCode, 'HISTORICAL_1607_XIANGMAO_QUARANTINED_FROM_PHU_MAU');

            const r02 = evalRes.rulesById['R-AX06-02'];
            assert.equal(r02.conclusionCategory, 'INDEPENDENTLY_SUPPORTED');
            assert.equal(r02.structuralFacts.isExactGiapMenhPair, true);
            assert.equal(r02.structuralFacts.giapMenhSubstitutedIntoKinClauses, false);
        });

        it('G08 (SYNTH-AX-07 Tật Ách): bans medical/mortality forecasts and distinguishes EVALUATED vs UNKNOWN vs NOT_EVALUATED', () => {
            const evalRes = evaluateControlledSynthesisAxes({ year: 1974, month: 1, day: 1, hour: 18, gender: 1 });
            const ax07 = evalRes.axesById['SYNTH-AX-07'];
            assert.deepEqual(ax07.epistemicBreakdown, {
                evaluatedRuleCount: 1,
                unknownRuleCount: 1,
                notEvaluatedRuleCount: 1,
            });

            const r01 = evalRes.rulesById['R-AX07-01'];
            assert.equal(r01.epistemicState, 'EVALUATED');
            assert.equal(r01.conclusionCategory, 'CONTEXT_DEPENDENT_PRECEDENCE');
            assert.deepEqual(r01.structuralFacts.presentationOrder, ['menh', 'tat_ach']);
            assert.equal(r01.structuralFacts.medicalDiagnosisAllowed, false);
            assert.equal(r01.structuralFacts.healthForecastAllowed, false);
            assert.equal(r01.structuralFacts.mortalityPredictionAllowed, false);

            const r02 = evalRes.rulesById['R-AX07-02'];
            assert.equal(r02.epistemicState, 'UNKNOWN');
            assert.equal(r02.conclusionCategory, 'INSUFFICIENT_EVIDENCE');
            assert.equal(r02.structuralFacts.phucDucInTatAchTptc, false);
            assert.equal(r02.structuralFacts.natalThanInTatAchTptc, false);
            assert.equal(r02.structuralFacts.thienSuAtTatAch, true);

            const r03 = evalRes.rulesById['R-AX07-03'];
            assert.equal(r03.epistemicState, 'NOT_EVALUATED');
            assert.equal(r03.conclusionCategory, 'CONFLICTING_SCHOOL');
            assert.equal(r03.structuralFacts.tatAchMatchesSixStepOffset, true);
            assert.equal(r03.structuralFacts.quanshuActivationAllowed, false);
        });

        it('handles calendar uncertainty (UNKNOWN) vs non-natal / filtered scope (NOT_EVALUATED) and spoof rejection', () => {
            const yearUnc = evaluateControlledSynthesisAxes({ year: 2117, month: 2, day: 1, hour: 10, gender: 1 });
            assert.equal(yearUnc.ok, true);
            assert.equal(yearUnc.calendarReasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
            assert.equal(yearUnc.epistemicStateCounts.UNKNOWN, 18);
            assert.equal(yearUnc.conclusionCategoryCounts.INSUFFICIENT_EVIDENCE, 18);

            const monthUnc = evaluateControlledSynthesisAxes({ year: 1967, month: 7, day: 7, hour: 12, gender: 1 });
            assert.equal(monthUnc.ok, true);
            assert.equal(monthUnc.calendarReasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(monthUnc.epistemicStateCounts.UNKNOWN, 18);

            const nonNatal = evaluateControlledSynthesisAxes(
                { year: 1974, month: 1, day: 1, hour: 0, gender: 1 },
                { periodScope: 'LUU_NIEN' }
            );
            assert.equal(nonNatal.ok, true);
            assert.equal(nonNatal.epistemicStateCounts.NOT_EVALUATED, 18);
            assert.ok(nonNatal.rules.every((r) => r.reasonCode === 'NON_NATAL_PERIOD_BLOCKED_D7'));

            const spoofed = evaluateControlledSynthesisAxes(
                { year: 1974, month: 1, day: 1, hour: 0, gender: 1 },
                { universalPrecedence: true, winnerProfileId: 'BAC_PHAI', scoring: 'WEIGHTED' }
            );
            assert.equal(spoofed.ok, false);
            assert.equal(spoofed.status, 'REFUSED');
            assert.equal(spoofed.reasonCode, 'SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED');
        });
    });

    describe('G09 & G10 — Conflict preservation, canonical claim identity, and deterministic deduplication', () => {
        it('deduplicates repeated 6-tuple claims while keeping distinct source/star/condition/anchor/profile/period claims separate', () => {
            const cBase = {
                source: 'W1_SHISI_A:L127-L131',
                star: 'that_sat',
                condition: 'HOST_IN_PHU_THE',
                anchor: 'phu_the@HOST',
                profile: 'NAM_PHAI_QUANSHU',
                period: 'NATAL',
            };
            const variants = [
                { ...cBase, referencedByAxisIds: ['SYNTH-AX-04'], referencedByRuleIds: ['R-AX04-01'] },
                { ...cBase, referencedByAxisIds: ['SYNTH-AX-01'], referencedByRuleIds: ['R-AX01-01'] },
                { ...cBase, source: 'QING_J3:L99' },
                { ...cBase, star: 'dao_hoa' },
                { ...cBase, condition: 'HOST_IN_PHU_THE_WITH_KHONG' },
                { ...cBase, anchor: 'tu_tuc@HOST' },
                { ...cBase, profile: 'TRUNG_CHAU:LUC_BAN_TRIEU' },
                { ...cBase, period: 'LUU_NIEN_SPEC' },
            ];

            const resA = deduplicateSynthesisClaims(variants);
            const resB = deduplicateSynthesisClaims([...variants].reverse());

            assert.equal(resA.inputClaimCount, 8);
            assert.equal(resA.uniqueClaimCount, 7);
            assert.equal(resA.duplicateReferencesCollapsed, 1);
            assert.equal(resA.claimsDigestSha256, resB.claimsDigestSha256);
            assert.deepEqual(resA.claims, resB.claims);
        });

        it('catches synthetic Wave 24 violations in auditControlledSynthesisDiagnostic', () => {
            const valid = JSON.parse(JSON.stringify(
                buildControlledSynthesisDiagnostic({ year: 1990, month: 6, day: 15, hour: 8, gender: 1 })
            ));
            valid.layer4ControlledSynthesis.contractSynthesisAxes.rulesById['R-AX01-01'].implementationStatus = 'IMPLEMENTED';
            valid.layer4ControlledSynthesis.contractSynthesisAxes.rulesById['R-AX01-02'].winnerProfileId = 'VN_TAM_HOP_T1';
            valid.layer4ControlledSynthesis.contractSynthesisAxes.rulesById['R-AX02-01'].universalPrecedence = true;
            valid.layer4ControlledSynthesis.contractSynthesisAxes.rulesById['R-AX03-01'].scoring = 'NUMERIC';

            const audit = auditControlledSynthesisDiagnostic(valid);
            assert.equal(audit.ok, false);
            assert.ok(audit.violations.some((v) => v.includes('DISHONEST_IMPLEMENTED_STATUS_ON_GATED_RULE:R-AX01-01')));
            assert.ok(audit.violations.some((v) => v.includes('FORGED_WINNER_PROFILE')));
            assert.ok(audit.violations.some((v) => v.includes('FORBIDDEN_UNIVERSAL_PRECEDENCE')));
            assert.ok(audit.violations.some((v) => v.includes('FORBIDDEN_SCORING_MODE')));
        });
    });

    describe('G11 — Honest 18-rule status tracking & deterministic audit artifact verification', () => {
        it('tracks 5 IMPLEMENTED, 8 PARTIAL, and 5 BLOCKED_BY_GATE rules honestly and matches on-disk artifact', () => {
            assert.deepEqual(CONTROLLED_SYNTHESIS_RULE_IMPLEMENTATION_STATUSES, [
                'IMPLEMENTED',
                'PARTIAL',
                'BLOCKED_BY_GATE',
            ]);
            assert.deepEqual(CONTROLLED_SYNTHESIS_EPISTEMIC_STATES, [
                'EVALUATED',
                'UNKNOWN',
                'NOT_EVALUATED',
            ]);

            const built = buildWave24ControlledSynthesisAuditArtifact();
            assert.equal(built.passed, true);
            assert.deepEqual(built.sectionG11HonestRuleStatusAndBoundaries.ruleImplementationStatusSummary, {
                IMPLEMENTED: 5,
                PARTIAL: 8,
                BLOCKED_BY_GATE: 5,
            });

            const onDisk = JSON.parse(fs.readFileSync(AUDIT_ARTIFACT_PATH, 'utf8'));
            assert.deepEqual(built, onDisk);
        });
    });
});
