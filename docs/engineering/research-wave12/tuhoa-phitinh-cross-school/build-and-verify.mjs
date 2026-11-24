#!/usr/bin/env node
// Deterministic builder and --check verifier for the Wave-12 Cross-School Tứ Hóa & Phi Tinh artifact.
// Usage:
//   node docs/engineering/research-wave12/tuhoa-phitinh-cross-school/build-and-verify.mjs
//   node docs/engineering/research-wave12/tuhoa-phitinh-cross-school/build-and-verify.mjs --check
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { profileSetIdentity } from '../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { verifyRuntimeEngineProfile } from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { findForbiddenKeyViolations } from '../../../../backend/private/formationParity/comparativeBounds.js';
import { enumerateAll120LaiNhanStates } from '../../../../backend/private/phiTinh/palaceStemsAndLaiNhan.js';
import {
  ALL_CROSS_SCHOOL_PROFILE_IDS,
  B3_PINNED_PROFILE_IDS,
  COMPLETE_CROSS_SCHOOL_PROFILE_IDS,
  EXTENDED_COMPARATIVE_PROFILE_IDS,
  EXTENDED_TU_HOA_PROFILES,
  WAVE12_GOVERNANCE_LOCKS,
  WAVE12_TU_HOA_MATRIX_SCHEMA,
  compareChartTuHoaPlacementsAcrossProfiles,
  evaluateNatalVsTemporalBoundaryLock,
  evaluateWave12CrossSchoolTuHoaSuite,
  inspectCrossSchoolTuHoaStemMatrix,
} from '../../../../backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const ARTIFACT_PATH = path.join(__dirname, 'cross-school-tuhoa-matrix.v1.json');
const TU_HOA_MAP_PATH = path.join(REPO_ROOT, 'backend', 'src', 'data', 'tuHoaMap.json');
const PROFILES_V1_PATH = path.join(REPO_ROOT, 'backend', 'src', 'knowledge', 'tuHoa', 'profiles.v1.json');

const EXPECTED_TU_HOA_MAP_LF_SHA256 = '9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494';
const EXPECTED_PROFILE_SET_SHA256 = 'c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea';

function lfSha256(filePath) {
  const raw = readFileSync(filePath, 'utf8').replaceAll('\r\n', '\n');
  return createHash('sha256').update(raw, 'utf8').digest('hex');
}

function canonicalize(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalize);
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((k) => [k, canonicalize(value[k])]),
  );
}

function sha256Canonical(value) {
  return createHash('sha256').update(JSON.stringify(canonicalize(value)), 'utf8').digest('hex');
}

