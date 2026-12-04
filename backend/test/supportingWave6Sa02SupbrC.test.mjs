import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DK,
  SUPBR_PROFILE_PIN,
  SUPPORTING_REACHABLE_DECISION_KEYS,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import {
  DA_LA_IMPOSSIBLE_BRANCHES,
  KINH_DUONG_IMPOSSIBLE_BRANCHES,
  SUPBR_CONTRACT,
  SUPBR_CONTRACT_STARS,
  checkSupBrGate,
  checkSupportingDualGates,
  evaluateSupBrLeaf,
  loadSupportingBrightnessProfile,
} from '../src/knowledge/semantics/domainContracts/supBr.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { profileContentSha256 } from '../src/knowledge/semantics/brightnessProfiles.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import {
  FORBIDDEN_BRIGHTNESS_5,
  buildAnti1ReviewPackage,
  createChartCastCache,
  preflightSupportingBatches,
} from '../../scripts/release/preflight-supporting-batches.mjs';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readRaw(rel));

const BATCH_C_REL = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json';
const AUDIT_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa02-tier1-supbr-c/tier1-supbr-c-audit.v1.json';
const HANDOFF_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa02-tier1-supbr-c/HANDOFF_ANTI_1_BATCH_C.md';
const WITNESS_MATRIX_REL = 'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json';

const evaluateSupBrBrightness = evaluateSupBrLeaf;
const runSupportingBatchPreflight = preflightSupportingBatches;

const EXPECTED_SUBWAVE_C1_UNITS = Object.freeze([
  'P2:da_la:menh:1',
  'P2:kinh_duong:no_boc:1',
  'P2:kinh_duong:quan_loc:1',
  'P2:kinh_duong:tai_bach:1',
]);

const EXPECTED_SUBWAVE_C2_UNITS = Object.freeze([
  'P2:da_la:tai_bach:1',
  'P2:kinh_duong:dien_trach:1',
  'P2:van_khuc:no_boc:1',
  'P2:van_khuc:phu_mau:1',
]);

const EXPECTED_ALL_8_UNITS = Object.freeze([
  ...EXPECTED_SUBWAVE_C1_UNITS,
  ...EXPECTED_SUBWAVE_C2_UNITS,
].sort());

const SUPBR_ONLY_ACTIVE = new Set([DK.SUP_BR]);
const SUPBR_PLUS_SUPCTX_ACTIVE = new Set([
  DK.SUP_BR,
  DK.SUP_EX1,
  DK.SUP_SOLO,
  DK.SUP_ZONE,
]);

const SHARED_CHART_CACHE = createChartCastCache();
const SUPBR_PROFILE = loadSupportingBrightnessProfile();
const LIVE_CAP = loadPublishedDomainAuthority(ROOT);
const LIVE_ACTIVE = activeDecisions(LIVE_CAP);

function makeSyntheticPalaceChart({ palace, branchId, stars = [], gender = 'nam' }) {
  const oppBranch = ((branchId - 1 + 6) % 12) + 1;
  const tri1Branch = ((branchId - 1 + 4) % 12) + 1;
  const tri2Branch = ((branchId - 1 + 8) % 12) + 1;
  const otherFuncs = ['thien_di', 'phuc_duc', 'phu_the', 'huynh_de'].filter((f) => f !== palace);
  return {
    ok: true,
    input: { gender },
    palaces: [
      { functionId: palace, branchId, stars: stars.map((starId) => ({ starId })) },
      { functionId: otherFuncs[0], branchId: oppBranch, stars: [] },
      { functionId: otherFuncs[1], branchId: tri1Branch, stars: [] },
      { functionId: otherFuncs[2], branchId: tri2Branch, stars: [] },
    ],
  };
}

