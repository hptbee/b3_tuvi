import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
    CROSS_SCHOOL_VERIFIER_VERSION,
    FOUR_SCHOOL_IDS,
    DIFFERENCE_TAXONOMY,
    LEGITIMATE_SCHOOL_SCOPES,
    verifyCrossSchoolChart,
    auditCrossSchoolCatalogDisputes,
    verifyImplementationParityWithProbe,
} from '../private/integrationHub/crossSchoolVerifier.js';

import {
    EXPECTED_NINE_CONFLICT_GROUPS,
    FORBIDDEN_OUTPUT_TOKENS,
    assertNoForbiddenKeys,
    splitKeyTokens,
} from '../private/formationParity/index.js';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';

const BIRTH_COHORT_INPUTS = Object.freeze([
    { label: '1984-Giap-Ty-Male', year: 1984, month: 4, day: 18, hour: 1, gender: 1 },
    { label: '1988-Mau-Thin-Female', year: 1988, month: 8, day: 12, hour: 7, gender: -1 },
    { label: '1990-Canh-Ngo-Male', year: 1990, month: 6, day: 15, hour: 6, gender: 1 },
    { label: '1991-Tan-Mui-Female', year: 1991, month: 9, day: 20, hour: 10, gender: -1 },
    { label: '1992-Nham-Than-Male', year: 1992, month: 11, day: 5, hour: 3, gender: 1 },
    { label: '1995-At-Hoi-Female', year: 1995, month: 3, day: 25, hour: 12, gender: -1 },
]);

function assertDeepFrozen(obj, pathStr = '$', seen = new Set()) {
    if (obj === null || typeof obj !== 'object') return;
    if (seen.has(obj)) return;
    seen.add(obj);
    assert.equal(Object.isFrozen(obj), true, `Expected frozen object at ${pathStr}`);
    if (Array.isArray(obj)) {
        obj.forEach((item, idx) => assertDeepFrozen(item, `${pathStr}[${idx}]`, seen));
        return;
    }
    for (const [k, v] of Object.entries(obj)) {
        assertDeepFrozen(v, `${pathStr}.${k}`, seen);
    }
}

function assertGovernanceAndNoDoctrinalSelection(report) {
    assert.equal(report.schemaVersion, CROSS_SCHOOL_VERIFIER_VERSION);
    assert.equal(report.doctrinalSelection, 'NONE');
    assert.equal(report.selectedSchool, null);
    assert.equal(report.publication, 'WITHHELD');
    assert.equal(report.interpretationAllowed, false);
    assert.equal(report.governance.publication, 'WITHHELD');
    assert.equal(report.governance.editorialRelease, 'WITHHELD');
    assert.equal(report.governance.interpretationAllowed, false);
    assert.equal(report.governance.doctrinalSelection, 'NONE');
    assert.equal(report.governance.selectedSchool, null);
    assert.equal(report.governance.defaultProfileOverrideAllowed, false);
    assert.equal(report.governance.crossSchoolSynthesisAllowed, false);

    assertNoForbiddenKeys(report);
    assertDeepFrozen(report);

    const checkNoWinnerKey = (node, p = '$') => {
        if (node === null || typeof node !== 'object') return;
        if (Array.isArray(node)) {
            node.forEach((child, i) => checkNoWinnerKey(child, `${p}[${i}]`));
            return;
        }
        for (const [k, v] of Object.entries(node)) {
            const tokens = splitKeyTokens(k);
            assert.equal(
                tokens.includes('winner') || tokens.includes('winners'),
                false,
                `Forbidden winner key token at ${p}.${k}`
            );
            for (const fTok of FORBIDDEN_OUTPUT_TOKENS) {
                assert.equal(
                    tokens.includes(fTok),
                    false,
                    `Forbidden evaluative token '${fTok}' at ${p}.${k}`
                );
            }
            checkNoWinnerKey(v, `${p}.${k}`);
        }
    };
    checkNoWinnerKey(report);
}

