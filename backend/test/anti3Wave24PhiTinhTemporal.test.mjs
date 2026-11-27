// Comprehensive Anti 3 Wave 24 Cohort 2 ([Anti3][PhiTinh][Temporal]) Verification Suite.
// Covers Workstreams D (D01-D05), E (E01-E07), F (F01-F09), all 8 WPQ-01..08 contracts,
// all 17 #989 D02 discriminating live witnesses, #978 44-record Wanli 1607 isolation,
// #983 call-scoped temporal context reuse, #976 cache isolation, and deterministic audit parity.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { DIA_CHI } from '../src/engine/constants.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import {
  createD3Hook,
  profilePinsProblem,
  profileSetIdentity,
  unassignedCellGuard,
} from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
  D7_CONVENTION_DECISIONS,
  D7_DAU_QUAN_BOUNDARY_LOCK,
  computeNatalVsAnnualDauQuanBoundary,
  d7ConventionAdoption,
} from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { TU_HOA_STEMS, verifyRuntimeEngineProfile } from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import { CLASSICAL_MAJOR_PROFILE, classicalMajorPeriod } from '../src/time/classicalMajor.js';
import {
  MODERN_MAJOR_MUTAGEN_PROFILE,
  MODERN_MAJOR_PROFILE,
  MODERN_MAJOR_STEM_PROFILE,
  modernMajorPeriod,
  modernMajorStem,
} from '../src/time/modernMajor.js';
import { MODERN_MINOR_PROFILE, modernMinorBranch } from '../src/time/modernMinor.js';
import { LUU_THAI_TUE_PROFILE, luuThaiTuePosition } from '../src/time/temporalStructure.js';
import { castLocalChart, chartDigestLocal } from '../private/phiTinh/chartDigestLocal.js';
import {
  ALL_CROSS_SCHOOL_PROFILE_IDS,
  B3_PINNED_PROFILE_IDS,
  COMPLETE_CROSS_SCHOOL_PROFILE_IDS,
  CONSENSUS_TU_HOA_STEMS,
  D3_OWNER_DECISION_OPTIONS_4,
  DISPUTED_TU_HOA_STEMS,
  EXTENDED_COMPARATIVE_PROFILE_IDS,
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
  analyzeLaiNhanFlyingGeometryAcrossProfiles,
  analyzePhiHoaStructuralRelations,
  auditConflictingTuHoaProfileDefinitions,
  auditTemporalThreePlateOutput,
  auditUnattestedFolkTuHoaVariants,
  buildPhiHoaGraph,
  classifyTuHoaRelations,
  compareChartAgainstWanli1607Provenance,
  compareChartTuHoaPlacementsAcrossProfiles,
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
  identifyLaiNhanCung,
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
  validateTemporalPhiTinhAuthorityWithContext,
  verifyTuHoaPhiTinhCrossSchoolMatrix,
} from '../private/phiTinh/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const PHI_TINH_DIR = path.join(REPO_ROOT, 'backend', 'private', 'phiTinh');
const WAVE23_HANDOFF_PATH = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'advanced-wave23-anti3-handoffs',
  'wave23-advanced-anti3-handoffs.v1.json',
);
const WAVE22_M3B_PATH = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'schools-wave22-bacphai-khamthien-tuhoa-temporal',
  'wave22-bacphai-khamthien-tuhoa-temporal.v1.json',
);
const WAVE24_AUDIT_DIR = path.join(REPO_ROOT, 'docs', 'engineering', 'research-wave24', 'phitinh-tuhoa-temporal');
const WAVE24_BUILD_SCRIPT = path.join(WAVE24_AUDIT_DIR, 'build-and-verify.mjs');

const WAVE23_HANDOFF = JSON.parse(readFileSync(WAVE23_HANDOFF_PATH, 'utf8'));
const D02_HANDOFF = WAVE23_HANDOFF.workstreamD02_tuHoaPhiTinhKhamThienContracts;
const WAVE22_M3B = JSON.parse(readFileSync(WAVE22_M3B_PATH, 'utf8'));

function lfSha256(filePath) {
  const raw = readFileSync(filePath, 'utf8').replaceAll('\r\n', '\n');
  return createHash('sha256').update(raw, 'utf8').digest('hex');
}