function buildMaskedFourShengProfile(baseProfile) {
  const cloned = JSON.parse(JSON.stringify(baseProfile));
  for (const starId of ['kinh_duong', 'da_la']) {
    for (const b of [3, 6, 9, 12]) {
      cloned.cells[starId][String(b)] = {
        grade: null,
        status: 'UNRESOLVED',
        reason: 'MASKED_UNRESOLVED_FOUR_SHENG',
      };
    }
  }
  cloned.contentSha256 = profileContentSha256(cloned);
  return Object.freeze(cloned);
}

test('SA-02-01: tier1-supbr-c-audit.v1.json and batch-c-supbr-ready/batch.v1.json validate schema, LF endings, and Sub-Wave C1/C2 partition', () => {
  for (const rel of [BATCH_C_REL, AUDIT_REL, HANDOFF_REL]) {
    const raw = readRaw(rel);
    assert.equal(raw.includes('\r\n'), false, `${rel} must use LF-only line endings`);
    assert.equal(raw.endsWith('\n') && !raw.endsWith('\n\n'), true, `${rel} must end with a single newline`);
  }

  const batch = readJson(BATCH_C_REL);
  const audit = readJson(AUDIT_REL);

  assert.equal(audit.schema, 'b3.wave6-sa02-supbr-c-audit/1');
  assert.equal(audit.status, 'PENDING_CONTRACT_ADOPTION_INERT');
  assert.equal(audit.publication, 'WITHHELD');
  assert.equal(audit.registeredInV3Release, false);
  assert.equal(audit.interpretationAllowed, false);
  assert.equal(audit.sourceAuthentication, 'UNRESOLVED');
  assert.equal(audit.rights, 'UNRESOLVED');

  assert.equal(batch.batchId, 'batch-c-supbr-ready');
  assert.equal(batch.candidateCount, 8);
  assert.equal(batch.distinctCellCount, 8);
  assert.deepEqual(batch.candidates.map((c) => c.unitId), EXPECTED_ALL_8_UNITS);

  assert.deepEqual(audit.subWavePartition.subWaveC1.unitIds, EXPECTED_SUBWAVE_C1_UNITS);
  assert.equal(audit.subWavePartition.subWaveC1.cohortCount, 4);
  assert.equal(audit.subWavePartition.subWaveC1.distinctCellCount, 4);
  assert.deepEqual(audit.subWavePartition.subWaveC1.requiredContracts, ['MDC-SUPBR/1']);
  assert.deepEqual(audit.subWavePartition.subWaveC1.requiredDecisionKeys, ['MDC-SUPBR/1#SUP-BR']);

  assert.deepEqual(audit.subWavePartition.subWaveC2.unitIds, EXPECTED_SUBWAVE_C2_UNITS);
  assert.equal(audit.subWavePartition.subWaveC2.cohortCount, 4);
  assert.equal(audit.subWavePartition.subWaveC2.distinctCellCount, 4);
  assert.deepEqual(audit.subWavePartition.subWaveC2.requiredContracts, ['MDC-SUPBR/1', 'MDC-SUPCTX/1']);

  assert.equal(audit.cohorts.length, 8);
  for (const cand of batch.candidates) {
    const row = audit.cohorts.find((r) => r.unitId === cand.unitId);
    assert.ok(row, `missing audit cohort entry for ${cand.unitId}`);
    assert.equal(row.starId, cand.starId);
    assert.equal(row.palace, cand.palace);
    assert.equal(row.cell, cand.cell);
    assert.equal(row.j2Line, cand.sourceProvenance.line);
    assert.equal(row.lfSpanSha256, cand.sourceProvenance.lfSpanSha256);
    assert.deepEqual(row.requiredDecisions, cand.releaseEligibility.requiredDecisions);
    assert.equal(row.candidateDigestSha256, cand.releaseEligibility.candidateDigestSha256);
    assert.equal(row.witnessControlCount, Object.keys(cand.witnesses.engineCastControls).length);
    const isC1 = EXPECTED_SUBWAVE_C1_UNITS.includes(cand.unitId);
    assert.equal(row.subWave, isC1 ? 'C1' : 'C2');
    assert.equal(row.unlockedUnderSupBrAlone, isC1);
    assert.equal(row.unlockedUnderSupBrPlusSupCtx, true);
  }
});

