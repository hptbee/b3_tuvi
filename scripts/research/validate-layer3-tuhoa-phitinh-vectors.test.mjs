import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  TUHOA_VECTORS_PATH,
  THREE_PLATE_VECTORS_PATH,
  README_PATH,
  V3_RELEASE_REL_PATH,
  FORBIDDEN_EVAL_TOKENS,
  checkFileCleanliness,
  loadLiveB3Runtime,
  matchesExpectedTemporalEvaluationId,
  recomputeNatalTuHoaSensitivity,
  validateReadmeContent,
  validateLayer3TuHoaPhiTinhVectors,
} from './validate-layer3-tuhoa-phitinh-vectors.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const loadTuHoaVectors = () => JSON.parse(readText(TUHOA_VECTORS_PATH));
const loadThreePlateVectors = () => JSON.parse(readText(THREE_PLATE_VECTORS_PATH));
const loadV3Release = () => JSON.parse(readText(V3_RELEASE_REL_PATH));
const loadReadme = () => readText(README_PATH);

test('clean-checkout validation passes all 40 Tu Hoa cells, 120 Lai Nhan states, 960 Phi Hoa edges, 8 V3 Canh:hoa_ky units, and 14 TC3P vectors', async () => {
  const result = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT });
  assert.equal(result.valid, true, `Expected clean pass, got errors: ${result.errors.join('; ')}`);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.summary, {
    packageId: 'layer3-tuhoa-phitinh-test-vectors-v2',
    baselineCommit: 'a5fada80d1b47e08e5a7457b9a7d6be8e33381b8',
    tuHoaCellsVerified: 40,
    v3CanhHoaKySensitiveReleasedUnits: 8,
    m3D3UnitsVerified: 67,
    laiNhanStatesVerified: 120,
    phiHoaEdgesVerified: 960,
    negativeFixturesVerified: 8,
    partADaiVanChartsVerified: 9,
    partBTieuVanViewsVerified: 20,
    tc3pGoldenVectorsVerified: 14,
    readmeLinksChecked: result.summary.readmeLinksChecked,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    editorialRelease: 'WITHHELD',
    temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
    expertVerified: false,
    runtimeActivated: false,
    proseAllowed: false,
  });
  assert.ok(result.summary.readmeLinksChecked >= 12);
});

test('rejects promoted governance flags or temporalActivation !== INERT_RESEARCH_SPEC_ONLY', async () => {
  const badTemporal = loadTuHoaVectors();
  badTemporal.temporalActivation = 'ACTIVE_RUNTIME';
  const r1 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: badTemporal });
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.includes('temporalActivation')));

  const badNestedRelease = loadThreePlateVectors();
  badNestedRelease.partC_trungChauThreePlateGoldenVectors.vectors[0].editorialRelease = 'RELEASED';
  const r2 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, threePlateData: badNestedRelease });
  assert.equal(r2.valid, false);
  assert.ok(r2.errors.some((e) => e.includes('editorialRelease must remain "WITHHELD"')));

  const badRuntimeFlag = loadTuHoaVectors();
  badRuntimeFlag.bacPhaiPhiTinhExecutableVectors.runtimeActivated = true;
  const r3 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: badRuntimeFlag });
  assert.equal(r3.valid, false);
  assert.ok(r3.errors.some((e) => e.includes('runtimeActivated must remain false')));

  const badProseFlag = loadThreePlateVectors();
  badProseFlag.proseAllowed = true;
  const r4 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, threePlateData: badProseFlag });
  assert.equal(r4.valid, false);
  assert.ok(r4.errors.some((e) => e.includes('proseAllowed')));
});

test('rejects tampered Lai Nhan Cung Tan/Nham collisions or forbidden Ty(1)/Suu(2) placement', async () => {
  const suuPlacement = loadTuHoaVectors();
  const tanEntry = suuPlacement.bacPhaiPhiTinhExecutableVectors.laiNhanUniquenessAndCollisionVectors.tenStemVectors.find(
    (x) => x.stemIndex === 7,
  );
  tanEntry.laiNhanBranchId = 2;
  const r1 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: suuPlacement });
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.includes('Ty(1) and Suu(2) are forbidden')));

  const hiddenNhamCollision = loadTuHoaVectors();
  const nhamEntry =
    hiddenNhamCollision.bacPhaiPhiTinhExecutableVectors.laiNhanUniquenessAndCollisionVectors.tenStemVectors.find(
      (x) => x.stemIndex === 8,
    );
  nhamEntry.naive12BranchHits = [3];
  const r2 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: hiddenNhamCollision });
  assert.equal(r2.valid, false);
  assert.ok(r2.errors.some((e) => e.includes('Nham naive12BranchHits must record collision [1, 3]')));
});

