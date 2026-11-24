import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { profilePinsProblem, profileSetIdentity } from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
  TU_HOA_SLOTS,
  TU_HOA_STEMS,
  verifyRuntimeEngineProfile,
} from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import { modernMajorStem } from '../src/time/modernMajor.js';
import { findForbiddenKeyViolations } from '../private/formationParity/comparativeBounds.js';
import * as phiTinhBarrel from '../private/phiTinh/index.js';
import * as crossSchoolExtMod from '../private/phiTinh/crossSchoolTuHoaMatrixExt.js';
import * as palaceStemsMod from '../private/phiTinh/palaceStemsAndLaiNhan.js';
import * as flyingMod from '../private/phiTinh/flyingAndGraph.js';
import * as cyclesMod from '../private/phiTinh/cyclesAndRelations.js';
import * as temporalMod from '../private/phiTinh/temporalAndThreePlate.js';

const {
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
  analyzeLaiNhanFlyingGeometryAcrossProfiles,
  analyzePhiHoaStructuralRelations,
  auditConflictingTuHoaProfileDefinitions,
  auditTemporalThreePlateOutput,
  buildPhiHoaGraph,
  classifyTuHoaRelations,
  compareChartTuHoaPlacementsAcrossProfiles,
  computeFlyingTransformation,
  detectLocTuyKyTau,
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
} = phiTinhBarrel;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const PHI_TINH_DIR = path.join(REPO_ROOT, 'backend', 'private', 'phiTinh');
const WAVE14_DOC_DIR = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'research-wave14',
  'phi-tinh-cross-school-hardening',
);
const WAVE14_ARTIFACT_PATH = path.join(WAVE14_DOC_DIR, 'phi-tinh-hardening-audit.v1.json');
const WAVE14_BUILD_SCRIPT = path.join(WAVE14_DOC_DIR, 'build-and-verify.mjs');

const EXPECTED_TU_HOA_MAP_LF_SHA256 =
  '9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494';
const EXPECTED_PROFILES_V1_LF_SHA256 =
  'b6688669eaa12d6bef8a4f0b3f50ee6194302bf1c2913300a9693f7c6da75ac8';
const EXPECTED_PROFILE_SET_SHA256 =
  'c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea';
const EXPECTED_WAVE14_ARTIFACT_SHA256 =
  '0908ee05ca1319e41eb5b71a61795616b79008e75ab8b493eaa9c9128bfe6777';

function lfSha256(filePath) {
  const normalized = readFileSync(filePath, 'utf8').replaceAll('\r\n', '\n');
  return createHash('sha256').update(normalized, 'utf8').digest('hex');
}

function contentHashRows(rows) {
  return createHash('sha256')
    .update(JSON.stringify(TU_HOA_STEMS.map((stem) => [stem, rows[stem]])), 'utf8')
    .digest('hex');
}

