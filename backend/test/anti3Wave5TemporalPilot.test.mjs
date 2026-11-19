// Comprehensive verification suite for Wave-5 Private Temporal Structural Pilot (P1 Temporal Pilot).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
  D7_WAVE2_BOUNDARY_LOCKS,
  d7ConventionAdoption,
} from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import {
  PRESENTATION_LOCK,
  D5_BORROWING_HOLD,
  NON_NATAL_D3_REFUSED_LAYERS,
  FORBIDDEN_EVALUATIVE_KEY_TOKENS,
  TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
  auditTemporalThreePlateOutput,
} from '../private/phiTinh/temporalAndThreePlate.js';
import { createInertSimulationToken } from '../private/integrationHub/index.js';
import {
  M7_HARD_PREDICTION_LOCKS,
  TEMPORAL_PILOT_VERSION,
  TEMPORAL_VECTORS_SCHEMA,
  TEMPORAL_PILOT_GOVERNANCE_LOCKS,
  evaluateTemporalPilotOnChart,
  runTemporalPilotVectorVerification,
  runTemporalVectorSuite,
  verifyM7TemporalAuthorityAndConventions,
} from '../private/integrationHub/temporalPilot.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PILOT_MODULE_PATH = join(ROOT, 'backend', 'private', 'integrationHub', 'temporalPilot.js');
const VECTORS_PATH = join(
  ROOT,
  'docs',
  'engineering',
  'classical-source-research',
  'layer3-tuhoa-phitinh-test-vectors-v2',
  'three-plate-and-temporal-vectors.json',
);

const vectorDoc = JSON.parse(readFileSync(VECTORS_PATH, 'utf8'));

function walkFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules' || name === '.git') return [];
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walkFiles(full) : [full];
  });
}

function assertDeepFrozen(value, at = '$') {
  if (value === null || typeof value !== 'object') return;
  assert.equal(Object.isFrozen(value), true, `Expected frozen object at ${at}`);
  if (Array.isArray(value)) {
    value.forEach((item, idx) => assertDeepFrozen(item, `${at}[${idx}]`));
    return;
  }
  for (const key of Object.keys(value)) {
    assertDeepFrozen(value[key], `${at}.${key}`);
  }
}