test('rejects tampered Ly Tam / Huong Tam counts, Phi Hoa digests, or Ky Chuyen Ky cycle results', async () => {
  const badHuongTam = loadTuHoaVectors();
  badHuongTam.bacPhaiPhiTinhExecutableVectors.phiHoaRealChartVectors[0].detectorsExpected.huongTamCount = 0;
  const r1 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: badHuongTam });
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.includes('detectors (Ly Tam / Huong Tam / Ky Chuyen Ky / Loc Tuy Ky Tau) mismatch')));

  const badCycle = loadTuHoaVectors();
  badCycle.bacPhaiPhiTinhExecutableVectors.phiHoaRealChartVectors[3].detectorsExpected.kyDistinctCycles = [[4, 8]];
  const r2 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: badCycle });
  assert.equal(r2.valid, false);
  assert.ok(r2.errors.some((e) => e.includes('dinh_1987 detectors')));

  const bad12Cycle = loadTuHoaVectors();
  bad12Cycle.bacPhaiPhiTinhExecutableVectors.subModeAndDisputeIsolationVectors.kyChuyenKyCycleTerminationVectors.synthetic12CycleHopCount = 11;
  const r3 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: bad12Cycle });
  assert.equal(r3.valid, false);
  assert.ok(r3.errors.some((e) => e.includes('kyChuyenKyCycleTerminationVectors')));

  const badLocTuy = loadTuHoaVectors();
  badLocTuy.bacPhaiPhiTinhExecutableVectors.phiHoaRealChartVectors[0].detectorsExpected.locTuyKyTauHighlights = [];
  const r4 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: badLocTuy });
  assert.equal(r4.valid, false);
  assert.ok(r4.errors.some((e) => e.includes('Loc Tuy Ky Tau')));
});

test('rejects empty formationsV3 tuHoaBlockedDefinitionIds, scalar comparativeCarriers, or tampered v3-release.v1.json Canh:hoa_ky count', async () => {
  const emptyFormations = loadTuHoaVectors();
  emptyFormations.natalTuHoaEightProfileAudit.crossLayerSensitivity.formationsV3Audit.tuHoaBlockedDefinitionIds = [];
  const rForm = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: emptyFormations });
  assert.equal(rForm.valid, false);
  assert.ok(rForm.errors.some((e) => e.includes('formationsV3')));

  const scalarTc = loadTuHoaVectors();
  const nhamKhoa = scalarTc.natalTuHoaEightProfileAudit.fortyCellMatrix.find((c) => c.cellKey === 'Nhâm:hoa_khoa');
  nhamKhoa.comparativeCarriers.trungChauVdc = 'thien_phu';
  const rScalar = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: scalarTc });
  assert.equal(rScalar.valid, false);
  assert.ok(rScalar.errors.some((e) => e.includes('comparativeCarriers.trungChauVdc must be a non-empty array')));
  const mutatedV3 = loadV3Release();
  const targetCandId = `v3u-${Buffer.from('P2:pha_quan:dien_trach:1').toString('base64url')}`;
  const cand = mutatedV3.candidates.find((c) => c.candidateId === targetCandId);
  assert.ok(cand);
  cand.publication = 'withheld';

  const r1 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, v3ReleaseData: mutatedV3 });
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.includes('v3-release.v1.json Canh:hoa_ky sensitivity mismatch')));

  const mutatedArtifactCount = loadTuHoaVectors();
  mutatedArtifactCount.natalTuHoaEightProfileAudit.crossLayerSensitivity.v3ReleaseArtifact.canhHoaKySensitiveReleasedCount = 7;
  const r2 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: mutatedArtifactCount });
  assert.equal(r2.valid, false);
  assert.ok(r2.errors.some((e) => e.includes('v3-release.v1.json Canh:hoa_ky sensitivity mismatch')));
});

