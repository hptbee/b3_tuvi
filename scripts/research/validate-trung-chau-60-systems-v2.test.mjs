import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MATRIX_JSON_PATH,
  PACKAGE_DIR,
  README_MD_PATH,
  SYSTEMS_JSON_PATH,
  evaluateInertVcdComparator,
  findForbiddenEvaluativeFields,
  validateReadmeLinks,
  validateTrungChauV2Data,
  validateTrungChauV2Package,
} from './validate-trung-chau-60-systems-v2.mjs';
import { calculateTuVi } from '../../backend/src/engine/tuviRules.mjs';
import { solarToLunar } from '../../backend/src/engine/lunar.js';
import { hourBranchIndex } from '../../backend/src/engine/hourBranch.js';
import { normalizeChart } from '../../backend/src/engine/normalizeChart.js';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));

function loadLivePackage() {
  return {
    systemsDoc: JSON.parse(fs.readFileSync(path.join(REPO_ROOT, SYSTEMS_JSON_PATH), 'utf8')),
    matrixDoc: JSON.parse(fs.readFileSync(path.join(REPO_ROOT, MATRIX_JSON_PATH), 'utf8')),
    readmeText: fs.readFileSync(path.join(REPO_ROOT, README_MD_PATH), 'utf8'),
  };
}

function castNormalized(input) {
  const lunar = solarToLunar(input.day, input.month, input.year);
  const hIdx = hourBranchIndex(input.hour);
  const raw = calculateTuVi(lunar.canIndex, lunar.chiIndex, lunar.lunarDay, lunar.lunarMonth, hIdx, input.gender, lunar.isLeapMonth);
  return normalizeChart({ tuviInfo: raw, lunarInfo: lunar, input });
}

