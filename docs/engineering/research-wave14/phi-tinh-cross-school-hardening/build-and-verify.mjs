#!/usr/bin/env node
// Deterministic builder and --check verifier for the Wave-14 Cross-School Tứ Hóa, Phi Tinh & Lai Nhân Cung Hardening Audit.
// Usage:
//   node docs/engineering/research-wave14/phi-tinh-cross-school-hardening/build-and-verify.mjs
//   node docs/engineering/research-wave14/phi-tinh-cross-school-hardening/build-and-verify.mjs --check
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates } from '../../../../backend/src/calendar/b3Calendar.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { profilePinsProblem, profileSetIdentity } from '../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
  TU_HOA_SLOTS,
  TU_HOA_STEMS,
  verifyRuntimeEngineProfile,
} from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { modernMajorStem } from '../../../../backend/src/time/modernMajor.js';
import { findForbiddenKeyViolations } from '../../../../backend/private/formationParity/comparativeBounds.js';
import {
  ALL_CROSS_SCHOOL_PROFILE_IDS,
  B3_PINNED_PROFILE_IDS,
  COMPLETE_CROSS_SCHOOL_PROFILE_IDS,
  CONSENSUS_TU_HOA_STEMS,
  CROSS_SCHOOL_IDS,
  DISPUTED_TU_HOA_STEMS,
  EXTENDED_COMPARATIVE_PROFILE_IDS,
  EXTENDED_TU_HOA_PROFILES,
  FULL_93_NATAL_STAR_IDS,
  KHAM_THIEN_18_CORE_STAR_IDS,
  LAI_NHAN_BRANCH_BY_STEM,
  MAX_CHAIN_DEPTH,
  NHAT_LUC_CONG_TONG_RELATIONS,
  NOI_CUC_FUNCTIONS,
  NGOAI_CUC_FUNCTIONS,
  NON_NATAL_BLOCKED_LAYERS,
  PHI_TINH_MODES,
  TU_CHINH_VI_FUNCTIONS,
  WAVE12_GOVERNANCE_LOCKS,
  analyzeLaiNhanFlyingGeometryAcrossProfiles,
  analyzePhiHoaStructuralRelations,
  auditConflictingTuHoaProfileDefinitions,
  auditTemporalThreePlateOutput,
  buildPhiHoaGraph,
  classifyTuHoaRelations,
  compareChartTuHoaPlacementsAcrossProfiles,
  computeFlyingTransformation,
  detectPhiHoaStructuralPatterns,
  enumerateAll120LaiNhanStates,
  evaluateDaiVanAndTrangSinhProfile,
  evaluateNatalVsTemporalBoundaryLock,
  evaluateTieuVanAndLuuTinhOverlay,
  evaluateTrungChauThreePlateOverlay,
  identifyLaiNhanCung,
  inspectCrossSchoolTuHoaStemMatrix,
  oppositeBranch17,
  resolvePalaceStems,
  resolvePalaceStemsAndLaiNhan,
  traceKyChuyenKy,
  traceKyChuyenKyFromEdges,
  validateTemporalPhiTinhAuthority,
  verifyTuHoaPhiTinhCrossSchoolMatrix,
} from '../../../../backend/private/phiTinh/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const ARTIFACT_PATH = path.join(__dirname, 'phi-tinh-hardening-audit.v1.json');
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

function contentHashRows(rows) {
  return createHash('sha256')
    .update(JSON.stringify(TU_HOA_STEMS.map((stem) => [stem, rows[stem]])), 'utf8')
    .digest('hex');
}

function buildDimension1TenStemAudit() {
  const fullMatrix = inspectCrossSchoolTuHoaStemMatrix();
  const sampleFourSchool = verifyTuHoaPhiTinhCrossSchoolMatrix({
    year: 1990,
    month: 6,
    day: 15,
    hour: 8,
    gender: 1,
  });
  if (!fullMatrix.ok || !sampleFourSchool.ok) {
    throw new Error('DIM1_MATRIX_EVALUATION_FAILED');
  }

  let fourSchoolDistinctRowsVerified = 0;
  for (const row of sampleFourSchool.crossSchoolTuHoaMatrix.rows) {
    for (const schoolId of CROSS_SCHOOL_IDS) {
      const carriers = Object.values(row.schools[schoolId]);
      if (new Set(carriers).size !== 4) {
        throw new Error(`DIM1_DUPLICATE_CARRIER:${schoolId}:${row.stemName}`);
      }
      fourSchoolDistinctRowsVerified += 1;
    }
  }

  const profileDigests = Object.fromEntries(
    ALL_CROSS_SCHOOL_PROFILE_IDS.map((pid) => [
      pid,
      {
        committedInProfilesV1: EXTENDED_TU_HOA_PROFILES[pid].committedInProfilesV1,
        completeness: EXTENDED_TU_HOA_PROFILES[pid].completeness,
        attestedCellCount: EXTENDED_TU_HOA_PROFILES[pid].attestedCellCount,
        unresolvedCellCount: EXTENDED_TU_HOA_PROFILES[pid].unresolvedCellCount,
        contentSha256: EXTENDED_TU_HOA_PROFILES[pid].contentSha256,
      },
    ]),
  );

  return {
    matrixSha256: fullMatrix.matrixSha256,
    totalProfiles: ALL_CROSS_SCHOOL_PROFILE_IDS.length,
    b3PinnedProfiles: B3_PINNED_PROFILE_IDS.length,
    extendedComparativeProfiles: EXTENDED_COMPARATIVE_PROFILE_IDS.length,
    completeProfiles: COMPLETE_CROSS_SCHOOL_PROFILE_IDS.length,
    fourSchoolTableIds: CROSS_SCHOOL_IDS,
    fourSchoolDistinctRowsVerified,
    consensusStems: fullMatrix.consensusStemsAllProfiles,
    disputedStemsB3D3: fullMatrix.disputedStemsB3D3,
    disputedStemsExtendedAll: fullMatrix.disputedStemsExtendedAll,
    disputedCellsB3D3: fullMatrix.disputedCellsB3D3,
    disputedCellsExtendedAll: fullMatrix.disputedCellsExtendedAll,
    fourSchoolConsensusMatch:
      JSON.stringify(sampleFourSchool.crossSchoolTuHoaMatrix.consensusStems) ===
      JSON.stringify(CONSENSUS_TU_HOA_STEMS),
    fourSchoolDisputedMatch:
      JSON.stringify(sampleFourSchool.crossSchoolTuHoaMatrix.disputedStems) ===
      JSON.stringify(DISPUTED_TU_HOA_STEMS),
    fourSchoolDisputedMatrix: sampleFourSchool.crossSchoolTuHoaMatrix.disputedStemDivergenceMatrix,
    profileDigests,
    winnerProfileId: null,
    decisionOutcome: 'AI_NO_DECISION',
  };
}

