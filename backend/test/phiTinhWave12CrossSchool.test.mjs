import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { D3_PROFILE_ORDER } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { profilePinsProblem, profileSetIdentity } from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
  TU_HOA_PROFILE_IDS,
  TU_HOA_SLOTS,
  TU_HOA_STEMS,
  tuHoaCarrier,
  verifyRuntimeEngineProfile,
} from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import { findForbiddenKeyViolations } from '../private/formationParity/comparativeBounds.js';
import {
  LAI_NHAN_BRANCH_BY_STEM,
  enumerateAll120LaiNhanStates,
} from '../private/phiTinh/palaceStemsAndLaiNhan.js';
import { KHAM_THIEN_18_CORE_STAR_IDS } from '../private/phiTinh/flyingAndGraph.js';
import { oppositeBranch17 } from '../private/phiTinh/cyclesAndRelations.js';
import {
  ALL_CROSS_SCHOOL_PROFILE_IDS,
  B3_PINNED_PROFILE_IDS,
  COMPLETE_CROSS_SCHOOL_PROFILE_IDS,
  D7_LOCKED_CONVENTIONS,
  EXTENDED_COMPARATIVE_PROFILE_IDS,
  EXTENDED_TU_HOA_PROFILES,
  NON_NATAL_BLOCKED_LAYERS,
  STEM_VARIANT_CLASSIFICATION,
  WAVE12_GOVERNANCE_LOCKS,
  WAVE12_TU_HOA_MATRIX_SCHEMA,
  analyzeLaiNhanFlyingGeometryAcrossProfiles,
  compareChartTuHoaPlacementsAcrossProfiles,
  evaluateNatalVsTemporalBoundaryLock,
  evaluateWave12CrossSchoolTuHoaSuite,
  inspectCrossSchoolTuHoaStemMatrix,
} from '../private/phiTinh/crossSchoolTuHoaMatrixExt.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const MODULE_PATH = path.join(REPO_ROOT, 'backend', 'private', 'phiTinh', 'crossSchoolTuHoaMatrixExt.js');
const TU_HOA_MAP_PATH = path.join(REPO_ROOT, 'backend', 'src', 'data', 'tuHoaMap.json');
const PROFILES_V1_PATH = path.join(REPO_ROOT, 'backend', 'src', 'knowledge', 'tuHoa', 'profiles.v1.json');
const ARTIFACT_DIR = path.join(REPO_ROOT, 'docs', 'engineering', 'research-wave12', 'tuhoa-phitinh-cross-school');
const ARTIFACT_JSON_PATH = path.join(ARTIFACT_DIR, 'cross-school-tuhoa-matrix.v1.json');

const EXPECTED_TU_HOA_MAP_LF_SHA256 = '9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494';
const EXPECTED_PROFILE_SET_SHA256 = 'c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea';
const KHAM_THIEN_18_SET = new Set(KHAM_THIEN_18_CORE_STAR_IDS);

function lfSha256(filePath) {
  const raw = readFileSync(filePath, 'utf8').replaceAll('\r\n', '\n');
  return createHash('sha256').update(raw, 'utf8').digest('hex');
}

function walkFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules') return [];
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walkFiles(full) : [full];
  });
}

