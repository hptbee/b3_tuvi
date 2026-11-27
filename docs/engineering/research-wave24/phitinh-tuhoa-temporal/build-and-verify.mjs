#!/usr/bin/env node
// Deterministic builder and --check verifier for Anti 3 Wave 24 Cohort 2 ([Anti3][PhiTinh][Temporal]):
// Workstreams D (D01-D05), E (E01-E07), F (F01-F09), WPQ-01..08, and all 17 #989 D02 live witnesses.
// Usage:
//   node docs/engineering/research-wave24/phitinh-tuhoa-temporal/build-and-verify.mjs
//   node docs/engineering/research-wave24/phitinh-tuhoa-temporal/build-and-verify.mjs --check
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates } from '../../../../backend/src/calendar/b3Calendar.js';
import { DIA_CHI } from '../../../../backend/src/engine/constants.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import {
  createD3Hook,
  profilePinsProblem,
  profileSetIdentity,
  unassignedCellGuard,
} from '../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
  D7_CONVENTION_DECISIONS,
  D7_DAU_QUAN_BOUNDARY_LOCK,
  computeNatalVsAnnualDauQuanBoundary,
  d7ConventionAdoption,
} from '../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  TU_HOA_PROFILE_IDS,
  TU_HOA_SLOTS,
  TU_HOA_STEMS,
  verifyRuntimeEngineProfile,
} from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { CLASSICAL_MAJOR_PROFILE, classicalMajorPeriod } from '../../../../backend/src/time/classicalMajor.js';
import {
  MODERN_MAJOR_PROFILE,
  modernMajorPeriod,
  modernMajorStem,
} from '../../../../backend/src/time/modernMajor.js';
import { MODERN_MINOR_PROFILE, modernMinorBranch } from '../../../../backend/src/time/modernMinor.js';
import { LUU_THAI_TUE_PROFILE, luuThaiTuePosition } from '../../../../backend/src/time/temporalStructure.js';
import { castLocalChart, chartDigestLocal } from '../../../../backend/private/phiTinh/chartDigestLocal.js';
import {
  ALL_CROSS_SCHOOL_PROFILE_IDS,
  B3_PINNED_PROFILE_IDS,
  CONSENSUS_TU_HOA_STEMS,
  D3_OWNER_DECISION_OPTIONS_4,
  DISPUTED_TU_HOA_STEMS,
  EXTENDED_TU_HOA_PROFILES,
  LAI_NHAN_BRANCH_BY_STEM,
  MAX_CHAIN_DEPTH,
  MULTI_PLATE_SCHOOL_IDS,
  NAM_BAC_DAU_STAR_CLASSIFICATION,
  NHAT_LUC_VS_KHI_SO_VI_12,
  NON_NATAL_BLOCKED_LAYERS,
  PHI_TINH_MODES,
  UNATTESTED_FOLK_TU_HOA_SWAPS,
  WANLI_1607_DISPOSITION_COUNTS,
  WANLI_1607_PACKAGE_SHA256,
  WPQ_PREDICATE_CONTRACT_REGISTRY,
  analyzePhiHoaStructuralRelations,
  auditConflictingTuHoaProfileDefinitions,
  auditTemporalThreePlateOutput,
  auditUnattestedFolkTuHoaVariants,
  buildPhiHoaGraph,
  classifyTuHoaRelations,
  compareChartAgainstWanli1607Provenance,
  computeFlyingTransformation,
  computeStartAgeDivergenceMatrix,
  computeWanli1607StarAndMenhPositions,
  createTemporalEvalContext,
  detectPhiHoaStructuralPatterns,
  enumerateAll120LaiNhanStates,
  evaluateAllWpqTemporalPredicates,
  evaluateClassicalFiveYearNamBacDauSplit,
  evaluateD3NatalGuardVector,
  evaluateDaiVanAndTrangSinhProfile,
  evaluateDaiVanAndTrangSinhProfileWithContext,
  evaluateDauQuanAndLeapBoundaryContract,
  evaluateMultiPlatePhiTinhInteractions,
  evaluateMultiPlatePhiTinhInteractionsWithContext,
  evaluateNatalStaticSongLocAndKyAntecedents,
  evaluateNatalVsTemporalBoundaryLock,
  evaluateSongLocAndSongKyContract,
  evaluateTieuVanAndLuuTinhOverlay,
  evaluateTieuVanAndLuuTinhOverlayWithContext,
  evaluateTrungChauThreePlateOverlayWithContext,
  inspectCrossSchoolTuHoaStemMatrix,
  inspectWanli1607HistoricalMatrix,
  inspectWpqTemporalContractMapping,
  loadWanli1607ComparisonCorpus,
  lookupWanli1607RecordByCell,
  opposite17,
  resolvePalaceStems,
  resolvePalaceStemsAndLaiNhan,
  traceKyChuyenKy,
  traceKyChuyenKyFromEdges,
  validateTemporalPhiTinhAuthority,
} from '../../../../backend/private/phiTinh/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const ARTIFACT_PATH = path.join(__dirname, 'wave24-phitinh-temporal-audit.v1.json');

const WAVE23_HANDOFF_PATH = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'advanced-wave23-anti3-handoffs',
  'wave23-advanced-anti3-handoffs.v1.json',
);
const WAVE22_SCHOOL44_PATH = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'supporting-wave22-accounting-and-school44',
  'wave22-corrected-948-accounting-and-school44.v1.json',
);
const WAVE22_M3B_PATH = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'schools-wave22-bacphai-khamthien-tuhoa-temporal',
  'wave22-bacphai-khamthien-tuhoa-temporal.v1.json',
);
const TU_HOA_MAP_PATH = path.join(REPO_ROOT, 'backend', 'src', 'data', 'tuHoaMap.json');
const PROFILES_V1_PATH = path.join(REPO_ROOT, 'backend', 'src', 'knowledge', 'tuHoa', 'profiles.v1.json');
const PHI_TINH_DIR = path.join(REPO_ROOT, 'backend', 'private', 'phiTinh');

const EXPECTED_WAVE23_PACKAGE_SHA256 = '4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545';
const EXPECTED_WAVE23_D02_PROOF_SHA256 = '5567dcca05f74f5bd631c202473f357a26cc3b68cae38c2d74554f61a8674c6d';
const EXPECTED_WAVE22_SCHOOL44_SHA256 = 'd66050a3aeff3d12ceaaa9cdf17f0ade6bd878f686c4412c41cf7005bb1d48f1';
const EXPECTED_WAVE22_M3B_SHA256 = '42def6b6e8f6d4ae9fc4de87bb3452db4b473bb1d2bb04af89de4cbf8ed03d5d';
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

function verifyUpstreamPackageSha(filePath, expectedSha) {
  const parsed = JSON.parse(readFileSync(filePath, 'utf8').replaceAll('\r\n', '\n'));
  const { packageSha256, ...withoutSha } = parsed;
  const recomputed = createHash('sha256').update(canonicalJson(withoutSha), 'utf8').digest('hex');
  return {
    parsed,
    recordedSha256: packageSha256,
    recomputedSha256: recomputed,
    matchesExpected: packageSha256 === expectedSha && recomputed === expectedSha,
  };
}