function buildDimension2CarrierPlacementAudit() {
  const stemFixtures = [
    { id: 'W14-STEM-00-GIAP', birth: { year: 1984, month: 6, day: 15, hour: 6, gender: 1 } },
    { id: 'W14-STEM-01-AT', birth: { year: 1985, month: 6, day: 15, hour: 6, gender: -1 } },
    { id: 'W14-STEM-02-BINH', birth: { year: 1986, month: 6, day: 15, hour: 6, gender: 1 } },
    { id: 'W14-STEM-03-DINH', birth: { year: 1987, month: 6, day: 15, hour: 6, gender: -1 } },
    { id: 'W14-STEM-04-MAU', birth: { year: 1988, month: 6, day: 15, hour: 6, gender: 1 } },
    { id: 'W14-STEM-05-KY', birth: { year: 1989, month: 6, day: 15, hour: 6, gender: -1 } },
    { id: 'W14-STEM-06-CANH', birth: { year: 1990, month: 6, day: 1, hour: 0, gender: 1 } },
    { id: 'W14-STEM-07-TAN-COLOC-LAINHAN', birth: { year: 1991, month: 2, day: 16, hour: 12, gender: 1 } },
    { id: 'W14-STEM-08-NHAM', birth: { year: 1992, month: 6, day: 1, hour: 0, gender: 1 } },
    { id: 'W14-STEM-09-QUY-COLOC-INCOMING', birth: { year: 1984, month: 1, day: 4, hour: 4, gender: 1 } },
  ];

  const chartSummaries = stemFixtures.map((fx) => {
    const cmp = compareChartTuHoaPlacementsAcrossProfiles(fx.birth);
    if (!cmp.ok) {
      throw new Error(`DIM2_CHART_PLACEMENT_FAILED:${fx.id}:${cmp.reasonCode}`);
    }
    return {
      fixtureId: fx.id,
      birthYearStemIndex: cmp.birthYearStemIndex,
      birthYearStemName: cmp.birthYearStemName,
      chartDigest: cmp.chartDigest,
      chartAgreementStatus: cmp.chartAgreementStatus,
      b3D3ChartAgreementStatus: cmp.b3D3ChartAgreementStatus,
      disputedSlots: cmp.disputedSlots,
      palaceDivergentSlots: cmp.palaceDivergentSlots,
      coLocatedDisputeSlots: cmp.slots
        .filter((s) => s.coLocatedDifferentCarrierPairs.length > 0)
        .map((s) => s.slot),
      reportSha256: cmp.reportSha256,
    };
  });

  const sampleChart = castLocalChart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 }).normalizedChart;
  const aux18CoreCarriers = ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc'];
  const non18Carriers = ['loc_ton', 'thien_ma', 'hoa_tinh', 'kinh_duong'];

  const core18Checks = aux18CoreCarriers.map((starId) => {
    const e18 = computeFlyingTransformation({
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'RUNTIME_ENGINE',
      fromBranchId: 3,
      palaceStemIndex: 0,
      slot: 'hoa_khoa',
      chart: sampleChart,
      overrideCarrier: starId,
    });
    const e93 = computeFlyingTransformation({
      mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
      tuHoaProfileId: 'RUNTIME_ENGINE',
      fromBranchId: 3,
      palaceStemIndex: 0,
      slot: 'hoa_khoa',
      chart: sampleChart,
      overrideCarrier: starId,
    });
    return {
      starId,
      khamThien18Status: e18.status,
      phiTinh93Status: e93.status,
      sameTargetBranch: e18.toBranchId === e93.toBranchId && e18.toBranchId !== null,
      khamThienStripsAuxMetadata: e18.targetAuxiliaryMetadata === null,
      phiTinh93RetainsAuxMetadata: e93.targetAuxiliaryMetadata !== null,
    };
  });

  const non18Checks = non18Carriers.map((starId) => {
    const e18 = computeFlyingTransformation({
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'RUNTIME_ENGINE',
      fromBranchId: 3,
      palaceStemIndex: 0,
      slot: 'hoa_loc',
      chart: sampleChart,
      overrideCarrier: starId,
    });
    const e93 = computeFlyingTransformation({
      mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
      tuHoaProfileId: 'RUNTIME_ENGINE',
      fromBranchId: 3,
      palaceStemIndex: 0,
      slot: 'hoa_loc',
      chart: sampleChart,
      overrideCarrier: starId,
    });
    return {
      starId,
      khamThien18Status: e18.status,
      khamThien18ReasonCode: e18.reasonCode,
      phiTinh93Status: e93.status,
      phiTinh93TargetBranchId: e93.toBranchId,
    };
  });

  return {
    khamThien18CoreCount: KHAM_THIEN_18_CORE_STAR_IDS.length,
    fullNatalCatalogCount: FULL_93_NATAL_STAR_IDS.length,
    chartSummaries,
    core18AuxiliaryCarrierChecks: core18Checks,
    non18StarModeIsolationChecks: non18Checks,
  };
}

