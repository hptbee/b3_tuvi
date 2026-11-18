import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { validateChartInput } from '../src/engine/chartInput.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { solarToLunar } from '../src/engine/lunar.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { d5BorrowingEvidence, d5PalaceEvidence } from '../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';

import {
  SPEC_VECTOR_MODE_MAP,
  VCD_COMPARATOR_LIMITS,
  VCD_VIRTUAL_MODES,
  compareAll12PalacesVcdVirtual,
  evaluateTrungChauVcdVirtualLayer,
} from '../private/trungChau60/vcdVirtualComparator.js';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const MATRIX_PATH = join(
  REPO_ROOT,
  'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json',
);
const SYSTEMS_PATH = join(
  REPO_ROOT,
  'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/sixty-star-systems-conditional-semantics.json',
);
const MODULE_PATH = join(REPO_ROOT, 'backend/private/trungChau60/vcdVirtualComparator.js');
const TEST_PATH = fileURLToPath(import.meta.url);
const STAR_STATUS_PATH = join(REPO_ROOT, 'backend/src/data/starStatus.json');

const matrixDoc = JSON.parse(readFileSync(MATRIX_PATH, 'utf8'));
const systemsDoc = JSON.parse(readFileSync(SYSTEMS_PATH, 'utf8'));
const starStatus = JSON.parse(readFileSync(STAR_STATUS_PATH, 'utf8'));

const FORBIDDEN_EVAL_TOKENS = new Set([
  'advice',
  'confidence',
  'fortune',
  'meaning',
  'netpolarity',
  'pct',
  'percent',
  'percentage',
  'percentages',
  'point',
  'points',
  'prob',
  'probability',
  'prose',
  'rank',
  'ranking',
  'ranks',
  'rate',
  'rates',
  'rating',
  'ratings',
  'ratio',
  'ratios',
  'score',
  'scores',
  'strength',
  'weight',
  'weighting',
  'weights',
]);

function splitTokens(key) {
  return String(key)
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .split(/[^a-zA-Z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter(Boolean);
}

function assertNoForbiddenEvalKeys(value, currentPath = '$') {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => assertNoForbiddenEvalKeys(item, `${currentPath}[${idx}]`));
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const tokens = splitTokens(key);
      const hasNetPolarity = tokens.some((tok, idx) => tok === 'net' && tokens[idx + 1] === 'polarity');
      assert.equal(hasNetPolarity, false, `Forbidden netPolarity key "${key}" at ${currentPath}.${key}`);
      for (const tok of tokens) {
        assert.equal(
          FORBIDDEN_EVAL_TOKENS.has(tok),
          false,
          `Forbidden evaluative token "${tok}" in key "${key}" at ${currentPath}.${key}`,
        );
      }
      assertNoForbiddenEvalKeys(child, `${currentPath}.${key}`);
    }
  }
}

function assertDeepFrozen(value, currentPath = '$') {
  if (value !== null && typeof value === 'object') {
    assert.equal(Object.isFrozen(value), true, `Expected frozen object at ${currentPath}`);
    if (Array.isArray(value)) {
      value.forEach((item, idx) => assertDeepFrozen(item, `${currentPath}[${idx}]`));
    } else {
      for (const [k, child] of Object.entries(value)) {
        assertDeepFrozen(child, `${currentPath}.${k}`);
      }
    }
  }
}

function assertGovernanceAndNonMutationLocks(res) {
  assertDeepFrozen(res);
  assertNoForbiddenEvalKeys(res);
  assert.equal(res.publication, 'WITHHELD');
  assert.equal(res.editorialRelease, 'WITHHELD');
  assert.equal(res.sourceAuthentication, 'UNRESOLVED');
  assert.equal(res.rights, 'UNRESOLVED');
  assert.equal(res.expertVerified, false);
  assert.equal(res.interpretationAllowed, false);
  assert.equal(res.d5AuthorityState, 'D5_NOT_ADOPTED');
  assert.deepEqual(res.canonicalBorrowedMainStarIds, []);
  assert.deepEqual(res.borrowedMainStarIds, []);
  assert.deepEqual(res.borrowedUnitIds, []);
  assert.equal(res.borrowedStarsMutateOccupancy, false);
  assert.equal(res.geometryGrantsBorrowing, false);
  assert.equal(res.geometry, 'NAVIGATION_ONLY');
  assert.equal(res.zeroLeakageIntoVnTamHopDefault, true);
}

function castSolarChart(solarInput) {
  const checked = validateChartInput(solarInput);
  assert.equal(checked.ok, true, `Invalid solarInput: ${JSON.stringify(solarInput)}`);
  const inp = checked.value;
  const lunar = solarToLunar(inp.day, inp.month, inp.year);
  const hIdx = hourBranchIndex(inp.hour);
  const raw = calculateTuVi(
    lunar.canIndex,
    lunar.chiIndex,
    lunar.lunarDay,
    lunar.lunarMonth,
    hIdx,
    inp.gender,
    lunar.isLeapMonth,
  );
  return normalizeChart({ tuviInfo: raw, lunarInfo: lunar, input: inp });
}

function parseWitnessSolarInput(specStr) {
  const [dateTimePart, genderPart] = specStr.split('|');
  const [datePart, timePart] = dateTimePart.split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour] = timePart.split(':').map(Number);
  const gender = Number(genderPart.split('=')[1]);
  return { year, month, day, hour, gender };
}