function walkFiles(rootDir) {
  const out = [];
  if (!existsSync(rootDir)) return out;
  for (const entry of readdirSync(rootDir, { withFileTypes: true })) {
    const full = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

test('W14-01: module hygiene, LF-only, barrel completeness, untouched runtime pins & public/private isolation', () => {
  const phiTinhFiles = [
    'index.js',
    'palaceStemsAndLaiNhan.js',
    'crossSchoolTuHoaMatrixExt.js',
    'flyingAndGraph.js',
    'cyclesAndRelations.js',
    'temporalAndThreePlate.js',
  ].map((name) => path.join(PHI_TINH_DIR, name));

  const wave14Files = [
    WAVE14_BUILD_SCRIPT,
    WAVE14_ARTIFACT_PATH,
    path.join(WAVE14_DOC_DIR, 'README.md'),
    fileURLToPath(import.meta.url),
  ];

  for (const filePath of [...phiTinhFiles, ...wave14Files]) {
    assert.equal(existsSync(filePath), true, `Expected file to exist: ${filePath}`);
    const rawBuf = readFileSync(filePath);
    assert.equal(rawBuf.includes(0x0d), false, `CRLF forbidden in ${filePath}`);
    const text = rawBuf.toString('utf8');
    for (const [idx, line] of text.split('\n').entries()) {
      assert.equal(/[ \t]+$/.test(line), false, `Trailing whitespace at ${filePath}:${idx + 1}`);
    }
  }

  // Barrel re-export completeness (DEF-PT-W14-05)
  assert.equal('TEMPORAL_GOVERNANCE_LOCKS' in phiTinhBarrel, true);
  assert.equal(phiTinhBarrel.TEMPORAL_GOVERNANCE_LOCKS, temporalMod.GOVERNANCE_LOCKS);
  for (const mod of [crossSchoolExtMod, palaceStemsMod, flyingMod, cyclesMod, temporalMod]) {
    for (const exportedKey of Object.keys(mod)) {
      if (exportedKey === 'GOVERNANCE_LOCKS') continue;
      assert.equal(
        exportedKey in phiTinhBarrel,
        true,
        `Missing export '${exportedKey}' in backend/private/phiTinh/index.js`,
      );
      assert.equal(phiTinhBarrel[exportedKey], mod[exportedKey]);
    }
  }

  // Pure calculation modules have zero fs/network/process imports; temporalAndThreePlate only reads pinned local JSON via fs
  for (const filePath of phiTinhFiles) {
    const src = readFileSync(filePath, 'utf8');
    assert.equal(/\bnode:(http|https|net|child_process)\b/.test(src), false, `Forbidden net/proc I/O in ${filePath}`);
    if (!filePath.endsWith('temporalAndThreePlate.js')) {
      assert.equal(/\bnode:fs\b/.test(src), false, `Forbidden fs I/O in pure module ${filePath}`);
    }
  }

  // Default B3 runtime files must stay byte-identical
  assert.equal(
    lfSha256(path.join(REPO_ROOT, 'backend', 'src', 'data', 'tuHoaMap.json')),
    EXPECTED_TU_HOA_MAP_LF_SHA256,
  );
  assert.equal(
    lfSha256(path.join(REPO_ROOT, 'backend', 'src', 'knowledge', 'tuHoa', 'profiles.v1.json')),
    EXPECTED_PROFILES_V1_LF_SHA256,
  );
  assert.equal(profilePinsProblem(), null);
  assert.equal(verifyRuntimeEngineProfile().ok, true);
  assert.equal(profileSetIdentity().profileSetSha256, EXPECTED_PROFILE_SET_SHA256);

  // Public/private isolation: zero imports of private/phiTinh in backend/src or frontend/src
  const publicSourceFiles = [
    ...walkFiles(path.join(REPO_ROOT, 'backend', 'src')),
    ...walkFiles(path.join(REPO_ROOT, 'frontend', 'src')),
  ].filter((f) => /\.(m?js|cjs|ts|tsx|jsx)$/.test(f));
  assert.equal(publicSourceFiles.length > 20, true);
  for (const pubFile of publicSourceFiles) {
    const content = readFileSync(pubFile, 'utf8');
    assert.equal(
      /private[\\/]phiTinh|crossSchoolTuHoaMatrixExt|phi-tinh-hardening-audit/.test(content),
      false,
      `Public runtime file ${pubFile} must never import private phiTinh artifacts`,
    );
  }
});

test('W14-02 (Dimension 1): 10-stem × 4-slot matrix across all 10 profiles & 4-school summary (DEF-PT-W14-01 regression)', () => {
  const full = inspectCrossSchoolTuHoaStemMatrix();
  assert.equal(full.ok, true);
  assert.equal(full.winnerProfileId, null);
  assert.equal(full.decisionOutcome, 'AI_NO_DECISION');
  assert.equal(full.publication, 'WITHHELD');
  assert.equal(full.profileIds.length, 10);
  assert.equal(B3_PINNED_PROFILE_IDS.length, 5);
  assert.equal(EXTENDED_COMPARATIVE_PROFILE_IDS.length, 5);
  assert.equal(COMPLETE_CROSS_SCHOOL_PROFILE_IDS.length, 9);

  // Every complete 40-cell profile has 4 distinct valid 18-core carriers per stem and verified SHA-256 content pin
  const core18Set = new Set(KHAM_THIEN_18_CORE_STAR_IDS);
  for (const pid of COMPLETE_CROSS_SCHOOL_PROFILE_IDS) {
    const prof = EXTENDED_TU_HOA_PROFILES[pid];
    assert.equal(prof.attestedCellCount, 40);
    assert.equal(prof.unresolvedCellCount, 0);
    assert.equal(prof.contentSha256, contentHashRows(prof.rows));
    for (const stem of TU_HOA_STEMS) {
      const row = prof.rows[stem];
      assert.equal(row.length, 4);
      assert.equal(new Set(row).size, 4, `Duplicate carrier in ${pid}:${stem}`);
      for (const starId of row) {
        assert.equal(core18Set.has(starId), true, `Non-18 carrier ${starId} in ${pid}:${stem}`);
      }
    }
  }

  // Partial Khâm Thiên preserves exact 21 attested + 19 unresolved cells
  const partial = EXTENDED_TU_HOA_PROFILES['bac-phai-kham-thien-attested-partial'];
  assert.equal(partial.attestedCellCount, 21);
  assert.equal(partial.unresolvedCellCount, 19);
  assert.equal(partial.contentSha256, contentHashRows(partial.rows));

  // Exact consensus vs disputed classification
  assert.deepEqual(full.consensusStemsAllProfiles, ['Giáp', 'Ất', 'Bính', 'Đinh', 'Kỷ']);
  assert.deepEqual(full.disputedStemsB3D3, ['Canh', 'Tân', 'Nhâm']);
  assert.deepEqual(full.disputedStemsExtendedAll, ['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý']);
  assert.deepEqual(full.disputedCellsB3D3, [
    'Canh:hoa_khoa',
    'Canh:hoa_ky',
    'Tân:hoa_quyen',
    'Nhâm:hoa_khoa',
  ]);
  assert.deepEqual(full.disputedCellsExtendedAll, [
    'Mậu:hoa_khoa',
    'Canh:hoa_khoa',
    'Canh:hoa_ky',
    'Tân:hoa_quyen',
    'Nhâm:hoa_khoa',
    'Quý:hoa_khoa',
  ]);

  // DEF-PT-W14-01 regression checks on 4-school summary table & metadata via verifyTuHoaPhiTinhCrossSchoolMatrix
  const v4 = verifyTuHoaPhiTinhCrossSchoolMatrix({
    year: 1990,
    month: 6,
    day: 15,
    hour: 8,
    gender: 1,
  });
  assert.equal(v4.ok, true);
  assert.equal(v4.crossSchoolTuHoaMatrix.winner, null);
  assert.equal(v4.crossSchoolTuHoaMatrix.decisionOutcome, 'AI_NO_DECISION');

  const rowsByStem = Object.fromEntries(v4.crossSchoolTuHoaMatrix.rows.map((r) => [r.stemName, r]));
  for (const stem of TU_HOA_STEMS) {
    for (const schoolId of CROSS_SCHOOL_IDS) {
      const carriers = Object.values(rowsByStem[stem].schools[schoolId]);
      assert.equal(
        new Set(carriers).size,
        4,
        `DEF-PT-W14-01 regression: duplicate carrier in ${schoolId}.${stem}`,
      );
    }
  }
  assert.equal(rowsByStem.Mậu.schools.trung_chau.hoa_khoa, 'thai_duong');
  assert.equal(rowsByStem.Quý.schools.trung_chau.hoa_khoa, 'thai_duong');
  assert.equal(rowsByStem.Nhâm.schools.vn_toan_thu.hoa_khoa, 'thien_phu');
  assert.equal(rowsByStem.Nhâm.schools.vn_tan_bien.hoa_khoa, 'ta_phu');
  assert.equal(rowsByStem.Tân.schools.vn_tan_bien.hoa_quyen, 'thien_luong');
  assert.equal(rowsByStem.Tân.schools.trung_chau.hoa_quyen, 'thai_duong');
  assert.equal(rowsByStem.Canh.schools.vn_tan_bien.hoa_khoa, 'thai_am');
  assert.equal(rowsByStem.Canh.schools.vn_tan_bien.hoa_ky, 'thien_dong');

  assert.deepEqual(v4.crossSchoolTuHoaMatrix.consensusStems, CONSENSUS_TU_HOA_STEMS);
  assert.deepEqual(v4.crossSchoolTuHoaMatrix.disputedStems, DISPUTED_TU_HOA_STEMS);
  assert.deepEqual(v4.crossSchoolTuHoaMatrix.disputedStemDivergenceMatrix.Tân.disputedSlots, ['hoa_quyen']);
  assert.deepEqual(v4.crossSchoolTuHoaMatrix.disputedStemDivergenceMatrix.Mậu.candidatesBySlot.hoa_khoa, [
    'huu_bat',
    'thai_duong',
  ]);
  assert.deepEqual(v4.crossSchoolTuHoaMatrix.disputedStemDivergenceMatrix.Quý.candidatesBySlot.hoa_khoa, [
    'thai_am',
    'thai_duong',
  ]);
});

test('W14-03 (Dimension 2): real ENGINE_CAST chart placements across all 10 stems & 18-core vs 93-star mode isolation', () => {
  const tenStemBirths = [
    { stemIndex: 0, stemName: 'Giáp', consensus: true, birth: { year: 1984, month: 6, day: 15, hour: 6, gender: 1 } },
    { stemIndex: 1, stemName: 'Ất', consensus: true, birth: { year: 1985, month: 6, day: 15, hour: 6, gender: -1 } },
    { stemIndex: 2, stemName: 'Bính', consensus: true, birth: { year: 1986, month: 6, day: 15, hour: 6, gender: 1 } },
    { stemIndex: 3, stemName: 'Đinh', consensus: true, birth: { year: 1987, month: 6, day: 15, hour: 6, gender: -1 } },
    { stemIndex: 4, stemName: 'Mậu', consensus: false, birth: { year: 1988, month: 6, day: 15, hour: 6, gender: 1 } },
    { stemIndex: 5, stemName: 'Kỷ', consensus: true, birth: { year: 1989, month: 6, day: 15, hour: 6, gender: -1 } },
    { stemIndex: 6, stemName: 'Canh', consensus: false, birth: { year: 1990, month: 6, day: 1, hour: 0, gender: 1 } },
    { stemIndex: 7, stemName: 'Tân', consensus: false, birth: { year: 1991, month: 2, day: 16, hour: 12, gender: 1 } },
    { stemIndex: 8, stemName: 'Nhâm', consensus: false, birth: { year: 1992, month: 6, day: 1, hour: 0, gender: 1 } },
    { stemIndex: 9, stemName: 'Quý', consensus: false, birth: { year: 1984, month: 1, day: 4, hour: 4, gender: 1 } },
  ];

  for (const item of tenStemBirths) {
    const cmp = compareChartTuHoaPlacementsAcrossProfiles(item.birth);
    assert.equal(cmp.ok, true, `Expected ok on stem ${item.stemName}`);
    assert.equal(cmp.birthYearStemIndex, item.stemIndex);
    assert.equal(cmp.birthYearStemName, item.stemName);
    assert.equal(cmp.winnerProfileId, null);
    assert.equal(cmp.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(
      cmp.chartAgreementStatus,
      item.consensus ? 'UNANIMOUS_ACROSS_PROFILES' : 'DISPUTED_PROFILE_DEPENDENT',
    );
  }

  // Khâm Thiên 18-core vs 93-star natal catalog isolation
  assert.equal(KHAM_THIEN_18_CORE_STAR_IDS.length, 18);
  assert.equal(FULL_93_NATAL_STAR_IDS.length, 93);

  const chart = castLocalChart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 }).normalizedChart;
  for (const auxStar of ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc']) {
    const e18 = computeFlyingTransformation({
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'RUNTIME_ENGINE',
      fromBranchId: 3,
      palaceStemIndex: 0,
      slot: 'hoa_khoa',
      chart,
      overrideCarrier: auxStar,
    });
    const e93 = computeFlyingTransformation({
      mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
      tuHoaProfileId: 'RUNTIME_ENGINE',
      fromBranchId: 3,
      palaceStemIndex: 0,
      slot: 'hoa_khoa',
      chart,
      overrideCarrier: auxStar,
    });
    assert.equal(e18.status, 'RESOLVED');
    assert.equal(e93.status, 'RESOLVED');
    assert.equal(e18.toBranchId, e93.toBranchId);
    assert.equal(e18.targetAuxiliaryMetadata, null);
    assert.notEqual(e93.targetAuxiliaryMetadata, null);
  }

  for (const non18Star of ['loc_ton', 'thien_ma', 'hoa_tinh', 'kinh_duong']) {
    const e18 = computeFlyingTransformation({
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'RUNTIME_ENGINE',
      fromBranchId: 3,
      palaceStemIndex: 0,
      slot: 'hoa_loc',
      chart,
      overrideCarrier: non18Star,
    });
    const e93 = computeFlyingTransformation({
      mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
      tuHoaProfileId: 'RUNTIME_ENGINE',
      fromBranchId: 3,
      palaceStemIndex: 0,
      slot: 'hoa_loc',
      chart,
      overrideCarrier: non18Star,
    });
    assert.equal(e18.status, 'UNRESOLVED_UNMAPPED_CARRIER');
    assert.equal(e18.reasonCode, 'UNMAPPED_IN_KHAM_THIEN_CORE');
    assert.equal(e93.status, 'RESOLVED');
    assert.equal(Number.isInteger(e93.toBranchId), true);
  }

  // Absent runtime carrier vs absent alternate-school carrier fail-closed
  const absentCarrierChart = structuredClone(chart);
  for (const p of absentCarrierChart.palaces) {
    p.stars = p.stars.filter((s) => s.starId !== 'liem_trinh');
  }
  const inconsistentRuntimePlacement = compareChartTuHoaPlacementsAcrossProfiles(absentCarrierChart);
  assert.equal(inconsistentRuntimePlacement.ok, false);
  assert.equal(inconsistentRuntimePlacement.status, 'UNRESOLVED');
  assert.equal(inconsistentRuntimePlacement.reasonCode, 'TU_HOA_RUNTIME_CASTING_INCONSISTENT');

  const nhamChart = castLocalChart({ year: 1992, month: 6, day: 1, hour: 0, gender: 1 }).normalizedChart;
  const absentAltCarrierChart = structuredClone(nhamChart);
  for (const p of absentAltCarrierChart.palaces) {
    p.stars = p.stars.filter((s) => s.starId !== 'thien_phu');
  }
  const absentPlacement = compareChartTuHoaPlacementsAcrossProfiles(absentAltCarrierChart);
  assert.equal(absentPlacement.ok, false);
  assert.equal(absentPlacement.status, 'UNRESOLVED');
  assert.equal(absentPlacement.reasonCode, 'CARRIER_STAR_OCCUPANCY_AMBIGUOUS_OR_ABSENT');

  const absentEdge = computeFlyingTransformation({
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
    fromBranchId: 11,
    palaceStemIndex: 0,
    slot: 'hoa_loc',
    chart: absentCarrierChart,
  });
  assert.equal(absentEdge.status, 'UNRESOLVED_STAR_ABSENT');
  assert.equal(absentEdge.reasonCode, 'STAR_ABSENT_IN_CHART');

  // Malformed star record fail-closed (DEF-PT-W14-02 & DEF-PT-W14-04)
  const malformedStarChart = structuredClone(chart);
  malformedStarChart.palaces[0].stars.push({ starId: null, category: 'phu_tinh' });
  const badCmp = compareChartTuHoaPlacementsAcrossProfiles(malformedStarChart);
  assert.equal(badCmp.ok, false);
  assert.equal(badCmp.reasonCode, 'INVALID_PALACE_STARS');

  const badGraph = buildPhiHoaGraph(malformedStarChart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
  });
  assert.equal(badGraph.ok, false);
  assert.equal(badGraph.reasonCode, 'INCOMPLETE_OR_INVALID_CHART');
});