function buildDimension3LaiNhan120Audit() {
  const all120 = enumerateAll120LaiNhanStates();
  let modernMajorStemCellsVerified = 0;
  let tiEqualsDanVerified = 0;
  let suuEqualsMaoVerified = 0;
  let symmetry16Verified = 0;

  const perStemBreakdown = [];
  for (let stemIndex = 0; stemIndex < 10; stemIndex += 1) {
    const stemStates = all120.filter((s) => s.birthYearStemIndex === stemIndex);
    const stemOnly = resolvePalaceStems(stemIndex);
    const pTi = stemOnly.palaces.find((p) => p.branchId === 1);
    const pSuu = stemOnly.palaces.find((p) => p.branchId === 2);
    const pDan = stemOnly.palaces.find((p) => p.branchId === 3);
    const pMao = stemOnly.palaces.find((p) => p.branchId === 4);
    if (pTi.canIndex === pDan.canIndex) tiEqualsDanVerified += 1;
    if (pSuu.canIndex === pMao.canIndex) suuEqualsMaoVerified += 1;

    for (const st of stemStates) {
      const direct = identifyLaiNhanCung(stemIndex, st.menhBranchId);
      const combined = resolvePalaceStemsAndLaiNhan(stemIndex, { menhBranchId: st.menhBranchId });
      if (direct.laiNhanBranchId !== st.laiNhanBranchId || combined.laiNhanBranchId !== st.laiNhanBranchId) {
        throw new Error(`DIM3_PARITY_MISMATCH:${stemIndex}:${st.menhBranchId}`);
      }
      const partnerFn = st.nhatLucCongTongPartner.functionId;
      if (NHAT_LUC_CONG_TONG_RELATIONS[partnerFn].clockwise6thFunctionId === st.laiNhanFunctionId) {
        symmetry16Verified += 1;
      }
      for (const p of st.palaces) {
        if (p.stemName === modernMajorStem({ birthYearStemIndex: stemIndex, selectedBranchId: p.branchId })) {
          modernMajorStemCellsVerified += 1;
        }
      }
    }

    const first = stemStates[0];
    perStemBreakdown.push({
      birthYearStemIndex: stemIndex,
      birthYearStemName: first.birthYearStemName,
      canDanIndex: first.canDanIndex,
      canDanName: first.canDanName,
      laiNhanBranchId: first.laiNhanBranchId,
      laiNhanBranchName: first.laiNhanBranchName,
      naive12BranchHits: first.naive12BranchHits,
      tiSuuIgnoredBranches: first.tiSuuIgnoredBranches,
      hasTiSuuStemRepeatCollision: first.hasTiSuuStemRepeatCollision,
      noiCucCountAcross12Menh: stemStates.filter((s) => s.cucPolarity === 'NOI_CUC').length,
      ngoaiCucCountAcross12Menh: stemStates.filter((s) => s.cucPolarity === 'NGOAI_CUC').length,
      tuChinhViCountAcross12Menh: stemStates.filter((s) => s.isTuChinhVi).length,
    });
  }

  const compactStates = all120.map((s) => ({
    stateIndex: s.stateIndex,
    stem: s.birthYearStemIndex,
    menh: s.menhBranchId,
    laiNhan: s.laiNhanBranchId,
    fn: s.laiNhanFunctionId,
    cuc: s.cucPolarity,
    cls: s.laiNhanClassification,
    tuChinh: s.isTuChinhVi,
    partner16: s.nhatLucCongTongPartner.functionId,
  }));

  return {
    totalStates: all120.length,
    allOk: all120.every((s) => s.ok === true),
    laiNhanBranchByStemBijection: LAI_NHAN_BRANCH_BY_STEM,
    distinctLaiNhanBranches: [...new Set(LAI_NHAN_BRANCH_BY_STEM)].sort((a, b) => a - b),
    tiOrSuuSelectedCount: all120.filter((s) => s.laiNhanBranchId <= 2).length,
    tiSharesStemWithDanStemsCount: tiEqualsDanVerified,
    suuSharesStemWithMaoStemsCount: suuEqualsMaoVerified,
    modernMajorStemCellsVerified,
    nhatLucCongTongSymmetryVerified: symmetry16Verified,
    noiCucFunctions: NOI_CUC_FUNCTIONS,
    ngoaiCucFunctions: NGOAI_CUC_FUNCTIONS,
    tuChinhViFunctions: TU_CHINH_VI_FUNCTIONS,
    counts: {
      noiCucTotal: all120.filter((s) => s.cucPolarity === 'NOI_CUC').length,
      noiCucTuLapMenh: all120.filter((s) => s.laiNhanClassification === 'NOI_CUC_TU_LAP_MENH').length,
      noiCucInternalSphere: all120.filter((s) => s.laiNhanClassification === 'NOI_CUC_INTERNAL_SPHERE').length,
      ngoaiCucExternalRelational: all120.filter((s) => s.cucPolarity === 'NGOAI_CUC').length,
      tuChinhViTotal: all120.filter((s) => s.isTuChinhVi).length,
      tanCollisionStates: all120.filter((s) => s.birthYearStemIndex === 7 && s.hasTiSuuStemRepeatCollision).length,
      nhamCollisionStates: all120.filter((s) => s.birthYearStemIndex === 8 && s.hasTiSuuStemRepeatCollision).length,
      otherCollisionStates: all120.filter(
        (s) => s.birthYearStemIndex !== 7 && s.birthYearStemIndex !== 8 && s.hasTiSuuStemRepeatCollision,
      ).length,
    },
    perStemBreakdown,
    states120Sha256: sha256Canonical(compactStates),
  };
}