test('SA-02-02: evaluateSupBrBrightness validates supbr-j2-wave3 grades, permitted mappings, disputed tokens, and maskedUnresolved branches (Dần/Thân/Tị/Hợi)', () => {
  assert.equal(SUPBR_PROFILE.profileId, SUPBR_PROFILE_PIN.profileId);
  assert.equal(SUPBR_PROFILE.version, SUPBR_PROFILE_PIN.profileVersion);
  assert.equal(SUPBR_PROFILE.contentSha256, SUPBR_PROFILE_PIN.profileContentSha256);
  assert.deepEqual([...SUPBR_CONTRACT_STARS], ['van_khuc', 'kinh_duong', 'da_la']);
  assert.deepEqual([...KINH_DUONG_IMPOSSIBLE_BRANCHES], [3, 6, 9, 12]);
  assert.deepEqual([...DA_LA_IMPOSSIBLE_BRANCHES], [1, 4, 7, 10]);

  const j2Unit = { source: 'J2' };

  // Permitted grade normalisations on reachable branches
  const vkMiao = evaluateSupBrBrightness({
    starId: 'van_khuc',
    branchId: 2,
    grades: ['入廟', '廟', '廟地'],
    rawToken: '入廟',
    profile: SUPBR_PROFILE,
    active: SUPBR_ONLY_ACTIVE,
    unit: j2Unit,
  });
  assert.equal(vkMiao.status, 'MATCH');
  assert.equal(vkMiao.detail.contract, SUPBR_CONTRACT);
  assert.equal(vkMiao.detail.evaluatedGrade.grade, '廟');

  const vkWang = evaluateSupBrBrightness({
    starId: 'van_khuc',
    branchId: 4,
    grades: ['旺', '旺地', '旺宮'],
    rawToken: '旺地',
    profile: SUPBR_PROFILE,
    active: SUPBR_ONLY_ACTIVE,
    unit: j2Unit,
  });
  assert.equal(vkWang.status, 'MATCH');
  assert.equal(vkWang.detail.evaluatedGrade.grade, '旺');

  const vkDeDi = evaluateSupBrBrightness({
    starId: 'van_khuc',
    branchId: 1,
    grades: ['得地'],
    rawToken: '得地',
    profile: SUPBR_PROFILE,
    active: SUPBR_ONLY_ACTIVE,
    unit: j2Unit,
  });
  assert.equal(vkDeDi.status, 'MATCH');
  assert.equal(vkDeDi.detail.evaluatedGrade.grade, '得地');

  const vkHePing = evaluateSupBrBrightness({
    starId: 'van_khuc',
    branchId: 3,
    grades: ['和平', '平和'],
    rawToken: '和平',
    profile: SUPBR_PROFILE,
    active: SUPBR_ONLY_ACTIVE,
    unit: j2Unit,
  });
  assert.equal(vkHePing.status, 'MATCH');
  assert.equal(vkHePing.detail.evaluatedGrade.grade, '平和');

  const vkXian = evaluateSupBrBrightness({
    starId: 'van_khuc',
    branchId: 7,
    grades: ['陷', '陷地', '陷宮'],
    rawToken: '陷地',
    profile: SUPBR_PROFILE,
    active: SUPBR_ONLY_ACTIVE,
    unit: j2Unit,
  });
  assert.equal(vkXian.status, 'MATCH');
  assert.equal(vkXian.detail.evaluatedGrade.grade, '陷');

  // Unmapped / disputed tokens (利益, 失陷, 落陷, 閑宮) fail closed
  for (const badToken of ['利益', '失陷', '落陷', '閑宮']) {
    const rawRes = evaluateSupBrBrightness({
      starId: 'van_khuc',
      branchId: 2,
      grades: ['入廟'],
      rawToken: badToken,
      profile: SUPBR_PROFILE,
      active: SUPBR_ONLY_ACTIVE,
      unit: j2Unit,
    });
    assert.equal(rawRes.status, 'UNRESOLVED');
    assert.ok(rawRes.detail.reasons.includes('UNMAPPED_BRIGHTNESS_TOKEN'));

    const gradeRes = evaluateSupBrBrightness({
      starId: 'van_khuc',
      branchId: 2,
      grades: [badToken],
      profile: SUPBR_PROFILE,
      active: SUPBR_ONLY_ACTIVE,
      unit: j2Unit,
    });
    assert.equal(gradeRes.status, 'UNRESOLVED');
    assert.ok(gradeRes.detail.reasons.includes('UNSUPPORTED_LEAF_ENCODING'));
  }

  // kinh_duong on Four-Sheng branches Dần(3), Tị(6), Thân(9), Hợi(12) fails closed UNRESOLVED
  for (const branchId of [3, 6, 9, 12]) {
    const kdLeaf = evaluateSupBrBrightness({
      starId: 'kinh_duong',
      branchId,
      grades: ['入廟', '陷地'],
      profile: SUPBR_PROFILE,
      active: SUPBR_ONLY_ACTIVE,
      unit: j2Unit,
    });
    assert.equal(kdLeaf.status, 'UNRESOLVED');
    assert.deepEqual(kdLeaf.detail.reasons, ['IMPOSSIBLE_CHART_GEOMETRY:KINH_DUONG_FOUR_SHENG']);
  }

  // da_la on Four-Zheng branches Tí(1), Mão(4), Ngọ(7), Dậu(10) fails closed UNRESOLVED
  for (const branchId of [1, 4, 7, 10]) {
    const dlLeaf = evaluateSupBrBrightness({
      starId: 'da_la',
      branchId,
      grades: ['入廟', '陷地'],
      profile: SUPBR_PROFILE,
      active: SUPBR_ONLY_ACTIVE,
      unit: j2Unit,
    });
    assert.equal(dlLeaf.status, 'UNRESOLVED');
    assert.deepEqual(dlLeaf.detail.reasons, ['IMPOSSIBLE_CHART_GEOMETRY:DA_LA_FOUR_ZHENG']);
  }

  // Evaluate Batch C kinh_duong and da_la units when occupying Dần/Thân/Tị/Hợi (3, 9, 6, 12)
  // under both standard geometry (for kinh_duong) and maskedUnresolved profile (for kinh_duong and da_la)
  const batch = readJson(BATCH_C_REL);
  const maskedFourShengProfile = buildMaskedFourShengProfile(SUPBR_PROFILE);

  for (const cand of batch.candidates.filter((c) => c.starId === 'kinh_duong' || c.starId === 'da_la')) {
    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    for (const branchId of [3, 6, 9, 12]) {
      const syntheticChart = makeSyntheticPalaceChart({
        palace: cand.palace,
        branchId,
        stars: [cand.starId],
        gender: 'nam',
      });

      if (cand.starId === 'kinh_duong') {
        const stdRes = evaluateSupportingPendingUnit({
          p2Unit,
          chart: syntheticChart,
          active: SUPBR_PLUS_SUPCTX_ACTIVE,
          profile: SUPBR_PROFILE,
        });
        assert.equal(stdRes.status, 'UNRESOLVED', `${cand.unitId} at branch ${branchId} must fail closed UNRESOLVED`);
        assert.deepEqual(stdRes.reasons, ['IMPOSSIBLE_CHART_GEOMETRY:KINH_DUONG_FOUR_SHENG']);
      }

      // Under maskedUnresolved profile on Dần/Tị/Thân/Hợi (3, 6, 9, 12), both kinh_duong and da_la fail closed UNRESOLVED
      const maskedRes = evaluateSupportingPendingUnit({
        p2Unit,
        chart: syntheticChart,
        active: SUPBR_PLUS_SUPCTX_ACTIVE,
        profile: maskedFourShengProfile,
      });
      assert.equal(
        maskedRes.status,
        'UNRESOLVED',
        `${cand.unitId} at masked branch ${branchId} must fail closed UNRESOLVED`,
      );
    }
  }
});