test('W14-04 (Dimension 3): exhaustive 120 Lai Nhân Cung structural states & Ngũ Hổ Độn first-principles proof', () => {
  const states120 = enumerateAll120LaiNhanStates();
  const states120Repeat = enumerateAll120LaiNhanStates();
  assert.equal(states120.length, 120);
  assert.deepEqual(states120, states120Repeat);

  // Bijection onto Dần(3)..Hợi(12), zero Tí(1)/Sửu(2)
  assert.deepEqual(LAI_NHAN_BRANCH_BY_STEM, [11, 10, 9, 8, 7, 6, 5, 4, 3, 12]);
  assert.deepEqual([...new Set(LAI_NHAN_BRANCH_BY_STEM)].sort((a, b) => a - b), [
    3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
  ]);

  let noiCuc = 0;
  let ngoaiCuc = 0;
  let tuLapMenh = 0;
  let internalSphere = 0;
  let tuChinhVi = 0;
  let modernMajorMatches = 0;

  for (let y = 0; y < 10; y += 1) {
    const expectedCanDan = (2 * y + 2) % 10;
    const stemRes = resolvePalaceStems(y);
    assert.equal(stemRes.ok, true);
    assert.equal(stemRes.canDanIndex, expectedCanDan);

    // Ngũ Hổ Độn stem-sharing theorem: Tí(1) === Dần(3) and Sửu(2) === Mão(4) for ALL 10 stems
    const byBranch = new Map(stemRes.palaces.map((p) => [p.branchId, p]));
    assert.equal(byBranch.get(1).canIndex, byBranch.get(3).canIndex);
    assert.equal(byBranch.get(2).canIndex, byBranch.get(4).canIndex);

    // Independent modular proof of naive 12-branch stem hits
    const independentHits = [];
    for (let b = 1; b <= 12; b += 1) {
      const k = (b + 9) % 12;
      const canB = (expectedCanDan + k) % 10;
      assert.equal(byBranch.get(b).canIndex, canB);
      if (canB === y) independentHits.push(b);
    }
    const independentCanonical = independentHits.filter((b) => b >= 3);
    assert.equal(independentCanonical.length, 1);
    assert.equal(independentCanonical[0], LAI_NHAN_BRANCH_BY_STEM[y]);

    if (y === 7) {
      assert.deepEqual(independentHits, [2, 4]);
    } else if (y === 8) {
      assert.deepEqual(independentHits, [1, 3]);
    } else {
      assert.equal(independentHits.length, 1);
      assert.equal(independentHits[0] >= 5 && independentHits[0] <= 12, true);
    }

    for (let m = 1; m <= 12; m += 1) {
      const idx = y * 12 + (m - 1);
      const st = states120[idx];
      const direct = identifyLaiNhanCung(y, m);
      const combined = resolvePalaceStemsAndLaiNhan(y, { menhBranchId: m });

      assert.equal(st.ok, true);
      assert.equal(st.laiNhanBranchId >= 3 && st.laiNhanBranchId <= 12, true);
      assert.equal(st.laiNhanBranchId, independentCanonical[0]);
      assert.equal(direct.laiNhanBranchId, st.laiNhanBranchId);
      assert.equal(combined.laiNhanBranchId, st.laiNhanBranchId);
      assert.deepEqual(st.naive12BranchHits, independentHits);
      assert.equal(st.hasTiSuuStemRepeatCollision, y === 7 || y === 8);

      if (st.cucPolarity === 'NOI_CUC') noiCuc += 1;
      if (st.cucPolarity === 'NGOAI_CUC') ngoaiCuc += 1;
      if (st.laiNhanClassification === 'NOI_CUC_TU_LAP_MENH') tuLapMenh += 1;
      if (st.laiNhanClassification === 'NOI_CUC_INTERNAL_SPHERE') internalSphere += 1;
      if (st.isTuChinhVi) tuChinhVi += 1;

      assert.equal(NOI_CUC_FUNCTIONS.includes(st.laiNhanFunctionId), st.cucPolarity === 'NOI_CUC');
      assert.equal(NGOAI_CUC_FUNCTIONS.includes(st.laiNhanFunctionId), st.cucPolarity === 'NGOAI_CUC');
      assert.equal(TU_CHINH_VI_FUNCTIONS.includes(st.laiNhanFunctionId), st.isTuChinhVi);

      // Nhất Lục Cộng Tông 1↔6 symmetry
      const partnerFn = st.nhatLucCongTongPartner.functionId;
      assert.equal(NHAT_LUC_CONG_TONG_RELATIONS[partnerFn].clockwise6thFunctionId, st.laiNhanFunctionId);

      for (const p of st.palaces) {
        if (p.stemName === modernMajorStem({ birthYearStemIndex: y, selectedBranchId: p.branchId })) {
          modernMajorMatches += 1;
        }
      }
    }
  }

  assert.equal(noiCuc, 60);
  assert.equal(ngoaiCuc, 60);
  assert.equal(tuLapMenh, 10);
  assert.equal(internalSphere, 50);
  assert.equal(tuChinhVi, 40);
  assert.equal(modernMajorMatches, 1440);

  // DEF-PT-W14-04: arbitrary non-chart objects must fail closed
  const garbageRes = resolvePalaceStemsAndLaiNhan(0, { foo: 'bar' });
  assert.equal(garbageRes.ok, false);
  assert.equal(garbageRes.reasonCode, 'INCOMPLETE_OR_INVALID_CHART');
});