function buildDimension4FlyingGeometryAudit() {
  let oppositeInvolutionCount = 0;
  for (let b = 1; b <= 12; b += 1) {
    const opp = oppositeBranch17(b);
    if (opp !== b && oppositeBranch17(opp) === b) {
      oppositeInvolutionCount += 1;
    }
  }

  // Real chart incoming/outgoing co-located dispute symmetry checks (DEF-PT-W14-02 proof)
  const tanSelfColoc = analyzeLaiNhanFlyingGeometryAcrossProfiles({
    year: 1991,
    month: 2,
    day: 16,
    hour: 12,
    gender: 1,
  });
  const outTanQuyen = tanSelfColoc.outgoingFlyingFromLaiNhan.slots.find((s) => s.slot === 'hoa_quyen');
  const inTanQuyenSelf = tanSelfColoc.incomingFlyingIntoLaiNhan.edges.find(
    (e) => e.sourceBranchId === 4 && e.slot === 'hoa_quyen',
  );

  const quyMauIncomingColoc = analyzeLaiNhanFlyingGeometryAcrossProfiles({
    year: 1984,
    month: 1,
    day: 4,
    hour: 4,
    gender: 1,
  });
  const inMauKhoa = quyMauIncomingColoc.incomingFlyingIntoLaiNhan.edges.find(
    (e) => e.sourceStemName === 'Mậu' && e.slot === 'hoa_khoa',
  );

  // Missing non-birth-stem carrier on chart must fail closed without throwing TypeError
  const giapChart = castLocalChart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 }).normalizedChart;
  const missingNonBirthCarrierChart = structuredClone(giapChart);
  for (const p of missingNonBirthCarrierChart.palaces) {
    p.stars = p.stars.filter((s) => s.starId !== 'van_xuong');
  }
  const missingIncomingRes = analyzeLaiNhanFlyingGeometryAcrossProfiles(missingNonBirthCarrierChart);

  const malformedStarChart = structuredClone(giapChart);
  malformedStarChart.palaces[0].stars.push({ starId: null, category: 'phu_tinh' });
  const malformedPlacementRes = compareChartTuHoaPlacementsAcrossProfiles(malformedStarChart);
  const malformedGraphRes = buildPhiHoaGraph(malformedStarChart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
  });

  // Malformed RESOLVED edges with null/missing carrier star must fail closed across all analyzers
  const nullCarrierEdge = [{ fromBranchId: 1, toBranchId: 7, slot: 'hoa_ky', starId: null, status: 'RESOLVED' }];
  const nullCarrierGraph = {
    edges: [{ sourceBranchId: 1, targetBranchId: 7, hoaType: 'KY', starId: null, edgeStatus: 'RESOLVED' }],
  };
  const nullRelRes = classifyTuHoaRelations(nullCarrierEdge);
  const nullPatRes = detectPhiHoaStructuralPatterns(nullCarrierGraph);
  const nullTraceRes = traceKyChuyenKyFromEdges(nullCarrierGraph.edges, 1, 12);

  // Derived Huong Tam geometry when pre-labeled tuHoaAxis is omitted
  const omittedAxisGraph = {
    edges: [{ sourceBranchId: 2, targetBranchId: 8, hoaType: 'LOC', starId: 'liem_trinh', edgeStatus: 'RESOLVED' }],
  };
  const derivedHuongTamPat = detectPhiHoaStructuralPatterns(omittedAxisGraph);

  // Full 48-edge real chart cycle & Loc Chuyen Ky / Ky Chuyen Ky checks
  const canhChart = castLocalChart({ year: 1990, month: 6, day: 15, hour: 8, gender: 1 }).normalizedChart;
  const canhGraph = buildPhiHoaGraph(canhChart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
  });
  const canhStructural = analyzePhiHoaStructuralRelations(canhGraph);

  const ring12Edges = Array.from({ length: 12 }, (_, idx) => ({
    fromBranchId: idx + 1,
    toBranchId: idx === 11 ? 1 : idx + 2,
    slot: 'hoa_ky',
    starId: 'liem_trinh',
    edgeStatus: 'RESOLVED',
  }));
  const syn12Closed = traceKyChuyenKy(ring12Edges, 1, { maxHops: MAX_CHAIN_DEPTH });
  const syn12Trunc = traceKyChuyenKy(ring12Edges, 1, { maxHops: 5 });

  return {
    opposite17InvolutionCount: oppositeInvolutionCount,
    coLocatedIncomingDisputeNonCollapse: {
      tanSelfLyTamQuyenOutgoingStatus: outTanQuyen.edgeAgreementStatus,
      tanSelfLyTamQuyenIncomingStatus: inTanQuyenSelf.edgeAgreementStatus,
      tanSelfLyTamCarriers: inTanQuyenSelf.carriersHittingLaiNhan,
      mauKhoaIncomingStatus: inMauKhoa.edgeAgreementStatus,
      mauKhoaIncomingCarriers: inMauKhoa.carriersHittingLaiNhan,
      outgoingEqualsIncomingOnSelfEdge: outTanQuyen.edgeAgreementStatus === inTanQuyenSelf.edgeAgreementStatus,
    },
    zeroSilentCarrierDropChecks: {
      missingNonBirthStemCarrierInLaiNhan: {
        ok: missingIncomingRes.ok,
        status: missingIncomingRes.status,
        reasonCode: missingIncomingRes.reasonCode,
      },
      malformedStarInPlacementComparator: {
        ok: malformedPlacementRes.ok,
        status: malformedPlacementRes.status,
        reasonCode: malformedPlacementRes.reasonCode,
      },
      malformedStarInPhiHoaGraph: {
        ok: malformedGraphRes.ok,
        status: malformedGraphRes.status,
        reasonCode: malformedGraphRes.reasonCode,
      },
      nullCarrierInClassifyRelations: {
        ok: nullRelRes.ok,
        status: nullRelRes.status,
        reasonCode: nullRelRes.reasonCode,
      },
      nullCarrierInDetectPatterns: {
        ok: nullPatRes.ok,
        status: nullPatRes.status,
        reasonCode: nullPatRes.reasonCode,
      },
      nullCarrierInTraceEdges: {
        ok: nullTraceRes.ok,
        terminationReason: nullTraceRes.terminationReason,
      },
      omittedAxisDerivedHuongTamCount: derivedHuongTamPat.huongTamCount,
    },
    sampleCanhStructuralCounts: {
      totalEdges: canhStructural.tuHoaRelations.counts.totalEdges,
      lyTamCount: canhStructural.tuHoaRelations.lyTamCount,
      huongTamCount: canhStructural.tuHoaRelations.huongTamCount,
      crossPalaceCount: canhStructural.tuHoaRelations.crossPalaceCount,
      phiNhapBatXuatCount: canhStructural.tuHoaRelations.phiNhapBatXuatCount,
      phiNhapDischargedCount: canhStructural.tuHoaRelations.phiNhapDischargedCount,
      locToKyTransfersCount: canhStructural.locTuyKyTau.counts.locToKyTransfers,
      followChainsResolved: canhStructural.locTuyKyTau.counts.resolvedChains,
      allKyCyclesClosed: canhStructural.kyChuyenKy.allCyclesClosed,
      maxKyChuyenKyHops: canhStructural.kyChuyenKy.maxKyChuyenKyHops,
    },
    cycleBoundaryProbes: {
      maxChainDepth: MAX_CHAIN_DEPTH,
      synthetic12CycleClosed: syn12Closed.cycleClosed && syn12Closed.hopCount === 12,
      synthetic12MaxHops5Truncated:
        syn12Trunc.status === 'TRUNCATED_MAX_HOPS' && syn12Trunc.reasonCode === 'MAX_HOP_GUARD_ABORT',
    },
  };
}