test('SA-02-03: Sub-Wave C1 unlocks 4/8 cohorts under MDC-SUPBR/1 alone, while Sub-Wave C1+C2 unlocks 8/8 under MDC-SUPBR/1 + MDC-SUPCTX/1', () => {
  const batch = readJson(BATCH_C_REL);

  const expectedActiveSup = new Set([
    DK.SUP_EX1,
    DK.SUP_ZONE,
    DK.SUP_SOLO,
    DK.SUP_BR,
    DK.SUP_JI,
    DK.SUP_SISHA,
    DK.SUP_SHA,
    DK.SUP_GRP,
  ]);
  for (const k of SUPPORTING_REACHABLE_DECISION_KEYS) {
    assert.equal(LIVE_ACTIVE.has(k), expectedActiveSup.has(k), `${k} live AUTHORITY_V2 mismatch`);
  }
  const closedWithoutSupBr = new Set([...LIVE_ACTIVE].filter((k) => k !== DK.SUP_BR));

  let unlockedUnderSupBrAloneCount = 0;
  let unlockedUnderSupBrPlusSupCtxCount = 0;
  let verifiedControls = 0;

  for (const cand of batch.candidates) {
    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    const reqKeys = p2Unit.requiredDecisions;
    const isSubWaveC1 = EXPECTED_SUBWAVE_C1_UNITS.includes(cand.unitId);

    const supBrOnlyGate = checkSupportingDualGates(reqKeys, SUPBR_ONLY_ACTIVE);
    const dualGate = checkSupportingDualGates(reqKeys, SUPBR_PLUS_SUPCTX_ACTIVE);
    assert.equal(checkSupBrGate(reqKeys, SUPBR_ONLY_ACTIVE).allowed, true);
    assert.equal(supBrOnlyGate.allowed, isSubWaveC1, `${cand.unitId} SUPBR-only gate mismatch`);
    assert.equal(dualGate.allowed, true, `${cand.unitId} SUPBR+SUPCTX gate must unlock`);

    if (supBrOnlyGate.allowed) unlockedUnderSupBrAloneCount += 1;
    if (dualGate.allowed) unlockedUnderSupBrPlusSupCtxCount += 1;

    const controls = cand.witnesses.engineCastControls;
    const expectedMap = cand.witnesses.expectedStatusesUnderRequiredDecisions;

    for (const [ctrlKey, ctrl] of Object.entries(controls)) {
      verifiedControls += 1;
      const chart = SHARED_CHART_CACHE.cast(ctrl).chart;
      assert.equal(chart?.ok, true, `${cand.unitId} [${ctrlKey}] failed chart cast`);

      // 1. Pre-Tier-1 closed control (without DK.SUP_BR) fails closed UNRESOLVED; live AUTHORITY_V2 matches expected
      const closedRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: closedWithoutSupBr });
      assert.equal(closedRes.status, 'UNRESOLVED', `${cand.unitId} [${ctrlKey}] must fail closed without DK.SUP_BR`);
      const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: LIVE_ACTIVE });
      assert.equal(liveRes.status, expectedMap[ctrlKey], `${cand.unitId} [${ctrlKey}] expected ${expectedMap[ctrlKey]} under live AUTHORITY_V2`);

      // 2. Under MDC-SUPBR/1 alone: Sub-Wave C1 (4/8) matches expected statuses; Sub-Wave C2 (4/8) stays UNRESOLVED
      const c1Res = evaluateSupportingPendingUnit({ p2Unit, chart, active: SUPBR_ONLY_ACTIVE });
      if (isSubWaveC1) {
        assert.equal(
          c1Res.status,
          expectedMap[ctrlKey],
          `Sub-Wave C1 ${cand.unitId} [${ctrlKey}] expected ${expectedMap[ctrlKey]} under SUP-BR alone`,
        );
      } else {
        assert.equal(
          c1Res.status,
          'UNRESOLVED',
          `Sub-Wave C2 ${cand.unitId} [${ctrlKey}] must remain UNRESOLVED under SUP-BR alone`,
        );
      }

      // 3. Under MDC-SUPBR/1 + MDC-SUPCTX/1: All 8/8 cohorts match expected statuses
      const c1AndC2Res = evaluateSupportingPendingUnit({ p2Unit, chart, active: SUPBR_PLUS_SUPCTX_ACTIVE });
      assert.equal(
        c1AndC2Res.status,
        expectedMap[ctrlKey],
        `${cand.unitId} [${ctrlKey}] expected ${expectedMap[ctrlKey]} under SUP-BR + SUP-CTX`,
      );
    }
  }

  assert.equal(unlockedUnderSupBrAloneCount, 4, 'Sub-Wave C1 must unlock exactly 4/8 cohorts under MDC-SUPBR/1 alone');
  assert.equal(unlockedUnderSupBrPlusSupCtxCount, 8, 'Sub-Wave C1+C2 must unlock all 8/8 cohorts under MDC-SUPBR/1 + MDC-SUPCTX/1');
  assert.equal(verifiedControls, 33, 'Expected 33 total ENGINE_CAST witness controls across Batch C');
});