function assertPilotGovernanceAndAudit(res) {
  assertDeepFrozen(res);
  assert.equal(res.schemaVersion, TEMPORAL_PILOT_VERSION);
  assert.equal(res.publication, 'WITHHELD');
  assert.equal(res.editorialRelease, 'WITHHELD');
  assert.equal(res.interpretationAllowed, false);
  assert.equal(res.proseAllowed, false);
  assert.equal(res.claimKind, 'PERIOD_POSITION_NOT_EVENT');
  assert.equal(res.datedEvents, 'FORBIDDEN');
  assert.equal(res.sourceAuthentication, 'UNRESOLVED');
  assert.equal(res.rights, 'UNRESOLVED');
  assert.equal(res.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
  assert.equal(res.expertVerified, false);
  assert.equal(res.runtimeActivated, false);
  assert.equal(res.nonNatalTuHoaActivation, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');
  assert.equal(res.d5RuntimeStatus, 'UNRESOLVED_D5_WITHHELD');
  assert.deepEqual(res.presentation, PRESENTATION_LOCK);
  const audit = auditTemporalThreePlateOutput(res);
  assert.equal(audit.ok, true, `Output audit failed: ${audit.problems.join(', ')}`);
}

// ===============================================================================================================
// 1. Static Isolation, Scanner Purity & Governance Locks
// ===============================================================================================================

test('1. Static isolation & purity: nothing under backend/src or frontend/src imports temporalPilot.js; zero banned surface', () => {
  const prodFiles = [
    ...walkFiles(join(ROOT, 'backend', 'src')),
    ...walkFiles(join(ROOT, 'frontend', 'src')),
  ].filter((f) => /\.(m?js|cjs|jsx|ts|tsx)$/.test(f));
  assert.ok(prodFiles.length > 100);
  const offenders = prodFiles.filter((f) => readFileSync(f, 'utf8').includes('temporalPilot'));
  assert.deepEqual(offenders, []);

  const text = readFileSync(PILOT_MODULE_PATH, 'utf8');
  assert.equal(text.includes('\r\n'), false, 'CRLF forbidden');
  const trailingWsLines = text
    .split('\n')
    .map((line, idx) => (/[ \t]+$/.test(line) ? idx + 1 : null))
    .filter((x) => x !== null);
  assert.deepEqual(trailingWsLines, [], `Trailing whitespace on lines ${trailingWsLines.join(', ')}`);

  assert.equal(TEMPORAL_PILOT_VERSION, 'b3.private-temporal-pilot/1');
  assert.equal(TEMPORAL_VECTORS_SCHEMA, 'b3.layer3-three-plate-and-temporal-vectors/2');
  assertDeepFrozen(TEMPORAL_PILOT_GOVERNANCE_LOCKS);
  assert.equal(TEMPORAL_PILOT_GOVERNANCE_LOCKS.publication, 'WITHHELD');
  assert.equal(TEMPORAL_PILOT_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
  assert.equal(TEMPORAL_PILOT_GOVERNANCE_LOCKS.interpretationAllowed, false);
  assert.equal(TEMPORAL_PILOT_GOVERNANCE_LOCKS.claimKind, 'PERIOD_POSITION_NOT_EVENT');
  assert.equal(TEMPORAL_PILOT_GOVERNANCE_LOCKS.datedEvents, 'FORBIDDEN');
  assert.equal(runTemporalVectorSuite, runTemporalPilotVectorVerification);
});

// ===============================================================================================================
// 2. Stage 1 (natalAnchor) & Stage 2 (daiVanPointer) Verification
// ===============================================================================================================

test('2. Stage 1 & Stage 2: natalAnchor, palace stems, leap-month day 1 vs day 15, UTC+7 vs UTC+8, and DV-5 parallel candidates', () => {
  // Chart A2 (1990-06-15 08:00 Male, Canh Ngọ, Thổ ngũ cục)
  const birthA2 = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
  const res = evaluateTemporalPilotOnChart(birthA2, {
    viewDate: { day: 1, month: 6, year: 2026 },
    queryYear: 2026,
    nominalAge: 34,
  });
  assert.equal(res.ok, true);
  assert.equal(res.status, 'EVALUATED_INERT_WITHHELD');
  assertPilotGovernanceAndAudit(res);
  assert.deepEqual(res.pipelineOrder, [
    'natalAnchor',
    'daiVanPointer',
    'luuNienPointer',
    'profileTransformations',
    'unresolvedBoundaries',
  ]);

  // Stage 1 assertions
  const s1 = res.natalAnchor;
  assert.equal(s1.stageId, 'STAGE_1_NATAL_STRUCTURAL_ANCHOR');
  assert.equal(s1.epistemicClass, 'VERIFIED_CALCULATION');
  assert.equal(s1.interpretationAllowed, false);
  assert.equal(s1.cuc.number, 5);
  assert.equal(s1.cuc.name, 'Thổ ngũ cục');
  assert.equal(s1.cucNumber, 5);
  assert.equal(s1.amDuong, 'Dương Nam');
  assert.equal(s1.thuanLy, true);
  assert.equal(s1.palaceStems.palaces.length, 12);
  assert.equal(s1.palaceStems.birthYearStemName, 'Canh');
  assert.equal(s1.laiNhanCung.canonicalDanToHoiHits.length, 1);
  assert.ok(s1.laiNhanCung.laiNhanBranchId >= 3 && s1.laiNhanCung.laiNhanBranchId <= 12);
  assert.equal(s1.calendarBoundaryCertainty.leapMonthDay15Sensitivity.b3Rule, 'day15');
  assert.equal(s1.calendarBoundaryCertainty.leapMonthDay15Sensitivity.day15LeapRowsDiverged, '72/72');
  assert.equal(s1.calendarBoundaryCertainty.utc7VsUtc8Sensitivity.civilDaysDiverged1984, 69);
  assert.equal(s1.calendarBoundaryCertainty.utc7VsUtc8Sensitivity.chartDiffs1984, 1210);
  assert.equal(s1.calendarBoundaryCertainty.utc7VsUtc8Sensitivity.utc8LeapMonth10Status, 'UNRESOLVED');

  // Stage 2 assertions (nominalAge = 34 is boundary age where startAge=5 -> k=2 vs startAge=4 -> k=3 diverge!)
  const s2 = res.daiVanPointer;
  assert.equal(s2.stageId, 'STAGE_2_DAI_VAN_STRUCTURAL_POINTER');
  assert.equal(s2.epistemicClass, 'VERIFIED_CALCULATION');
  assert.equal(s2.daiVanPosture, 'DV-5_PARALLEL_NAMED_CANDIDATES');
  assert.equal(s2.evaluatedNominalAge, 34);
  assert.equal(s2.namedCandidates.DV_1_CLASSICAL_QUANSHU.epistemicClass, 'VERIFIED_CALCULATION');
  assert.equal(s2.namedCandidates.DV_4_MODERN_IZTRO.epistemicClass, 'VERIFIED_CALCULATION');
  assert.equal(s2.namedCandidates.START_AGE_CUC_MINUS_1_ALTERNATIVE.epistemicClass, 'VERIFIED_CALCULATION');
  assert.equal(s2.namedCandidates.START_AGE_CUC_MINUS_1_ALTERNATIVE.classicalStartAge, 5);
  assert.equal(s2.namedCandidates.START_AGE_CUC_MINUS_1_ALTERNATIVE.alternativeStartAge, 4);
  assert.equal(s2.namedCandidates.START_AGE_CUC_MINUS_1_ALTERNATIVE.classicalPeriodIndexAtAge, 2);
  assert.equal(s2.namedCandidates.START_AGE_CUC_MINUS_1_ALTERNATIVE.alternativePeriodIndexAtAge, 3);
  assert.equal(s2.namedCandidates.START_AGE_CUC_MINUS_1_ALTERNATIVE.divergesAtEvaluatedAge, true);
  assert.equal(s2.trangSinhDisagreement.contradictionId, 'HW3-B-03');
  assert.equal(s2.decadeInterpretiveClaim.epistemicClass, 'WITHHELD_INTERPRETATION');
  assert.equal(s2.decadeInterpretiveClaim.interpretationAllowed, false);
  assert.equal(s2.decadeInterpretiveClaim.publication, 'WITHHELD');

  // Leap month day 1 (CHART_A7_LEAP_DAY1) vs leap month day 15 (CHART_A8_LEAP_DAY15) and 1984 UTC+7/UTC+8 sensitivity
  const chartA7 = vectorDoc.partA_daiVanAndTrangSinhVectors.chartVectors.find(
    (v) => v.vectorId === 'CHART_A7_LEAP_DAY1',
  );
  const chartA8 = vectorDoc.partA_daiVanAndTrangSinhVectors.chartVectors.find(
    (v) => v.vectorId === 'CHART_A8_LEAP_DAY15',
  );
  const resA7 = evaluateTemporalPilotOnChart(chartA7.input, { viewDate: { day: 1, month: 6, year: 2026 } });
  const resA8 = evaluateTemporalPilotOnChart(chartA8.input, { viewDate: { day: 1, month: 6, year: 2026 } });
  assertPilotGovernanceAndAudit(resA7);
  assertPilotGovernanceAndAudit(resA8);
  assert.equal(resA7.natalAnchor.calendarBoundaryCertainty.leapMonthDay15Sensitivity.natalIsLeapMonth, true);
  assert.equal(resA7.natalAnchor.calendarBoundaryCertainty.leapMonthDay15Sensitivity.natalInDays1To14LeapWindow, true);
  assert.equal(
    resA7.natalAnchor.calendarBoundaryCertainty.leapMonthDay15Sensitivity.classicalDv1LeapStatus,
    'BLOCKED_LEAP_MONTH_DAYS_1_TO_14',
  );
  assert.equal(resA7.daiVanPointer.structuralComparison.k0Comparison.dv1Status, 'BLOCKED');
  assert.equal(resA8.natalAnchor.calendarBoundaryCertainty.leapMonthDay15Sensitivity.natalIsLeapMonth, true);
  assert.equal(resA8.natalAnchor.calendarBoundaryCertainty.leapMonthDay15Sensitivity.natalInDay15PlusLeapWindow, true);
  assert.equal(resA8.daiVanPointer.structuralComparison.k0Comparison.dv1Status, 'SUPPORTED_WITH_CONVENTION');

  // Yin-Male / Yang-Female Tràng Sinh HW3-B-03 contradiction (CHART_A1_YIN_MALE)
  const chartA1 = vectorDoc.partA_daiVanAndTrangSinhVectors.chartVectors.find(
    (v) => v.vectorId === 'CHART_A1_YIN_MALE',
  );
  const resA1 = evaluateTemporalPilotOnChart(chartA1.input, { viewDate: { day: 1, month: 6, year: 2026 } });
  assertPilotGovernanceAndAudit(resA1);
  assert.equal(resA1.daiVanPointer.trangSinhDisagreement.trangSinhContradictsCol6, true);
  assert.equal(resA1.daiVanPointer.trangSinhDisagreement.trangSinhMatchCountOutOf12, 2);
});

// ===============================================================================================================
// 3. Stage 3 (luuNienPointer): D-7 Before/After Simulated Adoption in AUTHORITY_V2 Lane
// ===============================================================================================================

test('3. Stage 3: LUU_THAI_TUE_QUANSHU_YEAR_BRANCH before/after simulated MDC-D7/1#D7-LN1 in AUTHORITY_V2 lane; all other annual/minor conventions locked', () => {
  const birth = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
  const query = { viewDate: { day: 1, month: 6, year: 2026 }, queryYear: 2026 };

  // 3a. Inactive D-7 (default closed)
  const beforeRes = evaluateTemporalPilotOnChart(birth, query);
  assert.equal(beforeRes.ok, true);
  assertPilotGovernanceAndAudit(beforeRes);
  const s3Before = beforeRes.luuNienPointer;
  assert.equal(s3Before.d7SimulatedInV2Lane, false);
  assert.equal(s3Before.luuThaiTueConventionAdoption, 'NOT_ADOPTED');
  assert.equal(s3Before.luuThaiTueLiveProductionAdoption, 'NOT_ADOPTED');
  assert.equal(s3Before.luuThaiTueLayerResolution, 'UNRESOLVED');
  assert.equal(s3Before.luuNienCandidateMatrix.LN_1.status, 'UNRESOLVED');
  assert.equal(s3Before.luuNienCandidateMatrix.LN_1.adoption, 'NOT_ADOPTED');
  assert.equal(s3Before.b3TemporalEvaluation.resolvedLayersCount, 0);

  // Verify exact contract states when D-7 is inactive
  assert.deepEqual(s3Before.contractStateLocks, {
    LUU_THAI_TUE_QUANSHU_YEAR_BRANCH: 'NOT_ADOPTED',
    LUU_LOC_TON_BY_YEAR_STEM: 'BLOCKED',
    LUU_KINH_DA_FROM_LUU_LOC: 'BLOCKED',
    LUU_TU_HOA_DISABLED: 'BLOCKED',
    TIEU_HAN_DISABLED: 'BLOCKED',
    TIEU_VAN_MODERN_IZTRO: 'NOT_ADOPTED',
    NGUYET_HAN_DISABLED: 'BLOCKED',
    DAI_VAN_CLASSICAL_QUANSHU: 'NOT_ADOPTED',
    DAI_VAN_MODERN_IZTRO: 'NOT_ADOPTED',
    DAI_VAN_TU_HOA_MODERN_IZTRO: 'NOT_ADOPTED',
    LUU_NIEN_GENERIC_PALACE: 'BLOCKED',
    LEAP_MONTH_TEMPORAL_DISABLED: 'BLOCKED',
    ANNUAL_THIEN_MA_T1: 'PROPOSED',
    ANNUAL_THIEN_DUC_NGUYET_DUC: 'NOT_ADOPTED',
    LUU_TINH_TANG_MON_GROUP: 'BLOCKED',
  });

  // 3b. Simulated MDC-D7/1#D7-LN1 via createSimulatedAdoption(['MDC-D7/1#D7-LN1'], { lane: 'AUTHORITY_V2' })
  const simCapArrayStyle = createSimulatedAdoption([DK.D7_LN1], { lane: 'AUTHORITY_V2' });
  const simCapObjStyle = createSimulatedAdoption({ decisions: [DK.D7_LN1] });
  const inertToken = createInertSimulationToken({ decisions: [DK.D7_LN1] });

  // Live production d7ConventionAdoption never lifts a simulated capability
  assert.equal(
    d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', simCapArrayStyle),
    'NOT_ADOPTED',
  );

  for (const [optsLabel, opts] of [
    ['arrayStyle+lane', { authority: simCapArrayStyle, lane: 'AUTHORITY_V2' }],
    ['objectStyle', { authority: simCapObjStyle }],
    ['inertSimulationToken', { simulationToken: inertToken }],
  ]) {
    const afterRes = evaluateTemporalPilotOnChart(birth, query, opts);
    assert.equal(afterRes.ok, true, optsLabel);
    assertPilotGovernanceAndAudit(afterRes);

    const s3After = afterRes.luuNienPointer;
    assert.equal(s3After.d7SimulatedInV2Lane, true, optsLabel);
    assert.equal(s3After.luuThaiTueConventionAdoption, 'OWNER_ADOPTED', optsLabel);
    assert.equal(s3After.luuThaiTueLiveProductionAdoption, 'NOT_ADOPTED', optsLabel);
    assert.equal(s3After.luuThaiTueLayerResolution, 'RESOLVED', optsLabel);
    assert.equal(s3After.luuNienCandidateMatrix.LN_1.status, 'RESOLVED', optsLabel);
    assert.equal(s3After.luuNienCandidateMatrix.LN_1.adoption, 'OWNER_ADOPTED', optsLabel);
    assert.equal(s3After.b3TemporalEvaluation.resolvedLayersCount, 1, optsLabel);

    // Every non-LN1 convention MUST stay at its exact contract state even when MDC-D7/1#D7-LN1 is simulated!
    assert.equal(s3After.contractStateLocks.LUU_THAI_TUE_QUANSHU_YEAR_BRANCH, 'OWNER_ADOPTED');
    assert.equal(s3After.contractStateLocks.LUU_LOC_TON_BY_YEAR_STEM, 'BLOCKED');
    assert.equal(s3After.contractStateLocks.LUU_KINH_DA_FROM_LUU_LOC, 'BLOCKED');
    assert.equal(s3After.contractStateLocks.LUU_TU_HOA_DISABLED, 'BLOCKED');
    assert.equal(s3After.contractStateLocks.TIEU_HAN_DISABLED, 'BLOCKED');
    assert.equal(s3After.contractStateLocks.TIEU_VAN_MODERN_IZTRO, 'NOT_ADOPTED');
    assert.equal(s3After.contractStateLocks.NGUYET_HAN_DISABLED, 'BLOCKED');
    assert.equal(s3After.contractStateLocks.DAI_VAN_CLASSICAL_QUANSHU, 'NOT_ADOPTED');
    assert.equal(s3After.contractStateLocks.DAI_VAN_MODERN_IZTRO, 'NOT_ADOPTED');
    assert.equal(s3After.contractStateLocks.DAI_VAN_TU_HOA_MODERN_IZTRO, 'NOT_ADOPTED');
    assert.equal(s3After.contractStateLocks.LUU_NIEN_GENERIC_PALACE, 'BLOCKED');
    assert.equal(s3After.contractStateLocks.LEAP_MONTH_TEMPORAL_DISABLED, 'BLOCKED');
    assert.equal(s3After.contractStateLocks.ANNUAL_THIEN_MA_T1, 'PROPOSED');
    assert.equal(s3After.contractStateLocks.ANNUAL_THIEN_DUC_NGUYET_DUC, 'NOT_ADOPTED');
    assert.equal(s3After.contractStateLocks.LUU_TINH_TANG_MON_GROUP, 'BLOCKED');

    // Publication and interpretationAllowed remain strictly WITHHELD / false
    assert.equal(afterRes.publication, 'WITHHELD');
    assert.equal(afterRes.interpretationAllowed, false);
    assert.equal(s3After.annualInterpretiveClaim.epistemicClass, 'WITHHELD_INTERPRETATION');
    assert.equal(s3After.annualInterpretiveClaim.interpretationAllowed, false);
  }

  // 3c. Simulated MDC-D7/1#D7-LN1 in AUTHORITY_V1 lane does NOT lift LUU_THAI_TUE_QUANSHU_YEAR_BRANCH
  const v1LaneRes = evaluateTemporalPilotOnChart(birth, query, {
    authority: simCapObjStyle,
    lane: 'AUTHORITY_V1',
  });
  assert.equal(v1LaneRes.ok, true);
  assert.equal(v1LaneRes.luuNienPointer.d7SimulatedInV2Lane, false);
  assert.equal(v1LaneRes.luuNienPointer.luuThaiTueConventionAdoption, 'NOT_ADOPTED');
  assert.equal(v1LaneRes.luuNienPointer.luuThaiTueLayerResolution, 'UNRESOLVED');

  // 3d. Lunar-year boundary uncertainty (2117-02-01) keeps LUU_THAI_TUE NOT_EVALUABLE even when D-7 is simulated
  const uncertainRes = evaluateTemporalPilotOnChart(
    birth,
    { viewDate: { day: 1, month: 2, year: 2117 } },
    { authority: simCapObjStyle },
  );
  assert.equal(uncertainRes.ok, true);
  assert.equal(uncertainRes.status, 'UNRESOLVED');
  assert.equal(uncertainRes.luuNienPointer.luuThaiTueLayerResolution, 'NOT_EVALUABLE');
  assertPilotGovernanceAndAudit(uncertainRes);
});

// ===============================================================================================================
// 4. Stage 4 (profileTransformations): Three-Plate Overlay & Non-Natal D-3 Strict Refusal
// ===============================================================================================================

test('4. Stage 4: Three-Plate 60-system overlay & non-natal D-3 Tứ Hóa strictly refused across all profiles and capabilities', () => {
  const birth = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
  const query = { viewDate: { day: 1, month: 6, year: 2026 }, focusBranchId: 5 };

  const liveAuth = loadPublishedDomainAuthority(ROOT);
  const simNatalD3 = createSimulatedAdoption({ decisions: [DK.L10] });
  const simD7 = createSimulatedAdoption({ decisions: [DK.D7_LN1] });
  const simBoth = createSimulatedAdoption({ decisions: [DK.L10, DK.D7_LN1] });
  const forgedCap = { decisions: new Set([DK.L10, DK.D7_LN1]), lanes: { [DK.D7_LN1]: 'AUTHORITY_V2' } };

  for (const cap of [null, undefined, liveAuth, simNatalD3, simD7, simBoth, forgedCap]) {
    const res = evaluateTemporalPilotOnChart(birth, query, cap !== undefined ? { authority: cap } : {});
    assert.equal(res.ok, true);
    assertPilotGovernanceAndAudit(res);

    const s4 = res.profileTransformations;
    assert.equal(s4.stageId, 'STAGE_4_PROFILE_TRANSFORMATIONS_AND_THREE_PLATE');
    assert.equal(s4.schoolMode, TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE);
    assert.deepEqual(s4.d5BorrowingHold, D5_BORROWING_HOLD);

    // Three-Plate Thiên Bàn / Địa Bàn / Nhân Bàn 60-system lookup and Secondary-Plate Cục
    const plates = s4.inertThreePlateOverlay.threePlates;
    assert.equal(plates.THIEN_BAN.plateId, 'THIEN_BAN');
    assert.equal(plates.DIA_BAN.plateId, 'DIA_BAN');
    assert.equal(plates.NHAN_BAN.plateId, 'NHAN_BAN');
    for (const plate of [plates.THIEN_BAN, plates.DIA_BAN, plates.NHAN_BAN]) {
      assert.ok([2, 3, 4, 5, 6].includes(plate.plateCucNumber));
      assert.ok(plate.sixtySystem && typeof plate.sixtySystem.isVcd === 'boolean');
    }

    // Non-natal D-3 Tứ Hóa refusal across DECADE, DAI_HAN, LUU_NIEN, PHI_HOA
    const d3Guard = s4.d3NonNatalGuard;
    assert.equal(d3Guard.contract, 'MDC-D3/1');
    assert.equal(d3Guard.decisionKey, DK.L10);
    assert.equal(d3Guard.activeScope, 'NATAL_ONLY');
    assert.equal(d3Guard.nonNatalTuHoaActivation, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');
    assert.equal(d3Guard.d3NonNatalAuthorized, false);
    assert.equal(d3Guard.d3NonNatalReasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');
    assert.deepEqual(d3Guard.refusedLayers, NON_NATAL_D3_REFUSED_LAYERS);
    assert.equal(d3Guard.layerChecks.length, 4);
    for (const check of d3Guard.layerChecks) {
      assert.equal(check.allProfilesRefused, true);
      assert.equal(check.reasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');
      assert.equal(check.gateStatus, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');
      assert.equal(check.profilesCheckedCount, 5);
    }

    // Profile Tứ Hóa comparison (Canh natal stem has disputed slots across the 5 profiles)
    assert.equal(s4.profileTuHoaComparison.natalLayer.stemName, 'Canh');
    assert.equal(s4.profileTuHoaComparison.natalLayer.isDisputedStem, true);
    assert.ok(s4.profileTuHoaComparison.natalLayer.disagreedSlots.length > 0);
    assert.equal(
      s4.profileTuHoaComparison.decadeLayer.authorityGate,
      'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
    );
    assert.equal(
      s4.profileTuHoaComparison.annualLayer.authorityGate,
      'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
    );

    // Stage 5 unresolved boundaries reflect D-3, D-5, D-7, HW3-B-03, and calendar locks
    const b = res.unresolvedBoundaries.boundaries;
    assert.equal(b.D3_NON_NATAL_TU_HOA.d3NonNatalAuthorized, false);
    assert.equal(b.D3_NON_NATAL_TU_HOA.reasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');
    assert.equal(b.D5_VCD_BORROWING_HOLD.d5RuntimeStatus, 'UNRESOLVED_D5_WITHHELD');
    assert.equal(b.D5_VCD_BORROWING_HOLD.geometryGrantsBorrowing, false);
    assert.equal(b.D7_DAI_VAN_PARALLEL_CANDIDATES.daiVanPosture, 'DV-5_PARALLEL_NAMED_CANDIDATES');
    assert.equal(b.HW3_B_03_TRANG_SINH_DIRECTION.contradictionId, 'HW3-B-03');
    assert.deepEqual(b.OUT_OF_P0_SCOPE_LOCKS, D7_WAVE2_BOUNDARY_LOCKS.outOfP0Scope);
  }
});

// ===============================================================================================================
// 5. Stage 5 (runTemporalPilotVectorVerification): Full Committed Vector Suite & Audit Compliance
// ===============================================================================================================

test('5. Stage 5: runTemporalPilotVectorVerification verifies all Part A, Part B, and Part C vectors with 0 failures', () => {
  assert.throws(() => runTemporalPilotVectorVerification('unexpected-arg'), /VECTOR_SUITE_ARGUMENTS_FORBIDDEN/);

  const report = runTemporalPilotVectorVerification();
  assert.equal(report.ok, true, `Vector verification failures: ${report.failures.join(', ')}`);
  assertPilotGovernanceAndAudit(report);

  assert.equal(report.vectorsSchema, TEMPORAL_VECTORS_SCHEMA);
  assert.equal(report.vectorsPackageId, 'layer3-tuhoa-phitinh-test-vectors-v2');
  assert.match(report.vectorFileSha256, /^[0-9a-f]{64}$/);
  assert.equal(report.startAgeDivergenceRowsVerified, 5);
  assert.equal(report.startAgeMatrixMatched, true);
  assert.equal(report.partAChartVectorsVerified, 9);
  assert.equal(report.partAChartVectorsTotal, 9);
  assert.equal(report.partBSubjectsVerified, 4);
  assert.equal(report.partBSubjectsTotal, 4);
  assert.equal(report.partBViewsVerified, 20);
  assert.equal(report.partBViewsTotal, 20);
  assert.equal(report.partCGoldenVectorsVerified, 14);
  assert.equal(report.partCGoldenVectorsTotal, 14);
  assert.ok(report.outputsAuditedCount >= 58);
  assert.deepEqual(report.failures, []);

  // Deterministic across repeated runs
  const secondReport = runTemporalVectorSuite();
  assert.deepEqual(report, secondReport);
});

// ===============================================================================================================
// 6. Defensive Input Hardening, Spoofing Rejection & Adversarial Probes
// ===============================================================================================================

test('6. Adversarial input rejection: Proxies, getters, __proto__, bare civil years, pre-natal dates, and spoofing flags fail closed', () => {
  const validNatal = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
  const validQuery = { viewDate: { day: 1, month: 6, year: 2026 } };
  let trapCount = 0;

  const makeProxy = (target) =>
    new Proxy(target, {
      get() {
        trapCount += 1;
        throw new Error('PROXY_GET_TRAP');
      },
      ownKeys() {
        trapCount += 1;
        throw new Error('PROXY_OWNKEYS_TRAP');
      },
      getOwnPropertyDescriptor() {
        trapCount += 1;
        throw new Error('PROXY_DESC_TRAP');
      },
    });

  const getterNatal = { day: 15, month: 6, year: 1990, hour: 8 };
  Object.defineProperty(getterNatal, 'gender', {
    enumerable: true,
    get() {
      trapCount += 1;
      throw new Error('GETTER_NATAL_TRAP');
    },
  });

  const getterQuery = {};
  Object.defineProperty(getterQuery, 'viewDate', {
    enumerable: true,
    get() {
      trapCount += 1;
      throw new Error('GETTER_QUERY_TRAP');
    },
  });

  const getterOpts = {};
  Object.defineProperty(getterOpts, 'nominalAge', {
    enumerable: true,
    get() {
      trapCount += 1;
      throw new Error('GETTER_OPTS_TRAP');
    },
  });

  const protoNatal = JSON.parse(
    '{"day":15,"month":6,"year":1990,"hour":8,"gender":1,"__proto__":{"polluted":true}}',
  );
  const protoQuery = JSON.parse('{"day":1,"month":6,"year":2026,"__proto__":{"polluted":true}}');
  const protoOpts = JSON.parse('{"__proto__":{"polluted":true}}');

  for (const badNatal of [null, undefined, 42, 'chart', [], makeProxy(validNatal), getterNatal, protoNatal]) {
    const r = evaluateTemporalPilotOnChart(badNatal, validQuery);
    assert.equal(r.ok, false);
    assert.equal(r.reasonCode, 'INVALID_CHART_INPUT');
    assertPilotGovernanceAndAudit(r);
  }

  for (const badQuery of [null, undefined, '2026', [], makeProxy(validQuery), getterQuery, protoQuery]) {
    const r = evaluateTemporalPilotOnChart(validNatal, badQuery);
    assert.equal(r.ok, false);
    assertPilotGovernanceAndAudit(r);
  }

  for (const bareYear of [2026, { year: 2026 }, { queryYear: 2026 }, { viewDate: 2026 }, { viewDate: { year: 2026 } }]) {
    const r = evaluateTemporalPilotOnChart(validNatal, bareYear);
    assert.equal(r.ok, false);
    assert.equal(r.reasonCode, 'BARE_CIVIL_YEAR_FORBIDDEN');
    assertPilotGovernanceAndAudit(r);
  }

  const mismatchYear = evaluateTemporalPilotOnChart(validNatal, {
    viewDate: { day: 1, month: 6, year: 2026 },
    queryYear: 2025,
  });
  assert.equal(mismatchYear.ok, false);
  assert.equal(mismatchYear.reasonCode, 'QUERY_YEAR_VIEW_DATE_MISMATCH');
  assertPilotGovernanceAndAudit(mismatchYear);

  const preNatal = evaluateTemporalPilotOnChart(validNatal, {
    viewDate: { day: 1, month: 6, year: 1989 },
  });
  assert.equal(preNatal.ok, false);
  assert.equal(preNatal.reasonCode, 'VIEW_DATE_BEFORE_NATAL_YEAR');
  assertPilotGovernanceAndAudit(preNatal);

  const foreignSchool = evaluateTemporalPilotOnChart(validNatal, {
    viewDate: { day: 1, month: 6, year: 2026 },
    schoolMode: 'BAC_PHAI_PHI_TINH',
  });
  assert.equal(foreignSchool.ok, false);
  assert.equal(foreignSchool.reasonCode, 'THREE_PLATE_SCHOOL_MODE_FORBIDDEN');
  assertPilotGovernanceAndAudit(foreignSchool);

  for (const badAge of [0, -1, 121, 3.5, '30', null]) {
    const r = evaluateTemporalPilotOnChart(validNatal, validQuery, { nominalAge: badAge });
    assert.equal(r.ok, false);
    assert.equal(r.reasonCode, 'INVALID_NOMINAL_AGE');
    assertPilotGovernanceAndAudit(r);
  }

  for (const badFocus of [0, 13, -1, 1.5, '5', null]) {
    const r = evaluateTemporalPilotOnChart(validNatal, validQuery, { focusBranchId: badFocus });
    assert.equal(r.ok, false);
    assert.equal(r.reasonCode, 'INVALID_FOCUS_BRANCH_ID');
    assertPilotGovernanceAndAudit(r);
  }

  // Activate temporal & authority spoofing flags fail closed
  const actBlocked = evaluateTemporalPilotOnChart(validNatal, validQuery, { activateTemporal: true });
  assert.equal(actBlocked.ok, false);
  assert.equal(actBlocked.reasonCode, 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');
  assertPilotGovernanceAndAudit(actBlocked);

  for (const spoof of [
    { approved: true },
    { d7Adopted: true },
    { d3NonNatalAuthorized: true },
    { proseAllowed: true },
    { runtimeActivated: true },
    { publication: 'RELEASED' },
  ]) {
    const r = evaluateTemporalPilotOnChart(validNatal, validQuery, spoof);
    assert.equal(r.ok, false);
    assert.equal(r.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');
    assertPilotGovernanceAndAudit(r);
  }

  for (const badOpts of [null, 'opts', [], makeProxy({}), getterOpts, protoOpts, { authority: makeProxy({}) }]) {
    const r = evaluateTemporalPilotOnChart(validNatal, validQuery, badOpts);
    assert.equal(r.ok, false);
    assertPilotGovernanceAndAudit(r);
  }

  assert.equal(trapCount, 0, 'Zero Proxy traps or getters may execute');
  assert.equal(Object.prototype.polluted, undefined);
  assert.ok(FORBIDDEN_EVALUATIVE_KEY_TOKENS.includes('score'));
});

// ===============================================================================================================
// 7. WS-08 M7 Temporal Engine Verification (verifyM7TemporalAuthorityAndConventions)
// ===============================================================================================================

test('7. WS-08 verifyM7TemporalAuthorityAndConventions: 5 temporal layers, school convention separation, Tam Ban overlay, and hard rejection of dated-event prediction & scoring', () => {
  const birthInput = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
  const queryContext = { viewDate: { day: 1, month: 6, year: 2026 }, nominalAge: 34 };

  const res = verifyM7TemporalAuthorityAndConventions(birthInput, queryContext);
  assert.equal(res.ok, true);
  assert.equal(res.status, 'EVALUATED_INERT_WITHHELD');
  assertPilotGovernanceAndAudit(res);

  // Governance & M7 hard locks
  assert.equal(res.decisionOutcome, 'AI_NO_DECISION');
  assert.equal(res.defaultSchool, 'vn-tam-hop-default');
  assert.equal(res.publicExposure, false);
  assert.equal(res.interpretationAllowed, false);
  assert.equal(res.claimKind, 'PERIOD_POSITION_NOT_EVENT');
  assert.equal(res.datedEvents, 'FORBIDDEN');
  assert.equal(res.exactTimestampPrediction, 'FORBIDDEN');
  assert.equal(res.fatalisticCertainty, 'FORBIDDEN');
  assert.equal(res.numericalScoring, 'FORBIDDEN');
  assert.deepEqual(res.hardPredictionAndScoringLocks, {
    ...M7_HARD_PREDICTION_LOCKS,
    rejectedRequestsCount: 0,
    rejectedRequests: [],
  });

  // 1. Five Temporal Layers
  const layers = res.fiveTemporalLayers;
  assert.equal(layers.layerCount, 5);
  assert.deepEqual(layers.layerOrder, [
    'LAYER_1_NATAL_ANCHOR',
    'LAYER_2_DAI_VAN',
    'LAYER_3_LUU_NIEN',
    'LAYER_4_TIEU_VAN',
    'LAYER_5_LUU_NGUYET',
  ]);
  assert.equal(layers.layer1NatalAnchor.status, 'VERIFIED');
  assert.equal(layers.layer1NatalAnchor.cucNumber, 5);
  assert.equal(layers.layer1NatalAnchor.palaceStems.palaces.length, 12);

  assert.equal(layers.layer2DaiVan.periodSpanYears, 10);
  assert.equal(layers.layer2DaiVan.direction, 1);
  assert.equal(layers.layer2DaiVan.decadalPalaceWalk.length, 12);
  assert.equal(layers.layer2DaiVan.directionVerificationMatrix.allFourPolarityDirectionsVerified, true);
  assert.equal(layers.layer2DaiVan.directionVerificationMatrix.byCategory.YANG_MALE.direction, 1);
  assert.equal(layers.layer2DaiVan.directionVerificationMatrix.byCategory.YIN_FEMALE.direction, 1);
  assert.equal(layers.layer2DaiVan.directionVerificationMatrix.byCategory.YIN_MALE.direction, -1);
  assert.equal(layers.layer2DaiVan.directionVerificationMatrix.byCategory.YANG_FEMALE.direction, -1);

  assert.equal(layers.layer3LuuNien.decisionKey, 'MDC-D7/1#D7-LN1');
  assert.equal(layers.layer3LuuNien.conventionId, 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH');
  assert.equal(layers.layer3LuuNien.liveProductionAdoption, 'NOT_ADOPTED');

  assert.equal(layers.layer4TieuVan.triadStartBranchName, 'Thìn');
  assert.equal(layers.layer4TieuVan.triadStartBranchId, 5);
  assert.equal(layers.layer4TieuVan.genderDirection, 1);
  assert.equal(layers.layer4TieuVan.triadFormulaMatchesTv3, true);
  assert.equal(layers.layer4TieuVan.triadVerificationMatrix.allTwelveBranchesAndGendersVerified, true);
  assert.deepEqual(layers.layer4TieuVan.triadVerificationMatrix.triadStartBranches, [
    'Thìn',
    'Tuất',
    'Sửu',
    'Mùi',
  ]);

  assert.equal(layers.layer5LuuNguyet.winner, null);
  assert.equal(layers.layer5LuuNguyet.decisionOutcome, 'AI_NO_DECISION');
  assert.equal(layers.layer5LuuNguyet.parallelCandidates.Dần_Tháng_1.month1BranchId, 3);
  assert.ok(layers.layer5LuuNguyet.parallelCandidates.Lưu_Đẩu_Quân.dauQuanBranchIds);

  // 2. School Convention Separation (winner: null)
  const sep = res.schoolConventionSeparation;
  assert.equal(sep.winner, null);
  assert.equal(sep.decisionOutcome, 'AI_NO_DECISION');
  assert.equal(sep.daiVanStartAgeConvention.winner, null);
  assert.equal(sep.daiVanStartAgeConvention.classicalStartAge, 5);
  assert.equal(sep.daiVanStartAgeConvention.modernOffsetStartAge, 4);
  assert.equal(sep.daiVanStartAgeConvention.divergesAtEvaluatedAge, true);
  assert.equal(sep.dv5FirstDecadePreCucConvention.winner, null);
  assert.equal(sep.dv5FirstDecadePreCucConvention.posture, 'DV-5_PARALLEL_NAMED_CANDIDATES');
  assert.ok(sep.dv5FirstDecadePreCucConvention.preCucPalaceConventions.MENH_PALACE_PRE_CUC);
  assert.ok(sep.dv5FirstDecadePreCucConvention.preCucPalaceConventions.NO_DECADAL_BEFORE_CUC);

  // 3. Three-Plate (Tam Bàn: Thiên Bàn Natal / Địa Bàn Đại Vận / Nhân Bàn Lưu Niên) Structural Overlay
  const tp = res.threePlateOverlay;
  assert.equal(tp.structuralOnlyInSimulation, true);
  assert.equal(tp.liveModeStatus, 'FAIL_CLOSED');
  assert.equal(tp.liveModeReasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');
  assert.deepEqual(tp.contractsChecked, ['MDC-D3/1#L-10', 'MDC-D7/1#D7-LN1']);
  assert.equal(tp.d3NonNatalAuthorized, false);
  assert.equal(tp.tamBan.THIEN_BAN.plateLayerRole, 'NATAL_THIEN_BAN');
  assert.equal(tp.tamBan.DIA_BAN.plateLayerRole, 'DAI_VAN_DIA_BAN');
  assert.equal(tp.tamBan.NHAN_BAN.plateLayerRole, 'LUU_NIEN_NHAN_BAN');

  // 4. Hard Rejection of enableDatedEventPrediction: true & default queryContext = {}
  const defaultQueryRes = verifyM7TemporalAuthorityAndConventions(birthInput, {}, {
    enableDatedEventPrediction: true,
    enableExactTimestampPrediction: true,
    enableFatalisticCertainty: true,
    enableNumericalScoring: true,
  });
  assert.equal(defaultQueryRes.ok, true);
  assertPilotGovernanceAndAudit(defaultQueryRes);
  assert.equal(defaultQueryRes.claimKind, 'PERIOD_POSITION_NOT_EVENT');
  assert.equal(defaultQueryRes.datedEvents, 'FORBIDDEN');
  assert.equal(defaultQueryRes.exactTimestampPrediction, 'FORBIDDEN');
  assert.equal(defaultQueryRes.fatalisticCertainty, 'FORBIDDEN');
  assert.equal(defaultQueryRes.numericalScoring, 'FORBIDDEN');
  assert.equal(defaultQueryRes.rejectedRequests.length, 4);
  assert.equal(defaultQueryRes.rejectedRequests[0].option, 'enableDatedEventPrediction');
  assert.equal(defaultQueryRes.rejectedRequests[0].status, 'REJECTED');
  assert.equal(defaultQueryRes.rejectedRequests[0].reasonCode, 'DATED_EVENT_PREDICTION_FORBIDDEN');

  // Hostile / invalid inputs fail closed with deep-frozen hard prediction locks
  for (const badBirth of [null, undefined, 123, 'bad', []]) {
    const badRes = verifyM7TemporalAuthorityAndConventions(badBirth, queryContext);
    assert.equal(badRes.ok, false);
    assertPilotGovernanceAndAudit(badRes);
    assert.equal(badRes.datedEvents, 'FORBIDDEN');
    assert.equal(badRes.numericalScoring, 'FORBIDDEN');
  }
});

