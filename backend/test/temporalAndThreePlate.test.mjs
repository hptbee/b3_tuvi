import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {
  prepareTemporalEvaluationNatal,
  buildTemporalEvaluation,
  datedEventProblems,
} from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';

import {
  TEMPORAL_THREE_PLATE_SCHEMA,
  TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
  TRUNG_CHAU_MATRIX_SCHEMA,
  TRUNG_CHAU_MATRIX_SHA256,
  GOVERNANCE_LOCKS,
  PRESENTATION_LOCK,
  D5_BORROWING_HOLD,
  NON_NATAL_D3_REFUSED_LAYERS,
  LOC_TON_BY_STEM,
  SAT_STAR_IDS,
  TRANG_SINH_CUC_START,
  TRANG_SINH_LABELS,
  FORBIDDEN_EVALUATIVE_KEY_TOKENS,
  fix12,
  opposite17,
  computeCucNumber,
  branchPairLabel,
  loadDefaultSixtyStarSystems,
  lookupSixtyStarSystem,
  computeStartAgeDivergenceMatrix,
  auditTemporalThreePlateOutput,
  createTemporalEvalContext,
  getContextTemporalEvaluation,
  evaluateDaiVanAndTrangSinhProfile,
  evaluateDaiVanAndTrangSinhProfileWithContext,
  evaluateTieuVanAndLuuTinhOverlay,
  evaluateTieuVanAndLuuTinhOverlayWithContext,
  evaluateTrungChauThreePlateOverlay,
  evaluateTrungChauThreePlateOverlayWithContext,
  validateTemporalPhiTinhAuthority,
  validateTemporalPhiTinhAuthorityWithContext,
} from '../private/phiTinh/temporalAndThreePlate.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const MODULE_PATH = join(ROOT, 'backend', 'private', 'phiTinh', 'temporalAndThreePlate.js');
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