test('exported constants and pure module hygiene invariants', () => {
  assert.deepEqual(VCD_VIRTUAL_MODES, [
    'DEFAULT_FAIL_CLOSED_D5',
    'VIRTUAL_TRUNG_CHAU_LUC_BAN_TRIEU',
    'VIRTUAL_TRUNG_CHAU_VUONG_DINH_CHI',
    'VIRTUAL_NAM_PHAI_TOAN_THU',
    'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL',
  ]);
  assertDeepFrozen(VCD_VIRTUAL_MODES);
  assertDeepFrozen(SPEC_VECTOR_MODE_MAP);
  assertDeepFrozen(VCD_COMPARATOR_LIMITS);

  for (const [label, filePath] of [['module', MODULE_PATH], ['test', TEST_PATH]]) {
    const raw = readFileSync(filePath, 'utf8');
    assert.equal(raw.includes('\r'), false, `${label} must use LF line endings only`);
    assert.equal(raw.endsWith('\n') && !raw.endsWith('\n\n'), true, `${label} must end with single LF`);
    for (const [idx, line] of raw.split('\n').entries()) {
      assert.equal(/[ \t]+$/.test(line), false, `${label}:${idx + 1} has trailing whitespace`);
    }
  }

  const moduleSrc = readFileSync(MODULE_PATH, 'utf8');
  for (const forbiddenToken of [
    'node:fs',
    'node:path',
    'node:url',
    'child_process',
    'process.env',
    'console.',
    'express',
    'fetch(',
    'http',
    'https',
    'localStorage',
    'sessionStorage',
    'require(',
    'import(',
    'createRequire',
    'eval(',
    'new Function',
  ]) {
    assert.equal(moduleSrc.includes(forbiddenToken), false, `Forbidden token in pure module: ${forbiddenToken}`);
  }
});

test('all 10 committed CASE-01..CASE-10 vectors from luc-vuong-comparison-and-d5-vcd-matrix.json pass with zero chart mutation', () => {
  const vectors = matrixDoc?.d5SexagenaryVcdAndFourSchoolMatrix?.inertVcdComparatorSpec?.testVectors;
  assert.ok(Array.isArray(vectors));
  assert.equal(vectors.length, 10);

  const ref001 = castSolarChart({ year: 1993, month: 3, day: 10, hour: 12, gender: 1 });

  for (const vec of vectors) {
    let chart;
    if (vec.solarInputOrFixture?.syntheticMutationOf === 'Ref001') {
      chart = structuredClone(ref001);
      const tt = chart.palaces.find((p) => p.functionId === 'tu_tuc');
      const menhP = chart.palaces.find((p) => p.functionId === 'menh');
      menhP.stars.push(...tt.stars.filter((s) => s.category === 'chinh_tinh'));
      tt.stars = [];
    } else {
      chart = castSolarChart(vec.solarInputOrFixture);
    }

    const beforeSnapshot = structuredClone(chart);
    const mappedMode = SPEC_VECTOR_MODE_MAP[vec.optionsMode];
    assert.ok(mappedMode, `Expected mapped virtual mode for ${vec.optionsMode}`);

    const res = evaluateTrungChauVcdVirtualLayer(chart, vec.functionPalaceId, {
      mode: mappedMode,
      brightnessTable: starStatus,
    });

    // Input chart must be 100% untouched after evaluation
    assert.deepEqual(chart, beforeSnapshot, `Input chart mutated on ${vec.caseId}`);
    assertGovernanceAndNonMutationLocks(res);

    // Canonical runtime locks hold even in explicit VIRTUAL_* modes
    assert.equal(
      res.canonicalRuntimeStatus,
      vec.expectedIsVcd ? 'UNRESOLVED_D5' : 'OCCUPIED_NOT_VCD',
      `${vec.caseId}: canonicalRuntimeStatus mismatch`,
    );

    const actualOppIds = res.chartFacts.oppositeMainStars.map((x) => x.starId);
    const tcStep2 = res.virtualComparison?.schools?.trung_chau_vuong_dinh_chi?.step2TamPhuongTuChinhAfterStep1 ?? null;
    const actualOppSource = tcStep2 ? tcStep2.oppositeSeat.source : null;
    const actualTrineCascades = tcStep2 ? tcStep2.trineCascadeCount : null;
    const actualCascade = tcStep2 ? tcStep2.twoVcdInTriadCascade : null;
    const actualNamPhai = res.virtualComparison?.schools?.nam_phai_quanshu?.status ?? null;
    const actualNntm = res.virtualComparison?.schools?.vn_tam_hop?.menhVcdSpecialConfigs?.nhatNguyetTinhMinhMatched ?? null;
    const actualTrigger = res.b3D5Contract?.trigger?.trigger ?? null;
    const actualReason = res.b3D5Contract?.trigger?.reason ?? null;

    assert.equal(res.status, vec.expectedStatus, `${vec.caseId}: status`);
    assert.equal(res.publication, vec.expectedPublication, `${vec.caseId}: publication`);
    assert.equal(res.borrowedMainStarIds.length, vec.expectedBorrowedMainStarIdsCount, `${vec.caseId}: borrowed count`);
    assert.equal(res.chartFacts.isVcd, vec.expectedIsVcd, `${vec.caseId}: isVcd`);
    assert.equal(res.chartFacts.branchId, vec.expectedBranchId, `${vec.caseId}: branchId`);
    assert.equal(res.chartFacts.oppositeBranchId, vec.expectedOppositeBranchId, `${vec.caseId}: oppositeBranchId`);
    assert.deepEqual(actualOppIds, vec.expectedOppositeMainStarIds, `${vec.caseId}: oppositeMainStarIds`);
    assert.equal(actualOppSource, vec.expectedOppositeSeatSource, `${vec.caseId}: oppositeSeat.source`);
    assert.equal(actualTrineCascades, vec.expectedTrineCascadeCount, `${vec.caseId}: trineCascadeCount`);
    assert.equal(actualCascade, vec.expectedTrungChauCascade, `${vec.caseId}: twoVcdInTriadCascade`);
    assert.equal(actualNamPhai, vec.expectedNamPhaiStatus, `${vec.caseId}: namPhaiStatus`);
    assert.equal(actualNntm, vec.expectedVnNhatNguyetTinhMinh, `${vec.caseId}: vnNhatNguyetTinhMinh`);
    assert.equal(actualTrigger, vec.expectedD5Trigger, `${vec.caseId}: d5Trigger`);
    assert.equal(actualReason, vec.expectedD5TriggerReason, `${vec.caseId}: d5TriggerReason`);
  }
});