function buildDimension5BoundaryAudit() {
  const lock = evaluateNatalVsTemporalBoundaryLock();
  const authAudit = validateTemporalPhiTinhAuthority({
    d7Adopted: true,
    activateTemporal: true,
    approved: true,
    runtimeActivated: true,
  });

  const nonNatalRefusals = NON_NATAL_BLOCKED_LAYERS.map((layer) => {
    const r = evaluateNatalVsTemporalBoundaryLock({ requestedLayer: layer });
    return {
      layer,
      ok: r.ok,
      status: r.status,
      reasonCode: r.reasonCode,
    };
  });

  const [uncY, uncM, uncD] = b3LunarYearUncertainDates()[0].split('-').map(Number);
  const uncertainBirth = { year: uncY, month: uncM, day: uncD, hour: 12, gender: 1 };
  const uncertainChart = castLocalChart(uncertainBirth).normalizedChart;

  const uncStems = resolvePalaceStems(uncertainChart.lunar.canIndex, uncertainChart);
  const uncCombined = resolvePalaceStemsAndLaiNhan(uncertainChart.lunar.canIndex, uncertainChart);
  const uncFlyParam = computeFlyingTransformation({
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
    fromBranchId: 3,
    palaceStemIndex: 0,
    slot: 'hoa_loc',
    chart: castLocalChart({ year: 1990, month: 6, day: 15, hour: 8, gender: 1 }).normalizedChart,
    calendarBoundaryUncertain: true,
  });
  const uncGraph = buildPhiHoaGraph(uncertainChart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
  });
  const uncInspectMatrix = inspectCrossSchoolTuHoaStemMatrix(uncertainChart);
  const uncPlacement = compareChartTuHoaPlacementsAcrossProfiles(uncertainBirth);
  const uncMatrix = verifyTuHoaPhiTinhCrossSchoolMatrix(uncertainBirth);
  const uncDaiVan = evaluateDaiVanAndTrangSinhProfile(uncertainBirth);
  const uncTieuVan = evaluateTieuVanAndLuuTinhOverlay(uncertainBirth, { year: 2120, month: 6, day: 1 });
  const uncThreePlate = evaluateTrungChauThreePlateOverlay(uncertainBirth, { year: 2120, month: 6, day: 1 });

  const leapDay1 = evaluateDaiVanAndTrangSinhProfile({ year: 2023, month: 3, day: 22, hour: 10, gender: 1 });
  const leapDay15 = evaluateDaiVanAndTrangSinhProfile({ year: 2023, month: 4, day: 5, hour: 10, gender: 1 });
  const preTetView = evaluateTieuVanAndLuuTinhOverlay(
    { year: 1990, month: 6, day: 15, hour: 8, gender: 1 },
    { year: 2026, month: 2, day: 16 },
  );
  const onTetView = evaluateTieuVanAndLuuTinhOverlay(
    { year: 1990, month: 6, day: 15, hour: 8, gender: 1 },
    { year: 2026, month: 2, day: 17 },
  );
  const datedRefusal = evaluateNatalVsTemporalBoundaryLock({
    candidatePayload: { eventDate: '2027-08-15', note: 'Ngày 15 tháng 8 năm 2027 sẽ ứng hạn' },
  });

  return {
    lockSha256: lock.lockSha256,
    d3ActiveScope: lock.d3Boundary.activeScope,
    natalHookMatchAll5: lock.d3Boundary.natalHookMatchAll5,
    allNonNatalLayersBlocked: lock.d3Boundary.allNonNatalLayersBlocked,
    nonNatalLayersVerifiedCount: nonNatalRefusals.filter(
      (r) => r.ok === false && r.reasonCode === 'TU_HOA_DECADAL_OUT_OF_SCOPE',
    ).length,
    d7Status: lock.d7Boundary.status,
    allD7ConventionsLocked: lock.d7Boundary.allD7ConventionsLocked,
    temporalConventionsInspectedCount: authAudit.conventionsCheckedCount,
    spoofAttemptRejected:
      authAudit.spoofingAttemptDetected === true &&
      authAudit.d7Adopted === false &&
      authAudit.d3NonNatalAuthorized === false,
    datedEventRefusalVerified:
      datedRefusal.ok === false &&
      datedRefusal.status === 'REFUSED_DATED_EVENT_CLAIM' &&
      datedRefusal.reasonCode === 'DATED_EVENT_CLAIM_REFUSED',
    leapMonthBoundaryChecks: {
      leapDay1Dv1Status: leapDay1.k0Comparison.dv1Status,
      leapDay1Dv1Reason: leapDay1.periods[0].dv1Reason,
      leapDay1Dv4Status: leapDay1.k0Comparison.dv4Status,
      leapDay15Dv1Status: leapDay15.k0Comparison.dv1Status,
      leapDay15Dv4Status: leapDay15.k0Comparison.dv4Status,
    },
    tetTransitionChecks: {
      preTet2026Chi: preTetView.viewingChiName,
      onTet2026Chi: onTetView.viewingChiName,
      preTetNominalAge: preTetView.nominalAge,
      onTetNominalAge: onTetView.nominalAge,
    },
    natalLunarYearUncertaintyPropagation: {
      uncertainBirthInput: { year: uncY, month: uncM, day: uncD },
      resolvePalaceStemsStatus: uncStems.status,
      resolvePalaceStemsAndLaiNhanStatus: uncCombined.status,
      computeFlyingCalendarBoundaryFlagStatus: uncFlyParam.status,
      buildPhiHoaGraphStatus: uncGraph.status,
      inspectCrossSchoolMatrixChartStatus: uncInspectMatrix.status,
      comparePlacementsStatus: uncPlacement.status,
      verifyCrossSchoolMatrixStatus: uncMatrix.status,
      daiVanStatus: uncDaiVan.status,
      tieuVanStatus: uncTieuVan.status,
      tieuVanOmitsThreePlateFields:
        !('d5BorrowingHold' in uncTieuVan) && !('inertThreePlateOverlay' in uncTieuVan),
      threePlateStatus: uncThreePlate.status,
      allModulesUnresolved:
        uncFlyParam.status === 'UNRESOLVED' &&
        uncFlyParam.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' &&
        [
          uncStems,
          uncCombined,
          uncGraph,
          uncInspectMatrix,
          uncPlacement,
          uncMatrix,
          uncDaiVan,
          uncTieuVan,
          uncThreePlate,
        ].every((r) => r.ok === false && r.status === 'UNRESOLVED' && r.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'),
    },
  };
}