test('W14-05 (Dimension 4): flying geometry, co-located incoming dispute symmetry (DEF-PT-W14-02), null-carrier guards (DEF-PT-W14-04) & cycle limits', () => {
  for (let b = 1; b <= 12; b += 1) {
    const opp = oppositeBranch17(b);
    assert.notEqual(opp, b);
    assert.equal(oppositeBranch17(opp), b);
  }

  // DEF-PT-W14-02 regression 1: Tân Mùi 1991-02-16 12:00 — thai_duong & thien_luong co-locate at Mão(4) = Lai Nhân Cung
  // Outgoing LY_TAM self-edge and incoming self-edge MUST agree on DISPUTED_PROFILE_DEPENDENT
  const tanFly = analyzeLaiNhanFlyingGeometryAcrossProfiles({
    year: 1991,
    month: 2,
    day: 16,
    hour: 12,
    gender: 1,
  });
  assert.equal(tanFly.ok, true);
  assert.equal(tanFly.laiNhanCung.laiNhanBranchId, 4);
  const outQuyen = tanFly.outgoingFlyingFromLaiNhan.slots.find((s) => s.slot === 'hoa_quyen');
  const inQuyenSelf = tanFly.incomingFlyingIntoLaiNhan.edges.find(
    (e) => e.sourceBranchId === 4 && e.slot === 'hoa_quyen',
  );
  assert.equal(outQuyen.edgeAgreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  assert.equal(inQuyenSelf.edgeAgreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  assert.deepEqual(inQuyenSelf.carriersHittingLaiNhan, ['thai_duong', 'thien_luong']);

  // DEF-PT-W14-02 regression 2: Quý Hợi 1984-01-04 04:00 — huu_bat & thai_duong co-locate at Hợi(12) = Lai Nhân Cung on Mậu:hoa_khoa
  const quyFly = analyzeLaiNhanFlyingGeometryAcrossProfiles({
    year: 1984,
    month: 1,
    day: 4,
    hour: 4,
    gender: 1,
  });
  assert.equal(quyFly.ok, true);
  assert.equal(quyFly.laiNhanCung.laiNhanBranchId, 12);
  const inMauKhoa = quyFly.incomingFlyingIntoLaiNhan.edges.find(
    (e) => e.sourceStemName === 'Mậu' && e.slot === 'hoa_khoa',
  );
  assert.equal(inMauKhoa.edgeAgreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  assert.deepEqual(inMauKhoa.carriersHittingLaiNhan, ['huu_bat', 'thai_duong']);

  // DEF-PT-W14-02 regression 3: missing non-birth-stem carrier (van_xuong on Giáp chart) must NOT throw TypeError
  const giapChart = castLocalChart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 }).normalizedChart;
  const missingNonBirthChart = structuredClone(giapChart);
  for (const p of missingNonBirthChart.palaces) {
    p.stars = p.stars.filter((s) => s.starId !== 'van_xuong');
  }
  const missingNonBirthRes = analyzeLaiNhanFlyingGeometryAcrossProfiles(missingNonBirthChart);
  assert.equal(missingNonBirthRes.ok, false);
  assert.equal(missingNonBirthRes.status, 'UNRESOLVED');
  assert.equal(missingNonBirthRes.reasonCode, 'CARRIER_STAR_OCCUPANCY_AMBIGUOUS_OR_ABSENT');

  // DEF-PT-W14-04: null/missing carrier star on RESOLVED edges must fail closed across all analyzers
  assert.equal(
    classifyTuHoaRelations([
      { fromBranchId: 1, toBranchId: 7, slot: 'hoa_ky', starId: null, status: 'RESOLVED' },
    ]).reasonCode,
    'MALFORMED_EDGE_STAR_ID',
  );
  assert.equal(
    detectPhiHoaStructuralPatterns({
      edges: [{ sourceBranchId: 1, targetBranchId: 7, hoaType: 'KY', starId: null, edgeStatus: 'RESOLVED' }],
    }).reasonCode,
    'INVALID_PHI_HOA_GRAPH',
  );
  assert.equal(
    traceKyChuyenKyFromEdges(
      [{ sourceBranchId: 1, targetBranchId: 7, hoaType: 'KY', starId: null, edgeStatus: 'RESOLVED' }],
      1,
      12,
    ).terminationReason,
    'INVALID_EDGE_LIST',
  );

  // DEF-PT-W14-04: customProfileRows with duplicate carrier in one stem row must be rejected
  const dupCustomRows = structuredClone(EXTENDED_TU_HOA_PROFILES['RUNTIME_ENGINE'].rows);
  dupCustomRows.Giáp = ['liem_trinh', 'liem_trinh', 'vu_khuc', 'thai_duong'];
  const dupCustomGraph = buildPhiHoaGraph(giapChart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
    customProfileRows: dupCustomRows,
  });
  assert.equal(dupCustomGraph.ok, false);
  assert.equal(dupCustomGraph.reasonCode, 'INVALID_CUSTOM_PROFILE_ROWS');

  // DEF-PT-W14-04: detectPhiHoaStructuralPatterns derives HUONG_TAM when tuHoaAxis is omitted and rejects spoofed axis
  const derivedPat = detectPhiHoaStructuralPatterns({
    edges: [{ sourceBranchId: 3, targetBranchId: 9, hoaType: 'LOC', starId: 'liem_trinh', edgeStatus: 'RESOLVED' }],
  });
  assert.equal(derivedPat.ok, true);
  assert.equal(derivedPat.huongTamCount, 1);
  assert.equal(derivedPat.lyTamCount, 0);

  const spoofedAxisPat = detectPhiHoaStructuralPatterns({
    edges: [
      {
        sourceBranchId: 3,
        targetBranchId: 9,
        hoaType: 'LOC',
        starId: 'liem_trinh',
        edgeStatus: 'RESOLVED',
        tuHoaAxis: 'LY_TAM',
      },
    ],
  });
  assert.equal(spoofedAxisPat.ok, false);
  assert.equal(spoofedAxisPat.reasonCode, 'INVALID_PHI_HOA_GRAPH');

  // Multi-hop Lộc Tùy Kỵ Tẩu & Kỵ Chuyển Kỵ 1/2/5/12-hop closed cycles + maxHops truncation
  const canhChart = castLocalChart({ year: 1990, month: 6, day: 15, hour: 8, gender: 1 }).normalizedChart;
  const canhGraph = buildPhiHoaGraph(canhChart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
  });
  const canhStruct = analyzePhiHoaStructuralRelations(canhGraph);
  assert.equal(canhStruct.ok, true);
  assert.equal(canhStruct.tuHoaRelations.counts.totalEdges, 48);
  assert.equal(
    canhStruct.tuHoaRelations.lyTamCount +
      canhStruct.tuHoaRelations.huongTamCount +
      canhStruct.tuHoaRelations.crossPalaceCount,
    48,
  );
  assert.equal(canhStruct.locTuyKyTau.counts.locToKyTransfers, 12);
  assert.equal(canhStruct.kyChuyenKy.allCyclesClosed, true);

  for (const cycleLen of [1, 2, 5, 12]) {
    const edges = Array.from({ length: 12 }, (_, idx) => {
      const from = idx + 1;
      const to = from <= cycleLen ? (from === cycleLen ? 1 : from + 1) : 1;
      return { fromBranchId: from, toBranchId: to, slot: 'hoa_ky', starId: 'liem_trinh', edgeStatus: 'RESOLVED' };
    });
    const trace = traceKyChuyenKy(edges, 1, { maxHops: MAX_CHAIN_DEPTH });
    assert.equal(trace.ok, true);
    assert.equal(trace.cycleClosed, true);
    assert.equal(trace.hopCount, cycleLen);
    assert.equal(trace.cycleLength, cycleLen);
  }

  const ring12 = Array.from({ length: 12 }, (_, idx) => ({
    fromBranchId: idx + 1,
    toBranchId: idx === 11 ? 1 : idx + 2,
    slot: 'hoa_ky',
    starId: 'liem_trinh',
    edgeStatus: 'RESOLVED',
  }));
  const trunc = traceKyChuyenKy(ring12, 1, { maxHops: 4 });
  assert.equal(trunc.status, 'TRUNCATED_MAX_HOPS');
  assert.equal(trunc.reasonCode, 'MAX_HOP_GUARD_ABORT');
  assert.equal(trunc.cycleClosed, false);

  const locFollow = detectLocTuyKyTau([
    { fromBranchId: 1, toBranchId: 5, slot: 'hoa_loc', starId: 'liem_trinh', edgeStatus: 'RESOLVED' },
    { fromBranchId: 5, toBranchId: 9, slot: 'hoa_ky', starId: 'thai_duong', edgeStatus: 'RESOLVED' },
    { fromBranchId: 1, toBranchId: 5, slot: 'hoa_ky', starId: 'thai_duong', edgeStatus: 'RESOLVED' },
    { fromBranchId: 5, toBranchId: 9, slot: 'hoa_loc', starId: 'thien_co', edgeStatus: 'RESOLVED' },
  ]);
  assert.equal(locFollow.ok, true);
  assert.equal(locFollow.counts.locToKyTransfers, 1);
  assert.equal(locFollow.counts.resolvedChains, 1);
  assert.equal(locFollow.entries.find((e) => e.startBranchId === 1).followLocTargetBranchId, 9);
});