test('rejects tampered TC3P-* structural flags, evaluationId, or d7ConventionAdoption fail-closed assertions', async () => {
  const badTcFlag = loadThreePlateVectors();
  badTcFlag.partC_trungChauThreePlateGoldenVectors.vectors[5].inertThreePlateOverlay.structuralFlags.hinhKyGiapAnState =
    'DORMANT';
  const r1 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, threePlateData: badTcFlag });
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.includes('TC3P-06 live Trung Chau 3-plate')));

  const badD7Gate = loadThreePlateVectors();
  const tc11 = badD7Gate.partC_trungChauThreePlateGoldenVectors.vectors.find((v) => v.vectorId === 'TC3P-11');
  tc11.categoryAssertions.allNotAdopted = false;
  const r2 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, threePlateData: badD7Gate });
  assert.equal(r2.valid, false);
  assert.ok(r2.errors.some((e) => e.includes('TC3P-11 d7ConventionAdoption')));

  const badResolvedCount = loadThreePlateVectors();
  badResolvedCount.partC_trungChauThreePlateGoldenVectors.vectors[0].expectedB3TemporalEvaluation.resolvedLayersCount = 1;
  const r3 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, threePlateData: badResolvedCount });
  assert.equal(r3.valid, false);
  assert.ok(r3.errors.some((e) => e.includes('TC3P-01 live buildTemporalEvaluation')));

  const badK4 = loadThreePlateVectors();
  badK4.partA_daiVanAndTrangSinhVectors.chartVectors[0].k4Comparison.dv4DecadeStem = 'Giáp';
  const r4 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, threePlateData: badK4 });
  assert.equal(r4.valid, false);
  assert.ok(r4.errors.some((e) => e.includes('k4Comparison mismatch')));

  const badPartBLuu = loadThreePlateVectors();
  badPartBLuu.partB_tieuVanLuuThaiTueAndLuuTinhVectors.subjectVectors[0].views[0].t1AnnualLuuBranchIds.luuTangMon = 1;
  const r5 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, threePlateData: badPartBLuu });
  assert.equal(r5.valid, false);
  assert.ok(r5.errors.some((e) => e.includes('9 Luu Tinh mismatch')));

  const badTc08Clean = loadThreePlateVectors();
  const tc08 = badTc08Clean.partC_trungChauThreePlateGoldenVectors.vectors.find((v) => v.vectorId === 'TC3P-08');
  tc08.categoryAssertions.cleanControlState = 'ABSENT';
  const r6 = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, threePlateData: badTc08Clean });
  assert.equal(r6.valid, false);
  assert.ok(r6.errors.some((e) => e.includes('TC3P-08 Tai Am Giap An')));
});

test('rejects forbidden evaluative numeric keys, quarantined strings, and datedEventProblems violations', async () => {
  assert.equal(FORBIDDEN_EVAL_TOKENS.includes('score'), true);
  assert.equal(FORBIDDEN_EVAL_TOKENS.includes('netpolarity'), true);

  for (const forbiddenKey of ['score', 'weight', 'confidence', 'rank', 'points', 'netPolarity', 'hitRate', 'starStrength']) {
    const mutated = loadTuHoaVectors();
    mutated.natalTuHoaEightProfileAudit[forbiddenKey] = 1;
    const res = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: mutated });
    assert.equal(res.valid, false);
    assert.ok(
      res.errors.some((e) => e.includes(`Forbidden evaluative key "${forbiddenKey}"`)),
      `Expected rejection for ${forbiddenKey}`,
    );
  }

  const quarantinedProbes = [
    ['lib', '/ni', 'hai/x.ts'].join(''),
    ['docs', '/tianji', '-ziwei/a.md'].join(''),
    ['CC ', 'BY-NC', '-SA'].join(''),
    ['heming', '-knowledge', '.ts'].join(''),
    ['ni_', 'quote'].join(''),
    ['\u5fc3\u4e00', '\u5802'].join(''),
    ['shi', 'xingji'].join(''),
    ['qiankun', 'youshu'].join(''),
    ['oura', 'nic'].join(''),
  ];
  for (const probe of quarantinedProbes) {
    const mutated = loadTuHoaVectors();
    mutated.natalTuHoaEightProfileAudit.comparativeProfiles[0].witnessNote = probe;
    const res = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, tuhoaData: mutated });
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes('Quarantined pattern')), `Expected quarantine rejection for ${probe}`);
  }

  const badDated = loadThreePlateVectors();
  badDated.partC_trungChauThreePlateGoldenVectors.vectors[0].categoryAssertions.eventDate = '2026-06-01';
  const datedRes = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, threePlateData: badDated });
  assert.equal(datedRes.valid, false);
  assert.ok(datedRes.errors.some((e) => e.includes('datedEventProblems')));
});