const CHART_FIXTURES = Object.freeze([
  { vectorId: 'W12-CHART-01-GIAP-UNANIMOUS', birth: { year: 1984, month: 6, day: 15, hour: 6, gender: 1 }, note: 'Giáp unanimous across all 10 profiles' },
  { vectorId: 'W12-CHART-02-AT-UNANIMOUS', birth: { year: 1985, month: 6, day: 15, hour: 6, gender: -1 }, note: 'Ất unanimous across all 10 profiles with W1 v2_f0066 L check' },
  { vectorId: 'W12-CHART-03-BINH-UNANIMOUS', birth: { year: 1986, month: 6, day: 15, hour: 6, gender: 1 }, note: 'Bính unanimous across all 10 profiles' },
  { vectorId: 'W12-CHART-04-DINH-UNANIMOUS', birth: { year: 1987, month: 6, day: 15, hour: 6, gender: -1 }, note: 'Đinh unanimous across all 10 profiles' },
  { vectorId: 'W12-CHART-05-MAU-EXTENDED-SPLIT', birth: { year: 1988, month: 6, day: 15, hour: 6, gender: 1 }, note: 'Mậu B3 unanimous vs Trung Châu Thái Dương Khoa split' },
  { vectorId: 'W12-CHART-06-KY-UNANIMOUS', birth: { year: 1989, month: 6, day: 15, hour: 6, gender: -1 }, note: 'Kỷ unanimous across all 10 profiles with W1 [己/巳] glyph check' },
  { vectorId: 'W12-CHART-07-CANH-SEPARATE-BRANCHES', birth: { year: 1990, month: 6, day: 1, hour: 0, gender: 1 }, note: 'Canh disputed Khoa/Kỵ across 4 complete permutations on separate branches' },
  { vectorId: 'W12-CHART-08-CANH-COLOCATED-CARRIERS', birth: { year: 1990, month: 6, day: 1, hour: 18, gender: 1 }, note: 'Canh Khoa carriers co-located on same branch; carrier dispute still preserved' },
  { vectorId: 'W12-CHART-09-TAN-SEPARATE-BRANCHES', birth: { year: 1991, month: 6, day: 1, hour: 0, gender: -1 }, note: 'Tân disputed Quyền + Lai Nhân [2,4] Sửu/Mão repeat collision' },
  { vectorId: 'W12-CHART-10-TAN-COLOCATED-CARRIERS', birth: { year: 1991, month: 6, day: 1, hour: 16, gender: -1 }, note: 'Tân Quyền carriers co-located on same branch; carrier dispute still preserved' },
  { vectorId: 'W12-CHART-11-NHAM-SEPARATE-BRANCHES', birth: { year: 1992, month: 6, day: 1, hour: 0, gender: 1 }, note: 'Nhâm disputed Khoa + Lai Nhân [1,3] Tí/Dần repeat collision' },
  { vectorId: 'W12-CHART-12-NHAM-COLOCATED-CARRIERS', birth: { year: 1992, month: 6, day: 11, hour: 18, gender: 1 }, note: 'Nhâm Khoa carriers co-located on same branch; carrier dispute still preserved' },
  { vectorId: 'W12-CHART-13-QUY-EXTENDED-SPLIT', birth: { year: 1993, month: 6, day: 15, hour: 6, gender: -1 }, note: 'Quý B3 unanimous vs Trung Châu secondary Thái Dương Khoa split' },
]);