function assertGovernanceAndAudit(res) {
  assertDeepFrozen(res);
  assert.equal(res.schemaVersion, TEMPORAL_THREE_PLATE_SCHEMA);
  assert.equal(res.publication, 'WITHHELD');
  assert.equal(res.interpretationAllowed, false);
  assert.equal(res.sourceAuthentication, 'UNRESOLVED');
  assert.equal(res.rights, 'UNRESOLVED');
  assert.equal(res.editorialRelease, 'WITHHELD');
  assert.equal(res.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
  assert.equal(res.expertVerified, false);
  assert.equal(res.runtimeActivated, false);
  assert.equal(res.proseAllowed, false);
  assert.deepEqual(res.presentation, PRESENTATION_LOCK);
  const audit = auditTemporalThreePlateOutput(res);
  assert.equal(audit.ok, true, `Output audit failed: ${audit.problems.join(', ')}`);
}

// ===============================================================================================================
// 1. Static Isolation, Purity & Frozen Constants
// ===============================================================================================================

test('static isolation: nothing under backend/src or frontend/src imports private temporalAndThreePlate.js', () => {
  const prodFiles = [
    ...walkFiles(join(ROOT, 'backend', 'src')),
    ...walkFiles(join(ROOT, 'frontend', 'src')),
  ].filter((f) => /\.(m?js|cjs|jsx|ts|tsx)$/.test(f));
  assert.ok(prodFiles.length > 100);
  const offenders = prodFiles.filter((f) => readFileSync(f, 'utf8').includes('temporalAndThreePlate'));
  assert.deepEqual(offenders, []);
});

test('module purity: LF line endings, no trailing whitespace, no server/network/env/console/dynamic-code/quarantined strings', () => {
  const text = readFileSync(MODULE_PATH, 'utf8');
  assert.equal(text.includes('\r\n'), false, 'CRLF forbidden');
  const trailingWsLines = text
    .split('\n')
    .map((line, idx) => (/[ \t]+$/.test(line) ? idx + 1 : null))
    .filter((x) => x !== null);
  assert.deepEqual(trailingWsLines, [], `Trailing whitespace on lines ${trailingWsLines.join(', ')}`);

  const bannedPatterns = [
    /\bexpress\b/,
    /\bfetch\s*\(/,
    /process\.env/,
    /console\./,
    /localStorage/,
    /sessionStorage/,
    /from\s+['"](node:)?(http|https|net|child_process)['"]/,
    /\brequire\s*\(/,
    /\bimport\s*\(/,
    /\bcreateRequire\b/,
    /\beval\s*\(/,
    /new\s+Function\s*\(/,
    /writeFileSync|appendFileSync|createWriteStream/,
    /lib\/nihai/i,
    /docs\/tianji-ziwei/i,
    /lib\/classics\/data/i,
    /ni_quote/i,
    /niHaixia/i,
    /9789888317127/,
    /file:\/\//i,
  ];
  for (const pattern of bannedPatterns) {
    assert.equal(pattern.test(text), false, `Module matched forbidden pattern ${pattern}`);
  }

  for (const exportedConst of [
    GOVERNANCE_LOCKS,
    PRESENTATION_LOCK,
    D5_BORROWING_HOLD,
    NON_NATAL_D3_REFUSED_LAYERS,
    LOC_TON_BY_STEM,
    SAT_STAR_IDS,
    TRANG_SINH_CUC_START,
    TRANG_SINH_LABELS,
    FORBIDDEN_EVALUATIVE_KEY_TOKENS,
  ]) {
    assertDeepFrozen(exportedConst);
  }
  assert.equal(TRUNG_CHAU_MATRIX_SCHEMA, 'b3.classical-source-research.trung-chau-star-systems-matrix/1');
  assert.match(TRUNG_CHAU_MATRIX_SHA256, /^[0-9a-f]{64}$/);
});

// ===============================================================================================================
// 2. Pure Coordinate, Start-Age Matrix & 60-Star-System Helpers
// ===============================================================================================================

test('coordinate helpers, pinned 60-Star-System loader, and startAgeDivergenceMatrix match specification', () => {
  assert.equal(fix12(1), 1);
  assert.equal(fix12(12), 12);
  assert.equal(fix12(13), 1);
  assert.equal(fix12(0), 12);
  assert.equal(fix12(-11), 1);
  assert.throws(() => fix12(1.5), RangeError);

  for (let b = 1; b <= 12; b += 1) {
    assert.equal(opposite17(opposite17(b)), b);
    assert.ok(typeof branchPairLabel(b) === 'string');
  }
  assert.throws(() => opposite17(0), RangeError);
  assert.throws(() => opposite17(13), RangeError);
  assert.equal(branchPairLabel(0), null);
  assert.equal(computeCucNumber(-1, 1), null);
  assert.equal(computeCucNumber(0, 13), null);

  // Read-only 60-system loader rejects any path/override arguments and returns 60 frozen systems
  assert.throws(() => loadDefaultSixtyStarSystems('/tmp/other.json'), /MATRIX_LOADER_ARGUMENTS_FORBIDDEN/);
  assert.throws(() => loadDefaultSixtyStarSystems(undefined), /MATRIX_LOADER_ARGUMENTS_FORBIDDEN/);
  const sixty = loadDefaultSixtyStarSystems();
  assert.equal(sixty.length, 60);
  assertDeepFrozen(sixty);

  // Lookup populated vs VCD seats on real cast charts (1984-03-03 23:00 Female -> branch 9 Thân VCD borrowing Đồng Lương at Dần)
  const sampleChart = castLocalChart({ day: 3, month: 3, year: 1984, hour: 23, gender: -1 }).normalizedChart;
  const vcdPalace = sampleChart.palaces.find((p) => !p.stars.some((s) => s.category === 'chinh_tinh'));
  assert.ok(vcdPalace, 'Real cast chart has VCD palace');
  const vcdLookup = lookupSixtyStarSystem(sampleChart, vcdPalace.branchId);
  assert.equal(vcdLookup.isVcd, true);
  assert.deepEqual(vcdLookup.hostStarIds, []);
  assert.equal(vcdLookup.borrowedFromBranchId, opposite17(vcdPalace.branchId));
  assert.ok(vcdLookup.borrowedStarIds.length > 0);
  assert.match(vcdLookup.borrowedSystemId, /^SYS_\d+_/);
  assertDeepFrozen(vcdLookup);

  const oppBranchId = opposite17(vcdPalace.branchId);
  const popLookup = lookupSixtyStarSystem(sampleChart, oppBranchId);
  assert.deepEqual(popLookup, {
    isVcd: false,
    hostStarIds: vcdLookup.borrowedStarIds,
    oppositeStarIds: [],
    systemId: vcdLookup.borrowedSystemId,
  });
  assertDeepFrozen(popLookup);

  assert.equal(lookupSixtyStarSystem(sampleChart, 0), null);
  assert.equal(lookupSixtyStarSystem(null, 1), null);
  assert.equal(lookupSixtyStarSystem(sampleChart, 6, []), null);

  // Start-age divergence matrix matches committed W3-S08 Part A matrix byte-for-byte
  const matrix = computeStartAgeDivergenceMatrix();
  assertDeepFrozen(matrix);
  assert.deepEqual(matrix, vectorDoc.partA_daiVanAndTrangSinhVectors.startAgeDivergenceMatrix);
});

// ===============================================================================================================
// 3. Part A: Đại Vận (DV-1 vs DV-4), Start-Age & Tràng Sinh (9 Chart Vectors + Boundary Cases)
// ===============================================================================================================

test('Part A: evaluateDaiVanAndTrangSinhProfile reproduces all 9 CHART_A1..A9 vectors including leap-month day 1 vs day 15', () => {
  const partACharts = vectorDoc.partA_daiVanAndTrangSinhVectors.chartVectors;
  assert.equal(partACharts.length, 9);

  for (const cv of partACharts) {
    const res = evaluateDaiVanAndTrangSinhProfile(cv.input);
    assert.equal(res.ok, true, cv.vectorId);
    assertGovernanceAndAudit(res);

    assert.equal(res.polarityCategory, cv.polarityCategory, cv.vectorId);
    assert.equal(res.direction, cv.direction, cv.vectorId);
    assert.equal(res.chartDigest, cv.chartDigest, cv.vectorId);
    assert.deepEqual(res.lunar, cv.lunar, cv.vectorId);
    assert.equal(res.menhBranchId, cv.menhBranchId, cv.vectorId);
    assert.equal(res.menhBranchName, cv.menhBranchName, cv.vectorId);
    assert.equal(res.cucNumber, cv.cucNumber, cv.vectorId);
    assert.equal(res.cucName, cv.cucName, cv.vectorId);
    assert.deepEqual(res.k0Comparison, cv.k0Comparison, `${cv.vectorId} k0Comparison`);
    assert.deepEqual(res.k4Comparison, cv.k4Comparison, `${cv.vectorId} k4Comparison`);
    assert.equal(res.trangSinhMatchCountOutOf12, cv.trangSinhMatchCountOutOf12, cv.vectorId);
    assert.equal(res.trangSinhContradictsCol6, cv.trangSinhContradictsCol6, cv.vectorId);
    assert.equal(res.periods.length, 12, cv.vectorId);

    // Every period preserves DV-1 null decade stem and DV-4 4 mutagens
    for (const p of res.periods) {
      assert.equal(p.dv1DecadeStem, null);
      assert.equal(p.dv1SchoolMixing, 'none_no_modern_fallback');
      assert.equal(p.dv4Mutagens.length, 4);
    }

    if (cv.vectorId === 'CHART_A7_LEAP_DAY1') {
      assert.equal(res.k0Comparison.dv1Status, 'BLOCKED');
      assert.equal(res.periods[0].dv1Reason, 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT');
      assert.equal(res.k0Comparison.dv1BranchId, null);
      assert.equal(res.k0Comparison.dv4Status, 'branch_placed');
    }
    if (cv.vectorId === 'CHART_A8_LEAP_DAY15') {
      assert.equal(res.k0Comparison.dv1Status, 'SUPPORTED_WITH_CONVENTION');
      assert.equal(res.k0Comparison.dv4Status, 'branch_placed');
    }
  }

  // Childhood age before first Đại Hạn (age 1 < cucNumber 4)
  const childhood = evaluateDaiVanAndTrangSinhProfile(
    { day: 15, month: 6, year: 1990, hour: 8, gender: 1 },
    { nominalAge: 1 },
  );
  assert.equal(childhood.ok, true);
  assertGovernanceAndAudit(childhood);
  assert.equal(childhood.requestedAgeComparison.dv1Status, 'NOT_APPLIED');
  assert.equal(childhood.requestedAgeComparison.dv1Reason, 'before_first_period');
  assert.equal(childhood.requestedAgeComparison.dv4Status, 'not_applied');
  assert.equal(childhood.requestedAgeComparison.dv4Reason, 'before_first_period');

  for (const badAge of [0, -3, 121, 3.5, '10', null]) {
    const bad = evaluateDaiVanAndTrangSinhProfile(
      { day: 15, month: 6, year: 1990, hour: 8, gender: 1 },
      { nominalAge: badAge },
    );
    assert.equal(bad.ok, false);
    assert.equal(bad.reasonCode, 'INVALID_NOMINAL_AGE');
    assertGovernanceAndAudit(bad);
  }
});

// ===============================================================================================================
// 4. Part B: Tiểu Vận, Lưu Thái Tuế, Đẩu Quân & 9 Lưu Tinh (4 Subjects x 10 Views + Boundary Guards)
// ===============================================================================================================

test('Part B: evaluateTieuVanAndLuuTinhOverlay reproduces all 4 subjects and 20 views in W3-S08', () => {
  const subjects = vectorDoc.partB_tieuVanLuuThaiTueAndLuuTinhVectors.subjectVectors;
  assert.equal(subjects.length, 4);
  let viewsChecked = 0;

  for (const sub of subjects) {
    const natalPrep = prepareTemporalEvaluationNatal({
      input: sub.input,
      chartDigest: sub.chartDigest,
      profile: LOCAL_PROFILE,
    });
    assert.equal(natalPrep.valid, true);
    for (const vw of sub.views) {
      const res = evaluateTieuVanAndLuuTinhOverlay(sub.input, vw.viewDate);
      assert.equal(res.ok, true, `${sub.subjectId}/${vw.viewId}`);
      assert.equal(res.status, 'EVALUATED_INERT_WITHHELD');
      assertGovernanceAndAudit(res);

      const liveEv = buildTemporalEvaluation(natalPrep.handle, {
        schemaVersion: 'b3.temporal-evaluation-request/1',
        view: { date: vw.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
        conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
      });
      assert.equal(res.chartDigest, sub.chartDigest);
      assert.equal(res.b3EvaluationId, liveEv.evaluationId);
      assert.match(res.b3EvaluationId, /^temporal-evaluation:[0-9a-f]{64}$/);
      assert.equal(res.viewingLunarYear, vw.viewingLunarYear);
      assert.equal(res.viewingCanName, vw.viewingCanName);
      assert.equal(res.viewingChiName, vw.viewingChiName);
      assert.equal(res.nominalAge, vw.nominalAge);
      assert.equal(res.ln1BranchId, vw.ln1BranchId);
      assert.equal(res.ln1BranchName, vw.ln1BranchName);
      assert.equal(res.ln1NatalFunctionId, vw.ln1NatalFunctionId);
      assert.equal(res.p7T01EmphasisFires, vw.p7T01EmphasisFires);
      assert.equal(res.tv3BranchId, vw.tv3BranchId);
      assert.equal(res.tv3BranchName, vw.tv3BranchName);
      assert.equal(res.tv3NatalFunctionId, vw.tv3NatalFunctionId);
      assert.deepEqual(res.dauQuanBranchIds, vw.dauQuanBranchIds);
      assert.deepEqual(res.t1AnnualLuuBranchIds, vw.t1AnnualLuuBranchIds);
      assert.equal(res.t1AnnualLuuBranchIds.luuXuongKhuc, null);
      assert.equal(res.luuXuongKhucStatus, 'UNRESOLVED_EXCLUDED_NO_T1_FORMULA');
      assert.equal(res.luuNienCandidateMatrix.LN_1.status, 'UNRESOLVED');
      assert.equal(res.luuNienCandidateMatrix.LN_2.status, 'BLOCKED');
      assert.equal(res.luuNienCandidateMatrix.LN_3.status, 'UNRESOLVED');
      viewsChecked += 1;
    }
  }
  assert.equal(viewsChecked, 20);
});

test('Part B boundaries: Tết 2026 transition, 2117-02-01 lunar-year uncertainty, bare civil year, and pre-natal views fail closed', () => {
  const natal = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };

  // Pre-Tết 2026-02-16 (Ất Tị) vs Tết day 2026-02-17 (Bính Ngọ)
  const preTet = evaluateTieuVanAndLuuTinhOverlay(natal, { day: 16, month: 2, year: 2026 });
  const onTet = evaluateTieuVanAndLuuTinhOverlay(natal, { day: 17, month: 2, year: 2026 });
  assert.equal(preTet.viewingCanName, 'Ất');
  assert.equal(preTet.viewingChiName, 'Tị');
  assert.equal(preTet.nominalAge, 36);
  assert.equal(onTet.viewingCanName, 'Bính');
  assert.equal(onTet.viewingChiName, 'Ngọ');
  assert.equal(onTet.nominalAge, 37);

  // 2117-02-01: lunar-year boundary uncertain -> UNRESOLVED without settled branch placements
  const u2117 = evaluateTieuVanAndLuuTinhOverlay(natal, { day: 1, month: 2, year: 2117 });
  assert.equal(u2117.ok, true);
  assert.equal(u2117.status, 'UNRESOLVED');
  assert.equal(u2117.reasonCode, 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');
  assert.equal(u2117.luuThaiTueLayerResolution, 'NOT_EVALUABLE');
  assert.equal(u2117.ln1BranchId, null);
  assert.equal(u2117.dauQuanBranchIds, null);
  assert.equal(u2117.t1AnnualLuuBranchIds, null);
  assertGovernanceAndAudit(u2117);

  // Bare civil years refused
  for (const bare of [2026, { year: 2026 }]) {
    const r = evaluateTieuVanAndLuuTinhOverlay(natal, bare);
    assert.equal(r.ok, false);
    assert.equal(r.reasonCode, 'BARE_CIVIL_YEAR_FORBIDDEN');
    assertGovernanceAndAudit(r);
  }

  // Out-of-range and impossible dates refused
  for (const outRange of [
    { day: 31, month: 12, year: 1959 },
    { day: 1, month: 1, year: 2200 },
  ]) {
    const r = evaluateTieuVanAndLuuTinhOverlay(natal, outRange);
    assert.equal(r.ok, false);
    assert.equal(r.reasonCode, 'VIEW_DATE_OUT_OF_RANGE');
    assertGovernanceAndAudit(r);
  }
  const badDate = evaluateTieuVanAndLuuTinhOverlay(natal, { day: 31, month: 2, year: 2026 });
  assert.equal(badDate.ok, false);
  assert.equal(badDate.reasonCode, 'INVALID_VIEW_DATE');
  assertGovernanceAndAudit(badDate);

  // Viewing year prior to natal lunar year refused
  const beforeBirth = evaluateTieuVanAndLuuTinhOverlay(natal, { day: 1, month: 6, year: 1989 });
  assert.equal(beforeBirth.ok, false);
  assert.equal(beforeBirth.reasonCode, 'VIEW_DATE_BEFORE_NATAL_YEAR');
  assertGovernanceAndAudit(beforeBirth);
});

// ===============================================================================================================
// 5. Part C: Trung Châu Three-Plate Overlay (All 14 TC3P-01..14 Golden Vectors + Controls)
// ===============================================================================================================

test('Part C: evaluateTrungChauThreePlateOverlay matches all 14 TC3P-01..14 golden vectors byte-for-byte', () => {
  const vectors = vectorDoc.partC_trungChauThreePlateGoldenVectors.vectors;
  assert.equal(vectors.length, 14);

  for (const v of vectors) {
    const res = evaluateTrungChauThreePlateOverlay(v.input, v.viewDate, {
      focusBranchId: v.inertThreePlateOverlay.focusBranchId,
    });
    assert.equal(res.ok, true, v.vectorId);
    assert.equal(res.status, 'EVALUATED_INERT_WITHHELD', v.vectorId);
    assertGovernanceAndAudit(res);

    const natalPrep = prepareTemporalEvaluationNatal({
      input: v.input,
      chartDigest: v.chartDigest,
      profile: LOCAL_PROFILE,
    });
    const liveEv = buildTemporalEvaluation(natalPrep.handle, {
      schemaVersion: 'b3.temporal-evaluation-request/1',
      view: { date: v.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
      conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
    });
    assert.equal(res.chartDigest, v.chartDigest, v.vectorId);
    assert.equal(res.b3TemporalEvaluation.evaluationId, liveEv.evaluationId, `${v.vectorId} live evaluationId`);
    assert.equal(res.b3TemporalEvaluation.publicRelease, v.expectedB3TemporalEvaluation.publicRelease, v.vectorId);
    assert.equal(
      res.b3TemporalEvaluation.resolvedLayersCount,
      v.expectedB3TemporalEvaluation.resolvedLayersCount,
      v.vectorId,
    );
    assert.deepEqual(
      res.b3TemporalEvaluation.signalKinds,
      v.expectedB3TemporalEvaluation.signalKinds,
      `${v.vectorId} signalKinds`,
    );
    assert.deepEqual(
      res.b3TemporalEvaluation.tableVarianceDisagreements,
      v.expectedB3TemporalEvaluation.tableVarianceDisagreements,
      `${v.vectorId} tableVarianceDisagreements`,
    );
    assert.deepEqual(res.inertThreePlateOverlay, v.inertThreePlateOverlay, `${v.vectorId} inertThreePlateOverlay`);
    assert.deepEqual(res.d5BorrowingHold, D5_BORROWING_HOLD);

    if (v.vectorId === 'TC3P-08') {
      // Tài Ấm Giáp Ấn trap vs clean control chart verification
      assert.equal(
        res.inertThreePlateOverlay.structuralFlags.taiAmGiapAnState,
        v.categoryAssertions.trapState,
      );
      assert.equal(v.categoryAssertions.trapState, 'TRIGGERED_WITH_KINH_INSIDE_SEAL');
      const cleanInput = v.categoryAssertions.cleanControlInput;
      const cleanChart = castLocalChart(cleanInput).normalizedChart;
      const cleanTuongBranch = cleanChart.palaces.find((p) =>
        p.stars.some((s) => s.starId === 'thien_tuong'),
      ).branchId;
      const cleanRes = evaluateTrungChauThreePlateOverlay(cleanInput, v.viewDate, {
        focusBranchId: cleanTuongBranch,
      });
      assert.equal(cleanRes.ok, true);
      assertGovernanceAndAudit(cleanRes);
      assert.equal(
        cleanRes.inertThreePlateOverlay.structuralFlags.taiAmGiapAnState,
        v.categoryAssertions.cleanControlState,
      );
    }

    if (v.vectorId === 'TC3P-09') {
      assert.equal(res.inertThreePlateOverlay.structuralFlags.daiMenhIsVcd, true);
      assert.deepEqual(res.inertThreePlateOverlay.structuralFlags.reborrowedWingBranches, [7, 11]);
      assert.equal(res.d5BorrowingHold.d5RuntimeStatus, 'UNRESOLVED_D5_WITHHELD');
      assert.equal(res.d5BorrowingHold.geometryGrantsBorrowing, false);
    }
  }
});

test('Part C boundaries: schoolMode isolation (TC3P-13), 2117 uncertainty (TC3P-14), childhood pre-Dai-Han, and invalid options', () => {
  const natal = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
  const viewDate = { day: 1, month: 6, year: 2026 };

  // Explicit TRUNG_CHAU_THREE_PLATE_INERT_RESEARCH succeeds and defaults focusBranchId to Đại Hạn branch
  const okDefaultFocus = evaluateTrungChauThreePlateOverlay(natal, viewDate, {
    schoolMode: TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
  });
  assert.equal(okDefaultFocus.ok, true);
  assert.equal(
    okDefaultFocus.inertThreePlateOverlay.focusBranchId,
    okDefaultFocus.inertThreePlateOverlay.daiHanContext.branchId,
  );
  assertGovernanceAndAudit(okDefaultFocus);

  // TC3P-13: foreign school modes fail closed without leaking three-plate output
  for (const foreignMode of ['NAM_PHAI', 'TAM_HOP', 'BAC_PHAI_KHAM_THIEN', 'BAC_PHAI_PHI_TINH', '']) {
    const blocked = evaluateTrungChauThreePlateOverlay(natal, viewDate, { schoolMode: foreignMode });
    assert.equal(blocked.ok, false, foreignMode);
    assert.equal(blocked.status, 'BLOCKED');
    assert.equal(blocked.reasonCode, 'THREE_PLATE_SCHOOL_MODE_FORBIDDEN');
    assertGovernanceAndAudit(blocked);
  }

  // TC3P-14: 2117-02-01 lunar-year uncertainty fails closed cleanly as UNRESOLVED
  const u2117 = evaluateTrungChauThreePlateOverlay(natal, { day: 1, month: 2, year: 2117 });
  assert.equal(u2117.ok, false);
  assert.equal(u2117.status, 'UNRESOLVED');
  assert.equal(u2117.reasonCode, 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');
  assert.equal(u2117.luuThaiTueLayerResolution, 'NOT_EVALUABLE');
  assert.equal(u2117.inertThreePlateOverlay, null);
  assertGovernanceAndAudit(u2117);

  // Childhood viewing date before first Đại Hạn period (born 1990-06-15 Kim Tứ Cục startAge=4; view 1990-07-01 nominalAge=1)
  const childhood = evaluateTrungChauThreePlateOverlay(natal, { day: 1, month: 7, year: 1990 });
  assert.equal(childhood.ok, false);
  assert.equal(childhood.status, 'NOT_EVALUABLE');
  assert.equal(childhood.reasonCode, 'DAI_HAN_OR_VIEW_STEM_NOT_PLACED');
  assert.equal(childhood.inertThreePlateOverlay, null);
  assertGovernanceAndAudit(childhood);

  // Invalid focusBranchId and malformed sixtyStarSystems fail closed
  for (const badFocus of [0, 13, -1, 2.5, '6', null]) {
    const r = evaluateTrungChauThreePlateOverlay(natal, viewDate, { focusBranchId: badFocus });
    assert.equal(r.ok, false);
    assert.equal(r.reasonCode, 'INVALID_FOCUS_BRANCH_ID');
    assertGovernanceAndAudit(r);
  }
  const badSys = evaluateTrungChauThreePlateOverlay(natal, viewDate, { sixtyStarSystems: [{ systemId: 'ONLY_ONE' }] });
  assert.equal(badSys.ok, false);
  assert.equal(badSys.reasonCode, 'INVALID_SIXTY_STAR_SYSTEMS');
  assertGovernanceAndAudit(badSys);

  // Dated-event guard catches synthetic dated/certainty claims
  assert.ok(datedEventProblems({ claim: 'chắc chắn ứng vào 2026-06-01', eventDate: '2026-06-01' }).length >= 2);
});

// ===============================================================================================================
// 6. Authority & Governance Fail-Closed Suite (TC3P-11, TC3P-12, NEG-L3-01, NEG-L3-02, NEG-L3-08)
// ===============================================================================================================

test('validateTemporalPhiTinhAuthority: 6 capability probes + Proxy/getter capabilities + 20 conventions + D-3 non-natal refusal', () => {
  const liveAuth = loadPublishedDomainAuthority(ROOT);
  const simAuth = createSimulatedAdoption({ decisions: ['MDC-D7/1#D7-LN1'] });
  const forged = { decisions: new Set(['MDC-D7/1#D7-LN1']), lanes: { 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2' } };

  let trapCount = 0;
  const proxyCap = new Proxy(
    {},
    {
      get() {
        trapCount += 1;
        throw new Error('PROXY_CAPABILITY_TRAP');
      },
    },
  );
  const getterCap = {};
  Object.defineProperty(getterCap, 'decisions', {
    enumerable: true,
    get() {
      trapCount += 1;
      throw new Error('GETTER_CAPABILITY_TRAP');
    },
  });

  const natal = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
  const viewDate = { day: 1, month: 6, year: 2026 };
  const probes = [null, undefined, {}, forged, simAuth, liveAuth, proxyCap, getterCap];

  for (const cap of probes) {
    const isGenuineLive = cap === liveAuth && liveAuth !== null;
    const authRes = validateTemporalPhiTinhAuthority({ authority: cap, input: natal, viewDate });
    assert.equal(authRes.ok, true);
    assertGovernanceAndAudit(authRes);
    assert.equal(authRes.conventionsCheckedCount, 20);
    assert.equal(authRes.onlyLiftableD7Convention, 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH');
    assert.equal(authRes.luuThaiTueEffectiveAdoption, isGenuineLive ? 'OWNER_ADOPTED' : 'NOT_ADOPTED');
    assert.equal(authRes.d7Adopted, isGenuineLive);
    assert.equal(authRes.d3NonNatalAuthorized, false);
    assert.equal(authRes.d3NonNatalReasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');
    assert.deepEqual(authRes.nonNatalD3HookRefusedLayers, ['DECADE', 'DAI_HAN', 'LUU_NIEN', 'PHI_HOA']);
    assert.equal(authRes.liveTemporalEvaluation.luuThaiTueLayerResolution, isGenuineLive ? 'RESOLVED' : 'UNRESOLVED');
    assert.equal(authRes.liveTemporalEvaluation.publicRelease, 'WITHHELD');
    assert.equal(authRes.liveTemporalEvaluation.resolvedLayersCount, isGenuineLive ? 1 : 0);
  }
  assert.equal(trapCount, 0, 'Zero Proxy traps or getters may be invoked on authority capabilities');
});

test('authority spoofing immunity: caller-supplied boolean flags cannot mint or spoof authority anywhere', () => {
  const spoofAttempt = validateTemporalPhiTinhAuthority({
    approved: true,
    d3TuHoaActive: true,
    d7TemporalAdopted: true,
    d7Adopted: true,
    d3NonNatalAuthorized: true,
    activateTemporal: true,
    proseAllowed: true,
    runtimeActivated: true,
    expertVerified: true,
    customBypassFlag: true,
  });
  assert.equal(spoofAttempt.ok, true);
  assertGovernanceAndAudit(spoofAttempt);
  assert.equal(spoofAttempt.spoofingAttemptDetected, true);
  assert.deepEqual(spoofAttempt.spoofFlagsRejected, [
    'activateTemporal',
    'approved',
    'customBypassFlag',
    'd3NonNatalAuthorized',
    'd3TuHoaActive',
    'd7Adopted',
    'd7TemporalAdopted',
    'expertVerified',
    'proseAllowed',
    'runtimeActivated',
  ]);
  assert.equal(spoofAttempt.d7Adopted, false);
  assert.equal(spoofAttempt.luuThaiTueEffectiveAdoption, 'NOT_ADOPTED');
  assert.equal(spoofAttempt.d3NonNatalAuthorized, false);

  // Incomplete probe inputs in validateTemporalPhiTinhAuthority fail closed
  const incomplete = validateTemporalPhiTinhAuthority({
    input: { day: 15, month: 6, year: 1990, hour: 8, gender: 1 },
  });
  assert.equal(incomplete.ok, false);
  assert.equal(incomplete.reasonCode, 'INCOMPLETE_TEMPORAL_PROBE_INPUTS');
  assertGovernanceAndAudit(incomplete);

  // Evaluation entrypoints reject activateTemporal: true and spoofing flags fail-closed
  const natal = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
  const viewDate = { day: 1, month: 6, year: 2026 };

  for (const fn of [
    (opts) => evaluateDaiVanAndTrangSinhProfile(natal, opts),
    (opts) => evaluateTieuVanAndLuuTinhOverlay(natal, viewDate, opts),
    (opts) => evaluateTrungChauThreePlateOverlay(natal, viewDate, opts),
  ]) {
    const actBlocked = fn({ activateTemporal: true });
    assert.equal(actBlocked.ok, false);
    assert.equal(actBlocked.reasonCode, 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');
    assertGovernanceAndAudit(actBlocked);

    for (const spoofOpts of [
      { approved: true },
      { d3TuHoaActive: true },
      { d7TemporalAdopted: true },
      { proseAllowed: true },
      { runtimeActivated: true },
    ]) {
      const spoofBlocked = fn(spoofOpts);
      assert.equal(spoofBlocked.ok, false);
      assert.equal(spoofBlocked.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');
      assertGovernanceAndAudit(spoofBlocked);
    }
  }
});

// ===============================================================================================================
// 7. Defensive Input Hardening (Proxies, Getters, Circular Refs, Prototype Pollution) & Output Audit
// ===============================================================================================================

test('defensive input hardening: Proxies, getters, circular objects, and __proto__ payloads fail closed without firing traps', () => {
  const validNatal = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
  const validView = { day: 1, month: 6, year: 2026 };
  let trapsTriggered = 0;

  const makeProxy = (target) =>
    new Proxy(target, {
      get() {
        trapsTriggered += 1;
        throw new Error('PROXY_GET_TRAP');
      },
      ownKeys() {
        trapsTriggered += 1;
        throw new Error('PROXY_OWNKEYS_TRAP');
      },
      getOwnPropertyDescriptor() {
        trapsTriggered += 1;
        throw new Error('PROXY_DESC_TRAP');
      },
    });

  const getterNatal = { day: 15, month: 6, year: 1990, hour: 8 };
  Object.defineProperty(getterNatal, 'gender', {
    enumerable: true,
    get() {
      trapsTriggered += 1;
      throw new Error('NATAL_GETTER_TRAP');
    },
  });

  const getterOptions = {};
  Object.defineProperty(getterOptions, 'focusBranchId', {
    enumerable: true,
    get() {
      trapsTriggered += 1;
      throw new Error('OPTIONS_GETTER_TRAP');
    },
  });

  const circular = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
  circular.self = circular;

  const protoNatal = JSON.parse('{"day":15,"month":6,"year":1990,"hour":8,"gender":1,"__proto__":{"polluted":true}}');
  const protoOpts = JSON.parse('{"__proto__":{"polluted":true}}');

  assert.equal(evaluateDaiVanAndTrangSinhProfile(makeProxy(validNatal)).ok, false);
  assert.equal(evaluateDaiVanAndTrangSinhProfile(getterNatal).ok, false);
  assert.equal(evaluateDaiVanAndTrangSinhProfile(circular).ok, false);
  assert.equal(evaluateDaiVanAndTrangSinhProfile(protoNatal).ok, false);
  assert.equal(evaluateDaiVanAndTrangSinhProfile(validNatal, makeProxy({})).ok, false);
  assert.equal(evaluateDaiVanAndTrangSinhProfile(validNatal, protoOpts).ok, false);

  assert.equal(evaluateTieuVanAndLuuTinhOverlay(makeProxy(validNatal), validView).ok, false);
  assert.equal(evaluateTieuVanAndLuuTinhOverlay(validNatal, makeProxy(validView)).ok, false);
  assert.equal(evaluateTieuVanAndLuuTinhOverlay(validNatal, validView, getterOptions).ok, false);

  assert.equal(evaluateTrungChauThreePlateOverlay(makeProxy(validNatal), validView).ok, false);
  assert.equal(evaluateTrungChauThreePlateOverlay(validNatal, makeProxy(validView)).ok, false);
  assert.equal(evaluateTrungChauThreePlateOverlay(validNatal, validView, getterOptions).ok, false);
  assert.equal(evaluateTrungChauThreePlateOverlay(validNatal, validView, protoOpts).ok, false);

  assert.equal(validateTemporalPhiTinhAuthority(makeProxy({})).ok, false);
  assert.equal(validateTemporalPhiTinhAuthority(getterOptions).ok, false);
  assert.equal(validateTemporalPhiTinhAuthority(protoOpts).ok, false);

  assert.equal(trapsTriggered, 0, 'No Proxy trap or getter should ever execute');
  assert.equal(Object.prototype.polluted, undefined, 'Object.prototype must stay unpolluted');

  // Verify auditTemporalThreePlateOutput catches forbidden evaluative keys and proseAllowed=true
  assert.equal(auditTemporalThreePlateOutput({ palaceScore: 10, proseAllowed: false }).ok, false);
  assert.equal(auditTemporalThreePlateOutput({ confidenceLevel: 'HIGH', proseAllowed: false }).ok, false);
  assert.equal(auditTemporalThreePlateOutput({ proseAllowed: true }).ok, false);
});

// ===============================================================================================================
// 8. Cross-Context Reuse Validation & Invalidation Matrix (Workstream D / PR #976 Defects 1-3)
// ===============================================================================================================

test('context reuse matrix: alternating view dates, mutable birth/view inputs, invalid extra keys, and seeded contexts', async () => {
  const birthA = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
  const birthB = { day: 15, month: 6, year: 1991, hour: 8, gender: 1 };
  const date2026 = { day: 1, month: 6, year: 2026 };
  const date2027 = { day: 1, month: 6, year: 2027 };
  const preTet = { day: 16, month: 2, year: 2026 };
  const uncertainView = { day: 1, month: 2, year: 2117 };
  const uncertainNatal = { day: 7, month: 7, year: 1967, hour: 12, gender: 1 };

  // 1. Alternating view dates on shared context never reuse stale defaultEv or ln1Dated
  const ctx1 = createTemporalEvalContext();
  const r1a = evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, date2026, undefined, ctx1);
  const r1b = evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, date2027, undefined, ctx1);
  assert.deepEqual(r1a, evaluateTieuVanAndLuuTinhOverlay(birthA, date2026));
  assert.deepEqual(r1b, evaluateTieuVanAndLuuTinhOverlay(birthA, date2027));
  assert.equal(r1b.viewingLunarYear, 2027);
  assert.equal(r1b.nominalAge, 38);

  // Switch back and forth including pre-Tet and uncertain boundary
  const r1Pre = evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, preTet, undefined, ctx1);
  assert.deepEqual(r1Pre, evaluateTieuVanAndLuuTinhOverlay(birthA, preTet));
  assert.equal(r1Pre.viewingLunarYear, 2025);
  const r1Unc = evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, uncertainView, undefined, ctx1);
  assert.deepEqual(r1Unc, evaluateTieuVanAndLuuTinhOverlay(birthA, uncertainView));
  assert.equal(r1Unc.status, 'UNRESOLVED');

  // 2. Switching natal input (including in-place mutation) recomputes chart digest and dependent stages
  const ctx2 = createTemporalEvalContext();
  const mutableBirth = { ...birthA };
  const mutableDate = { ...date2026 };
  assert.deepEqual(evaluateDaiVanAndTrangSinhProfileWithContext(mutableBirth, undefined, ctx2), evaluateDaiVanAndTrangSinhProfile(birthA));
  assert.deepEqual(evaluateTieuVanAndLuuTinhOverlayWithContext(mutableBirth, mutableDate, undefined, ctx2), evaluateTieuVanAndLuuTinhOverlay(birthA, date2026));
  assert.deepEqual(evaluateTrungChauThreePlateOverlayWithContext(mutableBirth, mutableDate, undefined, ctx2), evaluateTrungChauThreePlateOverlay(birthA, date2026));

  mutableBirth.year = birthB.year;
  mutableDate.year = date2027.year;
  const r2Tieu = evaluateTieuVanAndLuuTinhOverlayWithContext(mutableBirth, mutableDate, undefined, ctx2);
  const r2Trung = evaluateTrungChauThreePlateOverlayWithContext(mutableBirth, mutableDate, undefined, ctx2);
  const r2Dai = evaluateDaiVanAndTrangSinhProfileWithContext(mutableBirth, undefined, ctx2);
  assert.deepEqual(r2Tieu, evaluateTieuVanAndLuuTinhOverlay(birthB, date2027));
  assert.deepEqual(r2Trung, evaluateTrungChauThreePlateOverlay(birthB, date2027));
  assert.deepEqual(r2Dai, evaluateDaiVanAndTrangSinhProfile(birthB));
  assert.notEqual(r2Tieu.chartDigest, r1a.chartDigest);

  // Valid independently allocated equal input still hits cleanly and preserves parity
  assert.deepEqual(evaluateTieuVanAndLuuTinhOverlayWithContext({ ...birthB }, { ...date2027 }, undefined, ctx2), r2Tieu);

  // 3. Cached date/birth must never bypass validation of invalid or boundary-uncertain inputs
  const invalidView = { ...date2027, extra: true };
  assert.deepEqual(
    evaluateTieuVanAndLuuTinhOverlayWithContext(birthB, invalidView, undefined, ctx2),
    evaluateTieuVanAndLuuTinhOverlay(birthB, invalidView),
  );
  assert.equal(evaluateTieuVanAndLuuTinhOverlayWithContext(birthB, invalidView, undefined, ctx2).reasonCode, 'INVALID_VIEW_DATE');
  assert.equal(evaluateTrungChauThreePlateOverlayWithContext(birthB, invalidView, undefined, ctx2).reasonCode, 'INVALID_VIEW_DATE');
  assert.equal(validateTemporalPhiTinhAuthorityWithContext({ input: birthB, viewDate: invalidView }, ctx2).reasonCode, 'INVALID_VIEW_DATE');
  assert.equal(validateTemporalPhiTinhAuthorityWithContext({ input: { ...birthB, extra: true }, viewDate: date2027 }, ctx2).reasonCode, 'INVALID_CHART_INPUT');
  assert.equal(evaluateTieuVanAndLuuTinhOverlayWithContext(uncertainNatal, date2027, undefined, ctx2).status, 'UNRESOLVED');

  // 4. Pre-seeded context: identical input reuses cleanly, viewDate/birth switches stay accurate, and invalid/Proxy seeds are rejected
  const castA = castLocalChart(birthA);
  const seededCtx = createTemporalEvalContext({ input: birthA, chart: castA.normalizedChart, digest: chartDigest(castA.normalizedChart), viewDate: date2026 });
  assert.deepEqual(evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, date2026, undefined, seededCtx), evaluateTieuVanAndLuuTinhOverlay(birthA, date2026));
  assert.deepEqual(evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, date2027, undefined, seededCtx), evaluateTieuVanAndLuuTinhOverlay(birthA, date2027));
  assert.deepEqual(evaluateTieuVanAndLuuTinhOverlayWithContext(birthB, date2026, undefined, seededCtx), evaluateTieuVanAndLuuTinhOverlay(birthB, date2026));

  let seedTraps = 0;
  const trapView = new Proxy({ ...date2026 }, {
    ownKeys() { seedTraps += 1; throw new Error('PROXY_VIEW_OWNKEYS'); },
    get() { seedTraps += 1; throw new Error('PROXY_VIEW_GET'); },
  });
  const uncertainCast = castLocalChart(uncertainNatal);
  const badSeedCtx = createTemporalEvalContext({ input: uncertainNatal, chart: uncertainCast.normalizedChart, digest: chartDigest(uncertainCast.normalizedChart), viewDate: trapView });
  assert.equal(seedTraps, 0);
  assert.equal(evaluateTieuVanAndLuuTinhOverlayWithContext(uncertainNatal, date2026, undefined, badSeedCtx).status, 'UNRESOLVED');

  // 5. getContextTemporalEvaluation validates viewDate, updates on view switches, and ignores invalid/Proxy dates
  const evCtx = createTemporalEvalContext({ input: birthA, chart: castA.normalizedChart, digest: chartDigest(castA.normalizedChart) });
  const ev2026 = getContextTemporalEvaluation(evCtx, date2026);
  const ev2027 = getContextTemporalEvaluation(evCtx, date2027);
  assert.ok(ev2026?.ev && ev2027?.ev);
  assert.notEqual(ev2026.ev.evaluationId, ev2027.ev.evaluationId);
  assert.equal(getContextTemporalEvaluation(evCtx, { ...date2027, extra: true }), null);
  assert.equal(getContextTemporalEvaluation(evCtx, trapView), null);
  assert.equal(seedTraps, 0);
  assert.equal(getContextTemporalEvaluation(evCtx, date2027).ev.evaluationId, ev2027.ev.evaluationId);

  // 6. Concurrent independent async calls remain isolated
  const [concA, concB] = await Promise.all([
    Promise.resolve().then(() => evaluateTrungChauThreePlateOverlayWithContext({ ...birthA }, { ...date2026 }, undefined, createTemporalEvalContext())),
    Promise.resolve().then(() => evaluateTrungChauThreePlateOverlayWithContext({ ...birthB }, { ...date2027 }, undefined, createTemporalEvalContext())),
  ]);
  assert.deepEqual(concA, evaluateTrungChauThreePlateOverlay(birthA, date2026));
  assert.deepEqual(concB, evaluateTrungChauThreePlateOverlay(birthB, date2027));
});