test('positive clean-checkout validation passes in < 2s with exact 60 systems, SYS_55 vacuum, 12 axes, and 518,400 D-5 counts', () => {
  const t0 = performance.now();
  const result = validateTrungChauV2Package(REPO_ROOT);
  const elapsedMs = performance.now() - t0;

  assert.equal(result.valid, true, `Expected clean checkout pass, got errors: ${result.errors.join('; ')}`);
  assert.ok(elapsedMs < 2000, `Expected validator runtime < 2000ms, got ${Math.round(elapsedMs)}ms`);
  assert.equal(result.summary.sourceAuthentication, 'UNRESOLVED');
  assert.equal(result.summary.rights, 'UNRESOLVED');
  assert.equal(result.summary.editorialRelease, 'WITHHELD');
  assert.equal(result.summary.expertVerified, false);
  assert.equal(result.summary.schoolProfileIsolation, 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI');
  assert.equal(result.summary.sixtyStarSystems, 60);
  assert.equal(result.summary.twelveVcdAxes, 12);
  assert.equal(result.summary.sys55UniquePreBorrowVacuumVerified, true);
  assert.equal(result.summary.chartWitnesses, 18);
  assert.equal(result.summary.lucVuongAxes, 12);
  assert.equal(result.summary.stateMachineStates, 6);
  assert.equal(result.summary.sexagenaryTotalStates, 518400);
  assert.equal(result.summary.d5RLiteralEmptyCount, 0);
  assert.equal(result.summary.d5RSectionEmptyCount, 17241);
  assert.equal(result.summary.comparatorTestVectors, 10);
  assert.equal(result.summary.verifiedLineAnchors, 56);
});

test('rejects promoted governance flags, denied activation booleans, and spoiled README locks', () => {
  for (const [field, spoofed] of [
    ['sourceAuthentication', 'AUTHENTICATED'],
    ['rights', 'CLEARED'],
    ['editorialRelease', 'RELEASED'],
    ['expertVerified', true],
    ['schoolProfileIsolation', 'DEFAULT_SCHOOL_ACTIVE'],
  ]) {
    const base1 = loadLivePackage();
    base1.systemsDoc[field] = spoofed;
    const res1 = validateTrungChauV2Data({ ...base1, repoRoot: REPO_ROOT, checkLiveRepo: false });
    assert.equal(res1.valid, false);
    assert.ok(res1.errors.some((e) => e.includes(field)), `Expected ${field} rejection`);

    const base2 = loadLivePackage();
    base2.matrixDoc.governance[field] = spoofed;
    const res2 = validateTrungChauV2Data({ ...base2, repoRoot: REPO_ROOT, checkLiveRepo: false });
    assert.equal(res2.valid, false);
    assert.ok(res2.errors.some((e) => e.includes(field)), `Expected governance.${field} rejection`);
  }

  const deniedBool = loadLivePackage();
  deniedBool.matrixDoc.thanhPhaBienCuuGiaiStateMachine.runtimeActivated = true;
  assert.ok(
    validateTrungChauV2Data({ ...deniedBool, repoRoot: REPO_ROOT, checkLiveRepo: false })
      .errors.some((e) => e.includes('denied true governance/activation flag "runtimeActivated"'))
  );

  const badReadme = loadLivePackage();
  badReadme.readmeText = badReadme.readmeText.replaceAll('WITHHELD', 'PUBLISHED');
  assert.ok(
    validateTrungChauV2Data({ ...badReadme, repoRoot: REPO_ROOT, checkLiveRepo: false })
      .errors.some((e) => e.includes('must explicitly declare WITHHELD'))
  );
});

test('rejects mutated SYS_01..60 / SYS_55 pre/post-borrow TPTC vectors, VCD axes, and B3 chart witnesses', () => {
  const mutSys01 = loadLivePackage();
  mutSys01.systemsDoc.sixtyStarSystems[0].poleA.tptcPreBorrow = 'host=tu_vi|opp=VCD|p4=thien_phu|m4=vu_khuc';
  assert.ok(validateTrungChauV2Data({ ...mutSys01, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('SYS_01_tu_vi_子午.poleA.tptcPreBorrow mismatch')));

  const mutSys55 = loadLivePackage();
  const sys55 = mutSys55.systemsDoc.sixtyStarSystems.find((s) => s.systemId === 'SYS_55_thai_duong_cu_mon_寅申');
  sys55.poleA.tptcPostBorrow = 'host=thai_duong+cu_mon|opp=VCD|p4=VCD|m4=VCD';
  assert.ok(validateTrungChauV2Data({ ...mutSys55, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('SYS_55_thai_duong_cu_mon_寅申.poleA.tptcPostBorrow mismatch')));

  const mutVacuumId = loadLivePackage();
  mutVacuumId.systemsDoc.orbitAndTopologyProofs.sys55UniquePreBorrowVacuumProof.uniqueVacuumSystemId = 'SYS_01_tu_vi_子午';
  assert.ok(validateTrungChauV2Data({ ...mutVacuumId, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('SYS_55 unique 3/3 external-empty TPTC vacuum proof failed')));

  const mutOrbit6SelfRef = loadLivePackage();
  mutOrbit6SelfRef.systemsDoc.orbitAndTopologyProofs.sys55UniquePreBorrowVacuumProof.orbit6SelfReflectedSystems = [
    'SYS_53_thai_am_thien_dong_子午',
    'SYS_55_thai_duong_cu_mon_寅申',
    'SYS_58_thien_co_thien_luong_辰戌',
  ];
  assert.ok(validateTrungChauV2Data({ ...mutOrbit6SelfRef, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Orbit-6 self-reflected systems')));

  const mutOrbit6ExtEmpty = loadLivePackage();
  mutOrbit6ExtEmpty.systemsDoc.orbitAndTopologyProofs.sys55UniquePreBorrowVacuumProof.orbit6SelfReflectedExtEmptyBySystem.SYS_54_tham_lang_vu_khuc_丑未 = 2;
  assert.ok(validateTrungChauV2Data({ ...mutOrbit6ExtEmpty, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Orbit-6 self-reflected systems')));

  const mutSysCount = loadLivePackage();
  mutSysCount.systemsDoc.sixtyStarSystems.pop();
  assert.ok(validateTrungChauV2Data({ ...mutSysCount, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Expected 60 star systems')));

  const mutVcdCount = loadLivePackage();
  mutVcdCount.systemsDoc.twelveVcdAxes.pop();
  assert.ok(validateTrungChauV2Data({ ...mutVcdCount, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Expected 12 VCD axes')));

  const mutWitness = loadLivePackage();
  mutWitness.systemsDoc.verifiedChartWitnesses[0].expectedChart = 'cuc=2|tuVi=2:Sửu|menh=1:VCD|vcd=1';
  assert.ok(validateTrungChauV2Data({ ...mutWitness, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Live B3 engine witness mismatch')));
});

test('rejects mutated D-5 R_LITERAL, R_SECTION, 518,400 VCD counts, and tampered evaluateInertVcdComparator behavior', () => {
  const mutRLiteral = loadLivePackage();
  mutRLiteral.matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix.sexagenary518400Distribution.tuTucD5S1TriggerProof.rLiteralEmptyFullEngineRoster = 1;
  assert.ok(validateTrungChauV2Data({ ...mutRLiteral, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('D5-S1 tu_tuc R_LITERAL=0 / R_SECTION=17,241 bitmask proof mismatch')));

  const mutRSection = loadLivePackage();
  mutRSection.matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix.sexagenary518400Distribution.tuTucD5S1TriggerProof.rSectionEmptyTotal = 17240;
  assert.ok(validateTrungChauV2Data({ ...mutRSection, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('D5-S1 tu_tuc R_LITERAL=0 / R_SECTION=17,241 bitmask proof mismatch')));

  const mutZeroVcd = loadLivePackage();
  mutZeroVcd.matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix.sexagenary518400Distribution.chartVcdCountDistribution.zeroVcdChartsDanOrThanOrbits = 89855;
  assert.ok(validateTrungChauV2Data({ ...mutZeroVcd, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('518,400 chartVcdCountDistribution mismatch')));

  const mutPalaceVcd = loadLivePackage();
  mutPalaceVcd.matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix.sexagenary518400Distribution.twelveFunctionalPalacesSummary[0].twoVcdInTriadCount = 14401;
  assert.ok(validateTrungChauV2Data({ ...mutPalaceVcd, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('twelveFunctionalPalacesSummary uniform')));

  const mutTamKhongExact1 = loadLivePackage();
  mutTamKhongExact1.matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix.sexagenary518400Distribution.vnTamHopVcdConfigurations518400.menhVcdTuanTrietBreakdown.tuanTrietDiaKhong_all3InTPTC_exact1InMenh = 7324;
  assert.ok(validateTrungChauV2Data({ ...mutTamKhongExact1, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('menhVcdTuanTrietBreakdown.tuanTrietDiaKhong_all3InTPTC_exact1InMenh mismatch')));

  const mutTaiBreak = loadLivePackage();
  mutTaiBreak.matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix.sexagenary518400Distribution.vnTamHopVcdConfigurations518400.taiBachVcdTuanTrietBreakdown.tuanOnly = 0;
  assert.ok(validateTrungChauV2Data({ ...mutTaiBreak, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('taiBachVcdTuanTrietBreakdown.tuanOnly mismatch')));

  const mutAllSlotsBreak = loadLivePackage();
  mutAllSlotsBreak.matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix.sexagenary518400Distribution.vnTamHopVcdConfigurations518400.allVcdPalaceSlotsTuanTrietBreakdown.bothTuanTriet = 0;
  assert.ok(validateTrungChauV2Data({ ...mutAllSlotsBreak, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('allVcdPalaceSlotsTuanTrietBreakdown.bothTuanTriet mismatch')));

  const mutSeatGrades = loadLivePackage();
  mutSeatGrades.matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix.sexagenary518400Distribution.twentyFourVcdSeats.seats[0].gradesOppVsEmp = 'tampered';
  assert.ok(validateTrungChauV2Data({ ...mutSeatGrades, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('24-seat gradesOppVsEmp mismatch')));

  const mutSeatTriad = loadLivePackage();
  mutSeatTriad.matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix.sexagenary518400Distribution.twentyFourVcdSeats.seats[0].isTwoVcdInSameTriad = true;
  assert.ok(validateTrungChauV2Data({ ...mutSeatTriad, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('24-seat structural/triad mismatch')));

  const mutVector = loadLivePackage();
  mutVector.matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix.inertVcdComparatorSpec.testVectors[0].expectedBorrowedMainStarIdsCount = 2;
  assert.ok(validateTrungChauV2Data({ ...mutVector, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Comparator testVector mismatch')));

  // Direct unit checks on evaluateInertVcdComparator fail-closed contract, occupied facing VCD, & exact-1 Tam Khong
  const ref001 = castNormalized({ year: 1993, month: 3, day: 10, hour: 12, gender: 1 });
  const beforeJson = JSON.stringify(ref001);
  const defRes = evaluateInertVcdComparator(ref001, 'tai_bach');
  assert.equal(defRes.status, 'UNRESOLVED_D5');
  assert.equal(defRes.editorialRelease, 'WITHHELD');
  assert.deepEqual(defRes.borrowedMainStarIds, []);
  assert.deepEqual(defRes.borrowedUnitIds, []);
  assert.equal(JSON.stringify(ref001), beforeJson, 'Comparator must never mutate input chart');
  assert.equal(evaluateInertVcdComparator(ref001, 'tai_bach', { mode: 'activate_runtime' }).status, 'UNRESOLVED_UNKNOWN_MODE');
  assert.equal(evaluateInertVcdComparator(ref001, 'nonexistent_palace').status, 'UNRESOLVED_INVALID_PALACE');

  const sys55Chart = castNormalized({ year: 1984, month: 1, day: 10, hour: 22, gender: 1 });
  const sys55Res = evaluateInertVcdComparator(sys55Chart, 'menh', { mode: 'all_four_schools' });
  assert.equal(sys55Res.status, 'MAIN_OCCUPIED_WITH_INERT_COMPARATORS');
  assert.equal(sys55Res.chartFacts.isVcd, false);
  assert.deepEqual(sys55Res.chartFacts.oppositeMainStars, []);
  const tcStep2 = sys55Res.comparators.trung_chau.step2TamPhuongTuChinhAfterStep1;
  assert.equal(tcStep2.oppositeSeat.source, 'VCD_EMPTY_BORROWED_STEP1_SELF_REFLECTION');
  assert.deepEqual(tcStep2.oppositeSeat.rawOccupyingMainStarIds, []);
  assert.equal(tcStep2.trine1Seat.source, 'BORROWED_STEP1_CASCADE');
  assert.equal(tcStep2.trine2Seat.source, 'BORROWED_STEP1_CASCADE');

  const nntmChart = castNormalized({ year: 1990, month: 3, day: 3, hour: 16, gender: 1 });
  const nntmMenh = structuredClone(nntmChart);
  const menhP = nntmMenh.palaces.find((p) => p.functionId === 'menh');
  menhP.isTuan = true;
  menhP.isTriet = true;
  const twoInMenhRes = evaluateInertVcdComparator(nntmMenh, 'menh', { mode: 'vn_tam_hop' });
  const setA = twoInMenhRes.comparators.vn_tam_hop.menhVcdSpecialConfigs.tamKhongSetA_TuanTrietDiaKhong;
  assert.equal(setA.oneInMenhTwoInAspect, false, '2-in-Menh must NOT report oneInMenhTwoInAspect === true');
  assert.equal(setA.twoInMenhOneInAspect, setA.all3InTptc);
});

test('rejects tampered spanLfSha256, unsafe path traversal, invalid claimClass, and broken state-machine anchor refs', () => {
  const badSpan = loadLivePackage();
  badSpan.matrixDoc.witnessLineAnchors[0].spanLfSha256 = '0'.repeat(64);
  assert.ok(validateTrungChauV2Data({ ...badSpan, repoRoot: REPO_ROOT, checkLiveRepo: false }).errors.some((e) => e.includes('line-span SHA-256 or text mismatch')));

  const badPath = loadLivePackage();
  badPath.systemsDoc.inspectedRepoFiles[0].path = '../../outside.txt';
  assert.ok(validateTrungChauV2Data({ ...badPath, repoRoot: REPO_ROOT, checkLiveRepo: false }).errors.some((e) => e.includes('unsafe repo path')));

  const badClaim = loadLivePackage();
  badClaim.systemsDoc.sixtyStarSystems[0].claimClass = 'CANONICAL_AUTHENTICATED';
  assert.ok(validateTrungChauV2Data({ ...badClaim, repoRoot: REPO_ROOT, checkLiveRepo: false }).errors.some((e) => e.includes('invalid claimClass')));

  const badAnchorRef = loadLivePackage();
  badAnchorRef.matrixDoc.thanhPhaBienCuuGiaiStateMachine.breakerPredicates[0].witnessAnchors.push({ anchorId: 'NONEXISTENT_ANCHOR', quote: 'x' });
  assert.ok(validateTrungChauV2Data({ ...badAnchorRef, repoRoot: REPO_ROOT }).errors.some((e) => e.includes('Unknown witness anchor reference "NONEXISTENT_ANCHOR"')));
});

test('rejects all forbidden evaluative numeric keys and quarantined strings', () => {
  const badKeys = [
    'score', 'weight', 'confidence', 'rank', 'points', 'netPolarity',
    'percentage', 'ratio', 'strength', 'rating', 'probability', 'entryPoint', 'matchRate',
  ];
  for (const k of badKeys) {
    const base = loadLivePackage();
    base.systemsDoc.sixtyStarSystems[0][k] = 1;
    assert.ok(
      validateTrungChauV2Data({ ...base, repoRoot: REPO_ROOT, checkLiveRepo: false }).errors.some((e) => e.includes('Forbidden evaluative key')),
      `Expected rejection for key "${k}"`
    );
  }
  assert.deepEqual(findForbiddenEvaluativeFields({ checkpoint: 'ok', accurateCount: 60, systemIndex: 1 }), []);

  const quarantinedProbes = [
    'lib/' + 'nihai/data.ts',
    'docs/' + 'tianji-ziwei/notes.md',
    'CC ' + 'BY-NC-SA',
    'heming-' + 'knowledge.ts',
    'ni_' + 'quote',
    '心' + '一堂',
    'shi' + 'xingji',
    'qiankun' + 'youshu',
    'oura' + 'nic',
    'file:' + '///C:/local.md',
  ];
  for (const q of quarantinedProbes) {
    const base = loadLivePackage();
    base.matrixDoc.lucVuongDivergenceMatrix.axes[0].unresolvedOrGated.items.push(q);
    assert.ok(
      validateTrungChauV2Data({ ...base, repoRoot: REPO_ROOT, checkLiveRepo: false }).errors.some((e) => e.includes('quarantined source or prose reference')),
      `Expected quarantine rejection for probe`
    );
  }
});

test('rejects CRLF, trailing whitespace, missing EOF LF, file-scheme URIs, and broken relative links in README.md and JSON', () => {
  const header = 'UNRESOLVED WITHHELD ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI';
  assert.ok(validateReadmeLinks(`${header}\r\n[ok](sixty-star-systems-conditional-semantics.json)\r\n`, { repoRoot: REPO_ROOT }).some((e) => e.includes('must use LF')));
  assert.ok(validateReadmeLinks(`${header}  \n[ok](sixty-star-systems-conditional-semantics.json)\n`, { repoRoot: REPO_ROOT }).some((e) => e.includes('trailing whitespace')));
  assert.ok(validateReadmeLinks(`${header}\n[ok](sixty-star-systems-conditional-semantics.json)`, { repoRoot: REPO_ROOT }).some((e) => e.includes('single trailing LF')));
  assert.ok(validateReadmeLinks(`${header}\n[u](${'file:' + '///C:/x.md'})\n[ok](sixty-star-systems-conditional-semantics.json)\n`, { repoRoot: REPO_ROOT }).some((e) => e.includes('quarantined source')));
  assert.ok(validateReadmeLinks(`${header}\n[missing](../../../../docs/missing-target.md)\n`, { repoRoot: REPO_ROOT }).some((e) => e.includes('broken relative link')));
  assert.ok(validateReadmeLinks(`${header}\n[oob](../../../../backend/src/data/tuviRing.json#L9999)\n`, { repoRoot: REPO_ROOT }).some((e) => e.includes('line anchor out of range')));

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-trung-chau-v2-test-'));
  try {
    const tmpPkg = path.join(tmpRoot, PACKAGE_DIR);
    fs.mkdirSync(tmpPkg, { recursive: true });
    const rawSysCrlf = fs.readFileSync(path.join(REPO_ROOT, SYSTEMS_JSON_PATH), 'utf8').replace(/\n/g, '\r\n');
    const rawMat = fs.readFileSync(path.join(REPO_ROOT, MATRIX_JSON_PATH), 'utf8');
    fs.writeFileSync(path.join(tmpPkg, 'sixty-star-systems-conditional-semantics.json'), rawSysCrlf, 'utf8');
    fs.writeFileSync(path.join(tmpPkg, 'luc-vuong-comparison-and-d5-vcd-matrix.json'), rawMat, 'utf8');
    fs.writeFileSync(path.join(tmpPkg, 'README.md'), `${header}\n[ok](sixty-star-systems-conditional-semantics.json)\n`, 'utf8');
    const res = validateTrungChauV2Package(tmpRoot, { checkLiveRepo: false, checkDiskPaths: false });
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes('must use LF')));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