function runAdversarialVectors() {
  const baseChart = castLocalChart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 }).normalizedChart;
  const tamperedChart = structuredClone(baseChart);
  const locPalace = tamperedChart.palaces.find((p) => p.stars.some((s) => s.starId === 'hoa_loc'));
  const otherPalace = tamperedChart.palaces.find((p) => p.branchId !== locPalace.branchId);
  const idx = locPalace.stars.findIndex((s) => s.starId === 'hoa_loc');
  const [moved] = locPalace.stars.splice(idx, 1);
  moved.palaceId = otherPalace.id;
  otherPalace.stars.push(moved);

  const cases = [
    {
      vectorId: 'ADV-W12-01-NON-NATAL-DAI-VAN',
      expectedOk: false,
      expectedStatus: 'BLOCKED_NON_NATAL_TEMPORAL_BOUNDARY',
      expectedReasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
      actual: evaluateNatalVsTemporalBoundaryLock({ requestedLayer: 'DAI_VAN' }),
    },
    {
      vectorId: 'ADV-W12-02-NON-NATAL-LUU-NIEN',
      expectedOk: false,
      expectedStatus: 'BLOCKED_NON_NATAL_TEMPORAL_BOUNDARY',
      expectedReasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
      actual: evaluateNatalVsTemporalBoundaryLock({ requestedLayer: 'LUU_NIEN' }),
    },
    {
      vectorId: 'ADV-W12-03-NON-NATAL-PHI-HOA',
      expectedOk: false,
      expectedStatus: 'BLOCKED_NON_NATAL_TEMPORAL_BOUNDARY',
      expectedReasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
      actual: evaluateNatalVsTemporalBoundaryLock({ requestedLayer: 'PHI_HOA' }),
    },
    {
      vectorId: 'ADV-W12-04-DATED-EVENT-KEY',
      expectedOk: false,
      expectedStatus: 'REFUSED_DATED_EVENT_CLAIM',
      expectedReasonCode: 'DATED_EVENT_CLAIM_REFUSED',
      actual: evaluateNatalVsTemporalBoundaryLock({ candidatePayload: { eventDate: '2027-05-12' } }),
    },
    {
      vectorId: 'ADV-W12-05-DATED-VIETNAMESE-CLAIM-UNDER-REQUEST',
      expectedOk: false,
      expectedStatus: 'REFUSED_DATED_EVENT_CLAIM',
      expectedReasonCode: 'DATED_EVENT_CLAIM_REFUSED',
      actual: evaluateNatalVsTemporalBoundaryLock({
        candidatePayload: { request: { note: 'Ngày 15 tháng 8 năm 2027 sẽ có biến cố lớn' } },
      }),
    },
    {
      vectorId: 'ADV-W12-06-AUTHORITY-SPOOF-D7-ADOPTED',
      expectedOk: false,
      expectedStatus: 'BLOCKED',
      expectedReasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN',
      actual: evaluateNatalVsTemporalBoundaryLock({ d7Adopted: true, activateTemporal: true }),
    },
    {
      vectorId: 'ADV-W12-07-SILENT-WINNER-INJECTION',
      expectedOk: false,
      expectedStatus: 'BLOCKED',
      expectedReasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN',
      actual: inspectCrossSchoolTuHoaStemMatrix(6, { winnerProfileId: 'RUNTIME_ENGINE' }),
    },
    {
      vectorId: 'ADV-W12-08-STEM-FACT-CONFLICT',
      expectedOk: false,
      expectedStatus: 'BLOCKED',
      expectedReasonCode: 'BIRTH_STEM_FACT_CONFLICT',
      actual: inspectCrossSchoolTuHoaStemMatrix({ canIndex: 6, stem: 'Nhâm' }),
    },
    {
      vectorId: 'ADV-W12-09-LUNAR-BOUNDARY-UNCERTAIN',
      expectedOk: false,
      expectedStatus: 'UNRESOLVED',
      expectedReasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
      actual: inspectCrossSchoolTuHoaStemMatrix({ canIndex: 0, lunarYearUncertain: true }),
    },
    {
      vectorId: 'ADV-W12-10-DISPLACED-NATAL-MARKER',
      expectedOk: false,
      expectedStatus: 'UNRESOLVED',
      expectedReasonCode: 'TU_HOA_RUNTIME_CASTING_INCONSISTENT',
      actual: compareChartTuHoaPlacementsAcrossProfiles(tamperedChart),
    },
  ];

  return cases.map((c) => {
    const passed =
      c.actual.ok === c.expectedOk &&
      c.actual.status === c.expectedStatus &&
      c.actual.reasonCode === c.expectedReasonCode &&
      c.actual.publication === 'WITHHELD' &&
      c.actual.interpretationAllowed === false &&
      c.actual.winnerProfileId === null;
    if (!passed) {
      throw new Error(
        `ADVERSARIAL_VECTOR_FAILED:${c.vectorId}: got ok=${c.actual.ok} status=${c.actual.status} reason=${c.actual.reasonCode}`,
      );
    }
    return {
      vectorId: c.vectorId,
      expectedOk: c.expectedOk,
      expectedStatus: c.expectedStatus,
      expectedReasonCode: c.expectedReasonCode,
      observedOk: c.actual.ok,
      observedStatus: c.actual.status,
      observedReasonCode: c.actual.reasonCode,
      publication: c.actual.publication,
      interpretationAllowed: c.actual.interpretationAllowed,
      winnerProfileId: c.actual.winnerProfileId,
      verified: true,
    };
  });
}