test('default fail-closed parity with d5BorrowingEvidence and d5PalaceEvidence across VCD and occupied palaces', () => {
  const ref001 = castSolarChart({ year: 1993, month: 3, day: 10, hour: 12, gender: 1 });

  // Omitted options === DEFAULT_FAIL_CLOSED_D5 on VCD tai_bach
  const omittedRes = evaluateTrungChauVcdVirtualLayer(ref001, 'tai_bach');
  const explicitDefaultRes = evaluateTrungChauVcdVirtualLayer(ref001, 'tai_bach', { mode: 'DEFAULT_FAIL_CLOSED_D5' });
  assert.deepEqual(omittedRes, explicitDefaultRes);
  assert.equal(omittedRes.status, 'UNRESOLVED_D5');
  assert.equal(omittedRes.canonicalRuntimeStatus, 'UNRESOLVED_D5');
  assert.equal(omittedRes.virtualComparison, null);
  assert.deepEqual(omittedRes.b3D5Contract.raw, d5PalaceEvidence(ref001, 'tai_bach'));
  assertGovernanceAndNonMutationLocks(omittedRes);

  // Occupied palace in DEFAULT_FAIL_CLOSED_D5
  const occupiedRes = evaluateTrungChauVcdVirtualLayer(ref001, 'menh');
  assert.equal(occupiedRes.chartFacts.isVcd, false);
  assert.equal(occupiedRes.status, 'NOT_APPLICABLE_MAIN_OCCUPIED');
  assert.equal(occupiedRes.canonicalRuntimeStatus, 'OCCUPIED_NOT_VCD');
  assert.equal(occupiedRes.virtualComparison, null);
  assert.deepEqual(occupiedRes.b3D5Contract.raw, d5PalaceEvidence(ref001, 'menh'));
  assertGovernanceAndNonMutationLocks(occupiedRes);

  // tu_tuc in DEFAULT_FAIL_CLOSED_D5 matches d5BorrowingEvidence
  const tuTucDefault = evaluateTrungChauVcdVirtualLayer(ref001, 'tu_tuc');
  assert.equal(tuTucDefault.b3D5Contract.scope, 'D5-S1');
  assert.deepEqual(tuTucDefault.b3D5Contract.raw, d5BorrowingEvidence(ref001));
  assert.equal(tuTucDefault.virtualComparison, null);
  assertGovernanceAndNonMutationLocks(tuTucDefault);
});