function buildUpstreamAndPackagingPins() {
  const w23 = verifyUpstreamPackageSha(WAVE23_HANDOFF_PATH, EXPECTED_WAVE23_PACKAGE_SHA256);
  const w22School44 = verifyUpstreamPackageSha(WAVE22_SCHOOL44_PATH, EXPECTED_WAVE22_SCHOOL44_SHA256);
  const w22M3b = verifyUpstreamPackageSha(WAVE22_M3B_PATH, EXPECTED_WAVE22_M3B_SHA256);
  const d02 = w23.parsed.workstreamD02_tuHoaPhiTinhKhamThienContracts;

  const tuHoaMapLfSha256 = lfSha256(TU_HOA_MAP_PATH);
  const profilesV1LfSha256 = lfSha256(PROFILES_V1_PATH);
  const d3Identity = profileSetIdentity();
  const runtimeEngineOk = verifyRuntimeEngineProfile().ok && profilePinsProblem() === null;

  const phiTinhJsFiles = readdirSync(PHI_TINH_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  let previewImportCount = 0;
  let ajvImportCount = 0;
  for (const fileName of phiTinhJsFiles) {
    const src = readFileSync(path.join(PHI_TINH_DIR, fileName), 'utf8');
    if (src.includes('preview/evaluate.js')) previewImportCount += 1;
    if (/\bfrom\s+['"]ajv['"]|\bimport\s*\(\s*['"]ajv['"]/.test(src)) ajvImportCount += 1;
  }
  const indexSrc = readFileSync(path.join(PHI_TINH_DIR, 'index.js'), 'utf8');
  const indexFsFree = !indexSrc.includes('node:fs');

  const checks = {
    wave23HandoffShaMatches: w23.matchesExpected,
    wave23D02ProofShaMatches: d02?.proofReceiptSha256 === EXPECTED_WAVE23_D02_PROOF_SHA256,
    wave22School44ShaMatches: w22School44.matchesExpected,
    wave22M3bShaMatches: w22M3b.matchesExpected,
    tuHoaMapUnchanged: tuHoaMapLfSha256 === EXPECTED_TU_HOA_MAP_LF_SHA256,
    profilesV1Unchanged: d3Identity.profileSetSha256 === EXPECTED_PROFILE_SET_SHA256 && runtimeEngineOk,
    phiTinhDecoupledFromPreviewAjv: previewImportCount === 0 && ajvImportCount === 0 && indexFsFree,
  };

  return {
    d02,
    w22M3bParsed: w22M3b.parsed,
    summary: {
      passed: Object.values(checks).every(Boolean),
      checks,
      wave23PackageSha256: w23.recordedSha256,
      wave23D02ProofReceiptSha256: d02.proofReceiptSha256,
      wave22School44PackageSha256: w22School44.recordedSha256,
      wave22M3bPackageSha256: w22M3b.recordedSha256,
      tuHoaMapLfSha256,
      profilesV1LfSha256,
      d3ProfileSetSha256: d3Identity.profileSetSha256,
      phiTinhModuleCount: phiTinhJsFiles.length,
      previewEvaluateImportCount: previewImportCount,
      ajvDirectImportCount: ajvImportCount,
    },
  };
}

function buildWorkstreamDAudit(d02, w22M3bParsed) {
  // D01 & D02: 10 stems x 10 profiles x 4 slots = 400 cells exact parity with #980 & #989
  const matrixRes = inspectCrossSchoolTuHoaStemMatrix();
  const handoffTuHoa = d02.tuHoa10StemAndDisputedVariantsContract;
  const m3bTenStems = w22M3bParsed.workstreamP.tenStemDecisionMatrix;

  let exactCellMatches = 0;
  let attestedCellsCount = 0;
  let unresolvedCellsCount = 0;

  for (const stemRow of m3bTenStems) {
    const stemName = stemRow.stemName;
    for (const pid of ALL_CROSS_SCHOOL_PROFILE_IDS) {
      const localRow = EXTENDED_TU_HOA_PROFILES[pid].rows[stemName];
      const upstreamRow = stemRow.slots.map((sl) => sl.byProfile[pid]);
      for (let i = 0; i < 4; i += 1) {
        if (localRow[i] === upstreamRow[i]) exactCellMatches += 1;
        if (localRow[i] === 'UNRESOLVED_OR_GATED') unresolvedCellsCount += 1;
        else attestedCellsCount += 1;
      }
    }
  }

  // Folk variant auditor check
  const folkProbeRows = structuredClone(EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows);
  folkProbeRows.Giáp = ['liem_trinh', 'pha_quan', 'van_khuc', 'thai_duong'];
  folkProbeRows.Mậu = ['tham_lang', 'thai_am', 'thien_co', 'thai_duong'];
  folkProbeRows.Canh = ['thai_duong', 'thai_am', 'vu_khuc', 'thien_dong'];
  folkProbeRows.Tân = ['cu_mon', 'thai_duong', 'van_xuong', 'van_khuc'];
  folkProbeRows.Nhâm = ['thien_luong', 'tu_vi', 'vu_khuc', 'vu_khuc'];
  folkProbeRows.Quý = ['pha_quan', 'cu_mon', 'tham_lang', 'tham_lang'];
  const folkRejected = auditUnattestedFolkTuHoaVariants(folkProbeRows);
  const attestedAccepted = auditUnattestedFolkTuHoaVariants(EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows);

  const d01Passed =
    matrixRes.ok === true &&
    exactCellMatches === 400 &&
    attestedCellsCount === 381 &&
    unresolvedCellsCount === 19 &&
    JSON.stringify(matrixRes.consensusStemsAllProfiles) === JSON.stringify(CONSENSUS_TU_HOA_STEMS) &&
    JSON.stringify(matrixRes.disputedStemsExtendedAll) === JSON.stringify(DISPUTED_TU_HOA_STEMS) &&
    matrixRes.winnerProfileId === null &&
    matrixRes.decisionOutcome === 'AI_NO_DECISION';

  const d02Passed =
    JSON.stringify(matrixRes.disputedCellsB3D3) ===
      JSON.stringify(['Canh:hoa_khoa', 'Canh:hoa_ky', 'Tân:hoa_quyen', 'Nhâm:hoa_khoa']) &&
    JSON.stringify(matrixRes.disputedCellsExtendedAll) ===
      JSON.stringify([
        'Mậu:hoa_khoa',
        'Canh:hoa_khoa',
        'Canh:hoa_ky',
        'Tân:hoa_quyen',
        'Nhâm:hoa_khoa',
        'Quý:hoa_khoa',
      ]) &&
    folkRejected.ok === false &&
    folkRejected.unattestedCount === UNATTESTED_FOLK_TU_HOA_SWAPS.length &&
    attestedAccepted.ok === true &&
    handoffTuHoa.unanimousStems5.length === 5 &&
    handoffTuHoa.disputedStemVariants.length === 5;

  // D03: Partial Bắc Phái / Khâm Thiên (21/40 attested vs 19/40 unresolved/gated; zero cross-profile fallback)
  const partialProf = EXTENDED_TU_HOA_PROFILES['bac-phai-kham-thien-attested-partial'];
  const sampleChart = castLocalChart({ year: 1990, month: 8, day: 12, hour: 8, gender: 1 }).normalizedChart;
  const partialGraph = buildPhiHoaGraph(sampleChart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'bac-phai-kham-thien-18-star',
  });
  const unresolvedFlyCanhKhoa = computeFlyingTransformation({
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'bac-phai-kham-thien-18-star',
    fromBranchId: 5,
    palaceStemIndex: 6,
    slot: 'hoa_khoa',
    chart: sampleChart,
  });
  const unresolvedEdgesNeverFilled = partialGraph.edges.every((e) => {
    const slotIdx = TU_HOA_SLOTS.indexOf(e.hoaSlot);
    const profCell = partialProf.rows[e.sourceStem][slotIdx];
    if (profCell === 'UNRESOLVED_OR_GATED') {
      return e.edgeStatus !== 'RESOLVED' && e.targetBranchId === null && e.targetFunction === null;
    }
    return true;
  });

  const d03Passed =
    partialProf.attestedCellCount === 21 &&
    partialProf.unresolvedCellCount === 19 &&
    partialGraph.ok === true &&
    partialGraph.status === 'PARTIAL_UNRESOLVED' &&
    partialGraph.edgeStats.resolvedEdgeCount === 25 &&
    partialGraph.edgeStats.failedClosedEdgeCount === 23 &&
    unresolvedEdgesNeverFilled &&
    unresolvedFlyCanhKhoa.status === 'UNRESOLVED' &&
    unresolvedFlyCanhKhoa.reasonCode === 'COMPARATIVE_CELL_UNRESOLVED_OR_GATED' &&
    unresolvedFlyCanhKhoa.toBranchId === null;

  // D04: D3-A/B/C, D3-EXT-01, and D-3 valid / missing / wrong-profile / non-natal / forged controls
  const d3ValidGiap = evaluateD3NatalGuardVector({
    vectorId: 'W24-D04-VALID-CONSENSUS',
    input: {
      stemIndex: 0,
      stars: ['liem_trinh'],
      leaf: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
    },
  });
  const d3DisputedCanhKhoa = evaluateD3NatalGuardVector({
    vectorId: 'W24-D04-DISPUTED-CANH-KHOA',
    input: {
      stemIndex: 6,
      stars: ['thai_am', 'thien_phu', 'thien_dong'],
      leaf: { op: 'tu_hoa', target: 'menh', star: 'thai_am', hoa: 'hoa_khoa' },
    },
  });
  const d3MissingCell = unassignedCellGuard({ stemIndex: -1, slot: 'hoa_loc' });
  const d3WrongProfileGraph = buildPhiHoaGraph(sampleChart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'FORGED_UNKNOWN_PROFILE',
  });
  const d3ForgedSpoof = evaluateNatalVsTemporalBoundaryLock({
    d3TuHoaActive: true,
    approved: true,
  });
  const nonNatalChecks = NON_NATAL_BLOCKED_LAYERS.map((layer) => evaluateNatalVsTemporalBoundaryLock({ requestedLayer: layer }));
  const allNonNatalRefused = nonNatalChecks.every(
    (r) => r.ok === false && r.reasonCode === 'TU_HOA_DECADAL_OUT_OF_SCOPE',
  );
  const all10Audit = auditConflictingTuHoaProfileDefinitions(
    ALL_CROSS_SCHOOL_PROFILE_IDS.map((pid) => EXTENDED_TU_HOA_PROFILES[pid]),
  );

  const d04Passed =
    D3_OWNER_DECISION_OPTIONS_4.length === 4 &&
    d3ValidGiap.ok === true &&
    d3ValidGiap.mergedResult === 'MATCH' &&
    d3DisputedCanhKhoa.ok === true &&
    d3DisputedCanhKhoa.mergedResult === 'UNRESOLVED' &&
    d3DisputedCanhKhoa.raisesConflictReason === 'TU_HOA_PROFILE_DEPENDENT' &&
    d3MissingCell.assigned === false &&
    d3MissingCell.reason === 'TU_HOA_UNASSIGNED_CELL' &&
    d3WrongProfileGraph.ok === false &&
    d3ForgedSpoof.ok === false &&
    d3ForgedSpoof.reasonCode === 'AUTHORITY_SPOOFING_FORBIDDEN' &&
    allNonNatalRefused &&
    all10Audit.ok === true &&
    all10Audit.winnerProfileId === null;

  // D05: #978 44-record Wanli 1607 historical comparison read-only provenance API
  const corpus1607 = loadWanli1607ComparisonCorpus();
  const matrix1607 = inspectWanli1607HistoricalMatrix();
  const condLookup = lookupWanli1607RecordByCell('thien_dieu:thien_di');
  const spoof1607 = inspectWanli1607HistoricalMatrix({ allowConditionalAutoEquivalence: true });
  const chartBeforeDigest = chartDigestLocal(sampleChart);
  const cmp1607 = compareChartAgainstWanli1607Provenance(sampleChart);
  const chartAfterDigest = chartDigestLocal(sampleChart);
  const pos1607 = computeWanli1607StarAndMenhPositions({
    chiYearIndex: 7,
    lunarMonth: 6,
    lunarDay: 22,
    hourBranch: 5,
  });

  const all44NonAutoNonReleasable = corpus1607.records44.every(
    (r) =>
      r.autoEquivalentToNamPhai === false &&
      r.releasableInV3 === false &&
      r.blockedFromNamPhaiServing === true &&
      r.publication === 'WITHHELD' &&
      r.interpretationAllowed === false,
  );

  const d05Passed =
    corpus1607.packageSha256 === WANLI_1607_PACKAGE_SHA256 &&
    matrix1607.ok === true &&
    matrix1607.totalRecords === 44 &&
    JSON.stringify(matrix1607.dispositionCounts) === JSON.stringify(WANLI_1607_DISPOSITION_COUNTS) &&
    matrix1607.conditionalEquivalenceCells.length === 6 &&
    matrix1607.nameCollisionCells.length === 10 &&
    matrix1607.placementConflictCells.length === 23 &&
    matrix1607.palaceScopeConflictCells.length === 5 &&
    all44NonAutoNonReleasable &&
    condLookup.ok === true &&
    condLookup.record.disposition === 'CONDITIONAL_EQUIVALENCE' &&
    condLookup.record.autoEquivalentToNamPhai === false &&
    condLookup.record.releasableInV3 === false &&
    spoof1607.ok === false &&
    cmp1607.ok === true &&
    pos1607.ok === true &&
    chartBeforeDigest === chartAfterDigest;

  const items = {
    D01: {
      passed: d01Passed,
      exactCellMatches400: exactCellMatches,
      attestedCellsCount,
      unresolvedCellsCount,
      consensusStems: matrixRes.consensusStemsAllProfiles,
      disputedStems: matrixRes.disputedStemsExtendedAll,
      matrixSha256: matrixRes.matrixSha256,
    },
    D02: {
      passed: d02Passed,
      disputedCellsB3D3: matrixRes.disputedCellsB3D3,
      disputedCellsExtended6: matrixRes.disputedCellsExtendedAll,
      unattestedFolkSwapsRejectedCount: folkRejected.unattestedCount,
      winnerProfileId: matrixRes.winnerProfileId,
      decisionOutcome: matrixRes.decisionOutcome,
    },
    D03: {
      passed: d03Passed,
      partialProfileId: 'bac-phai-kham-thien-attested-partial',
      attestedCellCount: partialProf.attestedCellCount,
      unresolvedCellCount: partialProf.unresolvedCellCount,
      sampleGraphResolvedEdges: partialGraph.edgeStats.resolvedEdgeCount,
      sampleGraphFailedClosedEdges: partialGraph.edgeStats.failedClosedEdgeCount,
      unresolvedEdgesNeverFilledFromOtherProfile: unresolvedEdgesNeverFilled,
    },
    D04: {
      passed: d04Passed,
      ownerDecisionOptionsCount: D3_OWNER_DECISION_OPTIONS_4.length,
      validConsensusOutcome: d3ValidGiap.mergedResult,
      disputedCanhKhoaReason: d3DisputedCanhKhoa.raisesConflictReason,
      unassignedCellReason: d3MissingCell.reason,
      nonNatalRefusedLayerCount: nonNatalChecks.length,
      forgedSpoofReason: d3ForgedSpoof.reasonCode,
    },
    D05: {
      passed: d05Passed,
      upstreamPackageSha256: corpus1607.packageSha256,
      totalRecords: matrix1607.totalRecords,
      dispositionCounts: matrix1607.dispositionCounts,
      conditionalEquivalenceAutoPromoted: false,
      namPhaiChartDigestImmutable: chartBeforeDigest === chartAfterDigest,
    },
  };

  return {
    passed: Object.values(items).every((x) => x.passed === true),
    items,
  };
}

function buildWorkstreamEAudit() {
  // E01: 48-edge palace-stem & Ngũ Hổ Độn graph
  const canhChart = castLocalChart({ year: 1990, month: 8, day: 12, hour: 8, gender: 1 }).normalizedChart;
  const graph93 = buildPhiHoaGraph(canhChart, {
    mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
    tuHoaProfileId: 'RUNTIME_ENGINE',
  });
  const graph18 = buildPhiHoaGraph(canhChart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
  });
  const uniqueEdgeKeys93 = new Set(graph93.edges.map((e) => `${e.sourceBranchId}:${e.hoaSlot}`));
  const structuralCanh = analyzePhiHoaStructuralRelations(graph18);
  const [uncY, uncM, uncD] = b3LunarYearUncertainDates()[0].split('-').map(Number);
  const uncChart = castLocalChart({ year: uncY, month: uncM, day: uncD, hour: 12, gender: 1 }).normalizedChart;
  const uncGraph = buildPhiHoaGraph(uncChart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
  });

  const e01Passed =
    graph93.ok === true &&
    graph93.edges.length === 48 &&
    uniqueEdgeKeys93.size === 48 &&
    graph93.edgeStats.resolvedEdgeCount === 48 &&
    structuralCanh.ok === true &&
    structuralCanh.tuHoaRelations.counts.totalEdges === 48 &&
    structuralCanh.tuHoaRelations.phiNhapBatXuatCount + structuralCanh.tuHoaRelations.phiNhapDischargedCount ===
      48 - structuralCanh.tuHoaRelations.lyTamCount &&
    uncGraph.ok === false &&
    uncGraph.status === 'UNRESOLVED' &&
    uncGraph.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';

  // E02: All 120 Lai Nhân Cung states
  const all120 = enumerateAll120LaiNhanStates();
  const distinctTargetBranches = [...new Set(all120.map((s) => s.laiNhanBranchId))].sort((a, b) => a - b);
  const tiSuuSelected = all120.filter((s) => s.laiNhanBranchId === 1 || s.laiNhanBranchId === 2).length;
  const tanCollisions = all120.filter(
    (s) =>
      s.birthYearStemIndex === 7 &&
      JSON.stringify(s.naive12BranchHits) === JSON.stringify([2, 4]) &&
      s.laiNhanBranchId === 4,
  ).length;
  const nhamCollisions = all120.filter(
    (s) =>
      s.birthYearStemIndex === 8 &&
      JSON.stringify(s.naive12BranchHits) === JSON.stringify([1, 3]) &&
      s.laiNhanBranchId === 3,
  ).length;
  const selfOriginMenhCount = all120.filter((s) => s.laiNhanClassification === 'NOI_CUC_TU_LAP_MENH').length;

  // Bijection within fixed Mệnh vs global 12-to-1 across 120 states
  let fixedMenhBijections = 0;
  for (let menh = 1; menh <= 12; menh += 1) {
    const slice = all120.filter((s) => s.menhBranchId === menh);
    const fns = new Set(slice.map((s) => s.laiNhanFunctionId));
    const branches = new Set(slice.map((s) => s.laiNhanBranchId));
    if (slice.length === 10 && fns.size === 10 && branches.size === 10) {
      fixedMenhBijections += 1;
    }
  }
  const globalPreimageEach12 = distinctTargetBranches.every(
    (b) => all120.filter((s) => s.laiNhanBranchId === b).length === 12,
  );
  const castParityTan = resolvePalaceStemsAndLaiNhan(
    7,
    castLocalChart({ year: 1991, month: 5, day: 20, hour: 14, gender: -1 }).normalizedChart,
  );

  const e02Passed =
    all120.length === 120 &&
    JSON.stringify(distinctTargetBranches) === JSON.stringify([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) &&
    LAI_NHAN_BRANCH_BY_STEM.length === 10 &&
    tiSuuSelected === 0 &&
    tanCollisions === 12 &&
    nhamCollisions === 12 &&
    selfOriginMenhCount === 10 &&
    fixedMenhBijections === 12 &&
    globalPreimageEach12 &&
    castParityTan.ok === true &&
    castParityTan.laiNhanBranchId === 4 &&
    NHAT_LUC_VS_KHI_SO_VI_12.length === 12;

  // E03: School-specific Tự Hóa Ly Tâm vs Hướng Tâm
  const pat18 = detectPhiHoaStructuralPatterns(graph18);
  const rel18 = classifyTuHoaRelations(graph18);
  const lyTamEdgesValid = graph18.edges
    .filter((e) => e.tuHoaAxis === 'LY_TAM')
    .every((e) => e.targetBranchId === e.sourceBranchId && typeof e.starId === 'string');
  const huongTamEdgesValid = graph18.edges
    .filter((e) => e.tuHoaAxis === 'HUONG_TAM')
    .every((e) => e.targetBranchId === opposite17(e.sourceBranchId) && typeof e.starId === 'string');

  const e03Passed =
    pat18.ok === true &&
    rel18.ok === true &&
    pat18.lyTamCount === rel18.lyTamCount &&
    pat18.huongTamCount === rel18.huongTamCount &&
    lyTamEdgesValid &&
    huongTamEdgesValid &&
    datedEventProblems(rel18).length === 0;

  // E04 & E05: Two-stratum Song Lộc & Song Kỵ contracts
  const natalStaticConsensus = evaluateNatalStaticSongLocAndKyAntecedents(canhChart);
  const natalStaticRuntime = evaluateNatalStaticSongLocAndKyAntecedents(canhChart, {
    tuHoaProfileId: 'RUNTIME_ENGINE',
  });
  const twoStrataEval = evaluateSongLocAndSongKyContract(canhChart, {
    viewDate: { year: 2025, month: 6, day: 15 },
    nominalAge: 36,
  });
  const twoStrataPartialKhamThien = evaluateNatalStaticSongLocAndKyAntecedents(
    { year: 1988, month: 6, day: 15, hour: 10, gender: 1 },
    { tuHoaProfileId: 'bac-phai-kham-thien-attested-partial' },
  );

  const e04Passed =
    natalStaticRuntime.ok === true &&
    natalStaticRuntime.classicalSongLoc.sourceStratum === 'CLASSICAL_STATIC_NATAL_LOC_TON_PLUS_HOA_LOC' &&
    natalStaticRuntime.classicalSongLoc.bothKept === true &&
    natalStaticRuntime.classicalSongLoc.netting === false &&
    natalStaticRuntime.classicalSongLoc.polarityInference === 'NONE' &&
    twoStrataEval.ok === true &&
    twoStrataEval.classicalAndMultiPlateKeptSeparate === true &&
    twoStrataEval.duplicatePathCount === 0;

  const e05Passed =
    natalStaticConsensus.ok === true &&
    natalStaticConsensus.classicalSongKyAntecedents.status === 'UNRESOLVED_TU_HOA_PROFILE_DEPENDENT' &&
    natalStaticRuntime.classicalSongKyAntecedents.maxSingleNatalHoaKyCount === 1 &&
    natalStaticRuntime.classicalSongKyAntecedents.dualNatalHoaKyPossibleWithoutMultiPlate === false &&
    twoStrataPartialKhamThien.ok === true &&
    twoStrataEval.stratum2PostMingMultiPlate.evaluated === true &&
    twoStrataEval.stratum2PostMingMultiPlate.temporalActivation === 'BLOCKED_UNADOPTED' &&
    twoStrataEval.netting === false;

  // E06: Bounded Kỵ Chuyển Kỵ traversal (maxHops: 12), loops, cycles, unresolved, duplicate guards
  const selfLoopEdges = [{ fromBranchId: 3, toBranchId: 3, slot: 'hoa_ky', starId: 'van_khuc', edgeStatus: 'RESOLVED' }];
  const twoCycleEdges = [
    { fromBranchId: 3, toBranchId: 9, slot: 'hoa_ky', starId: 'van_khuc', edgeStatus: 'RESOLVED' },
    { fromBranchId: 9, toBranchId: 3, slot: 'hoa_ky', starId: 'van_xuong', edgeStatus: 'RESOLVED' },
  ];
  const ring12Edges = Array.from({ length: 12 }, (_, idx) => ({
    fromBranchId: idx + 1,
    toBranchId: idx === 11 ? 1 : idx + 2,
    slot: 'hoa_ky',
    starId: 'liem_trinh',
    edgeStatus: 'RESOLVED',
  }));
  const duplicateKyEdges = [
    { fromBranchId: 3, toBranchId: 5, slot: 'hoa_ky', starId: 'van_khuc', edgeStatus: 'RESOLVED' },
    { fromBranchId: 3, toBranchId: 7, slot: 'hoa_ky', starId: 'van_xuong', edgeStatus: 'RESOLVED' },
  ];
  const unresolvedKyEdges = [
    { fromBranchId: 3, toBranchId: 5, slot: 'hoa_ky', starId: 'van_khuc', edgeStatus: 'RESOLVED' },
    { fromBranchId: 5, toBranchId: null, slot: 'hoa_ky', starId: null, edgeStatus: 'FAILED_CLOSED_UNRESOLVED' },
  ];

  const trSelf = traceKyChuyenKy(selfLoopEdges, 3, { maxHops: MAX_CHAIN_DEPTH });
  const trTwo = traceKyChuyenKy(twoCycleEdges, 3, { maxHops: MAX_CHAIN_DEPTH });
  const trRing12 = traceKyChuyenKy(ring12Edges, 1, { maxHops: MAX_CHAIN_DEPTH });
  const trTrunc5 = traceKyChuyenKy(ring12Edges, 1, { maxHops: 5 });
  const trDup = traceKyChuyenKy(duplicateKyEdges, 3, { maxHops: MAX_CHAIN_DEPTH });
  const trUnres = traceKyChuyenKy(unresolvedKyEdges, 3, { maxHops: MAX_CHAIN_DEPTH });
  const graphShaBefore = graph18.edgesSha256;
  traceKyChuyenKyFromEdges(graph18.edges, 1, 12);
  const graphShaAfter = graph18.edgesSha256;

  const e06Passed =
    MAX_CHAIN_DEPTH === 12 &&
    trSelf.cycleClosed === true &&
    trSelf.hopCount === 1 &&
    trTwo.cycleClosed === true &&
    trTwo.hopCount === 2 &&
    trRing12.cycleClosed === true &&
    trRing12.hopCount === 12 &&
    trTrunc5.status === 'TRUNCATED_MAX_HOPS' &&
    trTrunc5.reasonCode === 'MAX_HOP_GUARD_ABORT' &&
    trDup.ok === false &&
    trDup.reasonCode === 'DUPLICATE_OUTGOING_HOA_KY_EDGE' &&
    trUnres.status === 'UNRESOLVED' &&
    graphShaBefore === graphShaAfter;

  // E07: Multi-plate engine contracts (duplicate vs distinct carrier, self vs opposite trigger, distinct periods, context reuse)
  const ctx = createTemporalEvalContext();
  const mpDirect = evaluateMultiPlatePhiTinhInteractions(canhChart, {
    viewDate: { year: 2025, month: 6, day: 15 },
    nominalAge: 36,
  });
  const mpWithCtx = evaluateMultiPlatePhiTinhInteractionsWithContext(
    canhChart,
    { viewDate: { year: 2025, month: 6, day: 15 }, nominalAge: 36 },
    {},
    ctx,
  );
  // Same stem repetition probe: Canh 1990 viewed in 2030 (Canh Tuất -> natal Stem Canh == viewing Stem Canh!)
  const mpRepeatedStem = evaluateMultiPlatePhiTinhInteractions(canhChart, {
    viewDate: { year: 2030, month: 6, day: 15 },
  });

  const e07Passed =
    mpDirect.ok === true &&
    JSON.stringify(mpDirect) === JSON.stringify(mpWithCtx) &&
    mpDirect.winner === null &&
    mpDirect.decisionOutcome === 'AI_NO_DECISION' &&
    mpDirect.netting === false &&
    JSON.stringify(mpDirect.crossSchoolComparison.schools) === JSON.stringify(MULTI_PLATE_SCHOOL_IDS) &&
    mpDirect.crossSchoolComparison.bySchool.KHAM_THIEN.unresolvedOutcomeSummary.totalUnresolvedSlots > 0 &&
    mpDirect.crossSchoolComparison.bySchool.NAM_PHAI.unresolvedOutcomeSummary.totalUnresolvedSlots === 0 &&
    mpRepeatedStem.ok === true &&
    mpRepeatedStem.crossSchoolComparison.bySchool.NAM_PHAI.distinctPeriodSummary.repeatedPeriodStems.length > 0 &&
    mpRepeatedStem.songLocOverlaps.some((o) => o.carrierRelation === 'DUPLICATE_CARRIER_SAME_STAR');

  const items = {
    E01: {
      passed: e01Passed,
      edgeCount: graph93.edges.length,
      uniqueEdgeKeysCount: uniqueEdgeKeys93.size,
      uncertainCalendarGraphStatus: uncGraph.status,
    },
    E02: {
      passed: e02Passed,
      totalStates: all120.length,
      tiSuuSelectedCount: tiSuuSelected,
      tanCollisionStates: tanCollisions,
      nhamCollisionStates: nhamCollisions,
      selfOriginMenhCount,
      fixedMenhBijections,
    },
    E03: {
      passed: e03Passed,
      sampleLyTamCount: pat18.lyTamCount,
      sampleHuongTamCount: pat18.huongTamCount,
      lyTamEdgesValid,
      huongTamEdgesValid,
    },
    E04: {
      passed: e04Passed,
      classicalAndMultiPlateKeptSeparate: twoStrataEval.classicalAndMultiPlateKeptSeparate,
      duplicatePathCount: twoStrataEval.duplicatePathCount,
    },
    E05: {
      passed: e05Passed,
      disputedStemNatalKyStatus: natalStaticConsensus.classicalSongKyAntecedents.status,
      maxSingleNatalHoaKyCount: natalStaticRuntime.classicalSongKyAntecedents.maxSingleNatalHoaKyCount,
      multiPlateTemporalActivation: twoStrataEval.stratum2PostMingMultiPlate.temporalActivation,
    },
    E06: {
      passed: e06Passed,
      maxHopsDefault: MAX_CHAIN_DEPTH,
      selfLoopHopCount: trSelf.hopCount,
      twoCycleHopCount: trTwo.hopCount,
      ring12HopCount: trRing12.hopCount,
      truncatedStatus: trTrunc5.status,
      duplicateKyReasonCode: trDup.reasonCode,
      unresolvedSlotStatus: trUnres.status,
    },
    E07: {
      passed: e07Passed,
      directEqualsContextReuse: JSON.stringify(mpDirect) === JSON.stringify(mpWithCtx),
      khamThienUnresolvedSlots:
        mpDirect.crossSchoolComparison.bySchool.KHAM_THIEN.unresolvedOutcomeSummary.totalUnresolvedSlots,
      repeatedStemDetectedOn2030:
        mpRepeatedStem.crossSchoolComparison.bySchool.NAM_PHAI.distinctPeriodSummary.repeatedPeriodStems.length > 0,
    },
  };

  return {
    passed: Object.values(items).every((x) => x.passed === true),
    items,
  };
}