test('W14-06 (Dimension 5): D-3/D-7 natal-vs-temporal locks, dated-event refusal & lunar-year uncertainty propagation (DEF-PT-W14-03)', () => {
  const lock = evaluateNatalVsTemporalBoundaryLock();
  assert.equal(lock.ok, true);
  assert.equal(lock.runtimeActivated, false);
  assert.equal(lock.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
  assert.equal(lock.d3Boundary.natalHookMatchAll5, true);
  assert.equal(lock.d3Boundary.allNonNatalLayersBlocked, true);
  assert.equal(lock.d7Boundary.allD7ConventionsLocked, true);

  for (const layer of NON_NATAL_BLOCKED_LAYERS) {
    const blocked = evaluateNatalVsTemporalBoundaryLock({ requestedLayer: layer });
    assert.equal(blocked.ok, false);
    assert.equal(blocked.status, 'BLOCKED_NON_NATAL_TEMPORAL_BOUNDARY');
    assert.equal(blocked.reasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');
  }

  const spoofAuth = validateTemporalPhiTinhAuthority({
    d7Adopted: true,
    activateTemporal: true,
    approved: true,
    runtimeActivated: true,
  });
  assert.equal(spoofAuth.spoofingAttemptDetected, true);
  assert.equal(spoofAuth.d7Adopted, false);
  assert.equal(spoofAuth.d3NonNatalAuthorized, false);
  assert.equal(spoofAuth.conventionsCheckedCount, 20);

  const dated = evaluateNatalVsTemporalBoundaryLock({
    candidatePayload: { request: { predictedDate: '2028-03-10' } },
  });
  assert.equal(dated.ok, false);
  assert.equal(dated.status, 'REFUSED_DATED_EVENT_CLAIM');
  assert.equal(dated.reasonCode, 'DATED_EVENT_CLAIM_REFUSED');

  // Leap month DV-1 day-1 vs day-15 & DV-4 branch independence
  const leapDay1 = evaluateDaiVanAndTrangSinhProfile({ year: 2023, month: 3, day: 22, hour: 10, gender: 1 });
  const leapDay15 = evaluateDaiVanAndTrangSinhProfile({ year: 2023, month: 4, day: 5, hour: 10, gender: 1 });
  assert.equal(leapDay1.k0Comparison.dv1Status, 'BLOCKED');
  assert.equal(leapDay1.periods[0].dv1Reason, 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT');
  assert.equal(leapDay1.k0Comparison.dv4Status, 'branch_placed');
  assert.equal(leapDay15.k0Comparison.dv1Status, 'SUPPORTED_WITH_CONVENTION');
  assert.equal(leapDay15.k0Comparison.dv4Status, 'branch_placed');

  // Pre-Tết vs Tết viewing year transition
  const preTet = evaluateTieuVanAndLuuTinhOverlay(
    { year: 1990, month: 6, day: 15, hour: 8, gender: 1 },
    { year: 2026, month: 2, day: 16 },
  );
  const onTet = evaluateTieuVanAndLuuTinhOverlay(
    { year: 1990, month: 6, day: 15, hour: 8, gender: 1 },
    { year: 2026, month: 2, day: 17 },
  );
  assert.equal(preTet.viewingChiName, 'Tị');
  assert.equal(onTet.viewingChiName, 'Ngọ');
  assert.equal(onTet.nominalAge - preTet.nominalAge, 1);

  // DEF-PT-W14-03 regression: pre-Tết ambiguous lunar-year boundary date must propagate UNRESOLVED across all 9 entrypoints
  const uncertainIso = b3LunarYearUncertainDates()[0];
  const [uncY, uncM, uncD] = uncertainIso.split('-').map(Number);
  const uncBirth = { year: uncY, month: uncM, day: uncD, hour: 12, gender: 1 };
  const uncChart = castLocalChart(uncBirth).normalizedChart;
  assert.equal(b3LunarYearUncertainDates().includes(uncertainIso), true);

  const uncEdge = computeFlyingTransformation({
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
    fromBranchId: 3,
    palaceStemIndex: 0,
    slot: 'hoa_loc',
    chart: uncChart,
  });
  assert.equal(uncEdge.status, 'UNRESOLVED');
  assert.equal(uncEdge.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
  assert.equal(uncEdge.toBranchId, null);

  // REV-PT-05 regression: computeFlyingTransformation also honors { calendarBoundaryUncertain: true } on normal charts
  const settledChart = castLocalChart({ year: 1990, month: 6, day: 15, hour: 8, gender: 1 }).normalizedChart;
  const uncFlagEdge = computeFlyingTransformation({
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
    fromBranchId: 3,
    palaceStemIndex: 0,
    slot: 'hoa_loc',
    chart: settledChart,
    calendarBoundaryUncertain: true,
  });
  assert.equal(uncFlagEdge.status, 'UNRESOLVED');
  assert.equal(uncFlagEdge.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
  assert.equal(uncFlagEdge.toBranchId, null);

  const uncTieuVanOut = evaluateTieuVanAndLuuTinhOverlay(uncBirth, { year: 2120, month: 6, day: 1 });
  const uncThreePlateOut = evaluateTrungChauThreePlateOverlay(uncBirth, { year: 2120, month: 6, day: 1 });

  // REV-PT-04 regression: evaluateTieuVanAndLuuTinhOverlay must NOT leak Three-Plate-only fields
  assert.equal('d5BorrowingHold' in uncTieuVanOut, false);
  assert.equal('inertThreePlateOverlay' in uncTieuVanOut, false);
  assert.equal('d5BorrowingHold' in uncThreePlateOut, true);
  assert.equal(uncThreePlateOut.inertThreePlateOverlay, null);

  // REV-PT-01 regression: inspectCrossSchoolTuHoaStemMatrix fails closed as UNRESOLVED on uncertain charts/inputs
  const tenOutputs = [
    resolvePalaceStems(uncChart.lunar.canIndex, uncChart),
    resolvePalaceStemsAndLaiNhan(uncChart.lunar.canIndex, uncChart),
    buildPhiHoaGraph(uncChart, {
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    }),
    inspectCrossSchoolTuHoaStemMatrix(uncChart),
    inspectCrossSchoolTuHoaStemMatrix({ canIndex: 0, calendar: { certainty: 'BOUNDARY_UNCERTAIN' } }),
    inspectCrossSchoolTuHoaStemMatrix({ lunar: { canIndex: 0, yearBoundaryUncertain: true } }),
    compareChartTuHoaPlacementsAcrossProfiles(uncBirth),
    analyzeLaiNhanFlyingGeometryAcrossProfiles(uncBirth),
    verifyTuHoaPhiTinhCrossSchoolMatrix(uncBirth),
    evaluateDaiVanAndTrangSinhProfile(uncBirth),
    uncTieuVanOut,
    uncThreePlateOut,
  ];

  for (const out of tenOutputs) {
    assert.equal(out.ok, false);
    assert.equal(out.status, 'UNRESOLVED');
    assert.equal(out.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
  }
});

test('W14-07 (Dimension 6 & Artifact Parity): conflicting profile definitions, zero silent winner & Wave-14 JSON determinism', () => {
  const all10 = ALL_CROSS_SCHOOL_PROFILE_IDS.map((pid) => EXTENDED_TU_HOA_PROFILES[pid]);
  const complete9 = COMPLETE_CROSS_SCHOOL_PROFILE_IDS.map((pid) => EXTENDED_TU_HOA_PROFILES[pid]);

  const audit10 = auditConflictingTuHoaProfileDefinitions(all10);
  assert.equal(audit10.ok, true);
  assert.equal(audit10.status, 'CONFLICTS_AND_GATES_PRESERVED_NO_WINNER');
  assert.equal(audit10.winnerProfileId, null);
  assert.equal(audit10.decisionOutcome, 'AI_NO_DECISION');
  assert.deepEqual(audit10.counts, {
    candidateProfiles: 10,
    totalCells: 40,
    agreedCells: 17,
    disputedCells: 6,
    unresolvedCells: 17,
  });

  const audit9 = auditConflictingTuHoaProfileDefinitions(complete9);
  assert.equal(audit9.ok, true);
  assert.equal(audit9.winnerProfileId, null);
  assert.equal(audit9.decisionOutcome, 'AI_NO_DECISION');
  assert.deepEqual(audit9.counts, {
    candidateProfiles: 9,
    totalCells: 40,
    agreedCells: 34,
    disputedCells: 6,
    unresolvedCells: 0,
  });

  // Conflicting custom pair preserves DISPUTED_PROFILE_DEPENDENT with winnerProfileId: null
  const baseRows = structuredClone(EXTENDED_TU_HOA_PROFILES['quanshu-qing-ws2'].rows);
  const altRows = structuredClone(baseRows);
  altRows.Canh = ['thai_duong', 'vu_khuc', 'thien_phu', 'thien_dong'];
  const customPair = auditConflictingTuHoaProfileDefinitions([
    { profileId: 'custom-qing-ref', sourceId: 'src-1', contentSha256: contentHashRows(baseRows), rows: baseRows },
    { profileId: 'custom-tc-ref', sourceId: 'src-2', contentSha256: contentHashRows(altRows), rows: altRows },
  ]);
  assert.equal(customPair.ok, true);
  assert.equal(customPair.winnerProfileId, null);
  assert.deepEqual(customPair.disputedCellKeys, ['Canh:hoa_khoa']);

  // All 10 adversarial profile checks must fail closed with exact reasonCode and winnerProfileId: null
  const dupCarrierRows = structuredClone(baseRows);
  dupCarrierRows.Quý = ['pha_quan', 'cu_mon', 'pha_quan', 'tham_lang'];
  const non18Rows = structuredClone(baseRows);
  non18Rows.Bính = ['thien_dong', 'thien_co', 'loc_ton', 'liem_trinh'];
  const tamperedPinned = structuredClone(EXTENDED_TU_HOA_PROFILES['t1-tan-bien-8-23'].rows);
  tamperedPinned.Tân = ['cu_mon', 'thai_duong', 'van_khuc', 'van_xuong'];

  const adversarialExpectations = [
    [
      auditConflictingTuHoaProfileDefinitions([{ profileId: 'no-pin', sourceId: 's', rows: baseRows }]),
      'MISSING_PROFILE_CONTENT_PIN',
    ],
    [
      auditConflictingTuHoaProfileDefinitions([
        { profileId: 'bad-pin', sourceId: 's', contentSha256: 'f'.repeat(64), rows: baseRows },
      ]),
      'CONTENT_SHA256_MISMATCH',
    ],
    [
      auditConflictingTuHoaProfileDefinitions([
        { profileId: 'Dup-School', sourceId: 's1', contentSha256: contentHashRows(baseRows), rows: baseRows },
        { profileId: 'dup-school', sourceId: 's2', contentSha256: contentHashRows(baseRows), rows: baseRows },
      ]),
      'DUPLICATE_PROFILE_ID',
    ],
    [
      auditConflictingTuHoaProfileDefinitions([
        { profileId: 'bad space!', sourceId: 's', contentSha256: contentHashRows(baseRows), rows: baseRows },
      ]),
      'INVALID_PROFILE_ID',
    ],
    [
      auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 'dup-carrier',
          sourceId: 's',
          contentSha256: contentHashRows(dupCarrierRows),
          rows: dupCarrierRows,
        },
      ]),
      'DUPLICATE_CARRIER_IN_STEM_ROW',
    ],
    [
      auditConflictingTuHoaProfileDefinitions([
        { profileId: 'non18-carrier', sourceId: 's', contentSha256: contentHashRows(non18Rows), rows: non18Rows },
      ]),
      'INVALID_CARRIER_STAR',
    ],
    [
      auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 't1-tan-bien-8-23',
          sourceId: 't1-tu-vi-dau-so-tan-bien',
          contentSha256: contentHashRows(tamperedPinned),
          rows: tamperedPinned,
        },
      ]),
      'B3_PINNED_PROFILE_TAMPERED',
    ],
    [
      auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 'promoted-research',
          sourceId: 's',
          status: 'ADOPTED_ACTIVE_RUNTIME',
          contentSha256: contentHashRows(baseRows),
          rows: baseRows,
        },
      ]),
      'RESEARCH_PROFILE_RUNTIME_PROMOTION_FORBIDDEN',
    ],
    [inspectCrossSchoolTuHoaStemMatrix(6, { profileIds: ['RUNTIME_ENGINE'] }), 'MISSING_PINNED_D3_PROFILE'],
    // REV-PT-02 regression: case-altered B3 pinned profile IDs cannot bypass B3_PINNED_PROFILE_TAMPERED
    [
      auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 'QUANSHU-MING-W1-AI',
          sourceId: 'ziwei-quanshu-tradition',
          contentSha256: contentHashRows(tamperedPinned),
          rows: tamperedPinned,
        },
      ]),
      'B3_PINNED_PROFILE_TAMPERED',
    ],
    [
      auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 'runtime_engine',
          sourceId: 'runtime-src',
          contentSha256: contentHashRows(EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows),
          rows: EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows,
        },
      ]),
      'B3_PINNED_PROFILE_TAMPERED',
    ],
    // REV-PT-03 regression: 5..9 profile subsets omitting extended profiles fail closed explicitly
    [
      inspectCrossSchoolTuHoaStemMatrix(6, { profileIds: [...B3_PINNED_PROFILE_IDS] }),
      'INCOMPLETE_CROSS_SCHOOL_PROFILE_SET',
    ],
    [
      compareChartTuHoaPlacementsAcrossProfiles(
        { year: 1990, month: 6, day: 1, hour: 0, gender: 1 },
        { profileIds: [...COMPLETE_CROSS_SCHOOL_PROFILE_IDS] },
      ),
      'INCOMPLETE_CROSS_SCHOOL_PROFILE_SET',
    ],
    [
      analyzeLaiNhanFlyingGeometryAcrossProfiles(
        { year: 1990, month: 6, day: 1, hour: 0, gender: 1 },
        { profileIds: [...B3_PINNED_PROFILE_IDS] },
      ),
      'INCOMPLETE_CROSS_SCHOOL_PROFILE_SET',
    ],
    [
      compareChartTuHoaPlacementsAcrossProfiles(
        { year: 1990, month: 6, day: 1, hour: 0, gender: 1 },
        { preferredProfileId: 'RUNTIME_ENGINE' },
      ),
      'AUTHORITY_SPOOFING_FORBIDDEN',
    ],
    [
      analyzeLaiNhanFlyingGeometryAcrossProfiles(
        { year: 1990, month: 6, day: 1, hour: 0, gender: 1 },
        { winner: 'RUNTIME_ENGINE' },
      ),
      'AUTHORITY_SPOOFING_FORBIDDEN',
    ],
    [
      auditConflictingTuHoaProfileDefinitions(all10, { selectWinner: true }),
      'AUTHORITY_SPOOFING_FORBIDDEN',
    ],
    // REV-PT-06 regression: sourceAuthentication / rights string spoofs rejected fail-closed
    [
      inspectCrossSchoolTuHoaStemMatrix(6, { sourceAuthentication: 'AUTHENTICATED' }),
      'AUTHORITY_SPOOFING_FORBIDDEN',
    ],
    [
      compareChartTuHoaPlacementsAcrossProfiles(
        { year: 1990, month: 6, day: 1, hour: 0, gender: 1 },
        { rights: 'CLEARED' },
      ),
      'AUTHORITY_SPOOFING_FORBIDDEN',
    ],
    [
      auditConflictingTuHoaProfileDefinitions([
        {
          profileId: 'spoofed-auth-profile',
          sourceId: 's',
          sourceAuthentication: 'AUTHENTICATED',
          rights: 'CLEARED',
          contentSha256: contentHashRows(baseRows),
          rows: baseRows,
        },
      ]),
      'AUTHORITY_SPOOFING_FORBIDDEN',
    ],
  ];

  // Passing the complete 10-profile set explicitly in options.profileIds remains valid
  assert.equal(
    inspectCrossSchoolTuHoaStemMatrix(6, { profileIds: [...ALL_CROSS_SCHOOL_PROFILE_IDS] }).ok,
    true,
  );

  for (const [actual, expectedReason] of adversarialExpectations) {
    assert.equal(actual.ok, false);
    assert.equal(actual.reasonCode, expectedReason);
    assert.equal(actual.winnerProfileId, null);
    assert.equal(actual.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(actual.publication, 'WITHHELD');
  }

  // Deterministic --check verification & hygiene of committed Wave-14 audit JSON
  const checkOut = execFileSync(process.execPath, [WAVE14_BUILD_SCRIPT, '--check'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  assert.match(checkOut, /^PASS --check: phi-tinh-hardening-audit\.v1\.json verified/);

  const parsedArtifact = JSON.parse(readFileSync(WAVE14_ARTIFACT_PATH, 'utf8'));
  assert.equal(parsedArtifact.artifactSha256, EXPECTED_WAVE14_ARTIFACT_SHA256);
  assert.equal(parsedArtifact.governance.winnerProfileId, null);
  assert.equal(parsedArtifact.governance.decisionOutcome, 'AI_NO_DECISION');
  assert.equal(parsedArtifact.governance.runtimeActivated, false);
  assert.equal(parsedArtifact.governance.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
  assert.deepEqual(findForbiddenKeyViolations(parsedArtifact), []);
  assert.deepEqual(datedEventProblems(parsedArtifact, '$', 1), []);
  assert.equal(auditTemporalThreePlateOutput({ ...parsedArtifact, proseAllowed: false }).ok, true);
});