test('rejects CRLF line endings, trailing whitespace, local file URIs, out-of-range line anchors, and broken README links', () => {
  const crlfErrs = [];
  checkFileCleanliness('{"ok":true}\r\n', 'sample.json', crlfErrs);
  assert.ok(crlfErrs.some((e) => e.includes('must use LF')));

  const wsErrs = [];
  checkFileCleanliness('{"ok":true}  \n', 'sample.json', wsErrs);
  assert.ok(wsErrs.some((e) => e.includes('trailing whitespace')));

  const baseReadme = loadReadme();
  const crlfReadme = validateReadmeContent(baseReadme.replaceAll('\n', '\r\n'), { repoRoot: REPO_ROOT });
  assert.ok(crlfReadme.errors.some((e) => e.includes('must use LF')));

  const brokenReadme = validateReadmeContent(`${baseReadme}[missing](./nonexistent-vector.json)\n`, {
    repoRoot: REPO_ROOT,
  });
  assert.ok(brokenReadme.errors.some((e) => e.includes('broken relative link')));

  const outOfRange = validateReadmeContent(
    `${baseReadme}[bad-anchor](../../../../backend/src/engine/constants.js#L1-L99999)\n`,
    { repoRoot: REPO_ROOT },
  );
  assert.ok(outOfRange.errors.some((e) => e.includes('line anchor out of range')));

  const fileUriProbe = `${baseReadme}[local](${['file:', '///C:/secret.md'].join('')})\n`;
  const fileUriRes = validateReadmeContent(fileUriProbe, { repoRoot: REPO_ROOT });
  assert.ok(fileUriRes.errors.some((e) => e.includes('Quarantined pattern "file-uri"')));
});

test('reconciles post-#740 V3 non-Canh:hoa_ky releases and post-#741 TEMPORAL_CONVENTIONS metadata while failing closed on tampered evaluationId', async () => {
  const rt = await loadLiveB3Runtime(REPO_ROOT);
  const tuhoaDoc = loadTuHoaVectors();
  const threePlateDoc = loadThreePlateVectors();

  const liveSens = recomputeNatalTuHoaSensitivity(REPO_ROOT, rt);
  const v3Art = tuhoaDoc.natalTuHoaEightProfileAudit.crossLayerSensitivity.v3ReleaseArtifact;
  assert.equal(liveSens.releasedCanhKyUnitIds.length, v3Art.canhHoaKySensitiveReleasedCount);
  assert.deepEqual(liveSens.releasedCanhKyUnitIds, v3Art.canhHoaKySensitiveReleasedUnitIds);
  assert.equal(liveSens.v3ReleasedCount + liveSens.v3WithheldCount, liveSens.v3TotalCandidates);
  assert.ok(liveSens.v3ReleasedCount >= v3Art.releasedCount);

  const sub0 = threePlateDoc.partB_tieuVanLuuThaiTueAndLuuTinhVectors.subjectVectors[0];
  const vw0 = sub0.views[0];
  const evalNatal = rt.prepareTemporalEvaluationNatal({
    input: sub0.input,
    chartDigest: sub0.chartDigest,
    profile: rt.LOCAL_PROFILE,
  });
  const ev = rt.buildTemporalEvaluation(evalNatal.handle, {
    schemaVersion: 'b3.temporal-evaluation-request/1',
    view: { date: vw0.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
    conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
  });
  assert.equal(matchesExpectedTemporalEvaluationId(ev, ev.evaluationId), true);
  assert.equal(matchesExpectedTemporalEvaluationId(ev, vw0.b3EvaluationId), true);
  assert.equal(
    matchesExpectedTemporalEvaluationId(
      ev,
      'temporal-evaluation:0000000000000000000000000000000000000000000000000000000000000000',
    ),
    false,
  );
  const tamperedEv = {
    ...ev,
    conventions: ev.conventions.map((c) =>
      c.id === 'DAI_VAN_CLASSICAL_QUANSHU' ? { ...c, adoption: 'OWNER_ADOPTED' } : c,
    ),
  };
  assert.equal(matchesExpectedTemporalEvaluationId(tamperedEv, vw0.b3EvaluationId), false);

  const badPartBEvalId = loadThreePlateVectors();
  badPartBEvalId.partB_tieuVanLuuThaiTueAndLuuTinhVectors.subjectVectors[0].views[0].b3EvaluationId =
    'temporal-evaluation:0000000000000000000000000000000000000000000000000000000000000000';
  const rPartB = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: REPO_ROOT, threePlateData: badPartBEvalId });
  assert.equal(rPartB.valid, false);
  assert.ok(rPartB.errors.some((e) => e.includes('evaluationId or datedEventProblems mismatch')));
});
