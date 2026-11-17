import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CONDITIONS_JSON_PATH,
  MATRIX_JSON_PATH,
  PACKAGE_DIR,
  README_MD_PATH,
  findForbiddenEvaluativeFields,
  validateReadmeLinks,
  validateTrungChauData,
  validateTrungChauPackage,
} from './validate-trung-chau-research.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));

function loadLivePackage() {
  return {
    matrix: JSON.parse(fs.readFileSync(path.join(REPO_ROOT, MATRIX_JSON_PATH), 'utf8')),
    conditions: JSON.parse(fs.readFileSync(path.join(REPO_ROOT, CONDITIONS_JSON_PATH), 'utf8')),
    readmeText: fs.readFileSync(path.join(REPO_ROOT, README_MD_PATH), 'utf8'),
  };
}

test('positive clean-checkout validation passes with exact topology, 60 systems, SB_ZZ, and witness counts', () => {
  const result = validateTrungChauPackage(REPO_ROOT);
  assert.equal(result.valid, true, `Expected clean checkout pass, got errors: ${result.errors.join('; ')}`);
  assert.equal(result.summary.sourceAuthentication, 'UNRESOLVED');
  assert.equal(result.summary.rights, 'UNRESOLVED');
  assert.equal(result.summary.editorialRelease, 'WITHHELD');
  assert.equal(result.summary.schoolProfileIsolation, 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI');
  assert.equal(result.summary.orbits, 6);
  assert.equal(result.summary.charts, 12);
  assert.equal(result.summary.populatedSeats, 120);
  assert.equal(result.summary.soloSeats, 72);
  assert.equal(result.summary.dualSeats, 48);
  assert.equal(result.summary.vcdSeats, 24);
  assert.equal(result.summary.sixtyStarSystems, 60);
  assert.equal(result.summary.vcdBorrowPairs, 12);
  assert.equal(result.summary.sbZzMajorCells, 168);
  assert.equal(result.summary.sbZzVsSbQsExact, 105);
  assert.equal(result.summary.sbZzVsWqcExact, 106);
  assert.equal(result.summary.sbZzVsT1Exact, 58);
  assert.equal(result.summary.sbZzSupportingNonZeroStars, 44);
  assert.ok(result.summary.verifiedLineAnchors >= 15);
});

test('rejects promoted governance flags or missing isolation locks', () => {
  for (const [field, spoofed] of [
    ['sourceAuthentication', 'AUTHENTICATED'],
    ['rights', 'CLEARED'],
    ['editorialRelease', 'RELEASED'],
    ['schoolProfileIsolation', 'DEFAULT_SCHOOL_ACTIVE'],
  ]) {
    const base = loadLivePackage();
    base.matrix[field] = spoofed;
    const res1 = validateTrungChauData({ ...base, repoRoot: REPO_ROOT });
    assert.equal(res1.valid, false);
    assert.ok(res1.errors.some((e) => e.includes(field)), `Expected ${field} error`);

    const base2 = loadLivePackage();
    base2.conditions.governance[field] = spoofed;
    const res2 = validateTrungChauData({ ...base2, repoRoot: REPO_ROOT });
    assert.equal(res2.valid, false);
    assert.ok(res2.errors.some((e) => e.includes(`governance.${field}`)), `Expected governance.${field} error`);
  }

  const badReadme = loadLivePackage();
  badReadme.readmeText = badReadme.readmeText.replaceAll('WITHHELD', 'PUBLISHED');
  const resReadme = validateTrungChauData({ ...badReadme, repoRoot: REPO_ROOT });
  assert.equal(resReadme.valid, false);
  assert.ok(resReadme.errors.some((e) => e.includes('must explicitly declare WITHHELD')));
});

test('rejects mutated star-system counts, VCD counts, 150-state counts, and chart matrix', () => {
  const mutVcd = loadLivePackage();
  mutVcd.matrix.tuPhuTopology.globalCountsAcross12Charts144Palaces.totalVoChinhDieuSeats = 22;
  assert.ok(validateTrungChauData({ ...mutVcd, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('totalVoChinhDieuSeats mismatch')));

  const mutSystems = loadLivePackage();
  mutSystems.matrix.sixtyStarSystemsDerivation.sixtyStarSystems.pop();
  assert.ok(validateTrungChauData({ ...mutSystems, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Expected 60 star systems')));

  const mutVcdPairs = loadLivePackage();
  mutVcdPairs.matrix.sixtyStarSystemsDerivation.twelveVcdBorrowPairs.pop();
  assert.ok(validateTrungChauData({ ...mutVcdPairs, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Expected 12 VCD borrow pairs')));

  const mutReach = loadLivePackage();
  mutReach.matrix.tuPhuTopology.reachabilityAcross150CucDayStates.countsByTuViBranch0[0] = 8;
  assert.ok(validateTrungChauData({ ...mutReach, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('150 (cucId, day) reachability counts mismatch')));

  const mutChart = loadLivePackage();
  mutChart.matrix.tuPhuTopology.twelveChartsFullMatrix[0].palaces[0].starsVn = ['Thiên Cơ'];
  assert.ok(validateTrungChauData({ ...mutChart, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Committed twelveChartsFullMatrix mismatch')));

  const mutFlank = loadLivePackage();
  mutFlank.conditions.flankingFormationsComparison.hinhKyGiapAn.verifiedEngineExhaustiveCounts.natalKinhDuongPlusMajorHoaKyCount = 5;
  assert.ok(validateTrungChauData({ ...mutFlank, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Hình Kỵ Giáp Ấn exhaustive counts mismatch')));
});

test('rejects mutated SB_ZZ diff counts, cell grades, and supporting star overlaps', () => {
  const mutT1Diff = loadLivePackage();
  mutT1Diff.matrix.sbZzBrightnessAudit.majorStars168CellsSummary.vsB3StarStatusT1.polarityReversalCount = 10;
  assert.ok(validateTrungChauData({ ...mutT1Diff, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('vsB3StarStatusT1 diff counts mismatch')));

  const mutWqcExact = loadLivePackage();
  mutWqcExact.matrix.sbZzBrightnessAudit.majorStars168CellsSummary.vsWqcQingWs2.exactLabelMatchCount = 105;
  assert.ok(validateTrungChauData({ ...mutWqcExact, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('vsWqcQingWs2 diff counts mismatch')));

  const mutCell = loadLivePackage();
  mutCell.matrix.sbZzBrightnessAudit.majorCells168FullTable[0].sbZz = '庙';
  assert.ok(validateTrungChauData({ ...mutCell, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('vsSbQs diff counts mismatch')));

  const mutSup = loadLivePackage();
  mutSup.matrix.sbZzBrightnessAudit.supportingStarsAudit.vsSbQsDiffCellCount = 48;
  assert.ok(validateTrungChauData({ ...mutSup, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Supporting 44-star SB_ZZ vs SB_QS diff mismatch')));

  const mutSupbr = loadLivePackage();
  mutSupbr.matrix.sbZzBrightnessAudit.supportingStarsAudit.vsB3SupbrJ2Wave3Overlapping3SupportingStars[0].exactCellCount = 12;
  assert.ok(validateTrungChauData({ ...mutSupbr, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Supporting supbr-j2-wave3 overlap mismatch')));
});

test('rejects forbidden evaluative numeric keys while permitting safe structural identifiers', () => {
  for (const badKey of ['score', 'weight', 'points', 'confidence', 'rank', 'percentage', 'ratio', 'scores', 'weights', 'ranking', 'palaceScore', 'matchRatio']) {
    const base = loadLivePackage();
    base.matrix.sixtyStarSystemsDerivation.sixtyStarSystems[0][badKey] = 42;
    assert.ok(
      validateTrungChauData({ ...base, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Forbidden evaluative key')),
      `Expected rejection for key ${badKey}`
    );

    const base2 = loadLivePackage();
    base2.conditions.thanhPhaBienDoctrine[badKey] = 1;
    assert.ok(
      validateTrungChauData({ ...base2, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Forbidden evaluative key')),
      `Expected rejection for key ${badKey} in conditions`
    );
  }

  assert.deepEqual(findForbiddenEvaluativeFields({ systemIndex: 1, branchIndex0: 0, totalStates: 150 }), []);
});

test('rejects quarantined external prose references and Nam Phai override claims', () => {
  for (const quarantined of ['lib/nihai/data.ts', 'docs/tianji-ziwei/notes.md', 'ni_quote', 'shixingji.club', '心一堂', 'year-1960.jsonl.zst']) {
    const base = loadLivePackage();
    base.conditions.thanhPhaBienDoctrine.majorSystemThanhPhaBienRules[0].bienCach.push(quarantined);
    assert.ok(
      validateTrungChauData({ ...base, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('quarantined source or prose reference')),
      `Expected quarantine rejection for "${quarantined}"`
    );
  }

  for (const overrideClaim of ['override_nam_phai', 'replace_vn_tam_hop', 'adopted_in_default_profile']) {
    const base = loadLivePackage();
    base.matrix.governance.layer2CompatibilityBoundary.nonLeakageInvariants.push(overrideClaim);
    assert.ok(
      validateTrungChauData({ ...base, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Nam Phai override claim')),
      `Expected override rejection for "${overrideClaim}"`
    );
  }

  const adoptedVcd = loadLivePackage();
  adoptedVcd.matrix.layer2TrungChauVcdBorrow.status = 'ADOPTED_IN_B3';
  assert.ok(validateTrungChauData({ ...adoptedVcd, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('RESEARCH_COMPARATOR_ONLY_NOT_ADOPTED_IN_B3')));
});

test('rejects tampered line-span SHA-256 hashes, path traversal, invalid claimClass, and unknown starId', () => {
  const tamperedSpan = loadLivePackage();
  tamperedSpan.conditions.witnessLineAnchors[0].spanLfSha256 = '0'.repeat(64);
  assert.ok(validateTrungChauData({ ...tamperedSpan, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('line-span SHA-256 or text mismatch')));

  const traversal = loadLivePackage();
  traversal.matrix.inspectedRepoFiles[0].path = '../../outside.txt';
  assert.ok(validateTrungChauData({ ...traversal, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('unsafe repo path')));

  const badClaim = loadLivePackage();
  badClaim.matrix.sixtyStarSystemsDerivation.sixtyStarSystems[0].claimClass = 'CANONICAL_AUTHENTICATED';
  assert.ok(validateTrungChauData({ ...badClaim, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('invalid claimClass')));

  const badStar = loadLivePackage();
  badStar.matrix.sbZzBrightnessAudit.majorCells168FullTable[0].starId = 'unknown_star';
  assert.ok(validateTrungChauData({ ...badStar, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Unknown chinh_tinh starId')));
});

test('rejects CRLF, trailing whitespace, missing EOF LF, file:// URIs, and broken relative links in README.md', () => {
  const crlfReadme = 'UNRESOLVED WITHHELD ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI\r\n[ok](star-systems-and-vcd-matrix.json)\r\n';
  assert.ok(validateReadmeLinks(crlfReadme, { repoRoot: REPO_ROOT }).some((e) => e.includes('must use LF')));

  const trailingWs = 'UNRESOLVED WITHHELD ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI   \n[ok](star-systems-and-vcd-matrix.json)\n';
  assert.ok(validateReadmeLinks(trailingWs, { repoRoot: REPO_ROOT }).some((e) => e.includes('trailing whitespace')));

  const noTrailingLf = 'UNRESOLVED WITHHELD ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI\n[ok](star-systems-and-vcd-matrix.json)';
  assert.ok(validateReadmeLinks(noTrailingLf, { repoRoot: REPO_ROOT }).some((e) => e.includes('single trailing LF')));

  const fileUri = 'UNRESOLVED WITHHELD ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI\n[local](file:///C:/secret.md)\n[ok](star-systems-and-vcd-matrix.json)\n';
  assert.ok(validateReadmeLinks(fileUri, { repoRoot: REPO_ROOT }).some((e) => e.includes('file://')));

  const brokenLink = 'UNRESOLVED WITHHELD ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI\n[missing](../../../../docs/does-not-exist.md)\n';
  assert.ok(validateReadmeLinks(brokenLink, { repoRoot: REPO_ROOT }).some((e) => e.includes('broken relative link')));

  const outOfRangeLine = 'UNRESOLVED WITHHELD ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI\n[oob](../../../../backend/src/data/tuviRing.json#L9999)\n';
  assert.ok(validateReadmeLinks(outOfRangeLine, { repoRoot: REPO_ROOT }).some((e) => e.includes('line anchor out of range')));

  // Isolated temp repo check for CRLF inside JSON artifact
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-trung-chau-test-'));
  try {
    const tmpPkg = path.join(tmpRoot, PACKAGE_DIR);
    fs.mkdirSync(tmpPkg, { recursive: true });
    const rawMatrix = fs.readFileSync(path.join(REPO_ROOT, MATRIX_JSON_PATH), 'utf8').replace(/\n/g, '\r\n');
    const rawCond = fs.readFileSync(path.join(REPO_ROOT, CONDITIONS_JSON_PATH), 'utf8');
    const minimalReadme = 'UNRESOLVED WITHHELD ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI\n[matrix](star-systems-and-vcd-matrix.json)\n';
    fs.writeFileSync(path.join(tmpPkg, 'star-systems-and-vcd-matrix.json'), rawMatrix, 'utf8');
    fs.writeFileSync(path.join(tmpPkg, 'thanh-pha-bien-conditions.json'), rawCond, 'utf8');
    fs.writeFileSync(path.join(tmpPkg, 'README.md'), minimalReadme, 'utf8');
    const res = validateTrungChauPackage(tmpRoot, { checkLiveRepo: false });
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes('must use LF')));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