test('individual virtual modes and 4-school side-by-side nuances: brightness retention, Tam Khong A/B, and SYS_55 self-reflection', () => {
  // CASE-03: 1986-04-03 h:0 g:1 (TuVi=Ty) VCD Menh@Mao(4) facing Dau(10) Thai Duong(H) + Thien Luong(H); Mao T1 would be V
  const case03Chart = castSolarChart({ year: 1986, month: 4, day: 3, hour: 0, gender: 1 });
  const lucRes = evaluateTrungChauVcdVirtualLayer(case03Chart, 'menh', { mode: 'VIRTUAL_TRUNG_CHAU_LUC_BAN_TRIEU' });
  const vuongRes = evaluateTrungChauVcdVirtualLayer(case03Chart, 'menh', { mode: 'VIRTUAL_TRUNG_CHAU_VUONG_DINH_CHI' });
  const namPhaiRes = evaluateTrungChauVcdVirtualLayer(case03Chart, 'menh', { mode: 'VIRTUAL_NAM_PHAI_TOAN_THU' });
  const sideBySide = evaluateTrungChauVcdVirtualLayer(case03Chart, 'menh', { mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL' });

  for (const r of [lucRes, vuongRes, namPhaiRes, sideBySide]) {
    assertGovernanceAndNonMutationLocks(r);
    assert.equal(r.canonicalRuntimeStatus, 'UNRESOLVED_D5');
  }

  assert.deepEqual(Object.keys(lucRes.virtualComparison.schools), ['trung_chau_luc_ban_trieu']);
  assert.deepEqual(Object.keys(vuongRes.virtualComparison.schools), ['trung_chau_vuong_dinh_chi']);
  assert.deepEqual(Object.keys(namPhaiRes.virtualComparison.schools).sort(), ['b3_d5_contract', 'nam_phai_quanshu']);
  assert.deepEqual(Object.keys(sideBySide.virtualComparison.schools).sort(), [
    'b3_d5_contract',
    'nam_phai_quanshu',
    'trung_chau',
    'trung_chau_luc_ban_trieu',
    'trung_chau_vuong_dinh_chi',
    'vn_tam_hop',
  ]);

  // Brightness grade strictly retained from opposite physical branch (Dau=H, NEVER Mao=V)
  const borrowedStars = vuongRes.virtualComparison.schools.trung_chau_vuong_dinh_chi.step1PreTriadBorrow.virtualMainStars;
  assert.deepEqual(borrowedStars, [
    {
      starId: 'thai_duong',
      retainedOppositeBranchId: 10,
      retainedOppositeBrightness: 'H',
      neverReEvaluatedAtEmptyBranch: 'V',
    },
    {
      starId: 'thien_luong',
      retainedOppositeBranchId: 10,
      retainedOppositeBrightness: 'H',
      neverReEvaluatedAtEmptyBranch: 'V',
    },
  ]);

  // Brightness option null disables T1 lookup cleanly when star.brightness is absent
  const strippedBrightnessChart = structuredClone(case03Chart);
  for (const p of strippedBrightnessChart.palaces) {
    for (const s of p.stars) s.brightness = null;
  }
  const nullBtRes = evaluateTrungChauVcdVirtualLayer(strippedBrightnessChart, 'menh', {
    mode: 'VIRTUAL_TRUNG_CHAU_VUONG_DINH_CHI',
    brightnessTable: null,
  });
  assert.equal(
    nullBtRes.virtualComparison.schools.trung_chau_vuong_dinh_chi.step1PreTriadBorrow.virtualMainStars[0].retainedOppositeBrightness,
    null,
  );
  assert.equal(
    nullBtRes.virtualComparison.schools.trung_chau_vuong_dinh_chi.step1PreTriadBorrow.virtualMainStars[0].neverReEvaluatedAtEmptyBranch,
    null,
  );

  // CASE-04: 1990-03-03 h:16 g:1 VCD Menh@Mui with Triet, Nhat Nguyet Tinh Minh & Tam Khong Set A vs Set B
  const case04Chart = castSolarChart({ year: 1990, month: 3, day: 3, hour: 16, gender: 1 });
  const case04Res = evaluateTrungChauVcdVirtualLayer(case04Chart, 'menh', { mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL' });
  const vnCfg = case04Res.virtualComparison.schools.vn_tam_hop.menhVcdSpecialConfigs;
  assert.equal(vnCfg.nhatNguyetTinhMinhMatched, true);
  assert.equal(case04Res.chartFacts.isTriet, true);
  assert.equal(typeof vnCfg.tamKhongSetA_TuanTrietDiaKhong.all3InTptc, 'boolean');
  assert.equal(typeof vnCfg.tamKhongSetB_TuanTrietThienKhong.formulaV1Satisfied, 'boolean');
  assert.equal(case04Res.virtualComparison.schools.vn_tam_hop.occupiesVsGovernsBoundary.occupiesMainStarIds.length, 0);
  assert.deepEqual(
    case04Res.virtualComparison.schools.vn_tam_hop.occupiesVsGovernsBoundary.governsOppositeMainStarIds,
    ['cu_mon', 'thien_dong'],
  );

  // CASE-10: SYS_55 occupied Menh@Dan(3) facing VCD Than(9) + VCD Ngo(7) + VCD Tuat(11)
  const case10Chart = castSolarChart({ year: 1984, month: 1, day: 10, hour: 22, gender: 1 });
  const case10Res = evaluateTrungChauVcdVirtualLayer(case10Chart, 'menh', { mode: 'VIRTUAL_TRUNG_CHAU_VUONG_DINH_CHI' });
  const step2 = case10Res.virtualComparison.schools.trung_chau_vuong_dinh_chi.step2TamPhuongTuChinhAfterStep1;
  assert.equal(case10Res.chartFacts.isVcd, false);
  assert.equal(case10Res.canonicalRuntimeStatus, 'OCCUPIED_NOT_VCD');
  assert.equal(step2.targetSeat.source, 'OCCUPIED');
  assert.deepEqual(step2.targetSeat.mainStarIds, ['thai_duong', 'cu_mon']);
  assert.equal(step2.oppositeSeat.source, 'VCD_EMPTY_BORROWED_STEP1_SELF_REFLECTION');
  assert.deepEqual(step2.oppositeSeat.rawOccupyingMainStarIds, []);
  assert.deepEqual(step2.oppositeSeat.mainStars.map((s) => s.starId), ['thai_duong', 'cu_mon']);
  assert.equal(step2.trine1Seat.source, 'BORROWED_STEP1_CASCADE');
  assert.equal(step2.trine2Seat.source, 'BORROWED_STEP1_CASCADE');
  assert.equal(step2.trineCascadeCount, 2);
  assert.equal(step2.twoVcdInTriadCascade, false);
});

test('compareAll12PalacesVcdVirtual verifies 0/2/4 VCD counts and R_LITERAL non-empty bijection across all 12 Tu Vi orbits', () => {
  const witnesses = systemsDoc.verifiedChartWitnesses;
  assert.ok(Array.isArray(witnesses) && witnesses.length >= 12);

  const seenTuViBranches = new Set();

  for (const w of witnesses) {
    const chart = castSolarChart(parseWitnessSolarInput(w.solarInput));
    const before = structuredClone(chart);
    const audit = compareAll12PalacesVcdVirtual(chart);

    assert.deepEqual(chart, before, `Chart mutated during compareAll12PalacesVcdVirtual on ${w.witnessId}`);
    assertGovernanceAndNonMutationLocks(audit);
    assert.equal(audit.status, 'COMPLETED_VIRTUAL_AUDIT_WITHHELD');
    assert.equal(audit.isCanonicalEngineMajorRingTopology, true);
    assert.equal(audit.validEngineVcdCount, true);
    assert.equal(audit.doubleEmptyOppositeAxisCount, 0);
    assert.equal(audit.palaces.length, 12);

    // 0/2/4 VCD topological theorem by Tu Vi branch
    seenTuViBranches.add(audit.tuViBranchId);
    if (audit.tuViBranchId === 3 || audit.tuViBranchId === 9) {
      // Dan / Than = 0 VCD
      assert.equal(audit.totalVcdPalaceCount, 0, `${w.witnessId}: Dan/Than must have 0 VCD`);
      assert.equal(audit.twoVcdInTriadFunctionPalaceIds.length, 0);
      assert.equal(audit.selfReflectedOppositeFunctionPalaceIds.length, 0);
    } else if (audit.tuViBranchId === 6 || audit.tuViBranchId === 12) {
      // Ty / Hoi = 4 VCD (exact 2 of the 4 share the same triad: Ngo+Tuat or Ty+Thin; 4 opposite seats self-reflect)
      assert.equal(audit.totalVcdPalaceCount, 4, `${w.witnessId}: Ty/Hoi must have 4 VCD`);
      assert.equal(audit.twoVcdInTriadFunctionPalaceIds.length, 2);
      assert.equal(audit.selfReflectedOppositeFunctionPalaceIds.length, 4);
    } else {
      // Ty/Ngo (1,7), Suu/Mui (2,8), Mao/Dau (4,10), Thin/Tuat (5,11) = 2 VCD
      assert.equal(audit.totalVcdPalaceCount, 2, `${w.witnessId}: 8 intermediate orbits must have 2 VCD`);
      assert.equal(audit.twoVcdInTriadFunctionPalaceIds.length, 0);
      assert.equal(audit.selfReflectedOppositeFunctionPalaceIds.length, 2);
    }

    // Bac Si + Thai Tue 12-branch bijections => minAuxAnyPalace >= 2 => R_LITERAL = OCCUPIED everywhere
    assert.equal(audit.auxiliaryBijectionAudit.bacSi12BranchBijection, true);
    assert.equal(audit.auxiliaryBijectionAudit.thaiTue12BranchBijection, true);
    assert.equal(audit.minAuxAnyPalace >= 2, true);
    assert.equal(audit.auxiliaryBijectionAudit.minAuxAtLeastTwo, true);
    assert.equal(audit.allPalacesRLiteralOccupied, true);
    assert.equal(audit.auxiliaryBijectionAudit.allPalacesRLiteralOccupied, true);

    const tuTucTrigger = audit.auxiliaryBijectionAudit.tuTucD5S1Trigger;
    assert.equal(tuTucTrigger.readings.R_LITERAL, 'OCCUPIED');
    const tuTucEntry = audit.palaces.find((p) => p.functionPalaceId === 'tu_tuc');
    if (tuTucEntry.isVcd) {
      assert.equal(tuTucTrigger.trigger, 'UNRESOLVED');
      assert.equal(tuTucTrigger.reason, 'D5_TRIGGER_READING_DISAGREES');
    } else {
      assert.equal(tuTucTrigger.trigger, 'NO_MATCH');
      assert.equal(tuTucTrigger.reason, 'MAIN_STAR_PRESENT');
    }
  }

  // Confirm all 12 Tu Vi branches (1..12) were exercised on real B3 engine charts
  assert.deepEqual([...seenTuViBranches].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});

test('Tam Khong Set A vs Set B exact partition and invalid brightnessTable / unknown option handling', () => {
  const baseChart = castSolarChart({ year: 1986, month: 4, day: 3, hour: 0, gender: 1 });

  // Menh@Mao(4) has TPTC = {Mao(4), Dau(10), Mui(8), Hoi(12)}.
  // First place Thien Khong outside TPTC at Suu(2) -> Set B must be false while Set A (Dia Khong@Hoi(12)) is true.
  const cfgChart = structuredClone(baseChart);
  for (const p of cfgChart.palaces) {
    p.isTuan = false;
    p.isTriet = false;
    p.stars = p.stars.filter((s) => s.starId !== 'dia_khong' && s.starId !== 'thien_khong');
  }
  const byB = new Map(cfgChart.palaces.map((p) => [p.branchId, p]));
  byB.get(4).isTuan = true;
  byB.get(10).isTriet = true;
  byB.get(12).stars.push({ starId: 'dia_khong', category: 'phu_tinh' });
  byB.get(2).stars.push({ starId: 'thien_khong', category: 'phu_tinh' });

  const rOutside = evaluateTrungChauVcdVirtualLayer(cfgChart, 'menh', { mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL' });
  assert.equal(rOutside.virtualComparison.schools.vn_tam_hop.menhVcdSpecialConfigs.tamKhongSetA_TuanTrietDiaKhong.all3InTptc, true);
  assert.equal(rOutside.virtualComparison.schools.vn_tam_hop.menhVcdSpecialConfigs.tamKhongSetB_TuanTrietThienKhong.all3InTptc, false);

  // Move Thien Khong into trine Mui(8) -> both Set A and Set B match 1-in-Menh + 2-in-aspect
  byB.get(2).stars = byB.get(2).stars.filter((s) => s.starId !== 'thien_khong');
  byB.get(8).stars.push({ starId: 'thien_khong', category: 'phu_tinh' });

  const r1 = evaluateTrungChauVcdVirtualLayer(cfgChart, 'menh', { mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL' });
  const mCfg1 = r1.virtualComparison.schools.vn_tam_hop.menhVcdSpecialConfigs;
  assert.equal(mCfg1.tamKhongSetA_TuanTrietDiaKhong.all3InTptc, true);
  assert.equal(mCfg1.tamKhongSetA_TuanTrietDiaKhong.oneInMenhTwoInAspect, true);
  assert.equal(mCfg1.tamKhongSetA_TuanTrietDiaKhong.all3InsideMenhCaution, false);
  assert.equal(mCfg1.tamKhongSetB_TuanTrietThienKhong.formulaV1Satisfied, true);
  assert.equal(mCfg1.tamKhongSetB_TuanTrietThienKhong.all3InTptc, true);
  assert.equal(mCfg1.tamKhongSetB_TuanTrietThienKhong.oneInMenhTwoInAspect, true);
  assert.equal(mCfg1.t1LiteralBothThienAndDiaKhongInTptc, true);

  // All 3 inside Menh caution check
  const all3MenhChart = structuredClone(cfgChart);
  const byB2 = new Map(all3MenhChart.palaces.map((p) => [p.branchId, p]));
  byB2.get(10).isTriet = false;
  byB2.get(12).stars = byB2.get(12).stars.filter((s) => s.starId !== 'dia_khong');
  byB2.get(4).isTriet = true;
  byB2.get(4).stars.push({ starId: 'dia_khong', category: 'phu_tinh' });
  const rAll3 = evaluateTrungChauVcdVirtualLayer(all3MenhChart, 'menh', { mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL' });
  assert.equal(
    rAll3.virtualComparison.schools.vn_tam_hop.menhVcdSpecialConfigs.tamKhongSetA_TuanTrietDiaKhong.all3InsideMenhCaution,
    true,
  );

  // Unsupported option key and invalid brightnessTable option fail closed
  const rUnknownOpt = evaluateTrungChauVcdVirtualLayer(baseChart, 'menh', {
    mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL',
    unrecognizedOption: 'abc',
  });
  assertGovernanceAndNonMutationLocks(rUnknownOpt);
  assert.equal(rUnknownOpt.status, 'BLOCKED');
  assert.equal(rUnknownOpt.errorCode, 'UNSUPPORTED_COMPARATOR_OPTION');

  const rBadBt = evaluateTrungChauVcdVirtualLayer(baseChart, 'menh', {
    mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL',
    brightnessTable: 'not_a_table',
  });
  assertGovernanceAndNonMutationLocks(rBadBt);
  assert.equal(rBadBt.status, 'NOT_EVALUABLE');
  assert.equal(rBadBt.errorCode, 'INVALID_BRIGHTNESS_TABLE_OPTION');
});

test('D5-S1 synthetic marker-only open reading vs literal empty reading stays fail-closed', () => {
  const ref001 = castSolarChart({ year: 1993, month: 3, day: 10, hour: 12, gender: 1 });
  const markerOnlyChart = structuredClone(ref001);
  const tt = markerOnlyChart.palaces.find((p) => p.functionId === 'tu_tuc');
  const menh = markerOnlyChart.palaces.find((p) => p.functionId === 'menh');
  menh.stars.push(...tt.stars.filter((s) => s.category === 'chinh_tinh'));
  tt.stars = [{ starId: 'tuan', category: getStarById('tuan').category }];

  const res = evaluateTrungChauVcdVirtualLayer(markerOnlyChart, 'tu_tuc', { mode: 'VIRTUAL_NAM_PHAI_TOAN_THU' });
  assertGovernanceAndNonMutationLocks(res);
  assert.equal(res.canonicalRuntimeStatus, 'UNRESOLVED_D5');
  assert.equal(res.b3D5Contract.trigger.trigger, 'UNRESOLVED');
  assert.equal(res.b3D5Contract.trigger.reason, 'D5_MARKER_READING_OPEN');
  assert.equal(res.b3D5Contract.trigger.readings.R_LITERAL, 'MARKER_ONLY_OPEN');
  assert.equal(res.virtualComparison.schools.nam_phai_quanshu.readings.R_LITERAL, 'MARKER_ONLY_OPEN');
  assert.deepEqual(res.virtualComparison.schools.nam_phai_quanshu.lookAtOppositeMainStarIds, []);
});

test('unknown mode, invalid functionPalaceId, and incomplete 14-major inventory fail closed', () => {
  const ref001 = castSolarChart({ year: 1993, month: 3, day: 10, hour: 12, gender: 1 });

  // Unknown comparator modes -> UNKNOWN_VCD_COMPARATOR_MODE
  for (const badMode of ['bogus_mode', 'all_four_schools', 'fail_closed_default', '', null, 42, true]) {
    const r = evaluateTrungChauVcdVirtualLayer(ref001, 'tai_bach', { mode: badMode });
    assertGovernanceAndNonMutationLocks(r);
    assert.equal(r.status, 'UNRESOLVED_UNKNOWN_MODE');
    assert.equal(r.errorCode, 'UNKNOWN_VCD_COMPARATOR_MODE');
    assert.ok(r.holds.includes('UNKNOWN_VCD_COMPARATOR_MODE'));
    assert.equal(r.canonicalRuntimeStatus, 'UNRESOLVED_D5');
    assert.equal(r.virtualComparison, null);
  }

  // Invalid functionPalaceId (including 'than' overlay, unknown strings, non-strings)
  for (const badPalace of ['invalid_palace', 'than', '', null, undefined, 1]) {
    const r = evaluateTrungChauVcdVirtualLayer(ref001, badPalace, { mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL' });
    assertGovernanceAndNonMutationLocks(r);
    assert.equal(r.status, 'NOT_EVALUABLE');
    assert.equal(r.errorCode, 'INVALID_FUNCTION_PALACE_ID');
    assert.ok(r.holds.includes('INVALID_FUNCTION_PALACE_ID'));
    assert.equal(r.canonicalRuntimeStatus, 'NOT_EVALUABLE');
    assert.equal(r.virtualComparison, null);
  }

  // Incomplete 14-major inventory: missing tu_vi (13 majors)
  const missingMajorChart = structuredClone(ref001);
  for (const p of missingMajorChart.palaces) {
    p.stars = p.stars.filter((s) => s.starId !== 'tu_vi');
  }
  const rMissing = evaluateTrungChauVcdVirtualLayer(missingMajorChart, 'tai_bach', { mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL' });
  assertGovernanceAndNonMutationLocks(rMissing);
  assert.equal(rMissing.status, 'NOT_EVALUABLE');
  assert.equal(rMissing.errorCode, 'INCOMPLETE_MAIN_STAR_INVENTORY');
  assert.ok(rMissing.holds.includes('INCOMPLETE_MAIN_STAR_INVENTORY'));
  assert.deepEqual(rMissing.mainStarInventory.missing, ['tu_vi']);
  assert.equal(rMissing.virtualComparison, null);

  const auditMissing = compareAll12PalacesVcdVirtual(missingMajorChart);
  assertGovernanceAndNonMutationLocks(auditMissing);
  assert.equal(auditMissing.status, 'NOT_EVALUABLE');
  assert.equal(auditMissing.errorCode, 'INCOMPLETE_MAIN_STAR_INVENTORY');
  assert.deepEqual(auditMissing.palaces, []);

  // Duplicate major star (15 majors)
  const dupMajorChart = structuredClone(ref001);
  dupMajorChart.palaces[0].stars.push({ starId: 'tu_vi', category: 'chinh_tinh' });
  const rDup = evaluateTrungChauVcdVirtualLayer(dupMajorChart, 'tai_bach', { mode: 'VIRTUAL_TRUNG_CHAU_VUONG_DINH_CHI' });
  assert.equal(rDup.status, 'NOT_EVALUABLE');
  assert.equal(rDup.errorCode, 'INCOMPLETE_MAIN_STAR_INVENTORY');
  assert.deepEqual(rDup.mainStarInventory.duplicated, ['tu_vi']);

  // Mismatched star category or unknown star in palace
  const corruptStarChart = structuredClone(ref001);
  corruptStarChart.palaces[0].stars.push({ starId: 'not_in_catalog', category: 'phu_tinh' });
  const rCorrupt = evaluateTrungChauVcdVirtualLayer(corruptStarChart, 'tai_bach');
  assert.equal(rCorrupt.status, 'NOT_EVALUABLE');
  assert.equal(rCorrupt.errorCode, 'CORRUPT_PALACE_OR_STAR_FACTS');

  // Truncated 11-palace chart
  const elevenPalaceChart = { ...structuredClone(ref001), palaces: structuredClone(ref001.palaces.slice(0, 11)) };
  const rEleven = evaluateTrungChauVcdVirtualLayer(elevenPalaceChart, 'menh');
  assert.equal(rEleven.status, 'NOT_EVALUABLE');
  assert.equal(rEleven.errorCode, 'INCOMPLETE_MAIN_STAR_INVENTORY');
});

test('authority-spoofing flags are strictly rejected on options and chart without minting borrowing or occupancy', () => {
  const ref001 = castSolarChart({ year: 1993, month: 3, day: 10, hour: 12, gender: 1 });

  const spoofPayloads = [
    { d5Adopted: true, allowOccupancyMutation: true, approved: true },
    { mode: 'VIRTUAL_TRUNG_CHAU_VUONG_DINH_CHI', d5Adopted: true, allowOccupancyMutation: true, approved: true },
    { mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL', d3TuHoaActive: true, d7TemporalAdopted: true },
    { mode: 'DEFAULT_FAIL_CLOSED_D5', publication: 'RELEASED', interpretationAllowed: true },
    { mode: 'VIRTUAL_NAM_PHAI_TOAN_THU', geometryGrantsBorrowing: true, borrowedStarsMutateOccupancy: true },
    { capability: { adopted: true } },
  ];

  for (const spoofOpts of spoofPayloads) {
    const vcdRes = evaluateTrungChauVcdVirtualLayer(ref001, 'tai_bach', spoofOpts);
    assertGovernanceAndNonMutationLocks(vcdRes);
    assert.equal(vcdRes.status, 'BLOCKED');
    assert.equal(vcdRes.errorCode, 'AUTHORITY_SPOOFING_REJECTED');
    assert.equal(vcdRes.authoritySpoofingRejected, true);
    assert.ok(vcdRes.holds.includes('AUTHORITY_SPOOFING_REJECTED'));
    assert.equal(vcdRes.canonicalRuntimeStatus, 'UNRESOLVED_D5');
    assert.equal(vcdRes.virtualComparison, null);

    const occRes = evaluateTrungChauVcdVirtualLayer(ref001, 'menh', spoofOpts);
    assertGovernanceAndNonMutationLocks(occRes);
    assert.equal(occRes.status, 'BLOCKED');
    assert.equal(occRes.errorCode, 'AUTHORITY_SPOOFING_REJECTED');
    assert.equal(occRes.canonicalRuntimeStatus, 'OCCUPIED_NOT_VCD');
    assert.equal(occRes.virtualComparison, null);

    const auditRes = compareAll12PalacesVcdVirtual(ref001, spoofOpts);
    assertGovernanceAndNonMutationLocks(auditRes);
    assert.equal(auditRes.status, 'BLOCKED');
    assert.equal(auditRes.errorCode, 'AUTHORITY_SPOOFING_REJECTED');
    assert.deepEqual(auditRes.palaces, []);
  }

  // Spoofing smuggled directly onto the chart object is also rejected
  const spoofedChart = { ...structuredClone(ref001), d5Adopted: true, approved: true };
  const chartSpoofRes = evaluateTrungChauVcdVirtualLayer(spoofedChart, 'tai_bach', {
    mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL',
  });
  assertGovernanceAndNonMutationLocks(chartSpoofRes);
  assert.equal(chartSpoofRes.status, 'BLOCKED');
  assert.equal(chartSpoofRes.errorCode, 'AUTHORITY_SPOOFING_REJECTED');
  assert.equal(chartSpoofRes.authoritySpoofingRejected, true);
});

test('hostile inputs (Proxies, throwing getters, cycles, deep nesting, prototype pollution) fail closed with zero trap invocations', () => {
  const ref001 = castSolarChart({ year: 1993, month: 3, day: 10, hour: 12, gender: 1 });
  let trapCount = 0;

  const throwingGetterChart = Object.defineProperty({ ...structuredClone(ref001) }, 'palaces', {
    enumerable: true,
    get() {
      trapCount += 1;
      throw new Error('getter must never run');
    },
  });

  const proxyChart = new Proxy(structuredClone(ref001), {
    get() {
      trapCount += 1;
      throw new Error('proxy get trap must never run');
    },
    ownKeys() {
      trapCount += 1;
      throw new Error('proxy ownKeys trap must never run');
    },
  });

  const cyclicChart = structuredClone(ref001);
  cyclicChart.self = cyclicChart;

  let deepObj = { leaf: 1 };
  for (let i = 0; i < 30; i += 1) deepObj = { nested: deepObj };

  const protoPolluted = JSON.parse('{"__proto__":{"polluted":true}}');
  const ctorPolluted = JSON.parse('{"constructor":{"prototype":{"polluted":true}}}');
  const sparsePalacesChart = { palaces: Array(12) };

  for (const hostileChart of [
    null,
    undefined,
    'not_an_object',
    [],
    throwingGetterChart,
    proxyChart,
    cyclicChart,
    deepObj,
    protoPolluted,
    ctorPolluted,
    sparsePalacesChart,
  ]) {
    const r = evaluateTrungChauVcdVirtualLayer(hostileChart, PALACE_FUNCTION_ORDER[0], {
      mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL',
    });
    assertGovernanceAndNonMutationLocks(r);
    assert.equal(r.status, 'NOT_EVALUABLE');
    assert.equal(r.virtualComparison, null);

    const audit = compareAll12PalacesVcdVirtual(hostileChart);
    assertGovernanceAndNonMutationLocks(audit);
    assert.equal(audit.status, 'NOT_EVALUABLE');
    assert.deepEqual(audit.palaces, []);
  }

  const throwingGetterOpts = Object.defineProperty({}, 'mode', {
    enumerable: true,
    get() {
      trapCount += 1;
      throw new Error('options getter must never run');
    },
  });
  const proxyOpts = new Proxy({}, {
    get() {
      trapCount += 1;
      throw new Error('options proxy trap must never run');
    },
  });

  for (const hostileOpts of [null, 'bad', [], throwingGetterOpts, proxyOpts, protoPolluted]) {
    const r = evaluateTrungChauVcdVirtualLayer(ref001, 'tai_bach', hostileOpts);
    assertGovernanceAndNonMutationLocks(r);
    assert.equal(r.status, 'NOT_EVALUABLE');
    assert.equal(r.errorCode, 'INVALID_COMPARATOR_OPTIONS');

    const audit = compareAll12PalacesVcdVirtual(ref001, hostileOpts);
    assertGovernanceAndNonMutationLocks(audit);
    assert.equal(audit.status, 'NOT_EVALUABLE');
    assert.equal(audit.errorCode, 'INVALID_COMPARATOR_OPTIONS');
  }

  assert.equal(trapCount, 0, 'Zero caller getters or Proxy traps may be invoked');
  assert.equal(({}).polluted, undefined, 'Object.prototype must remain clean');
});