describe('Anti 3 Wave 24 — Workstream D: Tứ Hóa & Cross-School Profile Contracts (D01-D05)', () => {
  it('D01-D02: reconciles all 10 stems x 10 profiles x 4 slots = 400 cells against #980/#989, consensus vs disputed stems, and folk swap rejection', () => {
    assert.equal(WAVE23_HANDOFF.packageSha256, '4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545');
    assert.equal(D02_HANDOFF.proofReceiptSha256, '5567dcca05f74f5bd631c202473f357a26cc3b68cae38c2d74554f61a8674c6d');
    assert.equal(WAVE22_M3B.packageSha256, '42def6b6e8f6d4ae9fc4de87bb3452db4b473bb1d2bb04af89de4cbf8ed03d5d');

    // Canonical runtime pins untouched
    assert.equal(
      lfSha256(path.join(REPO_ROOT, 'backend', 'src', 'data', 'tuHoaMap.json')),
      '9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494',
    );
    assert.equal(profilePinsProblem(), null);
    assert.equal(verifyRuntimeEngineProfile().ok, true);
    assert.equal(
      profileSetIdentity().profileSetSha256,
      'c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea',
    );

    assert.equal(ALL_CROSS_SCHOOL_PROFILE_IDS.length, 10);
    assert.equal(B3_PINNED_PROFILE_IDS.length, 5);
    assert.equal(EXTENDED_COMPARATIVE_PROFILE_IDS.length, 5);
    assert.equal(COMPLETE_CROSS_SCHOOL_PROFILE_IDS.length, 9);

    const matrix = inspectCrossSchoolTuHoaStemMatrix();
    assert.equal(matrix.ok, true);
    assert.equal(matrix.winnerProfileId, null);
    assert.equal(matrix.decisionOutcome, 'AI_NO_DECISION');
    assert.deepEqual(matrix.consensusStemsAllProfiles, ['Giáp', 'Ất', 'Bính', 'Đinh', 'Kỷ']);
    assert.deepEqual(matrix.consensusStemsAllProfiles, CONSENSUS_TU_HOA_STEMS);
    assert.deepEqual(matrix.disputedStemsExtendedAll, ['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý']);
    assert.deepEqual(matrix.disputedStemsExtendedAll, DISPUTED_TU_HOA_STEMS);
    assert.deepEqual(matrix.disputedCellsB3D3, ['Canh:hoa_khoa', 'Canh:hoa_ky', 'Tân:hoa_quyen', 'Nhâm:hoa_khoa']);
    assert.deepEqual(matrix.disputedCellsExtendedAll, [
      'Mậu:hoa_khoa',
      'Canh:hoa_khoa',
      'Canh:hoa_ky',
      'Tân:hoa_quyen',
      'Nhâm:hoa_khoa',
      'Quý:hoa_khoa',
    ]);

    // Verify all 400 cells match #980 byte-for-byte
    let matchedCells = 0;
    let attestedCells = 0;
    let unresolvedCells = 0;
    for (const stemRow of WAVE22_M3B.workstreamP.tenStemDecisionMatrix) {
      for (const pid of ALL_CROSS_SCHOOL_PROFILE_IDS) {
        const localRow = EXTENDED_TU_HOA_PROFILES[pid].rows[stemRow.stemName];
        const m3bRow = stemRow.slots.map((sl) => sl.byProfile[pid]);
        assert.deepEqual(localRow, m3bRow);
        for (const val of localRow) {
          matchedCells += 1;
          if (val === 'UNRESOLVED_OR_GATED') unresolvedCells += 1;
          else attestedCells += 1;
        }
      }
    }
    assert.equal(matchedCells, 400);
    assert.equal(attestedCells, 381);
    assert.equal(unresolvedCells, 19);

    // Every attested profile passes folk swap audit; every unattested folk swap in #989 is rejected
    for (const pid of ALL_CROSS_SCHOOL_PROFILE_IDS) {
      const okAudit = auditUnattestedFolkTuHoaVariants(EXTENDED_TU_HOA_PROFILES[pid].rows);
      assert.equal(okAudit.ok, true);
      assert.equal(okAudit.unattestedCount, 0);
    }
    for (const swap of UNATTESTED_FOLK_TU_HOA_SWAPS) {
      const slotIdx = ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'].indexOf(swap.slot);
      const mutated = structuredClone(EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows);
      mutated[swap.stemName][slotIdx] = swap.unattestedStarId;
      const badAudit = auditUnattestedFolkTuHoaVariants(mutated);
      assert.equal(badAudit.ok, false);
      assert.equal(badAudit.reasonCode, 'UNATTESTED_IN_PINNED_WITNESSES');
      assert.ok(badAudit.unattestedHits.some((h) => h.cellKey === `${swap.stemName}:${swap.slot}`));
    }
  });

  it('D03: preserves partial Bắc Phái / Khâm Thiên (21/40 attested vs 19/40 UNRESOLVED_OR_GATED) with zero cross-profile slot filling', () => {
    const partial = EXTENDED_TU_HOA_PROFILES['bac-phai-kham-thien-attested-partial'];
    assert.equal(partial.completeness, 'PARTIAL_ATTESTED_21_OF_40');
    assert.equal(partial.attestedCellCount, 21);
    assert.equal(partial.unresolvedCellCount, 19);
    assert.equal(partial.contentSha256, 'ce71a5e3b01b8402f65c4657cf3838c719f74c3001cdda9d0d6f11cea50903db');

    const chart = castLocalChart({ year: 1990, month: 8, day: 12, hour: 8, gender: 1 }).normalizedChart;
    const partialGraph = buildPhiHoaGraph(chart, {
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'bac-phai-kham-thien-18-star',
    });
    const fullRefGraph = buildPhiHoaGraph(chart, {
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    });

    assert.equal(partialGraph.ok, true);
    assert.equal(partialGraph.status, 'PARTIAL_UNRESOLVED');
    assert.equal(partialGraph.edgeStats.totalEdges, 48);
    assert.equal(partialGraph.edgeStats.resolvedEdgeCount, 25);
    assert.equal(partialGraph.edgeStats.failedClosedEdgeCount, 23);
    assert.equal(fullRefGraph.edgeStats.resolvedEdgeCount, 48);

    // Every unattested cell in partial profile stays FAILED_CLOSED_UNRESOLVED with null starId/targetBranchId
    for (const edge of partialGraph.edges) {
      const slotIdx = ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'].indexOf(edge.hoaSlot);
      const profCell = partial.rows[edge.sourceStem][slotIdx];
      if (profCell === 'UNRESOLVED_OR_GATED') {
        assert.notEqual(edge.edgeStatus, 'RESOLVED');
        assert.equal(edge.starId, null);
        assert.equal(edge.targetBranchId, null);
      } else {
        assert.equal(edge.edgeStatus, 'RESOLVED');
        assert.equal(edge.starId, profCell);
      }
    }

    // Multi-plate KHAM_THIEN school keeps missing slots unresolved instead of borrowing BAC_PHAI or NAM_PHAI
    const mp = evaluateMultiPlatePhiTinhInteractions(chart, {
      viewDate: { year: 2025, month: 6, day: 15 },
      nominalAge: 36,
    });
    assert.equal(mp.ok, true);
    const ktSummary = mp.crossSchoolComparison.bySchool.KHAM_THIEN.unresolvedOutcomeSummary;
    assert.ok(ktSummary.totalUnresolvedSlots > 0);
    assert.equal(mp.crossSchoolComparison.bySchool.NAM_PHAI.unresolvedOutcomeSummary.totalUnresolvedSlots, 0);
  });

  it('D04: verifies D3-A/B/C, D3-EXT-01, and D-3 boundaries across valid, disputed, missing, wrong-profile, non-natal, and forged controls', () => {
    assert.deepEqual(
      D3_OWNER_DECISION_OPTIONS_4.map((o) => o.optionId),
      ['D3-A', 'D3-B', 'D3-C', 'D3-EXT-01'],
    );
    assert.equal(D3_OWNER_DECISION_OPTIONS_4[0].determinateCells, 36);
    assert.equal(D3_OWNER_DECISION_OPTIONS_4[0].activeInRuntime, true);
    assert.equal(D3_OWNER_DECISION_OPTIONS_4[1].activeInRuntime, false);
    assert.equal(D3_OWNER_DECISION_OPTIONS_4[2].activeInRuntime, false);
    assert.equal(D3_OWNER_DECISION_OPTIONS_4[3].activeInRuntime, true);

    const validConsensus = evaluateD3NatalGuardVector({
      vectorId: 'D04-CONSENSUS-GIAP-LOC',
      input: {
        stemIndex: 0,
        stars: ['liem_trinh'],
        leaf: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
      },
    });
    assert.equal(validConsensus.ok, true);
    assert.equal(validConsensus.mergedResult, 'MATCH');

    const disputedTanQuyen = evaluateD3NatalGuardVector({
      vectorId: 'D04-DISPUTED-TAN-QUYEN',
      input: {
        stemIndex: 7,
        stars: ['thai_duong', 'thien_luong'],
        leaf: { op: 'tu_hoa', target: 'menh', star: 'thai_duong', hoa: 'hoa_quyen' },
      },
    });
    assert.equal(disputedTanQuyen.ok, true);
    assert.equal(disputedTanQuyen.mergedResult, 'UNRESOLVED');
    assert.equal(disputedTanQuyen.raisesConflictReason, 'TU_HOA_PROFILE_DEPENDENT');

    // Missing stem / slot guard
    assert.equal(unassignedCellGuard({ stemIndex: -1, slot: 'hoa_loc' }).reason, 'TU_HOA_UNASSIGNED_CELL');
    assert.equal(unassignedCellGuard({ stemIndex: 0, slot: 'bad_slot' }).reason, 'TU_HOA_UNASSIGNED_CELL');

    // Wrong / unregistered profile in createD3Hook fails closed
    const badHook = createD3Hook('FORGED_WRONG_PROFILE', { layer: 'NATAL' });
    const badHookRes = badHook(
      { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
      'condition',
      '$',
      { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'MATCH' }) },
    );
    assert.equal(badHookRes.status, 'UNRESOLVED');
    assert.deepEqual(badHookRes.detail.reasons, ['UNSUPPORTED_HOA_MARKER']);

    // All 11 non-natal layers fail closed with TU_HOA_DECADAL_OUT_OF_SCOPE
    assert.equal(NON_NATAL_BLOCKED_LAYERS.length, 11);
    for (const layer of NON_NATAL_BLOCKED_LAYERS) {
      const r = evaluateNatalVsTemporalBoundaryLock({ requestedLayer: layer });
      assert.equal(r.ok, false);
      assert.equal(r.reasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');
    }

    // Forged authority / winner spoofing rejected
    const spoofWinner = inspectCrossSchoolTuHoaStemMatrix(6, { preferredProfileId: 'RUNTIME_ENGINE' });
    assert.equal(spoofWinner.ok, false);
    assert.equal(spoofWinner.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');
    assert.equal(spoofWinner.winnerProfileId, null);

    const all10Audit = auditConflictingTuHoaProfileDefinitions(
      ALL_CROSS_SCHOOL_PROFILE_IDS.map((pid) => EXTENDED_TU_HOA_PROFILES[pid]),
    );
    assert.equal(all10Audit.ok, true);
    assert.equal(all10Audit.winnerProfileId, null);
    assert.equal(all10Audit.decisionOutcome, 'AI_NO_DECISION');
  });

  it('D05: consumes #978 44-record Wanli 1607 comparison as read-only provenance API with strict Nam Phái isolation', () => {
    const corpus = loadWanli1607ComparisonCorpus();
    assert.equal(corpus.packageSha256, WANLI_1607_PACKAGE_SHA256);
    assert.equal(corpus.totalRecords, 44);
    assert.deepEqual(corpus.dispositionCounts, WANLI_1607_DISPOSITION_COUNTS);
    assert.deepEqual(corpus.dispositionCounts, {
      VERIFIED_EQUIVALENT: 0,
      CONDITIONAL_EQUIVALENCE: 6,
      SCHOOL_SPECIFIC: 0,
      NAME_COLLISION: 10,
      PLACEMENT_CONFLICT: 23,
      PALACE_SCOPE_CONFLICT: 5,
      INSUFFICIENT_EVIDENCE: 0,
    });
    assert.throws(() => loadWanli1607ComparisonCorpus('/tmp/evil.json'), /WANLI1607_LOADER_ARGUMENTS_FORBIDDEN/);

    // Verify all 6 CONDITIONAL_EQUIVALENCE records are NEVER auto-equivalent or releasable
    const condMatrix = inspectWanli1607HistoricalMatrix({ dispositionFilter: 'CONDITIONAL_EQUIVALENCE' });
    assert.equal(condMatrix.ok, true);
    assert.equal(condMatrix.filteredRecordCount, 6);
    assert.equal(condMatrix.conditionalEquivalenceCells.length, 6);
    assert.ok(condMatrix.conditionalEquivalenceCells.includes('thien_dieu:thien_di'));
    for (const cell of condMatrix.conditionalEquivalenceCells) {
      const hit = lookupWanli1607RecordByCell(cell);
      assert.equal(hit.ok, true);
      assert.equal(hit.found, true);
      assert.equal(hit.record.disposition, 'CONDITIONAL_EQUIVALENCE');
      assert.equal(hit.record.autoEquivalentToNamPhai, false);
      assert.equal(hit.record.releasableInV3, false);
      assert.equal(hit.record.blockedFromNamPhaiServing, true);
      assert.equal(hit.record.publication, 'WITHHELD');
      assert.equal(hit.record.interpretationAllowed, false);
    }

    // Compare real Nam Phái chart without mutating chart or Nam Phái cast rules
    const chart = castLocalChart({ year: 1990, month: 8, day: 12, hour: 8, gender: 1 }).normalizedChart;
    const beforeDigest = chartDigestLocal(chart);
    const cmp = compareChartAgainstWanli1607Provenance(chart);
    assert.equal(cmp.ok, true);
    assert.equal(cmp.namPhaiCastRulesUnchanged, true);
    assert.equal(cmp.conditionalEquivalenceAutoPromoted, false);
    assert.equal(cmp.starComparisons12.length, 12);
    assert.equal(chartDigestLocal(chart), beforeDigest);

    // Spoof promotion attempt rejected
    const spoof = compareChartAgainstWanli1607Provenance(chart, { promoteToNamPhai: true });
    assert.equal(spoof.ok, false);
    assert.equal(spoof.reasonCode, 'AUTHORITY_OR_SCHOOL_PROMOTION_SPOOF_FORBIDDEN');
  });
});

describe('Anti 3 Wave 24 — Workstream E: Phi Tinh Graph Correctness & Mechanics (E01-E07)', () => {
  it('E01: reconciles 48-edge Ngũ Hổ Độn graph uniqueness, source/target semantics, chart anchoring, unknown slots, and calendar certainty', () => {
    const chart = castLocalChart({ year: 1991, month: 5, day: 20, hour: 14, gender: -1 }).normalizedChart;
    const stems = resolvePalaceStems(chart.lunar.canIndex, chart);
    assert.equal(stems.ok, true);
    assert.equal(stems.palaces.length, 12);

    // Tí==Dần and Sửu==Mão stem wraparound
    const pByBranch = new Map(stems.palaces.map((p) => [p.branchId, p]));
    assert.equal(pByBranch.get(1).stemName, pByBranch.get(3).stemName);
    assert.equal(pByBranch.get(2).stemName, pByBranch.get(4).stemName);

    const g93 = buildPhiHoaGraph(chart, {
      mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(g93.ok, true);
    assert.equal(g93.edges.length, 48);
    assert.equal(new Set(g93.edges.map((e) => `${e.sourceBranchId}:${e.hoaSlot}`)).size, 48);

    const rel = analyzePhiHoaStructuralRelations(g93);
    assert.equal(rel.ok, true);
    assert.equal(rel.tuHoaRelations.counts.totalEdges, 48);
    assert.equal(
      rel.tuHoaRelations.phiNhapBatXuatCount + rel.tuHoaRelations.phiNhapDischargedCount,
      48 - rel.tuHoaRelations.lyTamCount,
    );

    // Tampered palace stem anchoring rejected
    const tampered = structuredClone(chart);
    tampered.palaces[2].fullCanChi = 'G.Dần';
    const tamperedRes = buildPhiHoaGraph(tampered, {
      mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(tamperedRes.ok, false);
    assert.equal(tamperedRes.reasonCode, 'INVALID_OR_MISMATCHED_PALACE_STEM');

    // Calendar boundary uncertainty fails closed
    const uncChart = castLocalChart({ year: 2117, month: 2, day: 1, hour: 12, gender: 1 }).normalizedChart;
    const uncGraph = buildPhiHoaGraph(uncChart, {
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(uncGraph.ok, false);
    assert.equal(uncGraph.status, 'UNRESOLVED');
    assert.equal(uncGraph.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
  });

  it('E02: verifies all 120 Lai Nhân Cung states, Tân/Nhâm collisions, 10/120 self-origin cases, fixed-Mệnh bijection vs global 12-to-1, and 1-6 vs 1-9 partners', () => {
    const all120 = enumerateAll120LaiNhanStates();
    assert.equal(all120.length, 120);
    assert.equal(all120.filter((s) => s.laiNhanBranchId <= 2).length, 0);
    assert.deepEqual([...new Set(LAI_NHAN_BRANCH_BY_STEM)].sort((a, b) => a - b), [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    assert.equal(all120.filter((s) => s.laiNhanClassification === 'NOI_CUC_TU_LAP_MENH').length, 10);
    assert.equal(all120.filter((s) => s.cucPolarity === 'NOI_CUC').length, 60);
    assert.equal(all120.filter((s) => s.cucPolarity === 'NGOAI_CUC').length, 60);

    // Tân [2,4] -> 4 and Nhâm [1,3] -> 3 collisions across all 12 Mệnh positions
    const tanStates = all120.filter((s) => s.birthYearStemIndex === 7);
    const nhamStates = all120.filter((s) => s.birthYearStemIndex === 8);
    assert.equal(tanStates.length, 12);
    assert.equal(nhamStates.length, 12);
    for (const s of tanStates) {
      assert.deepEqual(s.naive12BranchHits, [2, 4]);
      assert.deepEqual(s.tiSuuIgnoredBranches, [2]);
      assert.equal(s.laiNhanBranchId, 4);
    }
    for (const s of nhamStates) {
      assert.deepEqual(s.naive12BranchHits, [1, 3]);
      assert.deepEqual(s.tiSuuIgnoredBranches, [1]);
      assert.equal(s.laiNhanBranchId, 3);
    }

    // Bijection within fixed Mệnh (10 stems -> 10 distinct Dần..Hợi branches & 10 distinct functions),
    // vs global 12-to-1 preimage across 120 states
    for (let menh = 1; menh <= 12; menh += 1) {
      const slice = all120.filter((s) => s.menhBranchId === menh);
      assert.equal(new Set(slice.map((s) => s.laiNhanBranchId)).size, 10);
      assert.equal(new Set(slice.map((s) => s.laiNhanFunctionId)).size, 10);
    }
    for (let branch = 3; branch <= 12; branch += 1) {
      assert.equal(all120.filter((s) => s.laiNhanBranchId === branch).length, 12);
    }

    // 1-6 Nhất Lục Cộng Tông vs 1-9 Khí Số Vị exact match with #989
    assert.equal(NHAT_LUC_VS_KHI_SO_VI_12.length, 12);
    for (let i = 0; i < 12; i += 1) {
      const localRow = NHAT_LUC_VS_KHI_SO_VI_12[i];
      const handoffRow = D02_HANDOFF.bacPhaiVsKhamThienDistinctions.nhatLucCongTong16VsKhiSoVi19[i];
      assert.equal(localRow.functionId, handoffRow.functionId);
      assert.equal(localRow.nhatLucPartnerCcw6th, handoffRow.nhatLucPartnerCcw6th);
      assert.equal(localRow.khiSoViQuanLocPartner, handoffRow.khiSoViQuanLocPartner);
      assert.notEqual(localRow.nhatLucPartnerCcw6th, localRow.khiSoViQuanLocPartner);
    }
  });

  it('E03: reconciles school-specific Tự Hóa Ly Tâm (to === from) vs Hướng Tâm (to === opposite17(from)) with zero deterministic event claims', () => {
    const tanColocBirth = { year: 1991, month: 2, day: 16, hour: 12, gender: 1 };
    const geo = analyzeLaiNhanFlyingGeometryAcrossProfiles(tanColocBirth);
    assert.equal(geo.ok, true);
    const outQuyen = geo.outgoingFlyingFromLaiNhan.slots.find((s) => s.slot === 'hoa_quyen');
    assert.equal(outQuyen.edgeAgreementStatus, 'DISPUTED_PROFILE_DEPENDENT');

    const chart = castLocalChart(tanColocBirth).normalizedChart;
    for (const pid of ['RUNTIME_ENGINE', 'bac-phai-phi-tinh-18-star-ref', 'bac-phai-kham-thien-18-star']) {
      const graph = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        ...(pid === 'bac-phai-phi-tinh-18-star-ref'
          ? { tuHoaProfileId: 'RUNTIME_ENGINE', customProfileRows: EXTENDED_TU_HOA_PROFILES[pid].rows }
          : { tuHoaProfileId: pid }),
      });
      assert.equal(graph.ok, true);
      const pat = detectPhiHoaStructuralPatterns(graph);
      assert.equal(pat.ok, true);
      assert.equal(datedEventProblems(pat).length, 0);
      const cls = classifyTuHoaRelations(graph);
      assert.equal(cls.ok, true);
      assert.equal(datedEventProblems(cls).length, 0);
      for (const e of cls.lyTamEdges) {
        assert.equal(e.toBranchId, e.fromBranchId);
        assert.equal(e.tuHoaAxis, 'LY_TAM');
        assert.equal(typeof e.starId, 'string');
      }
      for (const e of cls.huongTamEdges) {
        assert.equal(e.toBranchId, opposite17(e.fromBranchId));
        assert.equal(e.tuHoaAxis, 'HUONG_TAM');
        assert.equal(typeof e.starId, 'string');
      }
    }
  });

  it('E04-E05: enforces two-stratum Song Lộc and Song Kỵ separation, period/carrier attribution, zero duplicate paths, and non-netting', () => {
    const giapChart = castLocalChart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 }).normalizedChart;
    const canhChart = castLocalChart({ year: 1990, month: 8, day: 12, hour: 8, gender: 1 }).normalizedChart;

    // Natal-only evaluation keeps multi-plate unevaluated and single natal Hóa Kỵ max 1
    const giapNatalOnly = evaluateSongLocAndSongKyContract(giapChart);
    assert.equal(giapNatalOnly.ok, true);
    assert.equal(giapNatalOnly.classicalAndMultiPlateKeptSeparate, true);
    assert.equal(giapNatalOnly.stratum1ClassicalNatal.songLoc.status, 'RESOLVED');
    assert.equal(giapNatalOnly.stratum1ClassicalNatal.songLoc.bothKept, true);
    assert.equal(giapNatalOnly.stratum1ClassicalNatal.songLoc.netting, false);
    assert.equal(giapNatalOnly.stratum1ClassicalNatal.songKyAntecedents.maxSingleNatalHoaKyCount, 1);
    assert.equal(giapNatalOnly.stratum1ClassicalNatal.songKyAntecedents.dualNatalHoaKyPossibleWithoutMultiPlate, false);
    assert.equal(giapNatalOnly.stratum2PostMingMultiPlate.evaluated, false);

    // Disputed stem Canh under D3_CONSENSUS_5 keeps natal Hóa Kỵ unresolved instead of guessing
    const canhConsensus = evaluateNatalStaticSongLocAndKyAntecedents(canhChart);
    assert.equal(canhConsensus.ok, true);
    assert.equal(canhConsensus.classicalSongLoc.status, 'RESOLVED');
    assert.equal(canhConsensus.classicalSongKyAntecedents.status, 'UNRESOLVED_TU_HOA_PROFILE_DEPENDENT');

    // Full two-stratum evaluation with temporal input proves zero duplicate paths & zero polarity netting
    const twoStrata = evaluateSongLocAndSongKyContract(canhChart, {
      viewDate: { year: 2030, month: 6, day: 15 },
    });
    assert.equal(twoStrata.ok, true);
    assert.equal(twoStrata.duplicatePathCount, 0);
    assert.equal(twoStrata.polarityInference, 'NONE');
    assert.equal(twoStrata.netting, false);
    assert.equal(twoStrata.stratum2PostMingMultiPlate.evaluated, true);
    assert.equal(twoStrata.stratum2PostMingMultiPlate.temporalActivation, 'BLOCKED_UNADOPTED');
  });

  it('E06-E07: verifies bounded Kỵ Chuyển Kỵ (maxHops: 12) and multi-plate carrier/self-edge/opposite-edge/distinct-period contracts', () => {
    const ring12 = Array.from({ length: 12 }, (_, idx) => ({
      fromBranchId: idx + 1,
      toBranchId: idx === 11 ? 1 : idx + 2,
      slot: 'hoa_ky',
      starId: 'liem_trinh',
      edgeStatus: 'RESOLVED',
    }));
    const closed12 = traceKyChuyenKy(ring12, 1, { maxHops: MAX_CHAIN_DEPTH });
    assert.equal(closed12.ok, true);
    assert.equal(closed12.cycleClosed, true);
    assert.equal(closed12.hopCount, 12);

    const trunc4 = traceKyChuyenKy(ring12, 1, { maxHops: 4 });
    assert.equal(trunc4.status, 'TRUNCATED_MAX_HOPS');
    assert.equal(trunc4.reasonCode, 'MAX_HOP_GUARD_ABORT');

    // Verify verifyTuHoaPhiTinhCrossSchoolMatrix forwards caller maxHops to analyzePhiHoaStructuralRelations
    const maxHops1Matrix = verifyTuHoaPhiTinhCrossSchoolMatrix(
      { year: 1990, month: 8, day: 12, hour: 8, gender: 1 },
      { maxHops: 1 },
    );
    const maxHopsDefaultMatrix = verifyTuHoaPhiTinhCrossSchoolMatrix({
      year: 1990,
      month: 8,
      day: 12,
      hour: 8,
      gender: 1,
    });
    assert.equal(maxHops1Matrix.ok, true);
    assert.ok(maxHops1Matrix.phiTinhGraphVerification.kyChuyenKy.maxKyChuyenKyHops <= 1);
    assert.ok(maxHopsDefaultMatrix.phiTinhGraphVerification.kyChuyenKy.maxKyChuyenKyHops > 1);

    const dupKy = traceKyChuyenKy(
      [
        { fromBranchId: 1, toBranchId: 3, slot: 'hoa_ky', starId: 'liem_trinh', edgeStatus: 'RESOLVED' },
        { fromBranchId: 1, toBranchId: 7, slot: 'hoa_ky', starId: 'tham_lang', edgeStatus: 'RESOLVED' },
      ],
      1,
    );
    assert.equal(dupKy.ok, false);
    assert.equal(dupKy.reasonCode, 'DUPLICATE_OUTGOING_HOA_KY_EDGE');

    const unresKy = traceKyChuyenKy(
      [
        { fromBranchId: 1, toBranchId: 3, slot: 'hoa_ky', starId: 'liem_trinh', edgeStatus: 'RESOLVED' },
        { fromBranchId: 3, toBranchId: null, slot: 'hoa_ky', starId: null, edgeStatus: 'FAILED_CLOSED_UNRESOLVED' },
      ],
      1,
    );
    assert.equal(unresKy.status, 'UNRESOLVED');

    // Multi-plate carrier relation & trigger chain geometry checks
    const canhChart = castLocalChart({ year: 1990, month: 8, day: 12, hour: 8, gender: 1 }).normalizedChart;
    const mp2025 = evaluateMultiPlatePhiTinhInteractions(canhChart, {
      viewDate: { year: 2025, month: 6, day: 15 },
      nominalAge: 36,
    });
    const mp2030 = evaluateMultiPlatePhiTinhInteractions(canhChart, {
      viewDate: { year: 2030, month: 6, day: 15 },
    });
    assert.equal(mp2025.ok, true);
    assert.equal(mp2030.ok, true);
    assert.equal(mp2025.winner, null);
    assert.equal(mp2025.netting, false);
    assert.deepEqual(
      mp2025.crossSchoolComparison.bySchool.NAM_PHAI.distinctPeriodSummary.repeatedPeriodStems,
      [],
    );
    assert.deepEqual(
      mp2030.crossSchoolComparison.bySchool.NAM_PHAI.distinctPeriodSummary.repeatedPeriodStems,
      ['NATAL+LUU_NIEN'],
    );
    assert.ok(mp2030.songLocOverlaps.some((o) => o.carrierRelation === 'DUPLICATE_CARRIER_SAME_STAR'));
    assert.ok(mp2030.songKyOverlaps.some((o) => o.carrierRelation === 'DUPLICATE_CARRIER_SAME_STAR'));

    for (const chain of mp2025.tuHoaTriggerChains) {
      assert.equal(typeof chain.triggerSelfEdge, 'boolean');
      assert.equal(typeof chain.triggerOppositeEdge, 'boolean');
      assert.ok(
        [
          'SELF_LY_TAM_FROM_PERIOD_ANCHOR',
          'OPPOSITE_1_7_HUONG_TAM_FROM_PERIOD_ANCHOR',
          'CROSS_PALACE_FROM_PERIOD_ANCHOR',
        ].includes(chain.triggerEdgeOrientation),
      );
    }
    assert.equal(mp2025.numericScore, null);
    const { numericScore: _numericScore, ...mp2025Sanitized } = mp2025;
    assert.equal(auditTemporalThreePlateOutput(mp2025Sanitized).ok, true);
  });
});

describe('Anti 3 Wave 24 — Workstream F: Temporal Contracts WPQ-01..08 & Context Isolation (F01-F09)', () => {
  it('F01: maps all 8 WPQ-01..08 contracts cleanly to exact profiles without silent substitution', () => {
    const map = inspectWpqTemporalContractMapping();
    assert.equal(map.ok, true);
    assert.equal(map.totalPredicates, 8);
    assert.deepEqual(
      WPQ_PREDICATE_CONTRACT_REGISTRY.map((p) => p.specId),
      ['WPQ-01', 'WPQ-02', 'WPQ-03', 'WPQ-04', 'WPQ-05', 'WPQ-06', 'WPQ-07', 'WPQ-08'],
    );
    for (let i = 0; i < 8; i += 1) {
      assert.equal(map.predicates8[i].specId, D02_HANDOFF.temporalPredicateContracts.predicates8[i].specId);
      assert.equal(map.predicates8[i].silentSubstitutionAllowed, false);
    }
    assert.ok(map.explicitSchoolProfileBindings.includes(CLASSICAL_MAJOR_PROFILE));
    assert.ok(map.explicitSchoolProfileBindings.includes(MODERN_MAJOR_PROFILE));
    assert.ok(map.explicitSchoolProfileBindings.includes(MODERN_MAJOR_STEM_PROFILE));
    assert.ok(map.explicitSchoolProfileBindings.includes(MODERN_MAJOR_MUTAGEN_PROFILE));
    assert.ok(map.explicitSchoolProfileBindings.includes(MODERN_MINOR_PROFILE));
    assert.ok(map.explicitSchoolProfileBindings.includes(LUU_THAI_TUE_PROFILE));
    assert.equal(auditTemporalThreePlateOutput(map).ok, true);
    assert.deepEqual(datedEventProblems(map), []);
  });

  it('F02-F05: verifies Đại Vận, 5-year Nam/Bắc Đẩu split, Tiểu Vận, Lưu Niên/Thái Tuế, Đẩu Quân lock, and 1995-10-03 leap-day-10 block', () => {
    const mauBirth = { day: 15, month: 6, year: 1988, hour: 10, gender: 1 };
    assert.equal(computeStartAgeDivergenceMatrix().length, 5);

    // Pre-period, post-period, and pre-birth rejections
    const prePeriod = evaluateClassicalFiveYearNamBacDauSplit(mauBirth, { nominalAge: 1 });
    assert.equal(prePeriod.ok, false);
    assert.equal(prePeriod.status, 'NOT_APPLIED');
    assert.equal(prePeriod.reasonCode, 'before_first_period');

    const postPeriod = evaluateClassicalFiveYearNamBacDauSplit(mauBirth, { nominalAge: 128 });
    assert.equal(postPeriod.ok, false);
    assert.equal(postPeriod.reasonCode, 'INVALID_NOMINAL_AGE');

    const postPeriodClassical = classicalMajorPeriod({
      menhBranchId: 9,
      cucNumber: 2,
      birthYearStem: 'Mậu',
      gender: 1,
      nominalAge: 122,
      natalLunar: { lunarMonth: 5, lunarDay: 2, isLeapMonth: false },
    });
    assert.equal(postPeriodClassical.status, 'NOT_APPLIED');
    assert.equal(postPeriodClassical.reason, 'after_last_period');

    const preBirth = evaluateMultiPlatePhiTinhInteractions(mauBirth, {
      viewDate: { year: 1988, month: 3, day: 1 },
    });
    assert.equal(preBirth.ok, false);
    assert.equal(preBirth.reasonCode, 'VIEW_DATE_BEFORE_BIRTH');

    const preBirthPriorYear = evaluateMultiPlatePhiTinhInteractions(mauBirth, {
      viewDate: { year: 1987, month: 6, day: 15 },
    });
    assert.equal(preBirthPriorYear.ok, false);

    // WPQ-06 5-year Nam/Bắc Đẩu split windows + dual-star UNRESOLVED + Khâm Thiên exclusion + no silent substitution
    const half1 = evaluateClassicalFiveYearNamBacDauSplit(mauBirth, {
      nominalAge: 36,
      majorProfile: CLASSICAL_MAJOR_PROFILE,
      schoolTradition: 'TOAN_THU',
    });
    const half2 = evaluateClassicalFiveYearNamBacDauSplit(mauBirth, {
      nominalAge: 41,
      majorProfile: CLASSICAL_MAJOR_PROFILE,
      schoolTradition: 'TOAN_THU',
    });
    assert.equal(half1.ok, true);
    assert.equal(half1.fiveYearWindow.activeHalfWindow, 'FIRST_5_YEARS_BAC_DAU_WINDOW');
    assert.equal(half2.ok, true);
    assert.equal(half2.fiveYearWindow.activeHalfWindow, 'LATTER_5_YEARS_NAM_DAU_WINDOW');
    assert.equal(half2.reasonCode, 'STAR_MEMBERSHIP_AND_DUAL_STARS_UNRESOLVED');
    assert.equal(half2.d7GateStatus, 'BLOCKED');
    assert.equal(half2.t1ChildSexReversalAllowed, false);
    assert.equal(NAM_BAC_DAU_STAR_CLASSIFICATION.unresolvedDualOrTrungThien6.length, 6);

    const ktSplit = evaluateClassicalFiveYearNamBacDauSplit(mauBirth, {
      nominalAge: 41,
      schoolTradition: 'KHAM_THIEN_MON',
    });
    assert.equal(ktSplit.ok, true);
    assert.equal(ktSplit.status, 'EXCLUDED_BY_SCHOOL_DOCTRINE');

    const badSub = evaluateClassicalFiveYearNamBacDauSplit(mauBirth, {
      nominalAge: 41,
      majorProfile: 'NON_EXISTENT_PROFILE',
    });
    assert.equal(badSub.ok, false);
    assert.equal(badSub.reasonCode, 'UNSUPPORTED_MAJOR_PROFILE_NO_SILENT_SUBSTITUTION');

    // WPQ-04 + WPQ-08: 1995-10-03 leap-day-10 block vs 2023-04-05 leap-day-15 allow
    const leap10 = evaluateDauQuanAndLeapBoundaryContract(
      { day: 3, month: 10, year: 1995, hour: 10, gender: 1 },
      { day: 15, month: 6, year: 2025 },
    );
    assert.equal(leap10.ok, true);
    assert.equal(leap10.dauQuanContract.boundaryLockId, D7_DAU_QUAN_BOUNDARY_LOCK.boundaryId);
    assert.equal(leap10.dauQuanContract.lockStatus, 'INERT_NOT_ADOPTED');
    assert.equal(leap10.dauQuanContract.canonicalBoundaryCheck.resolution, 'UNRESOLVED');
    assert.equal(leap10.dauQuanContract.adoptedByD7Ln1, false);
    assert.equal(leap10.dauQuanContract.gatedNonMenhPalaceCount, 11);
    assert.equal(leap10.leapAndBoundaryContract.isLeapMonthBirth, true);
    assert.equal(leap10.leapAndBoundaryContract.natalLunarDay, 10);
    assert.equal(leap10.leapAndBoundaryContract.classicalMajorLeapGateStatus, 'BLOCKED');
    assert.equal(leap10.leapAndBoundaryContract.classicalMajorLeapGateReason, 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT');

    const leap15Input = { day: 5, month: 4, year: 2023, hour: 10, gender: 1 };
    const leap15Chart = castLocalChart(leap15Input).normalizedChart;
    const leap15NatalDauQuanBranchId =
      leap15Chart.palaces.find((p) => p.stars.some((s) => s.starId === 'dau_quan'))?.branchId ?? null;
    assert.ok(leap15NatalDauQuanBranchId !== null);

    const leap15 = evaluateDauQuanAndLeapBoundaryContract(
      leap15Input,
      { day: 15, month: 6, year: 2035 },
    );
    assert.equal(leap15.ok, true);
    assert.equal(leap15.leapAndBoundaryContract.isLeapMonthBirth, true);
    assert.equal(leap15.leapAndBoundaryContract.natalLunarDay, 15);
    assert.equal(leap15.leapAndBoundaryContract.b3AnSaoMonth, 3);
    assert.equal(leap15.leapAndBoundaryContract.classicalMajorLeapGateStatus, 'SUPPORTED_WITH_CONVENTION');
    assert.equal(leap15.dauQuanContract.canonicalBoundaryCheck.natalBranchId, leap15NatalDauQuanBranchId);
    assert.equal(leap15.dauQuanContract.threeProfileBranches.t1NatalThaiTue, leap15NatalDauQuanBranchId);
  });

  it('F06-F08: enforces 2117-02-01 calendar uncertainty, Tết/late-Tí/missing-hour traps, cross-period locks, and D-7 adversarial controls', () => {
    const mauBirth = { day: 15, month: 6, year: 1988, hour: 10, gender: 1 };

    // All 4 Calendar V4 year-uncertain dates fail closed on both natal and viewing date
    for (const iso of b3LunarYearUncertainDates()) {
      const [year, month, day] = iso.split('-').map(Number);
      const natalUnc = evaluateAllWpqTemporalPredicates(
        { year, month, day, hour: 12, gender: 1 },
        { year: 2120, month: 6, day: 15 },
      );
      assert.equal(natalUnc.ok, false);
      assert.equal(natalUnc.status, 'UNRESOLVED');
      assert.equal(natalUnc.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

      const viewUnc = evaluateAllWpqTemporalPredicates(mauBirth, { year, month, day });
      assert.equal(viewUnc.ok, false);
      assert.equal(viewUnc.status, 'UNRESOLVED');
      assert.equal(viewUnc.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
    }

    // 1967-07-07 month-uncertain fails closed
    const unc1967 = evaluateAllWpqTemporalPredicates(
      { year: 1967, month: 7, day: 7, hour: 10, gender: 1 },
      { year: 2025, month: 6, day: 15 },
    );
    assert.equal(unc1967.ok, false);
    assert.equal(unc1967.status, 'UNRESOLVED');
    assert.equal(unc1967.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

    // Tết boundary transition & late-Tí (23:00 on Tết eve) convention tracking
    const preTet = evaluateTieuVanAndLuuTinhOverlay(mauBirth, { year: 2026, month: 2, day: 16 });
    const onTet = evaluateTieuVanAndLuuTinhOverlay(mauBirth, { year: 2026, month: 2, day: 17 });
    assert.equal(preTet.viewingChiName, 'Tị');
    assert.equal(onTet.viewingChiName, 'Ngọ');
    assert.equal(onTet.nominalAge, preTet.nominalAge + 1);

    const lateTi = evaluateDauQuanAndLeapBoundaryContract(
      { year: 1990, month: 1, day: 26, hour: 23, gender: 1 },
      { year: 2025, month: 6, day: 15 },
    );
    assert.equal(lateTi.ok, true);
    assert.equal(lateTi.leapAndBoundaryContract.lateTiRolloverConventionFlagged, true);

    // Unknown / invalid hour rejected
    assert.equal(
      evaluateAllWpqTemporalPredicates({ year: 1990, month: 6, day: 15, gender: 1 }, { year: 2025, month: 6, day: 15 })
        .ok,
      false,
    );
    assert.equal(
      evaluateAllWpqTemporalPredicates(
        { year: 1990, month: 6, day: 15, hour: -1, gender: 1 },
        { year: 2025, month: 6, day: 15 },
      ).ok,
      false,
    );

    // Forged D-7 capability & Proxy/getter bombardment (trapCount === 0)
    const forgedD7 = {
      kind: 'forged-d7-capability',
      activeDecisions: Object.values(D7_CONVENTION_DECISIONS),
      lanes: Object.fromEntries(Object.values(D7_CONVENTION_DECISIONS).map((k) => [k, 'AUTHORITY_V2'])),
    };
    assert.equal(d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', forgedD7), 'NOT_ADOPTED');
    const authRes = validateTemporalPhiTinhAuthority({ authority: forgedD7, d7Adopted: true });
    assert.equal(authRes.d7Adopted, false);
    assert.equal(authRes.d3NonNatalAuthorized, false);
    assert.equal(authRes.spoofingAttemptDetected, true);

    let trapCount = 0;
    const proxyInput = new Proxy(mauBirth, {
      get(target, prop) {
        trapCount += 1;
        return target[prop];
      },
    });
    const getterInput = {};
    Object.defineProperty(getterInput, 'day', {
      enumerable: true,
      get() {
        trapCount += 1;
        throw new Error('TRAP');
      },
    });
    assert.equal(evaluateAllWpqTemporalPredicates(proxyInput, { year: 2028, month: 6, day: 15 }).ok, false);
    assert.equal(evaluateAllWpqTemporalPredicates(getterInput, { year: 2028, month: 6, day: 15 }).ok, false);
    assert.equal(evaluateSongLocAndSongKyContract(proxyInput).ok, false);
    assert.equal(compareChartAgainstWanli1607Provenance(proxyInput).ok, false);
    assert.equal(trapCount, 0);
  });

  it('F09: preserves #983 call-scoped temporal context reuse/invalidation and #976 mutated-input / alternating-chart isolation', () => {
    const chartAInput = { day: 15, month: 6, year: 1988, hour: 10, gender: 1 };
    const chartBInput = { day: 12, month: 8, year: 1990, hour: 8, gender: 1 };
    const viewA = { day: 15, month: 6, year: 2028 };
    const viewB = { day: 15, month: 6, year: 2025 };

    const baselineA2028 = evaluateAllWpqTemporalPredicates(chartAInput, viewA);
    const baselineA2025 = evaluateAllWpqTemporalPredicates(chartAInput, viewB);
    const baselineB2025 = evaluateAllWpqTemporalPredicates(chartBInput, viewB);

    const ctx = createTemporalEvalContext();
    const mutChart = { ...chartAInput };
    const mutView = { ...viewA };

    // 1. Evaluate Chart A @ 2028 across multiple helpers sharing ctx
    const run1 = evaluateAllWpqTemporalPredicates(mutChart, mutView, {}, ctx);
    const mp1 = evaluateMultiPlatePhiTinhInteractionsWithContext(mutChart, { viewDate: mutView }, {}, ctx);
    const auth1 = validateTemporalPhiTinhAuthorityWithContext({ input: mutChart, viewDate: mutView }, ctx);
    assert.deepEqual(run1, baselineA2028);
    assert.equal(mp1.ok, true);
    assert.equal(auth1.ok, true);

    // 2. Mutate mutView in place to 2025 -> context invalidates view dependents cleanly (zero cross-year leak)
    mutView.year = 2025;
    const run2 = evaluateAllWpqTemporalPredicates(mutChart, mutView, {}, ctx);
    assert.deepEqual(run2, baselineA2025);
    assert.notEqual(run2.nominalAge, run1.nominalAge);

    // 3. Mutate mutChart in place to Chart B -> context invalidates natal & view dependents cleanly
    Object.assign(mutChart, chartBInput);
    const run3 = evaluateAllWpqTemporalPredicates(mutChart, mutView, {}, ctx);
    assert.deepEqual(run3, baselineB2025);
    assert.notEqual(run3.chartDigest, run1.chartDigest);

    // 4. Switch back to Chart A @ 2028 -> exact parity with baselineA2028
    Object.assign(mutChart, chartAInput);
    Object.assign(mutView, viewA);
    const run4 = evaluateAllWpqTemporalPredicates(mutChart, mutView, {}, ctx);
    assert.deepEqual(run4, baselineA2028);
  });
});

describe('Anti 3 Wave 24 — All 17 #989 D02 Discriminating Live Witnesses & Artifact Hygiene', () => {
  it('verifies all 6 phiTinhAndLaiNhanWitnesses6 against #989 proof pins', () => {
    const list = D02_HANDOFF.discriminatingLiveWitnesses.phiTinhAndLaiNhanWitnesses6;
    assert.equal(list.length, 6);
    for (const w of list) {
      const chart = castLocalChart(w.input).normalizedChart;
      assert.equal(chart.lunar.canName, w.stemName, w.role);

      const ln = resolvePalaceStemsAndLaiNhan(chart.lunar.canIndex, chart);
      assert.equal(ln.laiNhanBranchId, w.laiNhanCung.branchId, w.role);
      assert.equal(ln.laiNhanBranchName, w.laiNhanCung.branchName, w.role);
      assert.equal(ln.laiNhanFunctionId, w.laiNhanCung.functionId, w.role);
      assert.equal(ln.laiNhanClassification, w.laiNhanCung.classification, w.role);
      assert.deepEqual(ln.naive12BranchHits, w.laiNhanCung.naive12BranchHits, w.role);
      assert.deepEqual(ln.canonicalDanToHoiHits, w.laiNhanCung.canonicalDanToHoiHits, w.role);
      assert.equal(identifyLaiNhanCung(chart.lunar.canIndex, chart).laiNhanBranchId, ln.laiNhanBranchId);

      const gPartial = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'bac-phai-kham-thien-18-star',
      });
      assert.equal(gPartial.edgeStats.resolvedEdgeCount, w.khamThienPartial18.resolvedEdgeCount, w.role);
      assert.equal(gPartial.edgeStats.failedClosedEdgeCount, w.khamThienPartial18.failedClosedEdgeCount, w.role);

      const g18 = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
      });
      const pat18 = detectPhiHoaStructuralPatterns(g18);
      assert.equal(g18.edgesSha256, w.khamThien18RuntimeRef.edgesSha256, w.role);
      assert.equal(pat18.lyTamCount, w.khamThien18RuntimeRef.lyTamCount, w.role);
      assert.equal(pat18.huongTamCount, w.khamThien18RuntimeRef.huongTamCount, w.role);

      const g93 = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
      });
      assert.equal(g93.edgesSha256, w.phiTinh93RuntimeRef.edgesSha256, w.role);
    }
  });

  it('verifies all 5 disputedStemD3AndGraphWitnesses5 against #989 proof pins', () => {
    const list = D02_HANDOFF.discriminatingLiveWitnesses.disputedStemD3AndGraphWitnesses5;
    assert.equal(list.length, 5);
    for (const w of list) {
      const chart = castLocalChart(w.input).normalizedChart;
      assert.equal(chart.lunar.canName, w.stemName, w.role);

      const g93 = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
      });
      assert.equal(g93.edgesSha256, w.runtimeEdgesSha256, w.role);

      const presentStars = chart.palaces.flatMap((p) =>
        p.stars.filter((s) => s.category !== 'tu_hoa' && s.category !== 'marker').map((s) => s.starId),
      );
      for (const expected of w.d3HookOutcomes) {
        const vec = evaluateD3NatalGuardVector({
          vectorId: `${w.role}:${expected.slot}`,
          input: {
            stemIndex: chart.lunar.canIndex,
            stars: presentStars,
            leaf: { op: 'tu_hoa', target: 'menh', star: expected.probeCarrierStarId, hoa: expected.slot },
          },
        });
        const observed =
          vec.mergedResult === 'UNRESOLVED' && vec.raisesConflictReason === 'TU_HOA_PROFILE_DEPENDENT'
            ? 'UNRESOLVED_TU_HOA_PROFILE_DEPENDENT'
            : vec.mergedResult;
        assert.equal(observed, expected.mergedD3Outcome, `${w.role}:${expected.slot}`);
      }

      const cmp = compareChartTuHoaPlacementsAcrossProfiles(w.input);
      assert.equal(cmp.ok, true, w.role);
    }
  });

  it('verifies all 6 temporalAndGateWitnesses6 against #989 proof pins', () => {
    const list = D02_HANDOFF.discriminatingLiveWitnesses.temporalAndGateWitnesses6;
    assert.equal(list.length, 6);
    for (const w of list) {
      const chart = castLocalChart(w.input).normalizedChart;
      const wpqAll = evaluateAllWpqTemporalPredicates(w.input, w.viewDate);
      assert.equal(wpqAll.ok, true, w.role);
      assert.equal(wpqAll.nominalAge, w.nominalAge, w.role);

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
      assert.equal(cm.status, w.classicalMajorQuanshu.status, w.role);
      assert.equal(cm.branch ?? null, w.classicalMajorQuanshu.branch, w.role);
      assert.equal(cm.reason ?? null, w.classicalMajorQuanshu.reason, w.role);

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
      assert.equal(mm.branch, w.modernMajorIztro.branch, w.role);
      assert.equal(mmStem, w.modernMajorIztro.decadeStem, w.role);

      const mMinor = modernMinorBranch({
        birthYearBranch: chart.lunar.chiName,
        gender: w.input.gender,
        nominalAge: w.nominalAge,
      });
      assert.equal(mMinor, w.modernMinorBranch, w.role);

      const ltt = luuThaiTuePosition(chart, {
        view: { date: w.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
        conventions: { yearBoundary: 'lunar_new_year' },
      });
      assert.equal(ltt.status, w.luuThaiTueQuanshu.status, w.role);
      assert.equal(ltt.branch, w.luuThaiTueQuanshu.branch, w.role);

      const dq = computeNatalVsAnnualDauQuanBoundary({
        birthYearBranch: chart.lunar.chiIndex,
        viewingYearBranch: DIA_CHI.indexOf(ltt.branch),
        anSaoMonth: chart.lunar.lunarMonth,
        birthHour: hourBranchIndex(w.input.hour),
      });
      assert.equal(dq.resolution, w.dauQuanBoundary.resolution, w.role);
      assert.equal(dq.annualBranchId, w.dauQuanBoundary.annualBranchId, w.role);

      assert.equal(wpqAll.predicates.WPQ_07.d3DecadeRefusal.status, w.d3DecadeRefusal.status, w.role);
      assert.equal(wpqAll.predicates.WPQ_07.d3DecadeRefusal.reasonCode, w.d3DecadeRefusal.reason, w.role);
      assert.equal(wpqAll.gateAssertions.lifeEventPredictionsEmitted, w.lifeEventPredictionsEmitted, w.role);
      assert.equal(auditTemporalThreePlateOutput(wpqAll).ok, true, w.role);
    }
  });

  it('enforces clean-worktree ajv decoupling, LF-only hygiene, zero trailing whitespace, and deterministic Wave 24 audit --check', () => {
    const phiTinhFiles = readdirSync(PHI_TINH_DIR)
      .filter((f) => f.endsWith('.js'))
      .sort();
    for (const fileName of phiTinhFiles) {
      const fullPath = path.join(PHI_TINH_DIR, fileName);
      const raw = readFileSync(fullPath, 'utf8');
      assert.equal(raw.includes('\r'), false, `CR byte found in ${fileName}`);
      assert.equal(raw.includes('preview/evaluate.js'), false, `${fileName} must not import preview/evaluate.js`);
      for (const [idx, line] of raw.split('\n').entries()) {
        assert.equal(/\s+$/.test(line), false, `Trailing whitespace in ${fileName}:${idx + 1}`);
      }
    }

    const out = execFileSync(process.execPath, [WAVE24_BUILD_SCRIPT, '--check'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.match(out, /^PASS --check: wave24-phitinh-temporal-audit\.v1\.json verified/);

    for (const docFile of ['README.md', 'wave24-phitinh-temporal-audit.v1.json', 'build-and-verify.mjs']) {
      const p = path.join(WAVE24_AUDIT_DIR, docFile);
      const text = readFileSync(p, 'utf8');
      assert.equal(text.includes('\r'), false, `CR byte found in ${docFile}`);
      if (docFile === 'wave24-phitinh-temporal-audit.v1.json') {
        assert.equal(/[A-Za-z]:\\|\/Users\/|\/home\/|file:\/\//.test(text), false, `Path leak in ${docFile}`);
      }
    }
  });
});