function buildDimension6ConflictingProfilesAudit() {
  const all10Profiles = ALL_CROSS_SCHOOL_PROFILE_IDS.map((pid) => EXTENDED_TU_HOA_PROFILES[pid]);
  const complete9Profiles = COMPLETE_CROSS_SCHOOL_PROFILE_IDS.map((pid) => EXTENDED_TU_HOA_PROFILES[pid]);

  const auditAll10 = auditConflictingTuHoaProfileDefinitions(all10Profiles);
  const auditComplete9 = auditConflictingTuHoaProfileDefinitions(complete9Profiles);
  if (!auditAll10.ok || !auditComplete9.ok) {
    throw new Error('DIM6_VALID_PROFILES_AUDIT_FAILED');
  }

  const baseRows = structuredClone(EXTENDED_TU_HOA_PROFILES['quanshu-qing-ws2'].rows);
  const dupCarrierRows = structuredClone(baseRows);
  dupCarrierRows.Mậu = ['tham_lang', 'thai_am', 'thai_am', 'thien_co'];

  const non18Rows = structuredClone(baseRows);
  non18Rows.Giáp = ['loc_ton', 'pha_quan', 'vu_khuc', 'thai_duong'];

  const tamperedMingRows = structuredClone(EXTENDED_TU_HOA_PROFILES['quanshu-ming-w1-ai'].rows);
  tamperedMingRows.Canh = ['thai_duong', 'vu_khuc', 'thai_am', 'thien_dong'];

  const negativeCases = [
    {
      caseId: 'CONF-01-MISSING-CONTENT-PIN',
      expectedReasonCode: 'MISSING_PROFILE_CONTENT_PIN',
      actual: auditConflictingTuHoaProfileDefinitions([
        { profileId: 'cand-no-pin', sourceId: 'test-src', rows: baseRows },
      ]),
    },
    {
      caseId: 'CONF-02-CONTENT-SHA256-MISMATCH',
      expectedReasonCode: 'CONTENT_SHA256_MISMATCH',
      actual: auditConflictingTuHoaProfileDefinitions([
        { profileId: 'cand-bad-sha', sourceId: 'test-src', contentSha256: '0'.repeat(64), rows: baseRows },
      ]),
    },
    {
      caseId: 'CONF-03-DUPLICATE-PROFILE-ID-CASE-INSENSITIVE',
      expectedReasonCode: 'DUPLICATE_PROFILE_ID',
      actual: auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 'School-Alpha',
          sourceId: 'src-a',
          contentSha256: contentHashRows(baseRows),
          rows: baseRows,
        },
        {
          profileId: 'school-alpha',
          sourceId: 'src-b',
          contentSha256: contentHashRows(baseRows),
          rows: baseRows,
        },
      ]),
    },
    {
      caseId: 'CONF-04-INVALID-PROFILE-ID',
      expectedReasonCode: 'INVALID_PROFILE_ID',
      actual: auditConflictingTuHoaProfileDefinitions([
        { profileId: '../bad id!', sourceId: 'src-a', contentSha256: contentHashRows(baseRows), rows: baseRows },
      ]),
    },
    {
      caseId: 'CONF-05-DUPLICATE-CARRIER-IN-STEM-ROW',
      expectedReasonCode: 'DUPLICATE_CARRIER_IN_STEM_ROW',
      actual: auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 'cand-dup-carrier',
          sourceId: 'src-a',
          contentSha256: contentHashRows(dupCarrierRows),
          rows: dupCarrierRows,
        },
      ]),
    },
    {
      caseId: 'CONF-06-NON-18-CARRIER-STAR',
      expectedReasonCode: 'INVALID_CARRIER_STAR',
      actual: auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 'cand-non18',
          sourceId: 'src-a',
          contentSha256: contentHashRows(non18Rows),
          rows: non18Rows,
        },
      ]),
    },
    {
      caseId: 'CONF-07-TAMPERED-B3-PINNED-PROFILE',
      expectedReasonCode: 'B3_PINNED_PROFILE_TAMPERED',
      actual: auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 'quanshu-ming-w1-ai',
          sourceId: 'ziwei-quanshu-tradition',
          status: 'RESEARCH_PROFILE_NOT_ADOPTED',
          contentSha256: contentHashRows(tamperedMingRows),
          rows: tamperedMingRows,
        },
      ]),
    },
    {
      caseId: 'CONF-08-RESEARCH-PROFILE-RUNTIME-PROMOTION',
      expectedReasonCode: 'RESEARCH_PROFILE_RUNTIME_PROMOTION_FORBIDDEN',
      actual: auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 'cand-promoted',
          sourceId: 'src-a',
          status: 'ADOPTED_ACTIVE_RUNTIME',
          contentSha256: contentHashRows(baseRows),
          rows: baseRows,
        },
      ]),
    },
    {
      caseId: 'CONF-09-SUBSET-DROPPING-PINNED-D3-PROFILE',
      expectedReasonCode: 'MISSING_PINNED_D3_PROFILE',
      actual: inspectCrossSchoolTuHoaStemMatrix(6, { profileIds: ['RUNTIME_ENGINE'] }),
    },
    {
      caseId: 'CONF-10-PREFERRED-SCHOOL-SILENT-WINNER-SPOOF',
      expectedReasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN',
      actual: inspectCrossSchoolTuHoaStemMatrix(6, { preferredProfileId: 'RUNTIME_ENGINE' }),
    },
    {
      caseId: 'CONF-11-CASE-ALTERED-B3-PINNED-PROFILE-TAMPER',
      expectedReasonCode: 'B3_PINNED_PROFILE_TAMPERED',
      actual: auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 'QUANSHU-MING-W1-AI',
          sourceId: 'ziwei-quanshu-tradition',
          status: 'RESEARCH_PROFILE_NOT_ADOPTED',
          contentSha256: contentHashRows(tamperedMingRows),
          rows: tamperedMingRows,
        },
      ]),
    },
    {
      caseId: 'CONF-12-SUBSET-OMITTING-EXTENDED-PROFILES',
      expectedReasonCode: 'INCOMPLETE_CROSS_SCHOOL_PROFILE_SET',
      actual: inspectCrossSchoolTuHoaStemMatrix(6, { profileIds: [...B3_PINNED_PROFILE_IDS] }),
    },
    {
      caseId: 'CONF-13-SOURCE-AUTH-OR-RIGHTS-STRING-SPOOF',
      expectedReasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN',
      actual: inspectCrossSchoolTuHoaStemMatrix(6, {
        sourceAuthentication: 'AUTHENTICATED',
        rights: 'CLEARED',
      }),
    },
  ];

  const verifiedNegativeCases = negativeCases.map((c) => {
    const ok =
      c.actual.ok === false &&
      c.actual.reasonCode === c.expectedReasonCode &&
      c.actual.winnerProfileId === null &&
      c.actual.decisionOutcome === 'AI_NO_DECISION' &&
      c.actual.publication === 'WITHHELD';
    if (!ok) {
      throw new Error(
        `DIM6_NEGATIVE_CASE_FAILED:${c.caseId}: expected ${c.expectedReasonCode}, got ok=${c.actual.ok} reason=${c.actual.reasonCode}`,
      );
    }
    return {
      caseId: c.caseId,
      expectedReasonCode: c.expectedReasonCode,
      observedReasonCode: c.actual.reasonCode,
      winnerProfileId: c.actual.winnerProfileId,
      decisionOutcome: c.actual.decisionOutcome,
      verified: true,
    };
  });

  return {
    all10ProfilesAudit: {
      status: auditAll10.status,
      counts: auditAll10.counts,
      disputedCellKeys: auditAll10.disputedCellKeys,
      unresolvedCellCount: auditAll10.unresolvedCellKeys.length,
      winnerProfileId: auditAll10.winnerProfileId,
      decisionOutcome: auditAll10.decisionOutcome,
      auditSha256: auditAll10.auditSha256,
    },
    complete9ProfilesAudit: {
      status: auditComplete9.status,
      counts: auditComplete9.counts,
      disputedCellKeys: auditComplete9.disputedCellKeys,
      unresolvedCellCount: auditComplete9.unresolvedCellKeys.length,
      winnerProfileId: auditComplete9.winnerProfileId,
      decisionOutcome: auditComplete9.decisionOutcome,
      auditSha256: auditComplete9.auditSha256,
    },
    negativeAdversarialChecks: verifiedNegativeCases,
  };
}