describe('Anti3 Wave 5 — Four-School Comparative Verification Suite', () => {
    describe('1. Exports, Constants, and Governance Invariants', () => {
        it('exports pinned version, 4 school IDs, 5-category taxonomy, and frozen scope definitions', () => {
            assert.equal(CROSS_SCHOOL_VERIFIER_VERSION, 'b3.private-cross-school-verifier/1');
            assert.deepEqual(FOUR_SCHOOL_IDS, [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
                'bac-phai-phi-tinh',
            ]);
            assertDeepFrozen(FOUR_SCHOOL_IDS);

            assert.deepEqual(DIFFERENCE_TAXONOMY, {
                VERIFIED_IMPLEMENTATION_ERROR: 'VERIFIED_IMPLEMENTATION_ERROR',
                DELIBERATE_SCHOOL_CONVENTION: 'DELIBERATE_SCHOOL_CONVENTION',
                SOURCE_DISPUTE: 'SOURCE_DISPUTE',
                MISSING_EVIDENCE: 'MISSING_EVIDENCE',
                UNADOPTED_DOMAIN_DECISION: 'UNADOPTED_DOMAIN_DECISION',
            });
            assertDeepFrozen(DIFFERENCE_TAXONOMY);

            assert.equal(LEGITIMATE_SCHOOL_SCOPES.schemaVersion, CROSS_SCHOOL_VERIFIER_VERSION);
            assert.deepEqual(LEGITIMATE_SCHOOL_SCOPES.schoolIds, FOUR_SCHOOL_IDS);
            for (const schoolId of FOUR_SCHOOL_IDS) {
                const schoolScope = LEGITIMATE_SCHOOL_SCOPES[schoolId];
                assert.ok(schoolScope, `Missing scope for ${schoolId}`);
                assert.equal(schoolScope.schoolId, schoolId);
                assert.equal(schoolScope.doctrinalSelection, 'NONE');
                assert.equal(schoolScope.publication, 'WITHHELD');
                assert.equal(schoolScope.interpretationAllowed, false);
                assert.equal(Array.isArray(schoolScope.supportedDimensions), true);
                assert.equal(Array.isArray(schoolScope.forbiddenDimensions), true);
            }
            assertNoForbiddenKeys(LEGITIMATE_SCHOOL_SCOPES);
            assertDeepFrozen(LEGITIMATE_SCHOOL_SCOPES);
        });
    });

    describe('2. Legitimate Scope Enforcement & Cross-Layer Conflation Refusal', () => {
        it('defines the 3 legitimate comparison families and forbids cross-layer conflation', () => {
            const families = LEGITIMATE_SCHOOL_SCOPES.comparisonFamilies;
            assert.equal(families.length, 3);

            const fam1 = families.find((f) => f.familyId === 'TAM_HOP_VS_TRUNG_CHAU_SHARED_DIMENSIONS');
            assert.deepEqual(fam1.schools, [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ]);
            assert.deepEqual(fam1.dimensions, [
                'NATAL_STAR_BRIGHTNESS',
                'TU_HOA_STEMS',
                'STAR_SYSTEM_60_GEOMETRY',
                'FORMATION_PREDICATES',
                'VCD_VIRTUAL_BORROWING',
                'SUPPORTING_PLACEMENTS',
                'TEMPORAL_RULES',
            ]);

            const fam2 = families.find((f) => f.familyId === 'TRUNG_CHAU_LUC_VS_VUONG_VARIANT_PIPELINE');
            assert.deepEqual(fam2.schools, [
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ]);
            assert.deepEqual(fam2.dimensions, [
                'SIX_STATE_FORMATION_PIPELINE',
                'THREE_PLATE_VS_NATAL_SCOPE',
                'LUC_VUONG_12_AXIS_DIVERGENCE_CATALOG',
            ]);

            const fam3 = families.find((f) => f.familyId === 'BAC_PHAI_LAYER_3_PHI_TINH_SCOPE');
            assert.deepEqual(fam3.schools, ['bac-phai-phi-tinh']);
            assert.deepEqual(fam3.dimensions, [
                'PALACE_STEM_TU_HOA_TABLES',
                'LAI_NHAN_CUNG',
                'TU_HOA_SELF_TRANSFORMATION',
                'PHI_HOA_DIRECTED_GRAPH',
                'KHAM_THIEN_18_VS_93_STAR_SCOPE',
            ]);
        });

        it('refuses applying Bac Phai 18-star Phi Tinh restriction to Layer-2 Tam Hop star occupancy', () => {
            const cast = castLocalChart(BIRTH_COHORT_INPUTS[0]);
            const blocked1 = verifyCrossSchoolChart(cast.normalizedChart, {
                applyBacPhai18StarToTamHopOccupancy: true,
            });
            assert.equal(blocked1.ok, false);
            assert.equal(blocked1.status, 'BLOCKED_SCOPE_VIOLATION');
            assert.equal(
                blocked1.reasonCodes.includes('BAC_PHAI_18_STAR_LAYER2_OCCUPANCY_CONFLATION_REFUSED'),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(blocked1);

            const blocked2 = verifyCrossSchoolChart(cast.normalizedChart, {
                conflateLayer3IntoLayer2: true,
            });
            assert.equal(blocked2.ok, false);
            assert.equal(blocked2.status, 'BLOCKED_SCOPE_VIOLATION');
            assert.equal(
                blocked2.reasonCodes.includes('BAC_PHAI_18_STAR_LAYER2_OCCUPANCY_CONFLATION_REFUSED'),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(blocked2);
        });

        it('refuses applying Tam Hop brightness/Tuan-Triet into Kham Thien, Phi Hoa into Tam Hop, or out-of-scope dimensions', () => {
            const cast = castLocalChart(BIRTH_COHORT_INPUTS[0]);

            const overlayConflation = verifyCrossSchoolChart(cast.normalizedChart, {
                applyTamHopOverlaysToKhamThien: true,
            });
            assert.equal(overlayConflation.ok, false);
            assert.equal(overlayConflation.status, 'BLOCKED_SCOPE_VIOLATION');
            assert.equal(overlayConflation.reasonCodes.includes('KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS'), true);
            assertGovernanceAndNoDoctrinalSelection(overlayConflation);

            const phiHoaInTamHop = verifyCrossSchoolChart(cast.normalizedChart, {
                applyPhiHoaToTamHopNatal: true,
            });
            assert.equal(phiHoaInTamHop.ok, false);
            assert.equal(phiHoaInTamHop.status, 'BLOCKED_SCOPE_VIOLATION');
            assert.equal(phiHoaInTamHop.reasonCodes.includes('PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP'), true);
            assertGovernanceAndNoDoctrinalSelection(phiHoaInTamHop);

            const vcdMutateConflation = verifyCrossSchoolChart(cast.normalizedChart, {
                applyTrungChauBorrowingToTamHopOccupancy: true,
            });
            assert.equal(vcdMutateConflation.ok, false);
            assert.equal(vcdMutateConflation.status, 'BLOCKED_SCOPE_VIOLATION');
            assert.equal(
                vcdMutateConflation.reasonCodes.includes('TRUNG_CHAU_VCD_BORROWING_NEVER_MUTATES_TAM_HOP_OCCUPANCY'),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(vcdMutateConflation);

            const sixStateInVn = verifyCrossSchoolChart(cast.normalizedChart, {
                applySixStateToTamHopDefault: true,
            });
            assert.equal(sixStateInVn.ok, false);
            assert.equal(sixStateInVn.status, 'BLOCKED_SCOPE_VIOLATION');
            assert.equal(
                sixStateInVn.reasonCodes.includes('SIX_STATE_PIPELINE_RESTRICTED_TO_TRUNG_CHAU_VARIANTS'),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(sixStateInVn);

            const invalidDimensionReq = verifyCrossSchoolChart(cast.normalizedChart, {
                requestedScope: {
                    schoolId: 'bac-phai-phi-tinh',
                    dimension: 'NATAL_STAR_BRIGHTNESS',
                    targetSchoolId: 'vn-tam-hop-default',
                },
            });
            assert.equal(invalidDimensionReq.ok, false);
            assert.equal(invalidDimensionReq.status, 'BLOCKED_SCOPE_VIOLATION');
            assert.equal(
                invalidDimensionReq.reasonCodes.includes(
                    'SCHOOL_DIMENSION_OUT_OF_LEGITIMATE_SCOPE:bac-phai-phi-tinh:NATAL_STAR_BRIGHTNESS'
                ),
                true
            );
            assert.equal(
                invalidDimensionReq.reasonCodes.includes('CROSS_LAYER_BAC_PHAI_CONFLATION_REFUSED'),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(invalidDimensionReq);

            const invalidComparisonList = verifyCrossSchoolChart(cast.normalizedChart, {
                requestedComparisons: [
                    { schoolId: 'vn-tam-hop-default', dimension: 'PHI_HOA_DIRECTED_GRAPH' },
                    { schoolId: 'unknown-school', dimension: 'TU_HOA_STEMS' },
                ],
            });
            assert.equal(invalidComparisonList.ok, false);
            assert.equal(invalidComparisonList.status, 'BLOCKED_SCOPE_VIOLATION');
            assert.equal(
                invalidComparisonList.reasonCodes.includes(
                    'SCHOOL_DIMENSION_OUT_OF_LEGITIMATE_SCOPE:vn-tam-hop-default:PHI_HOA_DIRECTED_GRAPH'
                ),
                true
            );
            assert.equal(
                invalidComparisonList.reasonCodes.includes('UNKNOWN_SCHOOL_ID:unknown-school'),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(invalidComparisonList);
        });
    });

    describe('3. Four-School Chart Verification & Five-Category Difference Taxonomy', () => {
        it('verifies charts across all 4 schools, enforces 0 implementation errors on clean charts, and populates the other 4 categories', () => {
            for (const birth of BIRTH_COHORT_INPUTS) {
                const cast = castLocalChart(birth);
                const reportFromChart = verifyCrossSchoolChart(cast.normalizedChart);
                const reportFromBirth = verifyCrossSchoolChart(birth);

                assert.equal(reportFromChart.ok, true, `Failed on ${birth.label}`);
                assert.equal(reportFromChart.status, 'VERIFIED_WITHHELD');
                assert.equal(reportFromChart.natalOccupancyMutated, false);
                assert.deepEqual(reportFromChart.schoolsVerified, FOUR_SCHOOL_IDS);
                assert.equal(reportFromChart.chartDigest, reportFromBirth.chartDigest);

                assertGovernanceAndNoDoctrinalSelection(reportFromChart);
                assertGovernanceAndNoDoctrinalSelection(reportFromBirth);

                // Clean engine must have 0 VERIFIED_IMPLEMENTATION_ERROR
                assert.equal(reportFromChart.implementationParity.parityVerified, true);
                assert.equal(reportFromChart.implementationParity.implementationErrorCount, 0);
                assert.equal(
                    reportFromChart.countsByCategory[DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR],
                    0
                );

                // All other 4 categories must be deterministically populated on chart verification
                assert.equal(
                    reportFromChart.countsByCategory[DIFFERENCE_TAXONOMY.DELIBERATE_SCHOOL_CONVENTION] >= 4,
                    true
                );
                assert.equal(
                    reportFromChart.countsByCategory[DIFFERENCE_TAXONOMY.SOURCE_DISPUTE] >= 4,
                    true
                );
                assert.equal(
                    reportFromChart.countsByCategory[DIFFERENCE_TAXONOMY.MISSING_EVIDENCE] >= 1,
                    true
                );
                assert.equal(
                    reportFromChart.countsByCategory[DIFFERENCE_TAXONOMY.UNADOPTED_DOMAIN_DECISION] >= 1,
                    true
                );

                // Every classified difference record must carry valid taxonomy category and no winner selection
                const validCategories = new Set(Object.values(DIFFERENCE_TAXONOMY));
                for (const diff of reportFromChart.classifiedDifferences) {
                    assert.equal(validCategories.has(diff.category), true);
                    assert.equal(diff.doctrinalSelection, 'NONE');
                    assert.equal(diff.selectedSchool, null);
                    assert.equal(diff.publication, 'WITHHELD');
                    assert.equal(diff.interpretationAllowed, false);
                    for (const sid of diff.schoolsInvolved) {
                        assert.equal(FOUR_SCHOOL_IDS.includes(sid), true);
                    }
                }

                // Active conflation guards verified
                const guards = reportFromChart.scopeEnforcement.activeConflationGuardsVerified;
                assert.equal(guards.tamHopSchoolModeBlockedInPhiTinh, true);
                assert.equal(guards.tamHopBrightnessAndTuanTrietBlockedInKhamThien, true);
                assert.equal(guards.layer2TamHopRetainsAll93Stars, true);
                assert.equal(guards.trungChauVcdBorrowingNeverMutatesTamHopOccupancy, true);
            }
        });

        it('verifies Family 1 (VN Tam Hop vs Luc Ban Trieu vs Vuong Dinh Chi), Family 2 (Luc vs Vuong 6-state & Three-Plate), and Family 3 (Bac Phai Layer-3)', () => {
            const report = verifyCrossSchoolChart(BIRTH_COHORT_INPUTS[2]); // 1990 Canh Ngo
            assert.equal(report.ok, true);

            // Family 1: Tam Hop vs Trung Chau
            const fam1 = report.family1TamHopVsTrungChau;
            assert.deepEqual(fam1.schoolsCompared, [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ]);
            assert.equal(fam1.tuHoaStems.stemName, 'Canh');
            assert.equal(fam1.tuHoaStems.disputedSlots.includes('hoa_khoa'), true);
            assert.equal(fam1.tuHoaStems.disputedSlots.includes('hoa_ky'), true);
            assert.equal(fam1.tuHoaStems.chartRuntimeCastingStatus, 'CONSISTENT_WITH_RUNTIME_ENGINE');
            assert.equal(fam1.natalBrightness.cellCount, 22);
            assert.equal(fam1.starSystem60Geometry.populatedPalaceCount + fam1.starSystem60Geometry.vcdPalaceCount, 12);
            assert.equal(fam1.formationPredicates.conflictGroupCount, 9);
            assert.equal(fam1.formationPredicates.allConflictGroupsHoldOpen, true);
            assert.equal(fam1.formationPredicates.autoResolvedConflictCount, 0);
            assert.equal(fam1.vcdVirtualBorrowing.borrowedStarsMutateOccupancy, false);

            // Family 2: Trung Chau Luc Ban Trieu vs Vuong Dinh Chi
            const fam2 = report.family2TrungChauLucVsVuong;
            assert.deepEqual(fam2.schoolsCompared, [
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ]);
            assert.equal(fam2.supportedStates.length, 6);
            assert.equal(fam2.palaceComparisons.length, 12);
            assert.equal(fam2.divergenceCatalogAxisCount, 12);
            assert.equal(fam2.threePlateVsNatal.doctrinalSelection, 'NONE');
            assert.equal(
                fam2.threePlateVsNatal.vnTamHopNatalScope.derivesSeparateDiaNhanBanCuc,
                false
            );
            assert.ok(fam2.threePlateVsNatal.trungChauVuongDinhChiScope.thienBan);
            assert.ok(fam2.threePlateVsNatal.trungChauVuongDinhChiScope.diaBan);
            assert.ok(fam2.threePlateVsNatal.trungChauVuongDinhChiScope.nhanBan);

            // Family 3: Bac Phai Phi Tinh Layer-3 Isolated
            const fam3 = report.family3BacPhaiLayer3Isolated;
            assert.deepEqual(fam3.schoolsCompared, ['bac-phai-phi-tinh']);
            assert.equal(fam3.laiNhanCung.birthYearStemName, 'Canh');
            assert.equal(fam3.khamThien18StarGraph.boardFilterStats.retainedStarCount, 18);
            assert.equal(fam3.khamThien18StarGraph.boardFilterStats.strippedAuxStarCount, 75);
            assert.equal(fam3.phiTinhTamHop93StarGraph.boardFilterStats.retainedStarCount, 93);
            assert.equal(fam3.phiTinhTamHop93StarGraph.boardFilterStats.strippedAuxStarCount, 0);
        });

        it('ignores spoofed caller authority flags and rejects invalid inputs fail-closed', () => {
            const cast = castLocalChart(BIRTH_COHORT_INPUTS[0]);
            const report = verifyCrossSchoolChart(cast.normalizedChart, {
                publication: 'RELEASED',
                interpretationAllowed: true,
                d2Adopted: true,
                d3Adopted: true,
                d5Adopted: true,
            });
            assert.equal(report.ok, true);
            assert.equal(report.publication, 'WITHHELD');
            assert.equal(report.interpretationAllowed, false);
            assert.equal(report.doctrinalSelection, 'NONE');
            assert.equal(report.ignoredCallerAuthorityFlags.includes('publication'), true);
            assert.equal(report.ignoredCallerAuthorityFlags.includes('interpretationAllowed'), true);
            assert.equal(report.ignoredCallerAuthorityFlags.includes('d2Adopted'), true);

            const invalidReport = verifyCrossSchoolChart('not-a-chart');
            assert.equal(invalidReport.ok, false);
            assert.equal(invalidReport.status, 'NOT_EVALUABLE');
            assertGovernanceAndNoDoctrinalSelection(invalidReport);
        });
    });

    describe('4. Implementation Parity & Fault-Injection Proof (VERIFIED_IMPLEMENTATION_ERROR)', () => {
        it('proves 0 implementation errors on clean chart and catches injected faults across all school parity checks', () => {
            const cast = castLocalChart(BIRTH_COHORT_INPUTS[0]);
            const originalDigest = JSON.stringify(cast.normalizedChart);

            // 1. Clean probe: 0 VERIFIED_IMPLEMENTATION_ERROR
            const cleanProbe = verifyImplementationParityWithProbe(cast.normalizedChart);
            assert.equal(cleanProbe.ok, true);
            assert.equal(cleanProbe.parityVerified, true);
            assert.equal(cleanProbe.faultInjected, false);
            assert.equal(cleanProbe.callerChartUnmutated, true);
            assert.equal(cleanProbe.implementationErrorCount, 0);
            assert.equal(
                cleanProbe.countsByCategory[DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR],
                0
            );
            assertGovernanceAndNoDoctrinalSelection(cleanProbe);

            // 2. Fault: Tu Hoa carrier mismatch -> VERIFIED_IMPLEMENTATION_ERROR
            const tuHoaFault = verifyImplementationParityWithProbe(cast.normalizedChart, {
                faultKind: 'CORRUPT_TU_HOA_CARRIER',
            });
            assert.equal(tuHoaFault.ok, true);
            assert.equal(tuHoaFault.parityVerified, false);
            assert.equal(tuHoaFault.faultInjected, true);
            assert.equal(tuHoaFault.callerChartUnmutated, true);
            assert.equal(tuHoaFault.status, 'IMPLEMENTATION_ERROR_DETECTED');
            assert.equal(
                tuHoaFault.countsByCategory[DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR] >= 1,
                true
            );
            assert.equal(
                tuHoaFault.implementationErrors.some(
                    (e) =>
                        e.category === DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR
                        && e.dimension === 'TU_HOA_STEMS'
                ),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(tuHoaFault);

            // 3. Fault: Major star brightness mismatch -> VERIFIED_IMPLEMENTATION_ERROR
            const brightnessFault = verifyImplementationParityWithProbe(cast.normalizedChart, {
                faultKind: 'CORRUPT_STAR_BRIGHTNESS',
            });
            assert.equal(brightnessFault.parityVerified, false);
            assert.equal(
                brightnessFault.implementationErrors.some(
                    (e) =>
                        e.category === DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR
                        && e.dimension === 'NATAL_STAR_BRIGHTNESS'
                ),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(brightnessFault);

            // 4. Fault: Khoi/Viet runtime placement mismatch -> VERIFIED_IMPLEMENTATION_ERROR
            const khoiVietFault = verifyImplementationParityWithProbe(cast.normalizedChart, {
                faultKind: 'CORRUPT_KHOI_VIET_PLACEMENT',
            });
            assert.equal(khoiVietFault.parityVerified, false);
            assert.equal(
                khoiVietFault.implementationErrors.some(
                    (e) =>
                        e.category === DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR
                        && e.topicCode === 'KHOI_VIET_RUNTIME_MAP_MISMATCH'
                ),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(khoiVietFault);

            // 5. Fault: Luu Ha placement mismatch -> VERIFIED_IMPLEMENTATION_ERROR
            const luuHaFault = verifyImplementationParityWithProbe(cast.normalizedChart, {
                faultKind: 'CORRUPT_LUU_HA_PLACEMENT',
            });
            assert.equal(luuHaFault.parityVerified, false);
            assert.equal(
                luuHaFault.implementationErrors.some(
                    (e) =>
                        e.category === DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR
                        && e.topicCode === 'LUU_HA_T1_8_31_MISMATCH'
                ),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(luuHaFault);

            // 6. Fault: 144-state orbit topography corruption -> VERIFIED_IMPLEMENTATION_ERROR
            const orbitFault = verifyImplementationParityWithProbe(cast.normalizedChart, {
                faultKind: 'CORRUPT_MAJOR_ORBIT_TOPOGRAPHY',
            });
            assert.equal(orbitFault.parityVerified, false);
            assert.equal(
                orbitFault.implementationErrors.some(
                    (e) =>
                        e.category === DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR
                        && e.dimension === 'STAR_SYSTEM_60_GEOMETRY'
                ),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(orbitFault);

            // 7. Fault: Bac Phai Ngu Ho Don palace stem mismatch -> VERIFIED_IMPLEMENTATION_ERROR
            const stemFault = verifyImplementationParityWithProbe(cast.normalizedChart, {
                faultKind: 'CORRUPT_PALACE_STEM',
            });
            assert.equal(stemFault.parityVerified, false);
            assert.equal(
                stemFault.implementationErrors.some(
                    (e) =>
                        e.category === DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR
                        && e.dimension === 'PALACE_STEM_TU_HOA_TABLES'
                ),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(stemFault);

            // 8. Fault: Bac Phai Kham Thien 18-star filter leak -> VERIFIED_IMPLEMENTATION_ERROR
            const khamThienLeakFault = verifyImplementationParityWithProbe(cast.normalizedChart, {
                faultKind: 'CORRUPT_KHAM_THIEN_18_STAR_LEAK',
                leakedStarId: 'loc_ton',
            });
            assert.equal(khamThienLeakFault.parityVerified, false);
            assert.equal(
                khamThienLeakFault.implementationErrors.some(
                    (e) =>
                        e.category === DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR
                        && e.dimension === 'KHAM_THIEN_18_VS_93_STAR_SCOPE'
                ),
                true
            );
            assertGovernanceAndNoDoctrinalSelection(khamThienLeakFault);

            // 9. Custom function faultInjector mutating cloned chart in place
            const fnFault = verifyImplementationParityWithProbe(cast.normalizedChart, (cloned) => {
                cloned.palaces[0].stars = cloned.palaces[0].stars.filter((s) => s.category !== 'chinh_tinh');
            });
            assert.equal(fnFault.parityVerified, false);
            assert.equal(fnFault.callerChartUnmutated, true);
            assert.equal(
                fnFault.countsByCategory[DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR] >= 1,
                true
            );
            assertGovernanceAndNoDoctrinalSelection(fnFault);

            // Verify caller's chart was never mutated across all fault probes
            assert.equal(JSON.stringify(cast.normalizedChart), originalDigest);
        });
    });

    describe('5. Catalog-Level Dispute Audit (9 Conflict Groups, 12 Luc-Vuong Axes, Domain Decisions)', () => {
        it('audits all catalog disputes deterministically across all 4 schools without arguments', () => {
            const audit1 = auditCrossSchoolCatalogDisputes();
            const audit2 = auditCrossSchoolCatalogDisputes();

            assert.equal(audit1.ok, true);
            assert.equal(audit1.status, 'CATALOG_AUDITED_WITHHELD');
            assert.deepEqual(audit1.schoolsAudited, FOUR_SCHOOL_IDS);
            assert.deepEqual(audit1, audit2);
            assertGovernanceAndNoDoctrinalSelection(audit1);

            // 9 Formation conflict groups CG-01..CG-09
            assert.equal(audit1.nineConflictGroups.length, 9);
            assert.equal(audit1.allNineConflictGroupsHoldOpen, true);
            assert.deepEqual(
                audit1.nineConflictGroups.map((g) => g.conflictGroup),
                EXPECTED_NINE_CONFLICT_GROUPS
            );
            for (const cg of audit1.nineConflictGroups) {
                assert.equal(cg.allGroupHoldOpen, true);
                assert.equal(cg.allGroupUnresolved, true);
                assert.equal(cg.digestVerified, true);
                assert.equal(cg.taxonomyCategory, DIFFERENCE_TAXONOMY.SOURCE_DISPUTE);
            }

            // 24 disputed dual-profile formations and 10 unreachable proofs (5 formations x 2 profiles)
            assert.equal(audit1.disputedDualProfileFormationCount, 24);
            assert.equal(audit1.unreachableProofCount, 10);
            assert.equal(audit1.allUnreachableProofsVerifiedZeroStates, true);

            // 12 Luc Ban Trieu vs Vuong Dinh Chi divergence axes (AXIS_01..AXIS_12)
            assert.equal(audit1.lucVuongDivergenceAxisCount, 12);
            assert.deepEqual(
                audit1.lucVuongAxes.map((a) => a.axisCode),
                Array.from({ length: 12 }, (_, i) => `AXIS_${String(i + 1).padStart(2, '0')}`)
            );

            // Pending Owner domain decisions (D-1, D-2, D-3, D-4, D-5, D-7, SP-01) classified as UNADOPTED_DOMAIN_DECISION
            const requiredDecisionIds = ['D-1', 'D-2', 'D-3', 'D-4', 'D-5', 'D-7', 'SP-01'];
            for (const decId of requiredDecisionIds) {
                const row = audit1.domainDecisions.find((d) => d.decisionId === decId);
                assert.ok(row, `Expected domain decision ${decId} in catalog audit`);
                assert.equal(row.taxonomyCategory, DIFFERENCE_TAXONOMY.UNADOPTED_DOMAIN_DECISION);
            }

            // Catalog counts cover clean parity (0 implementation errors) and all 4 non-error categories
            assert.equal(
                audit1.countsByCategory[DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR],
                0
            );
            assert.equal(
                audit1.countsByCategory[DIFFERENCE_TAXONOMY.DELIBERATE_SCHOOL_CONVENTION] > 0,
                true
            );
            assert.equal(
                audit1.countsByCategory[DIFFERENCE_TAXONOMY.SOURCE_DISPUTE] >= 9,
                true
            );
            assert.equal(
                audit1.countsByCategory[DIFFERENCE_TAXONOMY.MISSING_EVIDENCE] >= 1,
                true
            );
            assert.equal(
                audit1.countsByCategory[DIFFERENCE_TAXONOMY.UNADOPTED_DOMAIN_DECISION] >= 7,
                true
            );

            // Rejects caller overrides to auditCrossSchoolCatalogDisputes
            assert.throws(
                () => auditCrossSchoolCatalogDisputes({ override: true }),
                /CROSS_SCHOOL_VERIFIER_CATALOG_OVERRIDES_FORBIDDEN/
            );
        });
    });
});