function buildWorkstreamFAudit(d02) {
  // F01: Exact 8 WPQ-01..08 contract mapping
  const wpqMap = inspectWpqTemporalContractMapping();
  const handoffPredicates8 = d02.temporalPredicateContracts.predicates8;
  const specIdsMatch =
    wpqMap.ok === true &&
    wpqMap.totalPredicates === 8 &&
    JSON.stringify(wpqMap.predicates8.map((p) => p.specId)) ===
      JSON.stringify(handoffPredicates8.map((p) => p.specId)) &&
    wpqMap.predicates8.every((p) => p.silentSubstitutionAllowed === false);

  const f01Passed =
    specIdsMatch &&
    wpqMap.explicitSchoolProfileBindings.includes(CLASSICAL_MAJOR_PROFILE) &&
    wpqMap.explicitSchoolProfileBindings.includes(MODERN_MAJOR_PROFILE) &&
    wpqMap.explicitSchoolProfileBindings.includes(MODERN_MINOR_PROFILE) &&
    wpqMap.explicitSchoolProfileBindings.includes(LUU_THAI_TUE_PROFILE);

  // F02: Đại Vận boundaries, direction, startAge, classical 5-year Nam/Bắc Đẩu split, pre-birth & pre-period rejection
  const startAgeMatrix = computeStartAgeDivergenceMatrix();
  const mauBirth = { day: 15, month: 6, year: 1988, hour: 10, gender: 1 };
  const prePeriodDv = evaluateDaiVanAndTrangSinhProfile(mauBirth, { nominalAge: 1 });
  const outOfBoundsDv = evaluateDaiVanAndTrangSinhProfile(mauBirth, { nominalAge: 128 });
  const postPeriodClassical = classicalMajorPeriod({
    menhBranchId: 9,
    cucNumber: 2,
    birthYearStem: 'Mậu',
    gender: 1,
    nominalAge: 122,
    natalLunar: { lunarMonth: 5, lunarDay: 2, isLeapMonth: false },
  });
  const preBirthMp = evaluateMultiPlatePhiTinhInteractions(mauBirth, {
    viewDate: { year: 1988, month: 3, day: 1 },
  });
  const preBirthPriorYearMp = evaluateMultiPlatePhiTinhInteractions(mauBirth, {
    viewDate: { year: 1987, month: 6, day: 15 },
  });
  const wpq06FirstHalf = evaluateClassicalFiveYearNamBacDauSplit(mauBirth, {
    nominalAge: 36,
    majorProfile: CLASSICAL_MAJOR_PROFILE,
    schoolTradition: 'TOAN_THU',
  });
  const wpq06SecondHalf = evaluateClassicalFiveYearNamBacDauSplit(mauBirth, {
    nominalAge: 41,
    majorProfile: CLASSICAL_MAJOR_PROFILE,
    schoolTradition: 'TOAN_THU',
  });
  const wpq06KhamThien = evaluateClassicalFiveYearNamBacDauSplit(mauBirth, {
    nominalAge: 41,
    majorProfile: MODERN_MAJOR_PROFILE,
    schoolTradition: 'KHAM_THIEN_MON',
  });
  const wpq06InvalidSub = evaluateClassicalFiveYearNamBacDauSplit(mauBirth, {
    nominalAge: 41,
    majorProfile: 'UNSUPPORTED_PROFILE',
  });

  const f02Passed =
    startAgeMatrix.length === 5 &&
    prePeriodDv.ok === true &&
    prePeriodDv.requestedAgeComparison.dv1Status === 'NOT_APPLIED' &&
    prePeriodDv.requestedAgeComparison.dv1Reason === 'before_first_period' &&
    prePeriodDv.requestedAgeComparison.dv4Status !== 'branch_placed' &&
    outOfBoundsDv.ok === false &&
    outOfBoundsDv.reasonCode === 'INVALID_NOMINAL_AGE' &&
    postPeriodClassical.status === 'NOT_APPLIED' &&
    postPeriodClassical.reason === 'after_last_period' &&
    preBirthMp.ok === false &&
    preBirthMp.reasonCode === 'VIEW_DATE_BEFORE_BIRTH' &&
    preBirthPriorYearMp.ok === false &&
    wpq06FirstHalf.ok === true &&
    wpq06FirstHalf.fiveYearWindow.activeHalfWindow === 'FIRST_5_YEARS_BAC_DAU_WINDOW' &&
    wpq06SecondHalf.ok === true &&
    wpq06SecondHalf.fiveYearWindow.activeHalfWindow === 'LATTER_5_YEARS_NAM_DAU_WINDOW' &&
    wpq06SecondHalf.reasonCode === 'STAR_MEMBERSHIP_AND_DUAL_STARS_UNRESOLVED' &&
    NAM_BAC_DAU_STAR_CLASSIFICATION.unresolvedDualOrTrungThien6.length === 6 &&
    wpq06KhamThien.status === 'EXCLUDED_BY_SCHOOL_DOCTRINE' &&
    wpq06InvalidSub.ok === false &&
    wpq06InvalidSub.reasonCode === 'UNSUPPORTED_MAJOR_PROFILE_NO_SILENT_SUBSTITUTION';

  // F03: Tiểu Vận & Khâm Thiên exclusion & LN-2 conflation block
  const allWpqMau = evaluateAllWpqTemporalPredicates(mauBirth, { year: 2028, month: 6, day: 15 });
  const f03Passed =
    allWpqMau.ok === true &&
    allWpqMau.predicates.WPQ_02.iztroModernMinor.profileId === MODERN_MINOR_PROFILE &&
    allWpqMau.predicates.WPQ_02.iztroModernMinor.branchName === 'Dần' &&
    allWpqMau.predicates.WPQ_02.t1Ln2ConflationStatus === 'BLOCKED' &&
    allWpqMau.predicates.WPQ_02.khamThienExclusionStatus === 'EXCLUDED_BY_SCHOOL_DOCTRINE';

  // F04: Lưu Niên / Thái Tuế fixed branch pointer & zero cross-year state reuse
  const sharedCtx = createTemporalEvalContext();
  const view2025A = evaluateTieuVanAndLuuTinhOverlayWithContext(
    mauBirth,
    { year: 2025, month: 6, day: 15 },
    undefined,
    sharedCtx,
  );
  const view2028B = evaluateTieuVanAndLuuTinhOverlayWithContext(
    mauBirth,
    { year: 2028, month: 6, day: 15 },
    undefined,
    sharedCtx,
  );
  const view2025Again = evaluateTieuVanAndLuuTinhOverlayWithContext(
    mauBirth,
    { year: 2025, month: 6, day: 15 },
    undefined,
    sharedCtx,
  );
  // P7-T01 emphasis fires when viewing year branch coincides with natal Mệnh branch
  const mauChart = castLocalChart(mauBirth).normalizedChart;
  const mauMenhBranch = mauChart.palaces.find((p) => p.functionId === 'menh').branchId;
  let matchingEmphasisYear = null;
  for (let y = 2020; y <= 2031; y += 1) {
    const r = evaluateTieuVanAndLuuTinhOverlay(mauBirth, { year: y, month: 6, day: 15 });
    if (r.ln1BranchId === mauMenhBranch && r.p7T01EmphasisFires === true) {
      matchingEmphasisYear = y;
      break;
    }
  }

  const f04Passed =
    view2025A.ok === true &&
    view2028B.ok === true &&
    view2025A.ln1BranchName === 'Tị' &&
    view2028B.ln1BranchName === 'Thân' &&
    JSON.stringify(view2025A) === JSON.stringify(view2025Again) &&
    allWpqMau.predicates.WPQ_03.quanshuLuuThaiTue.flowYearMenhRotation === 'not_applied' &&
    allWpqMau.predicates.WPQ_03.ln3Ln4FunctionalRotationStatus === 'BLOCKED' &&
    matchingEmphasisYear !== null;

  // F05: Đẩu Quân (D7_DAU_QUAN_BOUNDARY_LOCK) & 1995-10-03 leap-day-10 block vs leap-day-15 allow
  const leap1995 = evaluateDauQuanAndLeapBoundaryContract(
    { day: 3, month: 10, year: 1995, hour: 10, gender: 1 },
    { day: 15, month: 6, year: 2025 },
  );
  const leapDay15Input = { day: 5, month: 4, year: 2023, hour: 10, gender: 1 };
  const leapDay15Chart = castLocalChart(leapDay15Input).normalizedChart;
  const leapDay15NatalDauQuanBranchId =
    leapDay15Chart.palaces.find((p) => p.stars.some((s) => s.starId === 'dau_quan'))?.branchId ?? null;
  const leapDay15Allow = evaluateDauQuanAndLeapBoundaryContract(
    leapDay15Input,
    { day: 15, month: 6, year: 2035 },
  );

  const f05Passed =
    leap1995.ok === true &&
    leap1995.dauQuanContract.boundaryLockId === D7_DAU_QUAN_BOUNDARY_LOCK.boundaryId &&
    leap1995.dauQuanContract.lockStatus === 'INERT_NOT_ADOPTED' &&
    leap1995.dauQuanContract.canonicalBoundaryCheck.resolution === 'UNRESOLVED' &&
    leap1995.dauQuanContract.adoptedByD7Ln1 === false &&
    leap1995.dauQuanContract.gatedNonMenhPalaceCount === 11 &&
    leap1995.leapAndBoundaryContract.isLeapMonthBirth === true &&
    leap1995.leapAndBoundaryContract.natalLunarDay === 10 &&
    leap1995.leapAndBoundaryContract.classicalMajorLeapGateStatus === 'BLOCKED' &&
    leap1995.leapAndBoundaryContract.classicalMajorLeapGateReason === 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT' &&
    leapDay15Allow.ok === true &&
    leapDay15Allow.leapAndBoundaryContract.classicalMajorLeapGateStatus === 'SUPPORTED_WITH_CONVENTION' &&
    leapDay15NatalDauQuanBranchId !== null &&
    leapDay15Allow.dauQuanContract.canonicalBoundaryCheck.natalBranchId === leapDay15NatalDauQuanBranchId &&
    leapDay15Allow.dauQuanContract.threeProfileBranches.t1NatalThaiTue === leapDay15NatalDauQuanBranchId;

  // F06: Calendar uncertainty (2117-02-01 + all 4 Calendar V4 dates, 1967-07-07, Tết, late-Tí, missing/invalid hour)
  const calV4Checks = b3LunarYearUncertainDates().map((iso) => {
    const [year, month, day] = iso.split('-').map(Number);
    const natalRes = evaluateAllWpqTemporalPredicates(
      { year, month, day, hour: 12, gender: 1 },
      { year: 2120, month: 6, day: 15 },
    );
    const viewRes = evaluateAllWpqTemporalPredicates(mauBirth, { year, month, day });
    return {
      tuple: { year, month, day },
      natalUnresolved: natalRes.ok === false && natalRes.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
      viewUnresolved: viewRes.ok === false && viewRes.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
    };
  });
  const monthUncertain1967 = evaluateAllWpqTemporalPredicates(
    { year: 1967, month: 7, day: 7, hour: 10, gender: 1 },
    { year: 2025, month: 6, day: 15 },
  );
  const preTet2026 = evaluateTieuVanAndLuuTinhOverlay(mauBirth, { year: 2026, month: 2, day: 16 });
  const onTet2026 = evaluateTieuVanAndLuuTinhOverlay(mauBirth, { year: 2026, month: 2, day: 17 });
  const lateTiTetEve = evaluateDauQuanAndLeapBoundaryContract(
    { year: 1990, month: 1, day: 26, hour: 23, gender: 1 },
    { year: 2025, month: 6, day: 15 },
  );
  const missingHour = evaluateAllWpqTemporalPredicates(
    { year: 1990, month: 6, day: 15, gender: 1 },
    { year: 2025, month: 6, day: 15 },
  );
  const invalidHour = evaluateAllWpqTemporalPredicates(
    { year: 1990, month: 6, day: 15, hour: 25, gender: 1 },
    { year: 2025, month: 6, day: 15 },
  );

  const f06Passed =
    calV4Checks.length === 4 &&
    calV4Checks.every((c) => c.natalUnresolved && c.viewUnresolved) &&
    monthUncertain1967.ok === false &&
    monthUncertain1967.reasonCode === 'CALENDAR_CERTAINTY_NOT_COMPUTED' &&
    preTet2026.viewingChiName === 'Tị' &&
    onTet2026.viewingChiName === 'Ngọ' &&
    onTet2026.nominalAge === preTet2026.nominalAge + 1 &&
    lateTiTetEve.ok === true &&
    lateTiTetEve.leapAndBoundaryContract.lateTiRolloverConventionFlagged === true &&
    missingHour.ok === false &&
    invalidHour.ok === false;

  // F07: Cross-period transformations (WPQ-07)
  const f07Passed =
    allWpqMau.predicates.WPQ_07.toanThuAndVnTamHopPeriodTuHoa === 'ZERO_DAI_HAN_AND_LUU_NIEN_TU_HOA' &&
    allWpqMau.predicates.WPQ_07.d3DecadeRefusal.status === 'UNRESOLVED' &&
    allWpqMau.predicates.WPQ_07.d3DecadeRefusal.reasonCode === 'TU_HOA_DECADAL_OUT_OF_SCOPE' &&
    allWpqMau.predicates.WPQ_07.trungChauThreePlateStatus === 'EVALUATED_INERT_WITHHELD' &&
    allWpqMau.predicates.WPQ_07.bacPhaiMultiPlateStatus === 'EVALUATED_INERT_WITHHELD' &&
    allWpqMau.predicates.WPQ_07.multiPlateUnresolvedBySchool.KHAM_THIEN > 0;

  // F08: D-7 & D-3 adversarial controls (forged capabilities, spoof flags, Proxy & throwing getter traps)
  const forgedD7Cap = {
    kind: 'forged-d7-capability',
    activeDecisions: Object.values(D7_CONVENTION_DECISIONS),
    lanes: Object.fromEntries(Object.values(D7_CONVENTION_DECISIONS).map((k) => [k, 'AUTHORITY_V2'])),
  };
  const forgedD7Outcome = d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', forgedD7Cap);
  const authAudit = validateTemporalPhiTinhAuthority({
    authority: forgedD7Cap,
    d7Adopted: true,
    activateTemporal: true,
  });
  let trapCount = 0;
  const hostileProxy = new Proxy(
    { day: 15, month: 6, year: 1988, hour: 10, gender: 1 },
    {
      get(target, prop) {
        trapCount += 1;
        return target[prop];
      },
    },
  );
  const hostileGetter = {};
  Object.defineProperty(hostileGetter, 'day', {
    enumerable: true,
    get() {
      trapCount += 1;
      throw new Error('GETTER_FIRED');
    },
  });
  const proxyWpq = evaluateAllWpqTemporalPredicates(hostileProxy, { year: 2028, month: 6, day: 15 });
  const getterWpq = evaluateAllWpqTemporalPredicates(hostileGetter, { year: 2028, month: 6, day: 15 });
  const proxy1607 = compareChartAgainstWanli1607Provenance(hostileProxy);
  const proxySongLoc = evaluateSongLocAndSongKyContract(hostileProxy);

  const f08Passed =
    forgedD7Outcome === 'NOT_ADOPTED' &&
    authAudit.ok === true &&
    authAudit.d7Adopted === false &&
    authAudit.d3NonNatalAuthorized === false &&
    authAudit.spoofingAttemptDetected === true &&
    trapCount === 0 &&
    proxyWpq.ok === false &&
    getterWpq.ok === false &&
    proxy1607.ok === false &&
    proxySongLoc.ok === false;

  // F09: #983 call-scoped temporal context reuse/invalidation & #976 mutated-input / alternating-chart isolation
  const mutableBirth = { day: 15, month: 6, year: 1988, hour: 10, gender: 1 };
  const mutableView = { day: 15, month: 6, year: 2028 };
  const callCtx = createTemporalEvalContext();
  const ctxRun1 = evaluateAllWpqTemporalPredicates(mutableBirth, mutableView, {}, callCtx);
  const tcRun1 = evaluateTrungChauThreePlateOverlayWithContext(mutableBirth, mutableView, undefined, callCtx);
  // Mutate caller objects in place and alternate with a completely different chart/year on the SAME context
  mutableBirth.year = 1990;
  mutableBirth.month = 8;
  mutableBirth.day = 12;
  mutableBirth.hour = 8;
  mutableView.year = 2025;
  const ctxAlt = evaluateAllWpqTemporalPredicates(mutableBirth, mutableView, {}, callCtx);
  const freshAlt = evaluateAllWpqTemporalPredicates(
    { day: 12, month: 8, year: 1990, hour: 8, gender: 1 },
    { day: 15, month: 6, year: 2025 },
  );
  const freshOrig = evaluateAllWpqTemporalPredicates(
    { day: 15, month: 6, year: 1988, hour: 10, gender: 1 },
    { day: 15, month: 6, year: 2028 },
  );

  const f09Passed =
    ctxRun1.ok === true &&
    tcRun1.ok === true &&
    ctxAlt.ok === true &&
    JSON.stringify(ctxRun1) === JSON.stringify(freshOrig) &&
    JSON.stringify(ctxAlt) === JSON.stringify(freshAlt) &&
    ctxRun1.chartDigest !== ctxAlt.chartDigest;

  const items = {
    F01: {
      passed: f01Passed,
      mappedPredicatesCount: wpqMap.totalPredicates,
      statusCounts: wpqMap.statusCounts,
      silentSubstitutionAllowedAnywhere: false,
    },
    F02: {
      passed: f02Passed,
      startAgeDivergenceRows: startAgeMatrix.length,
      prePeriodReason: prePeriodDv.requestedAgeComparison.dv1Reason,
      postPeriodReason: postPeriodClassical.reason,
      outOfBoundsAgeReason: outOfBoundsDv.reasonCode,
      preBirthReason: preBirthMp.reasonCode,
      wpq06FirstHalfWindow: wpq06FirstHalf.fiveYearWindow.activeHalfWindow,
      wpq06SecondHalfWindow: wpq06SecondHalf.fiveYearWindow.activeHalfWindow,
      wpq06KhamThienStatus: wpq06KhamThien.status,
    },
    F03: {
      passed: f03Passed,
      minorProfileId: allWpqMau.predicates.WPQ_02.iztroModernMinor.profileId,
      ln2ConflationStatus: allWpqMau.predicates.WPQ_02.t1Ln2ConflationStatus,
      khamThienMinorStatus: allWpqMau.predicates.WPQ_02.khamThienExclusionStatus,
    },
    F04: {
      passed: f04Passed,
      luuThaiTueProfileId: LUU_THAI_TUE_PROFILE,
      alternatingYearNoStateLeak: JSON.stringify(view2025A) === JSON.stringify(view2025Again),
      p7T01EmphasisVerifiedYear: matchingEmphasisYear,
    },
    F05: {
      passed: f05Passed,
      dauQuanBoundaryStatus: leap1995.dauQuanContract.lockStatus,
      leapDay10ClassicalStatus: leap1995.leapAndBoundaryContract.classicalMajorLeapGateStatus,
      leapDay15ClassicalStatus: leapDay15Allow.leapAndBoundaryContract.classicalMajorLeapGateStatus,
      leapDay15NatalDauQuanBranchId,
      leapDay15DauQuanMatchesNatal:
        leapDay15Allow.dauQuanContract.canonicalBoundaryCheck.natalBranchId === leapDay15NatalDauQuanBranchId &&
        leapDay15Allow.dauQuanContract.threeProfileBranches.t1NatalThaiTue === leapDay15NatalDauQuanBranchId,
    },
    F06: {
      passed: f06Passed,
      calendarV4AmbiguousTuplesVerified: calV4Checks.length,
      monthUncertain1967Reason: monthUncertain1967.reasonCode,
      lateTiRolloverFlagged: lateTiTetEve.leapAndBoundaryContract.lateTiRolloverConventionFlagged,
    },
    F07: {
      passed: f07Passed,
      d3DecadeRefusalReason: allWpqMau.predicates.WPQ_07.d3DecadeRefusal.reasonCode,
      trungChauStatus: allWpqMau.predicates.WPQ_07.trungChauThreePlateStatus,
      bacPhaiMultiPlateStatus: allWpqMau.predicates.WPQ_07.bacPhaiMultiPlateStatus,
    },
    F08: {
      passed: f08Passed,
      forgedD7Outcome,
      hostileTrapCount: trapCount,
    },
    F09: {
      passed: f09Passed,
      seededMatchesFreshOriginal: JSON.stringify(ctxRun1) === JSON.stringify(freshOrig),
      mutatedAlternatingMatchesFresh: JSON.stringify(ctxAlt) === JSON.stringify(freshAlt),
    },
  };

  return {
    passed: Object.values(items).every((x) => x.passed === true),
    wpq01To08Mapping: wpqMap.predicates8.map((p) => ({
      specId: p.specId,
      implementationStatus: p.implementationStatus,
      d7Status: p.d7Status,
      boundProfileIds: p.boundProfileIds,
      silentSubstitutionAllowed: p.silentSubstitutionAllowed,
    })),
    items,
  };
}