test('SA-02-04: runSupportingBatchPreflight validates Batch C (0 errors, 0 conflicts, 2 contract subsets matching C1 and C2) and contrasts against 26 OD-SUPBR-EXT-01 cells', () => {
  const preflight = runSupportingBatchPreflight({
    repoRoot: ROOT,
    inputs: [BATCH_C_REL],
    chartCache: SHARED_CHART_CACHE,
  });

  assert.equal(preflight.preflightValid, true);
  assert.equal(preflight.validationOk, true);
  assert.equal(preflight.hasConflicts, false);
  assert.equal(preflight.promotionAuthorized, true);
  assert.equal(preflight.promotionStatus, 'READY_FOR_ANTI1_EDITORIAL_REVIEW');
  assert.equal(preflight.publication, 'WITHHELD');
  assert.equal(preflight.registeredInV3Release, false);
  assert.equal(preflight.interpretationAllowed, false);

  assert.equal(preflight.summary.candidateCount, 8);
  assert.equal(preflight.summary.distinctCellCount, 8);
  assert.equal(preflight.summary.cleanEvaluatableCount, 8);
  assert.equal(preflight.summary.partialUnresolvedCount, 0);
  assert.equal(preflight.summary.authorityUnlockedCount, 8);
  assert.equal(preflight.summary.validationErrorCount, 0);
  assert.equal(preflight.summary.conflictCount, 0);

  // Sub-Wave C1 subset in preflight.contractSubsets has 4 clean units under MDC-SUPBR/1#SUP-BR alone
  const supBrOnlySubset = preflight.contractSubsets.find((s) => s.subsetKey === 'MDC-SUPBR/1#SUP-BR');
  assert.ok(supBrOnlySubset, 'missing MDC-SUPBR/1#SUP-BR contract subset');
  assert.equal(supBrOnlySubset.unitCount, 4);
  assert.equal(supBrOnlySubset.distinctCellCount, 4);
  assert.deepEqual(supBrOnlySubset.cleanEvaluatableUnitIds, EXPECTED_SUBWAVE_C1_UNITS);

  // Remaining Sub-Wave C2 subsets sum to 4 clean units requiring MDC-SUPBR/1 + MDC-SUPCTX/1
  const c2Subsets = preflight.contractSubsets.filter((s) => s.subsetKey !== 'MDC-SUPBR/1#SUP-BR');
  const c2UnitIds = c2Subsets.flatMap((s) => s.cleanEvaluatableUnitIds).sort();
  assert.deepEqual(c2UnitIds, EXPECTED_SUBWAVE_C2_UNITS);

  const reviewPkg = buildAnti1ReviewPackage(preflight);
  assert.equal(reviewPkg.preflightValid, true);
  assert.equal(reviewPkg.publication, 'WITHHELD');
  assert.equal(reviewPkg.registeredInV3Release, false);
  assert.equal(reviewPkg.counts.candidates, 8);
  assert.equal(reviewPkg.counts.distinctCells, 8);

  // Contrast with the 26 non-supbr-j2-wave3 cells blocked on OD-SUPBR-EXT-01
  const matrix = readJson(WITNESS_MATRIX_REL);
  const audit = readJson(AUDIT_REL);
  assert.equal(matrix.decisionPackageId, 'OD-SUPBR-EXT-01');
  assert.equal(matrix.targetedCellsCount, 26);
  assert.equal(matrix.targetedCells.length, 26);
  assert.deepEqual(matrix.forbiddenBrightness5, [...FORBIDDEN_BRIGHTNESS_5]);
  assert.deepEqual(audit.contrastWithOdSupbrExt01.forbiddenBrightness5Stars, [...FORBIDDEN_BRIGHTNESS_5]);
  assert.equal(audit.contrastWithOdSupbrExt01.blockedNonSupbrJ2Wave3CellCount, 26);

  const batchCUnitSet = new Set(EXPECTED_ALL_8_UNITS);
  for (const blockedRow of matrix.targetedCells) {
    assert.equal(batchCUnitSet.has(blockedRow.unitId), false, `${blockedRow.unitId} must not appear in Tier-1 Batch C`);
  }

  // Every FORBIDDEN_BRIGHTNESS_5 star + loc_ton fails closed as STAR_NOT_IN_SUPBR_CONTRACT in evaluateSupBrBrightness
  for (const nonSupBrStar of [...FORBIDDEN_BRIGHTNESS_5, 'loc_ton']) {
    const res = evaluateSupBrBrightness({
      starId: nonSupBrStar,
      branchId: 2,
      grades: ['入廟'],
      profile: SUPBR_PROFILE,
      active: SUPBR_ONLY_ACTIVE,
      unit: { source: 'J2' },
    });
    assert.equal(res.status, 'UNRESOLVED');
    assert.deepEqual(res.detail.reasons, ['STAR_NOT_IN_SUPBR_CONTRACT']);
  }

  // kinh_duong:menh J2:459 閑宮 fails closed as UNMAPPED_BRIGHTNESS_TOKEN
  const kdXianGong = evaluateSupBrBrightness({
    starId: 'kinh_duong',
    branchId: 2,
    grades: ['入廟'],
    rawToken: '閑宮',
    profile: SUPBR_PROFILE,
    active: SUPBR_ONLY_ACTIVE,
    unit: { source: 'J2' },
  });
  assert.equal(kdXianGong.status, 'UNRESOLVED');
  assert.deepEqual(kdXianGong.detail.reasons, ['UNMAPPED_BRIGHTNESS_TOKEN']);
});

test('SA-02-05: HANDOFF_ANTI_1_BATCH_C.md passes checkMarkdownFile link validation and contains 5-point Anti 2 -> Anti 1 and Anti 2 -> Anti 3 handoffs', () => {
  const handoffAbs = path.join(ROOT, HANDOFF_REL);
  const broken = checkMarkdownFile(handoffAbs, ROOT);
  assert.deepEqual(broken, [], `HANDOFF_ANTI_1_BATCH_C.md has broken links: ${JSON.stringify(broken)}`);

  const text = readRaw(HANDOFF_REL);
  assert.match(text, /Anti 2 -> Anti 1/);
  assert.match(text, /Anti 2 -> Anti 3/);
  assert.match(text, /Sub-Wave C1/);
  assert.match(text, /Sub-Wave C2/);
  assert.match(text, /OD-SUPBR-EXT-01/);
  for (const unitId of EXPECTED_ALL_8_UNITS) {
    assert.equal(text.includes(unitId), true, `HANDOFF_ANTI_1_BATCH_C.md must mention ${unitId}`);
  }
});