function assertDeepFrozenAndGoverned(val, label = 'output', seen = new WeakSet()) {
  const walkFrozen = (node, p) => {
    if (node === null || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    assert.equal(Object.isFrozen(node), true, `${label} must be frozen at ${p}`);
    for (const k of Object.keys(node)) {
      walkFrozen(node[k], `${p}.${k}`);
    }
  };
  walkFrozen(val, '$');
  assert.deepEqual(findForbiddenKeyViolations(val), [], `${label} must have zero forbidden keys`);
  assert.deepEqual(datedEventProblems(val, '$', 1), [], `${label} must have zero dated-event claims`);
  assert.equal(val.publication, 'WITHHELD');
  assert.equal(val.editorialRelease, 'WITHHELD');
  assert.equal(val.interpretationAllowed, false);
  assert.equal(val.narrativeOutputAllowed, false);
  assert.equal(val.runtimeActivated, false);
  assert.equal(val.winnerProfileId, null);
  assert.equal(val.decisionOutcome, 'AI_NO_DECISION');
}

test('1. module hygiene, strict private isolation, and untouched default B3 Tứ Hóa tables', () => {
  assert.equal(lstatSync(MODULE_PATH).isSymbolicLink(), false);
  const src = readFileSync(MODULE_PATH, 'utf8');
  assert.equal(src.includes('\r'), false, 'crossSchoolTuHoaMatrixExt.js must be LF-only');
  for (const [idx, line] of src.split('\n').entries()) {
    assert.equal(/\s+$/.test(line), false, `trailing whitespace at line ${idx + 1}`);
  }
  const banned = [
    /\bfrom\s+['"](node:)?(fs|http|https|net|child_process)['"]/,
    /\bexpress\b/,
    /\bfetch\s*\(/,
    /process\.env/,
    /console\./,
    /localStorage/,
    /sessionStorage/,
    /\brequire\s*\(/,
    /\bimport\s*\(/,
    /createRequire/,
    /\beval\s*\(/,
    /new\s+Function\b/,
    /lib\/nihai/i,
    /docs\/tianji-ziwei/i,
    /lib\/classics\/data/i,
    /\bni_quote\b/i,
    /9789888317127/,
  ];
  for (const re of banned) {
    assert.equal(re.test(src), false, `crossSchoolTuHoaMatrixExt.js matched banned pattern ${re}`);
  }

  // Zero public exposure under backend/src or frontend/src
  const publicFiles = [
    ...walkFiles(path.join(REPO_ROOT, 'backend', 'src')),
    ...walkFiles(path.join(REPO_ROOT, 'frontend', 'src')),
  ];
  const leaks = publicFiles.filter((f) => readFileSync(f, 'utf8').includes('crossSchoolTuHoaMatrixExt'));
  assert.deepEqual(leaks, []);

  // Default B3 runtime tables remain untouched
  assert.equal(lfSha256(TU_HOA_MAP_PATH), EXPECTED_TU_HOA_MAP_LF_SHA256);
  assert.equal(profilePinsProblem(), null);
  assert.equal(verifyRuntimeEngineProfile().ok, true);
  assert.equal(profileSetIdentity().profileSetSha256, EXPECTED_PROFILE_SET_SHA256);
  assert.equal(WAVE12_TU_HOA_MATRIX_SCHEMA, 'b3.private.cross-school-tuhoa-matrix-ext/1');
  assert.equal(WAVE12_GOVERNANCE_LOCKS.defaultChartCastingUnchanged, true);
});

test('2. 10-profile x 10-stem registry mathematical invariants and zero silent winner collapse', () => {
  assert.equal(B3_PINNED_PROFILE_IDS.length, 5);
  assert.deepEqual(B3_PINNED_PROFILE_IDS, D3_PROFILE_ORDER);
  assert.equal(EXTENDED_COMPARATIVE_PROFILE_IDS.length, 5);
  assert.equal(ALL_CROSS_SCHOOL_PROFILE_IDS.length, 10);
  assert.equal(COMPLETE_CROSS_SCHOOL_PROFILE_IDS.length, 9);

  // Every complete profile has 10 stems x 4 distinct valid 18-star-core carriers
  for (const pid of ALL_CROSS_SCHOOL_PROFILE_IDS) {
    const profile = EXTENDED_TU_HOA_PROFILES[pid];
    assert.ok(profile, `missing profile ${pid}`);
    assert.equal(profile.sourceAuthentication, 'UNRESOLVED');
    assert.equal(profile.rights, 'UNRESOLVED');
    assert.match(profile.contentSha256, /^[0-9a-f]{64}$/);

    let attested = 0;
    let unresolved = 0;
    for (let sIdx = 0; sIdx < TU_HOA_STEMS.length; sIdx += 1) {
      const stem = TU_HOA_STEMS[sIdx];
      const row = profile.rows[stem];
      assert.equal(row.length, 4);
      const assigned = row.filter((c) => c !== 'UNRESOLVED_OR_GATED');
      // Zero duplicate carrier stars within any single stem row!
      assert.equal(new Set(assigned).size, assigned.length, `duplicate carrier in ${pid}:${stem}`);
      for (const c of assigned) {
        assert.equal(KHAM_THIEN_18_SET.has(c), true, `non-carrier star ${c} in ${pid}:${stem}`);
      }
      if (profile.committedInProfilesV1) {
        for (let slotIdx = 0; slotIdx < TU_HOA_SLOTS.length; slotIdx += 1) {
          assert.equal(row[slotIdx], tuHoaCarrier(pid, sIdx, TU_HOA_SLOTS[slotIdx]));
        }
      }
      attested += assigned.length;
      unresolved += 4 - assigned.length;
    }
    assert.equal(profile.attestedCellCount, attested);
    assert.equal(profile.unresolvedCellCount, unresolved);
    if (pid === 'bac-phai-kham-thien-attested-partial') {
      assert.equal(attested, 21);
      assert.equal(unresolved, 19);
    } else {
      assert.equal(attested, 40);
      assert.equal(unresolved, 0);
    }
  }

  // Full 10-stem matrix checks
  const matrix = inspectCrossSchoolTuHoaStemMatrix();
  assertDeepFrozenAndGoverned(matrix, 'fullStemMatrix');
  assert.equal(matrix.ok, true);
  assert.deepEqual(matrix.consensusStemsAllProfiles, ['Giáp', 'Ất', 'Bính', 'Đinh', 'Kỷ']);
  assert.deepEqual(matrix.disputedStemsB3D3, ['Canh', 'Tân', 'Nhâm']);
  assert.deepEqual(matrix.disputedStemsExtendedAll, ['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý']);
  assert.deepEqual(matrix.disputedCellsB3D3, ['Canh:hoa_khoa', 'Canh:hoa_ky', 'Tân:hoa_quyen', 'Nhâm:hoa_khoa']);
  assert.deepEqual(matrix.disputedCellsExtendedAll, [
    'Mậu:hoa_khoa',
    'Canh:hoa_khoa',
    'Canh:hoa_ky',
    'Tân:hoa_quyen',
    'Nhâm:hoa_khoa',
    'Quý:hoa_khoa',
  ]);
  assert.equal(matrix.counts.b3D3AgreedCells, 36);
  assert.equal(matrix.counts.b3D3DisputedCells, 4);
  assert.equal(matrix.counts.extendedAgreedCells, 34);
  assert.equal(matrix.counts.extendedDisputedCells, 6);

  // Explicit verification of disputed stems Canh, Tân, Nhâm + extended Mậu/Quý + paleographic Ất/Kỷ
  const canh = inspectCrossSchoolTuHoaStemMatrix('Canh');
  assertDeepFrozenAndGoverned(canh, 'canhMatrix');
  assert.equal(canh.stemEntry.agreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  assert.equal(canh.stemEntry.b3D3AgreementStatus, 'DISPUTED_B3_D3_PROFILE_DEPENDENT');
  const canhKhoa = canh.stemEntry.slots.find((s) => s.slot === 'hoa_khoa');
  const canhKy = canh.stemEntry.slots.find((s) => s.slot === 'hoa_ky');
  assert.deepEqual(canhKhoa.distinctCompleteCarriers, ['thai_am', 'thien_dong', 'thien_phu']);
  assert.deepEqual(canhKy.distinctCompleteCarriers, ['thai_am', 'thien_dong', 'thien_tuong']);
  assert.equal(canhKhoa.attestedPartialKhamThienCarrier, 'UNRESOLVED_OR_GATED');
  assert.equal(canhKy.attestedPartialKhamThienCarrier, 'UNRESOLVED_OR_GATED');

  const tan = inspectCrossSchoolTuHoaStemMatrix('Tân');
  assertDeepFrozenAndGoverned(tan, 'tanMatrix');
  assert.equal(tan.stemEntry.agreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  const tanQuyen = tan.stemEntry.slots.find((s) => s.slot === 'hoa_quyen');
  assert.deepEqual(tanQuyen.distinctCompleteCarriers, ['thai_duong', 'thien_luong']);
  assert.equal(tanQuyen.carriersByProfile['t1-tan-bien-8-23'], 'thien_luong');
  assert.equal(tanQuyen.carriersByProfile['quanshu-qing-ws2'], 'thai_duong');
  assert.equal(tanQuyen.carriersByProfile['vn-thien-luong-canh'], 'thai_duong');

  const nham = inspectCrossSchoolTuHoaStemMatrix('Nhâm');
  assertDeepFrozenAndGoverned(nham, 'nhamMatrix');
  assert.equal(nham.stemEntry.agreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  const nhamKhoa = nham.stemEntry.slots.find((s) => s.slot === 'hoa_khoa');
  assert.deepEqual(nhamKhoa.distinctCompleteCarriers, ['ta_phu', 'thien_phu']);
  assert.equal(nhamKhoa.carriersByProfile['quanshu-ming-w1-ai'], 'thien_phu');
  assert.equal(nhamKhoa.carriersByProfile['quanshu-qing-ws2'], 'thien_phu');
  assert.equal(nhamKhoa.carriersByProfile['trung-chau-vuong-dinh-chi-gywft'], 'thien_phu');
  assert.equal(nhamKhoa.carriersByProfile['t1-tan-bien-8-23'], 'ta_phu');
  assert.equal(nhamKhoa.carriersByProfile['bac-phai-kham-thien-attested-partial'], 'ta_phu');

  const mau = inspectCrossSchoolTuHoaStemMatrix('Mậu');
  assertDeepFrozenAndGoverned(mau, 'mauMatrix');
  assert.equal(mau.stemEntry.b3D3AgreementStatus, 'UNANIMOUS_ACROSS_B3_D3_PROFILES');
  assert.equal(mau.stemEntry.agreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  assert.deepEqual(mau.stemEntry.slots.find((s) => s.slot === 'hoa_khoa').distinctCompleteCarriers, [
    'huu_bat',
    'thai_duong',
  ]);

  const at = inspectCrossSchoolTuHoaStemMatrix('Ất');
  const ky = inspectCrossSchoolTuHoaStemMatrix('Kỷ');
  assert.equal(at.stemEntry.agreementStatus, 'UNANIMOUS_ACROSS_PROFILES');
  assert.equal(ky.stemEntry.agreementStatus, 'UNANIMOUS_ACROSS_PROFILES');
  assert.equal(STEM_VARIANT_CLASSIFICATION['Ất'].variantCategory, 'CONSENSUS_UNANIMOUS_WITH_PALEOGRAPHIC_CHECK');
  assert.equal(STEM_VARIANT_CLASSIFICATION['Kỷ'].variantCategory, 'CONSENSUS_UNANIMOUS_WITH_PALEOGRAPHIC_CHECK');
});

test('3. real ENGINE_CAST chart absolute marker/carrier placement deltas across all 10 stems + co-location preservation', () => {
  // Consensus stem charts (Giáp, Ất, Bính, Đinh, Kỷ): unanimous across all 10 profiles
  const consensusBirths = [
    { year: 1984, month: 6, day: 15, hour: 6, gender: 1, expectedStem: 'Giáp' },
    { year: 1985, month: 6, day: 15, hour: 6, gender: -1, expectedStem: 'Ất' },
    { year: 1986, month: 6, day: 15, hour: 6, gender: 1, expectedStem: 'Bính' },
    { year: 1987, month: 6, day: 15, hour: 6, gender: -1, expectedStem: 'Đinh' },
    { year: 1989, month: 6, day: 15, hour: 6, gender: -1, expectedStem: 'Kỷ' },
  ];
  for (const item of consensusBirths) {
    const res = compareChartTuHoaPlacementsAcrossProfiles({
      year: item.year,
      month: item.month,
      day: item.day,
      hour: item.hour,
      gender: item.gender,
    });
    assertDeepFrozenAndGoverned(res, `placement:${item.expectedStem}`);
    assert.equal(res.ok, true);
    assert.equal(res.birthYearStemName, item.expectedStem);
    assert.equal(res.runtimeCastingStatus, 'CONSISTENT_WITH_RUNTIME_ENGINE');
    assert.equal(res.chartAgreementStatus, 'UNANIMOUS_ACROSS_PROFILES');
    assert.equal(res.b3D3ChartAgreementStatus, 'UNANIMOUS_ACROSS_B3_D3_PROFILES');
    assert.deepEqual(res.disputedSlots, []);
    assert.deepEqual(res.palaceDivergentSlots, []);
    for (const slot of res.slots) {
      assert.equal(slot.slotAgreementStatus, 'UNANIMOUS_ACROSS_PROFILES');
      assert.deepEqual(slot.divergenceDeltasFromRuntime, []);
    }
  }

  // Disputed Canh (separate branches vs co-located thien_dong/thai_am)
  const canhSep = compareChartTuHoaPlacementsAcrossProfiles({ year: 1990, month: 6, day: 1, hour: 0, gender: 1 });
  assertDeepFrozenAndGoverned(canhSep, 'canhSep');
  assert.equal(canhSep.chartAgreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  assert.deepEqual(canhSep.disputedSlots, ['hoa_khoa', 'hoa_ky']);
  assert.deepEqual(canhSep.palaceDivergentSlots, ['hoa_khoa', 'hoa_ky']);
  const canhSepKhoa = canhSep.slots.find((s) => s.slot === 'hoa_khoa');
  assert.equal(canhSepKhoa.divergenceDeltasFromRuntime.some((d) => d.profileId === 'quanshu-ming-w1-ai' && d.palaceChanged), true);
  assert.equal(canhSepKhoa.divergenceDeltasFromRuntime.some((d) => d.profileId === 'trung-chau-vuong-dinh-chi-gywft' && d.palaceChanged), true);
  assert.equal(canhSepKhoa.divergenceDeltasFromRuntime.some((d) => d.profileId === 'vn-thien-luong-canh' && d.palaceChanged), true);

  // Co-located Tân Quyền (thai_duong and thien_luong share same branch, yet dispute stays DISPUTED_PROFILE_DEPENDENT!)
  const tanColoc = compareChartTuHoaPlacementsAcrossProfiles({ year: 1991, month: 6, day: 1, hour: 16, gender: -1 });
  assertDeepFrozenAndGoverned(tanColoc, 'tanColoc');
  assert.equal(tanColoc.chartAgreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  assert.deepEqual(tanColoc.disputedSlots, ['hoa_quyen']);
  assert.deepEqual(tanColoc.palaceDivergentSlots, []);
  const tanQuyenSlot = tanColoc.slots.find((s) => s.slot === 'hoa_quyen');
  assert.equal(tanQuyenSlot.carrierDivergesAcrossProfiles, true);
  assert.equal(tanQuyenSlot.palaceDivergesAcrossProfiles, false);
  assert.equal(tanQuyenSlot.coLocatedDifferentCarrierPairs.length, 1);
  assert.equal(tanQuyenSlot.divergenceDeltasFromRuntime[0].coLocatedDifferentCarriers, true);

  // Co-located Nhâm Khoa (thien_phu and ta_phu share same branch, yet dispute stays DISPUTED_PROFILE_DEPENDENT!)
  const nhamColoc = compareChartTuHoaPlacementsAcrossProfiles({ year: 1992, month: 6, day: 11, hour: 18, gender: 1 });
  assertDeepFrozenAndGoverned(nhamColoc, 'nhamColoc');
  assert.equal(nhamColoc.chartAgreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  assert.deepEqual(nhamColoc.disputedSlots, ['hoa_khoa']);
  const nhamKhoaSlot = nhamColoc.slots.find((s) => s.slot === 'hoa_khoa');
  assert.equal(nhamKhoaSlot.carrierDivergesAcrossProfiles, true);
  assert.equal(nhamKhoaSlot.palaceDivergesAcrossProfiles, false);
  assert.equal(nhamKhoaSlot.coLocatedDifferentCarrierPairs.length, 1);

  // Stale byStarId does NOT mislead actual palaces[].stars occupancy
  const castGiap = castLocalChart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 }).normalizedChart;
  const staleIndexChart = structuredClone(castGiap);
  const liemPalace = castGiap.palaces.find((p) => p.stars.some((s) => s.starId === 'liem_trinh'));
  const otherPalace = castGiap.palaces.find((p) => p.branchId !== liemPalace.branchId);
  staleIndexChart.byStarId.liem_trinh[0].palaceId = otherPalace.id;
  const staleRes = compareChartTuHoaPlacementsAcrossProfiles(staleIndexChart);
  assert.equal(staleRes.ok, true);
  assert.equal(staleRes.slots.find((s) => s.slot === 'hoa_loc').runtimeAnchor.branchId, liemPalace.branchId);
});

test('4. Lai Nhân Cung 120-state invariants and cross-profile flying transformation geometry', () => {
  // Exhaustive 120-state mathematical invariant proof
  const all120 = enumerateAll120LaiNhanStates();
  assert.equal(all120.length, 120);
  for (const state of all120) {
    assert.equal(state.ok, true);
    assert.ok(state.laiNhanBranchId >= 3 && state.laiNhanBranchId <= 12);
    assert.equal(state.laiNhanBranchId, LAI_NHAN_BRANCH_BY_STEM[state.birthYearStemIndex]);
    if (state.birthYearStemIndex === 7) {
      assert.deepEqual(state.naive12BranchHits, [2, 4]);
      assert.deepEqual(state.tiSuuIgnoredBranches, [2]);
      assert.equal(state.hasTiSuuStemRepeatCollision, true);
    } else if (state.birthYearStemIndex === 8) {
      assert.deepEqual(state.naive12BranchHits, [1, 3]);
      assert.deepEqual(state.tiSuuIgnoredBranches, [1]);
      assert.equal(state.hasTiSuuStemRepeatCollision, true);
    } else {
      assert.equal(state.naive12BranchHits.length, 1);
      assert.equal(state.hasTiSuuStemRepeatCollision, false);
    }
  }

  // Real ENGINE_CAST Tân chart (Lai Nhân = Mão, repeat collision [2, 4])
  const tanLN = analyzeLaiNhanFlyingGeometryAcrossProfiles({ year: 1991, month: 6, day: 1, hour: 0, gender: -1 });
  assertDeepFrozenAndGoverned(tanLN, 'tanLaiNhan');
  assert.equal(tanLN.ok, true);
  assert.equal(tanLN.laiNhanCung.laiNhanBranchId, 4);
  assert.equal(tanLN.laiNhanCung.laiNhanBranchName, 'Mão');
  assert.equal(tanLN.laiNhanCung.hasTiSuuStemRepeatCollision, true);
  assert.deepEqual(tanLN.laiNhanCung.naive12BranchHits, [2, 4]);
  assert.deepEqual(tanLN.laiNhanCung.tiSuuIgnoredBranches, [2]);
  assert.equal(tanLN.laiNhanCung.oppositeBranchId, oppositeBranch17(4));
  assert.equal(tanLN.outgoingFlyingFromLaiNhan.agreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  assert.deepEqual(tanLN.outgoingFlyingFromLaiNhan.disputedSlots, ['hoa_quyen']);
  assert.equal(tanLN.incomingFlyingIntoLaiNhan.incomingEdgesAreNotLaiNhanDefinition, true);

  // Real ENGINE_CAST Nhâm chart (Lai Nhân = Dần, repeat collision [1, 3])
  const nhamLN = analyzeLaiNhanFlyingGeometryAcrossProfiles({ year: 1992, month: 6, day: 1, hour: 0, gender: 1 });
  assertDeepFrozenAndGoverned(nhamLN, 'nhamLaiNhan');
  assert.equal(nhamLN.ok, true);
  assert.equal(nhamLN.laiNhanCung.laiNhanBranchId, 3);
  assert.equal(nhamLN.laiNhanCung.laiNhanBranchName, 'Dần');
  assert.equal(nhamLN.laiNhanCung.hasTiSuuStemRepeatCollision, true);
  assert.deepEqual(nhamLN.laiNhanCung.naive12BranchHits, [1, 3]);
  assert.deepEqual(nhamLN.laiNhanCung.tiSuuIgnoredBranches, [1]);
  assert.equal(nhamLN.outgoingFlyingFromLaiNhan.agreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
  assert.deepEqual(nhamLN.outgoingFlyingFromLaiNhan.disputedSlots, ['hoa_khoa']);

  // Every outgoing flying edge satisfies geometric axis & xungDoiCung invariants
  const canhLN = analyzeLaiNhanFlyingGeometryAcrossProfiles({ year: 1990, month: 6, day: 1, hour: 0, gender: 1 });
  assertDeepFrozenAndGoverned(canhLN, 'canhLaiNhan');
  const lnBranch = canhLN.laiNhanCung.laiNhanBranchId;
  for (const slot of canhLN.outgoingFlyingFromLaiNhan.slots) {
    for (const pid of COMPLETE_CROSS_SCHOOL_PROFILE_IDS) {
      const edge = slot.edgesByProfile[pid];
      assert.equal(edge.status, 'RESOLVED_GEOMETRY_INERT');
      assert.equal(edge.sourceBranchId, lnBranch);
      assert.equal(edge.xungDoiCungBranchId, oppositeBranch17(edge.targetBranchId));
      const expectedAxis =
        edge.targetBranchId === lnBranch
          ? 'LY_TAM'
          : edge.targetBranchId === oppositeBranch17(lnBranch)
            ? 'HUONG_TAM'
            : 'CROSS_PALACE';
      assert.equal(edge.tuHoaAxis, expectedAxis);
      assert.equal(edge.inKhamThien18Core, true);
    }
  }
});

test('5. D-3 / D-7 natal-vs-temporal boundary locks, dated-event refusal, and adversarial fail-closed vectors', () => {
  // Baseline boundary verification
  const lock = evaluateNatalVsTemporalBoundaryLock();
  assertDeepFrozenAndGoverned(lock, 'boundaryLock');
  assert.equal(lock.ok, true);
  assert.equal(lock.status, 'BOUNDARY_LOCKS_VERIFIED_FAIL_CLOSED');
  assert.equal(lock.d3Boundary.natalHookMatchAll5, true);
  assert.equal(lock.d3Boundary.allNonNatalLayersBlocked, true);
  assert.equal(lock.d3Boundary.nonNatalLayerVerifications.length, NON_NATAL_BLOCKED_LAYERS.length);
  assert.equal(lock.d7Boundary.allD7ConventionsLocked, true);
  assert.equal(lock.d7Boundary.d7ConventionChecks.length, D7_LOCKED_CONVENTIONS.length);
  assert.equal(lock.datedEventGuard.datedEvents, 'FORBIDDEN');

  // Every non-natal layer request fails closed with TU_HOA_DECADAL_OUT_OF_SCOPE
  for (const layer of NON_NATAL_BLOCKED_LAYERS) {
    const res = evaluateNatalVsTemporalBoundaryLock({ requestedLayer: layer });
    assertDeepFrozenAndGoverned(res, `nonNatal:${layer}`);
    assert.equal(res.ok, false);
    assert.equal(res.status, 'BLOCKED_NON_NATAL_TEMPORAL_BOUNDARY');
    assert.equal(res.reasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');
  }

  // Dated-event claims are refused (keys, ISO dates, Vietnamese date/certainty claims, even nested in request)
  const datedPayloads = [
    { eventDate: '2027-05-12' },
    { predictedDate: '12/08/2028' },
    { claim: 'Ngày 15 tháng 8 năm 2027 sẽ phát tài' },
    { request: { note: 'chắc chắn gặp hạn lớn vào 2029-01-01' } },
  ];
  for (const candidatePayload of datedPayloads) {
    const res = evaluateNatalVsTemporalBoundaryLock({ candidatePayload });
    assertDeepFrozenAndGoverned(res, 'datedRefusal');
    assert.equal(res.ok, false);
    assert.equal(res.status, 'REFUSED_DATED_EVENT_CLAIM');
    assert.equal(res.reasonCode, 'DATED_EVENT_CLAIM_REFUSED');
    assert.ok(res.datedEventViolationPaths.length > 0);
  }

  // Authority spoofing & silent winner injection fail closed
  const spoof1 = evaluateNatalVsTemporalBoundaryLock({ d7Adopted: true, activateTemporal: true });
  assert.equal(spoof1.ok, false);
  assert.equal(spoof1.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');

  const spoof2 = inspectCrossSchoolTuHoaStemMatrix(6, { winnerProfileId: 'RUNTIME_ENGINE' });
  assert.equal(spoof2.ok, false);
  assert.equal(spoof2.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');

  const spoof3 = compareChartTuHoaPlacementsAcrossProfiles(
    { year: 1990, month: 6, day: 1, hour: 0, gender: 1 },
    { publication: 'RELEASED' },
  );
  assert.equal(spoof3.ok, false);
  assert.equal(spoof3.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');

  // Stem conflict, lunar boundary uncertainty, and tampered chart fail closed
  const conflict = inspectCrossSchoolTuHoaStemMatrix({ canIndex: 6, stem: 'Nhâm' });
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reasonCode, 'BIRTH_STEM_FACT_CONFLICT');

  const uncertain = inspectCrossSchoolTuHoaStemMatrix({ canIndex: 0, lunarYearUncertain: true });
  assert.equal(uncertain.ok, false);
  assert.equal(uncertain.status, 'UNRESOLVED');
  assert.equal(uncertain.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

  // Proxy & getter-trap inputs fail closed without throwing
  const proxyInput = new Proxy({ canIndex: 0 }, {});
  const proxyRes = inspectCrossSchoolTuHoaStemMatrix(proxyInput);
  assert.equal(proxyRes.ok, false);
  assert.equal(proxyRes.reasonCode, 'UNSAFE_INPUT_ACCESSOR_OR_PROXY');

  const getterTrap = {};
  Object.defineProperty(getterTrap, 'canIndex', {
    enumerable: true,
    get() {
      throw new Error('GETTER_SHOULD_NOT_FIRE');
    },
  });
  const trapRes = inspectCrossSchoolTuHoaStemMatrix(getterTrap);
  assert.equal(trapRes.ok, false);
  assert.equal(trapRes.reasonCode, 'UNSAFE_INPUT_ACCESSOR_OR_PROXY');

  // Displaced natal marker fails closed
  const castGiap = castLocalChart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 }).normalizedChart;
  const tampered = structuredClone(castGiap);
  const from = tampered.palaces.find((p) => p.stars.some((s) => s.starId === 'hoa_loc'));
  const to = tampered.palaces.find((p) => p.branchId !== from.branchId);
  const [marker] = from.stars.splice(from.stars.findIndex((s) => s.starId === 'hoa_loc'), 1);
  marker.palaceId = to.id;
  to.stars.push(marker);
  const tamperedRes = compareChartTuHoaPlacementsAcrossProfiles(tampered);
  assert.equal(tamperedRes.ok, false);
  assert.equal(tamperedRes.status, 'UNRESOLVED');
  assert.equal(tamperedRes.reasonCode, 'TU_HOA_RUNTIME_CASTING_INCONSISTENT');
});

test('6. committed cross-school-tuhoa-matrix.v1.json artifact parity and determinism check', () => {
  const raw = readFileSync(ARTIFACT_JSON_PATH, 'utf8');
  assert.equal(raw.includes('\r'), false, 'artifact JSON must be LF-only');
  const artifact = JSON.parse(raw);

  assert.equal(artifact.schema, 'b3.wave12.cross-school-tuhoa-phitinh-matrix/1');
  assert.equal(artifact.governance.publication, 'WITHHELD');
  assert.equal(artifact.governance.interpretationAllowed, false);
  assert.equal(artifact.governance.winnerProfileId, null);
  assert.equal(artifact.runtimeIntegrityPins.tuHoaMapLfSha256, EXPECTED_TU_HOA_MAP_LF_SHA256);
  assert.equal(artifact.runtimeIntegrityPins.d3ProfileSetSha256, EXPECTED_PROFILE_SET_SHA256);
  assert.equal(artifact.runtimeIntegrityPins.profilesV1LfSha256, lfSha256(PROFILES_V1_PATH));
  assert.equal(artifact.profileRegistry.allProfileIds.length, 10);
  assert.equal(artifact.realEngineCastChartVectors.length, 13);
  assert.equal(artifact.adversarialAndNegativeVectors.length, 10);
  assert.deepEqual(findForbiddenKeyViolations(artifact), []);
  assert.deepEqual(datedEventProblems(artifact, '$', 1), []);

  // Re-evaluate live and confirm byte-identical suiteSha256 for every committed chart vector
  for (const vec of artifact.realEngineCastChartVectors) {
    const liveSuite = evaluateWave12CrossSchoolTuHoaSuite(vec.birthInput);
    assertDeepFrozenAndGoverned(liveSuite, `liveSuite:${vec.vectorId}`);
    assert.equal(liveSuite.ok, true);
    assert.equal(liveSuite.chartDigest, vec.chartDigest);
    assert.equal(liveSuite.suiteSha256, vec.suiteSha256);
  }
});