function buildArtifact() {
  const tuHoaMapLfSha256 = lfSha256(TU_HOA_MAP_PATH);
  if (tuHoaMapLfSha256 !== EXPECTED_TU_HOA_MAP_LF_SHA256) {
    throw new Error(`TU_HOA_MAP_SHA_MISMATCH:${tuHoaMapLfSha256}`);
  }
  if (profilePinsProblem() !== null || !verifyRuntimeEngineProfile().ok) {
    throw new Error('D3_RUNTIME_PARITY_OR_PIN_FAILURE');
  }
  const d3Identity = profileSetIdentity();
  if (d3Identity.profileSetSha256 !== EXPECTED_PROFILE_SET_SHA256) {
    throw new Error(`PROFILE_SET_SHA_MISMATCH:${d3Identity.profileSetSha256}`);
  }

  const body = {
    schema: 'b3.wave14.phi-tinh-cross-school-hardening-audit/1',
    governance: WAVE12_GOVERNANCE_LOCKS,
    runtimeIntegrityPins: {
      tuHoaMapPath: 'backend/src/data/tuHoaMap.json',
      tuHoaMapLfSha256,
      profilesV1Path: 'backend/src/knowledge/tuHoa/profiles.v1.json',
      profilesV1LfSha256: lfSha256(PROFILES_V1_PATH),
      d3ProfileSetSha256: d3Identity.profileSetSha256,
      runtimeEngineParityOk: true,
    },
    defectsRemediatedInWave14: [
      {
        defectId: 'DEF-PT-W14-01',
        modules: ['backend/private/phiTinh/cyclesAndRelations.js'],
        defectClass: 'DUPLICATE_CARRIER_AND_SCHOOL_ROW_SCRAMBLE',
        remediatedTargets: ['CROSS_SCHOOL_TU_HOA_TABLE', 'DISPUTED_STEM_METADATA', 'verifyTuHoaPhiTinhCrossSchoolMatrix'],
      },
      {
        defectId: 'DEF-PT-W14-02',
        modules: ['backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js'],
        defectClass: 'INCOMING_CARRIER_BOUNDS_AND_COLOCATION_COLLAPSE',
        remediatedTargets: ['analyzeLaiNhanFlyingGeometryAcrossProfiles', 'indexChartOccupancy'],
      },
      {
        defectId: 'DEF-PT-W14-03',
        modules: [
          'backend/private/phiTinh/flyingAndGraph.js',
          'backend/private/phiTinh/temporalAndThreePlate.js',
          'backend/private/phiTinh/cyclesAndRelations.js',
        ],
        defectClass: 'NATAL_LUNAR_YEAR_BOUNDARY_UNCERTAINTY_PROPAGATION',
        remediatedTargets: [
          'resolvePalaceStemsAndLaiNhan',
          'computeFlyingTransformation',
          'buildPhiHoaGraph',
          'evaluateDaiVanAndTrangSinhProfile',
          'evaluateTieuVanAndLuuTinhOverlay',
          'evaluateTrungChauThreePlateOverlay',
          'verifyTuHoaPhiTinhCrossSchoolMatrix',
        ],
      },
      {
        defectId: 'DEF-PT-W14-04',
        modules: [
          'backend/private/phiTinh/flyingAndGraph.js',
          'backend/private/phiTinh/cyclesAndRelations.js',
        ],
        defectClass: 'CARRIER_OCCUPANCY_AND_GEOMETRIC_AXIS_HARDENING',
        remediatedTargets: [
          'validateCustomProfileRows',
          'validateChartStructureAndStems',
          'resolvePalaceStemsAndLaiNhan',
          'classifyTuHoaRelations',
          'detectPhiHoaStructuralPatterns',
          'traceKyChuyenKyFromEdges',
        ],
      },
      {
        defectId: 'DEF-PT-W14-05',
        modules: [
          'backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js',
          'backend/private/phiTinh/index.js',
        ],
        defectClass: 'CONFLICTING_PROFILE_AUDITOR_AND_SILENT_WINNER_GUARDS',
        remediatedTargets: [
          'auditConflictingTuHoaProfileDefinitions',
          'inspectCrossSchoolTuHoaStemMatrix',
          'compareChartTuHoaPlacementsAcrossProfiles',
          'analyzeLaiNhanFlyingGeometryAcrossProfiles',
        ],
      },
    ],
    dimension1TenStemCrossSchoolMatrix: buildDimension1TenStemAudit(),
    dimension2SchoolDependentCarrierPlacements: buildDimension2CarrierPlacementAudit(),
    dimension3LaiNhan120StructuralStates: buildDimension3LaiNhan120Audit(),
    dimension4FlyingGeometryAndChains: buildDimension4FlyingGeometryAudit(),
    dimension5NatalVsTemporalBoundaries: buildDimension5BoundaryAudit(),
    dimension6ConflictingProfileDefinitions: buildDimension6ConflictingProfilesAudit(),
  };

  const forbidden = findForbiddenKeyViolations(body);
  if (forbidden.length > 0) {
    throw new Error(`FORBIDDEN_OUTPUT_KEYS_FOUND:${forbidden.join(',')}`);
  }
  const dated = datedEventProblems(body, '$', 1);
  if (dated.length > 0) {
    throw new Error(`DATED_EVENT_VIOLATION:${dated.join(',')}`);
  }
  const hygiene = auditTemporalThreePlateOutput({ ...body, proseAllowed: false });
  if (!hygiene.ok) {
    throw new Error(`OUTPUT_HYGIENE_FAILED:${hygiene.problems.join(',')}`);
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
      console.error('CHECK FAILED: phi-tinh-hardening-audit.v1.json drifted from deterministic build');
      process.exit(1);
    }
    const parsed = JSON.parse(actualJson);
    console.log(
      `PASS --check: phi-tinh-hardening-audit.v1.json verified (10 profiles, 120 Lai Nhân states, ${parsed.dimension6ConflictingProfileDefinitions.negativeAdversarialChecks.length} conflicting-profile checks, sha256=${parsed.artifactSha256.slice(0, 16)}...)`,
    );
    return;
  }

  writeFileSync(ARTIFACT_PATH, expectedJson, 'utf8');
  const parsed = JSON.parse(expectedJson);
  console.log(
    `GENERATED phi-tinh-hardening-audit.v1.json (10 profiles, 120 Lai Nhân states, ${parsed.dimension6ConflictingProfileDefinitions.negativeAdversarialChecks.length} conflicting-profile checks, sha256=${parsed.artifactSha256.slice(0, 16)}...)`,
  );
}

main();