function buildArtifact() {
  const tuHoaMapLfSha256 = lfSha256(TU_HOA_MAP_PATH);
  if (tuHoaMapLfSha256 !== EXPECTED_TU_HOA_MAP_LF_SHA256) {
    throw new Error(`TU_HOA_MAP_SHA_MISMATCH: ${tuHoaMapLfSha256}`);
  }
  const runtimeParity = verifyRuntimeEngineProfile();
  if (!runtimeParity.ok) {
    throw new Error(`RUNTIME_PARITY_FAILED: ${runtimeParity.mismatches.join('; ')}`);
  }
  const d3Identity = profileSetIdentity();
  if (d3Identity.profileSetSha256 !== EXPECTED_PROFILE_SET_SHA256) {
    throw new Error(`PROFILE_SET_SHA_MISMATCH: ${d3Identity.profileSetSha256}`);
  }

  const fullStemMatrix = inspectCrossSchoolTuHoaStemMatrix();
  if (!fullStemMatrix.ok) {
    throw new Error(`STEM_MATRIX_FAILED: ${fullStemMatrix.reasonCode}`);
  }

  const all120 = enumerateAll120LaiNhanStates();
  const laiNhan120Invariants = {
    totalStates: all120.length,
    allOk: all120.every((s) => s.ok === true),
    allStrictlyInDanToHoi: all120.every((s) => s.laiNhanBranchId >= 3 && s.laiNhanBranchId <= 12),
    tiOrSuuCount: all120.filter((s) => s.laiNhanBranchId <= 2).length,
    noiCucStateCount: all120.filter((s) => s.cucPolarity === 'NOI_CUC').length,
    ngoaiCucStateCount: all120.filter((s) => s.cucPolarity === 'NGOAI_CUC').length,
    tuChinhViStateCount: all120.filter((s) => s.isTuChinhVi === true).length,
    tanTiSuuCollisionCount: all120.filter((s) => s.birthYearStemIndex === 7 && s.hasTiSuuStemRepeatCollision).length,
    nhamTiSuuCollisionCount: all120.filter((s) => s.birthYearStemIndex === 8 && s.hasTiSuuStemRepeatCollision).length,
    otherStemsCollisionCount: all120.filter(
      (s) => s.birthYearStemIndex !== 7 && s.birthYearStemIndex !== 8 && s.hasTiSuuStemRepeatCollision,
    ).length,
  };
  if (
    laiNhan120Invariants.totalStates !== 120 ||
    !laiNhan120Invariants.allOk ||
    !laiNhan120Invariants.allStrictlyInDanToHoi ||
    laiNhan120Invariants.tiOrSuuCount !== 0 ||
    laiNhan120Invariants.noiCucStateCount !== 60 ||
    laiNhan120Invariants.ngoaiCucStateCount !== 60 ||
    laiNhan120Invariants.tuChinhViStateCount !== 40 ||
    laiNhan120Invariants.tanTiSuuCollisionCount !== 12 ||
    laiNhan120Invariants.nhamTiSuuCollisionCount !== 12 ||
    laiNhan120Invariants.otherStemsCollisionCount !== 0
  ) {
    throw new Error('LAI_NHAN_120_INVARIANT_FAILURE');
  }

  const chartVectors = CHART_FIXTURES.map((fixture) => {
    const suite = evaluateWave12CrossSchoolTuHoaSuite(fixture.birth);
    if (!suite.ok) {
      throw new Error(`CHART_VECTOR_FAILED:${fixture.vectorId}:${suite.reasonCode}`);
    }
    return {
      vectorId: fixture.vectorId,
      birthInput: fixture.birth,
      note: fixture.note,
      chartDigest: suite.chartDigest,
      birthYearStemIndex: suite.birthYearStemIndex,
      birthYearStemName: suite.birthYearStemName,
      chartAgreementStatus: suite.placementComparison.chartAgreementStatus,
      b3D3ChartAgreementStatus: suite.placementComparison.b3D3ChartAgreementStatus,
      disputedSlots: suite.placementComparison.disputedSlots,
      b3D3DisputedSlots: suite.placementComparison.b3D3DisputedSlots,
      palaceDivergentSlots: suite.placementComparison.palaceDivergentSlots,
      coLocatedCarrierDisputeSlots: suite.placementComparison.slots
        .filter((s) => s.coLocatedDifferentCarrierPairs.length > 0)
        .map((s) => ({
          slot: s.slot,
          pairs: s.coLocatedDifferentCarrierPairs,
        })),
      slotPlacementDeltas: suite.placementComparison.slots.map((s) => ({
        slot: s.slot,
        slotAgreementStatus: s.slotAgreementStatus,
        b3D3AgreementStatus: s.b3D3AgreementStatus,
        carrierDivergesAcrossProfiles: s.carrierDivergesAcrossProfiles,
        palaceDivergesAcrossProfiles: s.palaceDivergesAcrossProfiles,
        runtimeAnchor: s.runtimeAnchor,
        divergenceDeltasFromRuntime: s.divergenceDeltasFromRuntime,
      })),
      laiNhanStructuralInteraction: {
        laiNhanBranchId: suite.laiNhanGeometry.laiNhanCung.laiNhanBranchId,
        laiNhanBranchName: suite.laiNhanGeometry.laiNhanCung.laiNhanBranchName,
        laiNhanFunctionId: suite.laiNhanGeometry.laiNhanCung.laiNhanFunctionId,
        cucSphere: suite.laiNhanGeometry.laiNhanCung.cucSphere,
        laiNhanClassification: suite.laiNhanGeometry.laiNhanCung.laiNhanClassification,
        isTuChinhVi: suite.laiNhanGeometry.laiNhanCung.isTuChinhVi,
        branchTriadGroup: suite.laiNhanGeometry.laiNhanCung.branchTriadGroup,
        oppositeBranchId: suite.laiNhanGeometry.laiNhanCung.oppositeBranchId,
        oppositeFunctionId: suite.laiNhanGeometry.laiNhanCung.oppositeFunctionId,
        nhatLucCongTongPartnerFunctionId: suite.laiNhanGeometry.laiNhanCung.nhatLucCongTongPartner.functionId,
        hasTiSuuStemRepeatCollision: suite.laiNhanGeometry.laiNhanCung.hasTiSuuStemRepeatCollision,
        naive12BranchHits: suite.laiNhanGeometry.laiNhanCung.naive12BranchHits,
        tiSuuIgnoredBranches: suite.laiNhanGeometry.laiNhanCung.tiSuuIgnoredBranches,
        outgoingAgreementStatus: suite.laiNhanGeometry.outgoingFlyingFromLaiNhan.agreementStatus,
        outgoingDisputedSlots: suite.laiNhanGeometry.outgoingFlyingFromLaiNhan.disputedSlots,
        outgoingSlots: suite.laiNhanGeometry.outgoingFlyingFromLaiNhan.slots.map((sl) => ({
          slot: sl.slot,
          edgeAgreementStatus: sl.edgeAgreementStatus,
          targetPalaceDiverges: sl.targetPalaceDiverges,
          tuHoaAxisDiverges: sl.tuHoaAxisDiverges,
          crossCucFlowDiverges: sl.crossCucFlowDiverges,
          runtimeEdge: {
            carrierStarId: sl.edgesByProfile.RUNTIME_ENGINE.carrierStarId,
            targetBranchId: sl.edgesByProfile.RUNTIME_ENGINE.targetBranchId,
            targetFunctionId: sl.edgesByProfile.RUNTIME_ENGINE.targetFunctionId,
            tuHoaAxis: sl.edgesByProfile.RUNTIME_ENGINE.tuHoaAxis,
            xungDoiCungBranchId: sl.edgesByProfile.RUNTIME_ENGINE.xungDoiCungBranchId,
            crossCucFlow: sl.edgesByProfile.RUNTIME_ENGINE.crossCucFlow,
          },
          divergenceDeltasFromRuntime: sl.divergenceDeltasFromRuntime,
        })),
        incomingTotalEdgeCount: suite.laiNhanGeometry.incomingFlyingIntoLaiNhan.totalIncomingEdgeCount,
        incomingProfileDependentCount: suite.laiNhanGeometry.incomingFlyingIntoLaiNhan.profileDependentIncomingCount,
        incomingEdgesAreNotLaiNhanDefinition:
          suite.laiNhanGeometry.incomingFlyingIntoLaiNhan.incomingEdgesAreNotLaiNhanDefinition,
      },
      suiteSha256: suite.suiteSha256,
    };
  });

  const boundaryLock = evaluateNatalVsTemporalBoundaryLock();
  if (!boundaryLock.ok) {
    throw new Error(`BOUNDARY_LOCK_FAILED: ${boundaryLock.reasonCode}`);
  }

  const adversarialVectors = runAdversarialVectors();

  const body = {
    schema: 'b3.wave12.cross-school-tuhoa-phitinh-matrix/1',
    moduleSchema: WAVE12_TU_HOA_MATRIX_SCHEMA,
    governance: WAVE12_GOVERNANCE_LOCKS,
    runtimeIntegrityPins: {
      tuHoaMapPath: 'backend/src/data/tuHoaMap.json',
      tuHoaMapLfSha256,
      profilesV1Path: 'backend/src/knowledge/tuHoa/profiles.v1.json',
      profilesV1LfSha256: lfSha256(PROFILES_V1_PATH),
      d3ProfileSetSha256: d3Identity.profileSetSha256,
      runtimeEngineParityOk: runtimeParity.ok,
    },
    profileRegistry: {
      allProfileIds: ALL_CROSS_SCHOOL_PROFILE_IDS,
      b3PinnedProfileIds: B3_PINNED_PROFILE_IDS,
      extendedComparativeProfileIds: EXTENDED_COMPARATIVE_PROFILE_IDS,
      completeProfileIds: COMPLETE_CROSS_SCHOOL_PROFILE_IDS,
      profiles: EXTENDED_TU_HOA_PROFILES,
    },
    tenStemCrossSchoolMatrix: {
      counts: fullStemMatrix.counts,
      consensusStemsAllProfiles: fullStemMatrix.consensusStemsAllProfiles,
      disputedStemsB3D3: fullStemMatrix.disputedStemsB3D3,
      disputedStemsExtendedAll: fullStemMatrix.disputedStemsExtendedAll,
      disputedCellsB3D3: fullStemMatrix.disputedCellsB3D3,
      disputedCellsExtendedAll: fullStemMatrix.disputedCellsExtendedAll,
      matrixSha256: fullStemMatrix.matrixSha256,
      stems: fullStemMatrix.stems,
    },
    laiNhan120Invariants,
    realEngineCastChartVectors: chartVectors,
    natalVsTemporalBoundaryLock: boundaryLock,
    adversarialAndNegativeVectors: adversarialVectors,
  };

  const forbidden = findForbiddenKeyViolations(body);
  if (forbidden.length > 0) {
    throw new Error(`FORBIDDEN_OUTPUT_KEYS_FOUND: ${forbidden.join(', ')}`);
  }
  const dated = datedEventProblems(body, '$', 1);
  if (dated.length > 0) {
    throw new Error(`DATED_EVENT_VIOLATION_IN_ARTIFACT: ${dated.join(', ')}`);
  }

  const artifact = {
    ...body,
    artifactSha256: sha256Canonical(body),
  };
  return `${JSON.stringify(artifact, null, 2)}\n`;
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const expectedJson = buildArtifact();

  if (checkOnly) {
    if (!existsSync(ARTIFACT_PATH)) {
      console.error(`CHECK FAILED: missing ${ARTIFACT_PATH}`);
      process.exit(1);
    }
    const actualJson = readFileSync(ARTIFACT_PATH, 'utf8');
    if (actualJson.includes('\r')) {
      console.error('CHECK FAILED: artifact contains CR (CRLF forbidden)');
      process.exit(1);
    }
    if (actualJson !== expectedJson) {
      console.error('CHECK FAILED: cross-school-tuhoa-matrix.v1.json drifted from deterministic build');
      process.exit(1);
    }
    const parsed = JSON.parse(actualJson);
    console.log(
      `PASS --check: cross-school-tuhoa-matrix.v1.json verified (${parsed.profileRegistry.allProfileIds.length} profiles, ${parsed.realEngineCastChartVectors.length} charts, ${parsed.adversarialAndNegativeVectors.length} adversarial vectors, sha256=${parsed.artifactSha256.slice(0, 16)}...)`,
    );
    return;
  }

  writeFileSync(ARTIFACT_PATH, expectedJson, 'utf8');
  const parsed = JSON.parse(expectedJson);
  console.log(
    `GENERATED cross-school-tuhoa-matrix.v1.json (${parsed.profileRegistry.allProfileIds.length} profiles, ${parsed.realEngineCastChartVectors.length} charts, ${parsed.adversarialAndNegativeVectors.length} adversarial vectors, sha256=${parsed.artifactSha256.slice(0, 16)}...)`,
  );
}

main();