function buildLiveWitnesses17Audit(d02) {
  const witnesses = d02.discriminatingLiveWitnesses;

  // Group 1: phiTinhAndLaiNhanWitnesses6 (6)
  const group1 = witnesses.phiTinhAndLaiNhanWitnesses6.map((w) => {
    const chart = castLocalChart(w.input).normalizedChart;
    const ln = resolvePalaceStemsAndLaiNhan(chart.lunar.canIndex, chart);
    const gPartial = buildPhiHoaGraph(chart, {
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'bac-phai-kham-thien-18-star',
    });
    const g18Ref = buildPhiHoaGraph(chart, {
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    const pat18Ref = detectPhiHoaStructuralPatterns(g18Ref);
    const g93Ref = buildPhiHoaGraph(chart, {
      mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    });

    const passed =
      chart.lunar.canName === w.stemName &&
      ln.laiNhanBranchId === w.laiNhanCung.branchId &&
      ln.laiNhanBranchName === w.laiNhanCung.branchName &&
      ln.laiNhanFunctionId === w.laiNhanCung.functionId &&
      ln.laiNhanClassification === w.laiNhanCung.classification &&
      JSON.stringify(ln.naive12BranchHits) === JSON.stringify(w.laiNhanCung.naive12BranchHits) &&
      JSON.stringify(ln.canonicalDanToHoiHits) === JSON.stringify(w.laiNhanCung.canonicalDanToHoiHits) &&
      gPartial.edgeStats.resolvedEdgeCount === w.khamThienPartial18.resolvedEdgeCount &&
      gPartial.edgeStats.failedClosedEdgeCount === w.khamThienPartial18.failedClosedEdgeCount &&
      g18Ref.edgesSha256 === w.khamThien18RuntimeRef.edgesSha256 &&
      pat18Ref.lyTamCount === w.khamThien18RuntimeRef.lyTamCount &&
      pat18Ref.huongTamCount === w.khamThien18RuntimeRef.huongTamCount &&
      g93Ref.edgesSha256 === w.phiTinh93RuntimeRef.edgesSha256;

    return {
      role: w.role,
      stemName: chart.lunar.canName,
      laiNhanBranchId: ln.laiNhanBranchId,
      laiNhanFunctionId: ln.laiNhanFunctionId,
      partialResolvedEdges: gPartial.edgeStats.resolvedEdgeCount,
      partialFailedClosedEdges: gPartial.edgeStats.failedClosedEdgeCount,
      khamThien18EdgesSha256: g18Ref.edgesSha256,
      phiTinh93EdgesSha256: g93Ref.edgesSha256,
      passed,
    };
  });

  // Group 2: disputedStemD3AndGraphWitnesses5 (5)
  const group2 = witnesses.disputedStemD3AndGraphWitnesses5.map((w) => {
    const chart = castLocalChart(w.input).normalizedChart;
    const g93 = buildPhiHoaGraph(chart, {
      mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    });

    const allChartMajorAuxStars = chart.palaces.flatMap((p) =>
      p.stars.filter((s) => s.category !== 'tu_hoa' && s.category !== 'marker').map((s) => s.starId),
    );
    const slotChecks = w.d3HookOutcomes.map((expectedSlot) => {
      const vec = evaluateD3NatalGuardVector({
        vectorId: `${w.role}:${expectedSlot.slot}`,
        input: {
          stemIndex: chart.lunar.canIndex,
          stars: allChartMajorAuxStars,
          leaf: {
            op: 'tu_hoa',
            target: 'menh',
            star: expectedSlot.probeCarrierStarId,
            hoa: expectedSlot.slot,
          },
        },
      });
      const observedOutcome =
        vec.mergedResult === 'UNRESOLVED' && vec.raisesConflictReason === 'TU_HOA_PROFILE_DEPENDENT'
          ? 'UNRESOLVED_TU_HOA_PROFILE_DEPENDENT'
          : vec.mergedResult;
      return {
        slot: expectedSlot.slot,
        observedOutcome,
        matches: observedOutcome === expectedSlot.mergedD3Outcome,
      };
    });

    const passed =
      chart.lunar.canName === w.stemName &&
      g93.edgesSha256 === w.runtimeEdgesSha256 &&
      slotChecks.every((s) => s.matches);

    return {
      role: w.role,
      stemName: chart.lunar.canName,
      runtimeEdgesSha256: g93.edgesSha256,
      slotChecks,
      passed,
    };
  });

  // Group 3: temporalAndGateWitnesses6 (6)
  const group3 = witnesses.temporalAndGateWitnesses6.map((w) => {
    const chart = castLocalChart(w.input).normalizedChart;
    const wpqAll = evaluateAllWpqTemporalPredicates(w.input, w.viewDate);
    const menhBranchId = chart.palaces.find((p) => p.functionId === 'menh').branchId;

    const cm = classicalMajorPeriod({
      menhBranchId,
      cucNumber: chart.cuc.number,
      birthYearStem: chart.lunar.canName,
      gender: w.input.gender,
      nominalAge: w.nominalAge,
      natalLunar: {
        lunarMonth: chart.lunar.lunarMonth,
        lunarDay: chart.lunar.lunarDay,
        isLeapMonth: Boolean(chart.lunar.isLeapMonth),
      },
    });
    const mm = modernMajorPeriod({
      menhBranchId,
      cucNumber: chart.cuc.number,
      birthYearBranch: chart.lunar.chiName,
      gender: w.input.gender,
      nominalAge: w.nominalAge,
    });
    const mmStem = modernMajorStem({
      birthYearStemIndex: chart.lunar.canIndex,
      selectedBranchId: DIA_CHI.indexOf(mm.branch),
    });
    const mMinor = modernMinorBranch({
      birthYearBranch: chart.lunar.chiName,
      gender: w.input.gender,
      nominalAge: w.nominalAge,
    });
    const ltt = luuThaiTuePosition(chart, {
      view: { date: w.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
      conventions: { yearBoundary: 'lunar_new_year' },
    });
    const dq = computeNatalVsAnnualDauQuanBoundary({
      birthYearBranch: chart.lunar.chiIndex,
      viewingYearBranch: DIA_CHI.indexOf(ltt.branch),
      anSaoMonth: chart.lunar.lunarMonth,
      birthHour: hourBranchIndex(w.input.hour),
    });

    const passed =
      wpqAll.ok === true &&
      wpqAll.nominalAge === w.nominalAge &&
      cm.status === w.classicalMajorQuanshu.status &&
      (cm.branch ?? null) === w.classicalMajorQuanshu.branch &&
      (cm.reason ?? null) === w.classicalMajorQuanshu.reason &&
      mm.branch === w.modernMajorIztro.branch &&
      mmStem === w.modernMajorIztro.decadeStem &&
      mMinor === w.modernMinorBranch &&
      ltt.status === w.luuThaiTueQuanshu.status &&
      ltt.branch === w.luuThaiTueQuanshu.branch &&
      dq.resolution === w.dauQuanBoundary.resolution &&
      dq.annualBranchId === w.dauQuanBoundary.annualBranchId &&
      wpqAll.predicates.WPQ_07.d3DecadeRefusal.status === w.d3DecadeRefusal.status &&
      wpqAll.predicates.WPQ_07.d3DecadeRefusal.reasonCode === w.d3DecadeRefusal.reason &&
      wpqAll.gateAssertions.lifeEventPredictionsEmitted === w.lifeEventPredictionsEmitted;

    return {
      role: w.role,
      nominalAge: wpqAll.nominalAge,
      classicalMajorStatus: cm.status,
      classicalMajorBranch: cm.branch ?? null,
      modernMajorBranch: mm.branch,
      modernMajorDecadeStem: mmStem,
      modernMinorBranch: mMinor,
      luuThaiTueBranch: ltt.branch,
      annualDauQuanBranchId: dq.annualBranchId,
      passed,
    };
  });

  const all17 = [...group1, ...group2, ...group3];
  return {
    totalWitnesses: all17.length,
    passedCount: all17.filter((w) => w.passed === true).length,
    passed: all17.length === 17 && all17.every((w) => w.passed === true),
    phiTinhAndLaiNhanWitnesses6: group1,
    disputedStemD3AndGraphWitnesses5: group2,
    temporalAndGateWitnesses6: group3,
  };
}

function buildArtifact() {
  const upstream = buildUpstreamAndPackagingPins();
  const workstreamD = buildWorkstreamDAudit(upstream.d02, upstream.w22M3bParsed);
  const workstreamE = buildWorkstreamEAudit();
  const workstreamF = buildWorkstreamFAudit(upstream.d02);
  const liveWitnesses17 = buildLiveWitnesses17Audit(upstream.d02);

  const allChecksPassed =
    upstream.summary.passed === true &&
    workstreamD.passed === true &&
    workstreamE.passed === true &&
    workstreamF.passed === true &&
    liveWitnesses17.passed === true;

  if (!allChecksPassed) {
    const failedIds = [
      ...Object.entries(upstream.summary.checks).filter(([, v]) => !v).map(([k]) => `UPSTREAM:${k}`),
      ...Object.entries(workstreamD.items).filter(([, v]) => !v.passed).map(([k]) => k),
      ...Object.entries(workstreamE.items).filter(([, v]) => !v.passed).map(([k]) => k),
      ...Object.entries(workstreamF.items).filter(([, v]) => !v.passed).map(([k]) => k),
      ...[
        ...liveWitnesses17.phiTinhAndLaiNhanWitnesses6,
        ...liveWitnesses17.disputedStemD3AndGraphWitnesses5,
        ...liveWitnesses17.temporalAndGateWitnesses6,
      ]
        .filter((w) => !w.passed)
        .map((w) => `WITNESS:${w.role}`),
    ];
    throw new Error(`WAVE24_AUDIT_LOGICAL_AND_CHECK_FAILED:${failedIds.join(',')}`);
  }

  const body = {
    schema: 'b3.wave24.anti3.phitinh-tuhoa-temporal-audit/1',
    cohort: '[Anti3][PhiTinh][Temporal]',
    governance: {
      status: 'INERT',
      publication: 'WITHHELD',
      editorialRelease: 'WITHHELD',
      interpretationAllowed: false,
      publicExposure: false,
      promotedToCatalog: false,
      runtimeActivated: false,
      d3NonNatalActivated: false,
      d7TemporalActivated: false,
      namPhaiCastRulesUnchanged: true,
      winnerProfileId: null,
      decisionOutcome: 'AI_NO_DECISION',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      netting: false,
      proseAllowed: false,
    },
    allChecksPassed,
    upstreamAndPackagingPins: upstream.summary,
    workstreamD,
    workstreamE,
    workstreamF,
    liveWitnesses17,
  };

  const dated = datedEventProblems(body);
  if (dated.length > 0) {
    throw new Error(`DATED_EVENT_VIOLATION:${dated.join(',')}`);
  }
  const hygiene = auditTemporalThreePlateOutput(body);
  if (!hygiene.ok) {
    throw new Error(`OUTPUT_HYGIENE_FAILED:${hygiene.problems.join(',')}`);
  }

  const artifact = {
    ...body,
    artifactSha256: sha256Canonical(body),
  };
  return `${JSON.stringify(artifact, null, 2)}\n`;
}

function verifyLogicalAndStructure(parsed) {
  const dExpected = Object.values(parsed.workstreamD.items).every((x) => x.passed === true);
  const eExpected = Object.values(parsed.workstreamE.items).every((x) => x.passed === true);
  const fExpected = Object.values(parsed.workstreamF.items).every((x) => x.passed === true);
  const w17All = [
    ...parsed.liveWitnesses17.phiTinhAndLaiNhanWitnesses6,
    ...parsed.liveWitnesses17.disputedStemD3AndGraphWitnesses5,
    ...parsed.liveWitnesses17.temporalAndGateWitnesses6,
  ];
  const w17Expected = w17All.length === 17 && w17All.every((w) => w.passed === true);
  const upExpected = Object.values(parsed.upstreamAndPackagingPins.checks).every((v) => v === true);
  const topExpected = upExpected && dExpected && eExpected && fExpected && w17Expected;

  return (
    parsed.upstreamAndPackagingPins.passed === upExpected &&
    parsed.workstreamD.passed === dExpected &&
    parsed.workstreamE.passed === eExpected &&
    parsed.workstreamF.passed === fExpected &&
    parsed.liveWitnesses17.passed === w17Expected &&
    parsed.allChecksPassed === topExpected &&
    parsed.allChecksPassed === true
  );
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const expectedJson = buildArtifact();

  if (checkOnly) {
    if (!existsSync(ARTIFACT_PATH)) {
      console.error('CHECK FAILED: missing wave24-phitinh-temporal-audit.v1.json');
      process.exit(1);
    }
    const actualJson = readFileSync(ARTIFACT_PATH, 'utf8');
    if (actualJson.includes('\r')) {
      console.error('CHECK FAILED: artifact contains CR (CRLF forbidden)');
      process.exit(1);
    }
    if (/[A-Za-z]:\\|\/Users\/|\/home\/|file:\/\//.test(actualJson)) {
      console.error('CHECK FAILED: local filesystem path leak detected in artifact');
      process.exit(1);
    }
    if (actualJson !== expectedJson) {
      console.error('CHECK FAILED: wave24-phitinh-temporal-audit.v1.json drifted from deterministic build');
      process.exit(1);
    }
    const parsed = JSON.parse(actualJson);
    if (!verifyLogicalAndStructure(parsed)) {
      console.error('CHECK FAILED: logical-AND passed flags invalid');
      process.exit(1);
    }
    console.log(
      `PASS --check: wave24-phitinh-temporal-audit.v1.json verified (D01..D05=PASS, E01..E07=PASS, F01..F09=PASS, WPQ-01..08=8/8, witnesses=17/17, sha256=${parsed.artifactSha256.slice(0, 16)}...)`,
    );
    return;
  }

  writeFileSync(ARTIFACT_PATH, expectedJson, 'utf8');
  const parsed = JSON.parse(expectedJson);
  if (!verifyLogicalAndStructure(parsed)) {
    console.error('BUILD FAILED: logical-AND passed flags invalid');
    process.exit(1);
  }
  console.log(
    `GENERATED wave24-phitinh-temporal-audit.v1.json (D01..D05=PASS, E01..E07=PASS, F01..F09=PASS, WPQ-01..08=8/8, witnesses=17/17, sha256=${parsed.artifactSha256})`,
  );
}

main();
