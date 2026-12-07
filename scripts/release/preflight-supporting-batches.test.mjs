import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSimulatedAdoption } from '../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { SECTION_SCOPE_NOTICES, J2_604_NOTICE } from '../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import {
  ANTI1_REVIEW_PACKAGE_SCHEMA,
  DEFAULT_REPO_ROOT,
  PREFLIGHT_SCHEMA,
  WAVE5_BATCH_SCHEMA,
  buildAnti1ReviewPackage,
  classifyPostAuthorityEligibility,
  createChartCastCache,
  explainCandidateReleaseQa,
  preflightSupportingBatches,
  resolvePreflightAuthority,
  runPreflightCli,
  summarizeAnti1ReviewPostAuthorityEligibility,
} from './preflight-supporting-batches.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lf = (s) => s.replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

const J2_LINES = lf(
  fs.readFileSync(path.join(ROOT, 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt'), 'utf8'),
).split('\n');

function makeValidWave5Candidate(overrides = {}) {
  const j2Line = 702;
  const lineSha256 = sha256Lf(J2_LINES[j2Line - 1]);
  const base = {
    unitId: 'P2:van_xuong:thien_di:99',
    starId: 'van_xuong',
    palace: 'thien_di',
    sourceProvenance: {
      source: 'J2',
      filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
      line: j2Line,
      lineSha256,
      clause: J2_LINES[j2Line - 1],
      clauseSha256: lineSha256,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    editorial: {
      paragraphs: [
        'Theo Tử Vi Đẩu Số Toàn Thư quyển 2, Văn Xương tọa thủ cung Thiên Di thì ra ngoài gặp quý nhân, phát đạt, song tiểu nhân vẫn có chỗ chưa yên.',
        'Nếu gia thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì sách cổ luận ở ngoài kém phần an ổn.',
      ],
      conditionVi: 'Văn Xương tọa thủ ngay tại cung Thiên Di và không có lục sát đồng cung.',
      exclusionVi: 'Khi cung Thiên Di có Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp ngay tại bản cung thì xét theo vế kém an ổn; ở cung đối diện giữ trạng thái chưa xác định.',
      cautionVi: 'Đây là lời sách cổ phản ánh quan niệm truyền thống, không phải dự đoán chắc chắn cho một cá nhân cụ thể.',
      detailVi: 'Giữ nguyên cả vế thuận gặp quý nhân phát đạt lẫn vế bất lợi khi gia lục sát tại cung Thiên Di.',
      relationNoticeVi: 'Lời luận chỉ áp dụng khi Văn Xương nằm ngay tại cung Thiên Di; sao chiếu hoặc hội về không tính là tọa thủ. Kiến thức chung xem ở mục kiến thức chung về sao.',
      attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Thiên Di.',
      sourceDisclosureVi: 'Diễn giải đầy đủ hai vế của câu cổ về Văn Xương ở cung Thiên Di trong quyển 2, không lược bỏ vế tiểu nhân hay vế lục sát.',
    },
    sentenceMap: [
      {
        sentenceIndex: 1,
        vi: 'Theo Tử Vi Đẩu Số Toàn Thư quyển 2, Văn Xương tọa thủ cung Thiên Di thì ra ngoài gặp quý nhân, phát đạt.',
        sourceLine: 'J2:702',
      },
    ],
    conditionsAndExceptions: {
      p2Unit: {
        unitId: 'P2:van_xuong:thien_di:99',
        starId: 'van_xuong',
        palace: 'thien_di',
        encodeStatus: 'READY_PENDING_DECISION',
        requiredDecisions: [DK.SUP_EX1, DK.SUP_ZONE],
        predicate: {
          op: 'and',
          items: [
            { op: 'star_present', target: 'thien_di', starId: 'van_xuong' },
            {
              op: 'supctx_zone_tail',
              target: 'thien_di',
              hostStarId: 'van_xuong',
              verb: 'gia',
              tailStars: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
            },
          ],
        },
      },
    },
    witnesses: {
      engineCastControls: {
        positive: {
          input: { name: 'c', day: 1, month: 4, year: 1990, hour: 0, gender: 'nam' },
          branchId: 11,
          branchName: 'Tuất',
          hostPresent: true,
        },
        negative: {
          input: { name: 'c', day: 5, month: 1, year: 1984, hour: 0, gender: 'nam' },
          branchId: 8,
          branchName: 'Mùi',
          hostPresent: false,
        },
      },
      expectedStatuses: {
        positive: 'MATCH',
        negative: 'NO_MATCH',
      },
    },
    releaseEligibility: {
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
  };
  return structuredClone({ ...base, ...overrides });
}

function makeUnreleasedWave5Candidate(overrides = {}) {
  const cand = makeValidWave5Candidate({
    unitId: 'P2:van_khuc:menh:99',
    starId: 'van_khuc',
    palace: 'menh',
    ...overrides,
  });
  cand.conditionsAndExceptions.p2Unit = {
    unitId: cand.unitId,
    starId: cand.starId,
    palace: cand.palace,
    encodeStatus: 'READY_PENDING_DECISION',
    requiredDecisions: [DK.SUP_EX1, DK.SUP_ZONE],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: cand.palace, starId: cand.starId },
        {
          op: 'supctx_zone_tail',
          target: cand.palace,
          hostStarId: cand.starId,
          verb: 'gia',
          tailStars: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
        },
      ],
    },
  };
  cand.witnesses = {
    engineCastControls: {
      positive: { input: { name: 'c', day: 1, month: 4, year: 1990, hour: 0, gender: 'nam' } },
      negative: { input: { name: 'c', day: 5, month: 1, year: 1984, hour: 0, gender: 'nam' } },
    },
  };
  return cand;
}

function makeWave5Batch(candidates) {
  return {
    schema: WAVE5_BATCH_SCHEMA,
    status: 'PENDING_CONTRACT_ADOPTION_INERT',
    registeredInV3Release: false,
    interpretationAllowed: false,
    count: candidates.length,
    candidates,
  };
}

test('Wave 15 prepared cohorts pass structural/editorial/witness preflight, stay WITHHELD, and block promotion under live AUTHORITY_V2', () => {
  const v3Path = path.join(ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3BeforeSha = sha256Lf(fs.readFileSync(v3Path, 'utf8'));

  const res = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: ['docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json'],
  });

  assert.equal(res.schema, PREFLIGHT_SCHEMA);
  assert.equal(res.preflightValid, false);
  assert.equal(res.validationOk, true);
  assert.equal(res.hasConflicts, true);
  assert.deepEqual(res.errors, []);
  assert.equal(res.conflicts.length, 3);
  assert.deepEqual([...new Set(res.conflicts.map((c) => c.code))], ['V3_RELEASE_UNIT_ID_COLLISION']);
  assert.equal(res.promotionAuthorized, false);
  assert.equal(res.promotionStatus, 'BLOCKED_AWAITING_OWNER_ADOPTION');
  assert.equal(res.publication, 'WITHHELD');
  assert.equal(res.registeredInV3Release, false);
  assert.equal(res.interpretationAllowed, false);
  assert.deepEqual(
    res.authority.activeSupportingDecisions,
    SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => k !== DK.SUP_XIANGSHENG).sort(),
  );
  assert.equal(res.summary.candidateCount, 12);
  assert.equal(res.summary.distinctCellCount, 12);
  assert.equal(res.summary.authorityUnlockedCount, 11);

  for (const c of res.candidates) {
    assert.equal(c.publication, 'WITHHELD');
    assert.equal(c.registeredInV3Release, false);
    const unlocked = c.unitId !== 'P2:loc_ton:phu_the:1';
    assert.equal(c.authorityUnlocked, unlocked, `${c.unitId} authorityUnlocked=${unlocked}`);
    if (!unlocked) {
      assert.equal(c.liveAuthorityEvaluation.status, 'UNRESOLVED');
    }
    assert.equal(c.offlineWitnessConsistency.promotionAuthorized, false);
    assert.equal(c.offlineWitnessConsistency.consistent, true);
  }

  const pkg1 = buildAnti1ReviewPackage(res);
  const pkg2 = buildAnti1ReviewPackage({
    repoRoot: ROOT,
    inputs: ['docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json'],
  });
  assert.equal(pkg1.schema, ANTI1_REVIEW_PACKAGE_SCHEMA);
  assert.equal(pkg1.publication, 'WITHHELD');
  assert.equal(pkg1.registeredInV3Release, false);
  assert.equal(pkg1.interpretationAllowed, false);
  assert.equal(pkg1.promotionAuthorized, false);
  assert.equal(pkg1.packageSha256, pkg2.packageSha256);
  assert.match(pkg1.packageSha256, /^[a-f0-9]{64}$/);

  const v3AfterSha = sha256Lf(fs.readFileSync(v3Path, 'utf8'));
  assert.equal(v3AfterSha, v3BeforeSha, 'v3-release.v1.json must never be mutated');
});

test('Wave 5 b3.supporting-wave5-release-batch/1 schema passes preflight cleanly and supports multi-line span SHA-256 digests', () => {
  const cand1 = makeUnreleasedWave5Candidate();
  const spanLines = `${J2_LINES[701]}\n${J2_LINES[702]}`;
  const cand2 = makeValidWave5Candidate({
    unitId: 'P2:ta_phu:quan_loc:99',
    starId: 'ta_phu',
    palace: 'quan_loc',
  });
  cand2.sourceProvenance = {
    source: 'J2',
    filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
    lineSpan: { startLine: 702, endLine: 703, lfSha256: sha256Lf(spanLines) },
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
  };
  cand2.conditionsAndExceptions = {
    selfExclusionDisclosure: {
      hostStarId: 'ta_phu',
      disclosedVi: 'Tả Phù thuộc nhóm cát tinh nên tự loại trừ chính Tả Phù khỏi tập cát tinh bổ trợ tại cung Quan Lộc.',
    },
    p2Unit: {
      unitId: 'P2:ta_phu:quan_loc:99',
      starId: 'ta_phu',
      palace: 'quan_loc',
      encodeStatus: 'READY_PENDING_DECISION',
      requiredDecisions: [DK.SUP_JI, DK.SUP_ZONE],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'quan_loc', starId: 'ta_phu' },
          { op: 'supset_ji', target: 'quan_loc', hostStarId: 'ta_phu', cohostStarIds: [], verb: 'gia', mode: 'condition' },
        ],
      },
    },
  };
  cand2.witnesses = {
    engineCastControls: {
      positive: { input: { name: 'c', day: 1, month: 6, year: 1984, hour: 4, gender: 'nam' } },
      negative: { input: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' } },
    },
  };

  const res = preflightSupportingBatches({
    repoRoot: ROOT,
    inlineBatches: [{ label: 'wave5-synthetic-clean.json', document: makeWave5Batch([cand1, cand2]) }],
  });

  assert.equal(res.preflightValid, true);
  assert.deepEqual(res.errors, []);
  assert.deepEqual(res.conflicts, []);
  assert.equal(res.inputs[0].inputKind, 'WAVE5_RELEASE_BATCH');
  assert.equal(res.summary.candidateCount, 2);
  assert.equal(res.promotionAuthorized, true);
  assert.equal(res.promotionStatus, 'READY_FOR_ANTI1_EDITORIAL_REVIEW');
  assert.equal(res.publication, 'WITHHELD');
  assert.equal(res.registeredInV3Release, false);
  assert.equal(res.interpretationAllowed, false);
});

test('All 99 prepared cohorts across 8 packages run in <3s with chart caching and 0 validation errors', () => {
  resolvePreflightAuthority(DEFAULT_REPO_ROOT);
  const cache = createChartCastCache();
  const files = [
    'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
    'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json',
    'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json',
    'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json',
    'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
    'docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json',
    'docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json',
    'docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json',
  ];

  const t0 = performance.now();
  const resForward = preflightSupportingBatches({ repoRoot: ROOT, inputs: files, chartCache: cache });
  const elapsedMs = performance.now() - t0;

  assert.ok(elapsedMs < 3000, `Expected 99-cohort preflight < 3000ms, got ${elapsedMs.toFixed(1)}ms`);
  assert.equal(resForward.summary.candidateCount, 99);
  assert.equal(resForward.summary.distinctCellCount, 94);
  assert.deepEqual(resForward.errors, []);
  assert.ok(resForward.chartCacheStats.hits > 100);

  // Input-order determinism: reversed input order produces byte-identical packageSha256
  const resReverse = preflightSupportingBatches({ repoRoot: ROOT, inputs: [...files].reverse(), chartCache: cache });
  assert.equal(buildAnti1ReviewPackage(resForward).packageSha256, buildAnti1ReviewPackage(resReverse).packageSha256);
});

test('Forged, mock, boolean, plain-object, Set, unfrozen, and SIMULATED_ADOPTION_TEST_ONLY authority inputs are rejected', () => {
  const realAuth = resolvePreflightAuthority(ROOT);
  assert.equal(Object.isFrozen(realAuth.capability), true);

  // Genuine owner/combined capability unlocks MDC-SUPCTX/1 (S1-S3) while leaving unadopted contracts (SUPBR/SUPGRP/SUPSET/S4) strictly INERT
  const withGenuine = preflightSupportingBatches({
    repoRoot: ROOT,
    authority: realAuth.capability,
    inlineBatches: [{ label: 'genuine.json', document: makeWave5Batch([makeUnreleasedWave5Candidate()]) }],
  });
  assert.equal(withGenuine.preflightValid, true);
  assert.equal(withGenuine.promotionAuthorized, true);

  const unadoptedCand = makeUnreleasedWave5Candidate({ unitId: 'P2:van_khuc:menh:98' });
  unadoptedCand.conditionsAndExceptions.p2Unit.unitId = 'P2:van_khuc:menh:98';
  unadoptedCand.conditionsAndExceptions.p2Unit.requiredDecisions = [DK.SUP_XIANGSHENG, DK.SUP_EX1, DK.SUP_ZONE];
  const withUnadopted = preflightSupportingBatches({
    repoRoot: ROOT,
    authority: realAuth.capability,
    inlineBatches: [{ label: 'unadopted.json', document: makeWave5Batch([unadoptedCand]) }],
  });
  assert.equal(withUnadopted.preflightValid, true);
  assert.equal(withUnadopted.promotionAuthorized, false);
  assert.equal(withUnadopted.promotionStatus, 'BLOCKED_AWAITING_OWNER_ADOPTION');

  const simulatedCap = createSimulatedAdoption({ decisions: [...SUPPORTING_REACHABLE_DECISION_KEYS] });
  const badAuthorities = [
    true,
    false,
    null,
    'OWNER_ADOPTION_V1_V2',
    42,
    [...SUPPORTING_REACHABLE_DECISION_KEYS],
    new Set(SUPPORTING_REACHABLE_DECISION_KEYS),
    new Map([[DK.SUP_ZONE, true]]),
    { kind: 'b3-domain-contract-authority', mode: 'OWNER_ADOPTION_V1_V2', adopted: true, simulated: false },
    Object.freeze({ kind: 'b3-domain-contract-authority', mode: 'OWNER_ADOPTION_V1_V2', adopted: true, simulated: false }),
    Object.freeze({ [DK.SUP_ZONE]: true, [DK.SUP_EX1]: true }),
    simulatedCap,
  ];

  for (const forged of badAuthorities) {
    assert.throws(
      () => preflightSupportingBatches({
        repoRoot: ROOT,
        authority: forged,
        inlineBatches: [{ label: 'forged.json', document: makeWave5Batch([makeValidWave5Candidate()]) }],
      }),
      /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
    );
  }

  for (const badOpt of [
    { allowMockAuthority: true },
    { mockAuthority: { active: true } },
    { simulatedDecisions: [DK.SUP_ZONE] },
    { overrideActiveDecisions: [DK.SUP_ZONE] },
    { forcePromotion: true },
    { markReleased: true },
  ]) {
    assert.throws(
      () => preflightSupportingBatches({ repoRoot: ROOT, ...badOpt }),
      /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
    );
  }
});

test('Detects duplicate unitIds, v3-release collisions, REGISTERED_WITHHELD / RELEASED cell overlaps, mutualExclusionGroup, and loc_ton:dien_trach:2 vs :4 conflict', () => {
  // 1. Real supctx + supset conflict matrix
  const cross = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: [
      'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
      'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
    ],
  });
  assert.equal(cross.validationOk, true);
  assert.equal(cross.hasConflicts, true);
  assert.equal(cross.preflightValid, false);

  const crossCodes = new Set(cross.conflicts.map((c) => c.code));
  assert.equal(crossCodes.has('V3_REGISTERED_WITHHELD_CELL_OVERLAP'), true);
  assert.equal(crossCodes.has('V3_RELEASED_CELL_OVERLAP'), true);
  assert.equal(crossCodes.has('NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT'), true);

  // :2 vs :4 is non-disjoint (both MATCH), while :2 vs :3 and :3 vs :4 are disjoint
  const nonDisjointPairs = cross.conflicts
    .filter((c) => c.code === 'NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT')
    .map((c) => c.unitIds.join('|'));
  assert.deepEqual(nonDisjointPairs, ['P2:loc_ton:dien_trach:2|P2:loc_ton:dien_trach:4']);

  // 2. Duplicate unitId, exact v3-release unitId collision, and mutualExclusionGroup collision
  const dupA = makeValidWave5Candidate({ unitId: 'P2:van_xuong:thien_di:99' });
  const dupB = makeValidWave5Candidate({ unitId: 'P2:van_xuong:thien_di:99' });

  const v3Collision = makeValidWave5Candidate({
    unitId: 'P2:dia_kiep:menh:2',
    starId: 'dia_kiep',
    palace: 'menh',
  });
  v3Collision.conditionsAndExceptions.p2Unit.unitId = 'P2:dia_kiep:menh:2';
  v3Collision.conditionsAndExceptions.p2Unit.starId = 'dia_kiep';
  v3Collision.conditionsAndExceptions.p2Unit.palace = 'menh';
  v3Collision.conditionsAndExceptions.p2Unit.predicate.items[0] = { op: 'star_present', target: 'menh', starId: 'dia_kiep' };
  v3Collision.conditionsAndExceptions.p2Unit.predicate.items[1].target = 'menh';
  v3Collision.conditionsAndExceptions.p2Unit.predicate.items[1].hostStarId = 'dia_kiep';
  v3Collision.conditionsAndExceptions.p2Unit.predicate.items[1].tailStars = ['kinh_duong'];
  v3Collision.witnesses = {
    engineCastControls: {
      positive: { input: { name: 'c', day: 5, month: 1, year: 1984, hour: 0, gender: 'nam' } },
      negative: { input: { name: 'c', day: 5, month: 6, year: 1984, hour: 0, gender: 'nam' } },
    },
  };

  const mex1 = makeValidWave5Candidate({ unitId: 'P2:van_xuong:thien_di:91', mutualExclusionGroup: 'GRP_VX_TD' });
  mex1.conditionsAndExceptions.p2Unit.unitId = 'P2:van_xuong:thien_di:91';
  const mex2 = makeValidWave5Candidate({ unitId: 'P2:van_xuong:thien_di:92', mutualExclusionGroup: 'GRP_VX_TD' });
  mex2.conditionsAndExceptions.p2Unit.unitId = 'P2:van_xuong:thien_di:92';

  const syntheticConflicts = preflightSupportingBatches({
    repoRoot: ROOT,
    inlineBatches: [
      { label: 'b1.json', document: makeWave5Batch([dupA, v3Collision, mex1]) },
      { label: 'b2.json', document: makeWave5Batch([dupB, mex2]) },
    ],
  });
  const synCodes = new Set(syntheticConflicts.conflicts.map((c) => c.code));
  assert.equal(synCodes.has('DUPLICATE_UNIT_ID_IN_BATCH'), true);
  assert.equal(synCodes.has('V3_RELEASE_UNIT_ID_COLLISION'), true);
  assert.equal(synCodes.has('MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT'), true);
  assert.equal(syntheticConflicts.preflightValid, false);
});

test('Rejects Han leaks, internal code leaks, personalPredictionHits, missing OD-H5/J2:604 notices, tampered SHA-256, FORBIDDEN_BRIGHTNESS_5, missing self-exclusion, missing witnesses, cleared rights, OD-SRC-TB-01 raw text, and Class D sources', () => {
  // 1. Han + internal code + personalPredictionHits
  const edBad = makeValidWave5Candidate({ unitId: 'P2:van_xuong:thien_di:80' });
  edBad.conditionsAndExceptions.p2Unit.unitId = 'P2:van_xuong:thien_di:80';
  edBad.editorial.paragraphs = ['Theo Toàn Thư Văn昌 ở Thiên Di (J2:702, MDC-SUPCTX/1).'];
  edBad.editorial.cautionVi = 'Bạn chắc chắn sẽ chết năm 40 tuổi.';

  // 2. Missing OD-H5 + J2:604 on tu_tuc
  const noticeBad = makeValidWave5Candidate({ unitId: 'P2:van_xuong:tu_tuc:81', palace: 'tu_tuc' });
  noticeBad.conditionsAndExceptions.p2Unit.unitId = 'P2:van_xuong:tu_tuc:81';
  noticeBad.conditionsAndExceptions.p2Unit.palace = 'tu_tuc';
  noticeBad.conditionsAndExceptions.p2Unit.predicate.items[0].target = 'tu_tuc';
  noticeBad.conditionsAndExceptions.p2Unit.predicate.items[1].target = 'tu_tuc';
  noticeBad.witnesses = {
    engineCastControls: {
      positive: { input: { name: 'c', day: 4, month: 1, year: 1984, hour: 20, gender: 'nam' } },
      negative: { input: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' } },
    },
  };

  // Positive check that adding OD-H5 + J2:604 fixes noticeBad (on distinct J2:625 line)
  const noticeGood = structuredClone(noticeBad);
  noticeGood.unitId = 'P2:van_xuong:tu_tuc:82';
  noticeGood.conditionsAndExceptions.p2Unit.unitId = 'P2:van_xuong:tu_tuc:82';
  noticeGood.sourceProvenance.line = 625;
  noticeGood.sourceProvenance.lineSha256 = sha256Lf(J2_LINES[625 - 1]);
  noticeGood.sourceProvenance.clause = J2_LINES[625 - 1];
  noticeGood.sourceProvenance.clauseSha256 = sha256Lf(J2_LINES[625 - 1]);
  noticeGood.editorial.relationNoticeVi = `${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.text}`;

  // 3. Tampered SHA-256 + FORBIDDEN_BRIGHTNESS_5 + missing selfExclusionDisclosure + missing negative witness
  const semBad = makeValidWave5Candidate({ unitId: 'P2:hoa_tinh:quan_loc:83', starId: 'hoa_tinh', palace: 'quan_loc' });
  semBad.sourceProvenance.lineSha256 = '0'.repeat(64);
  semBad.conditionsAndExceptions = {
    p2Unit: {
      unitId: 'P2:hoa_tinh:quan_loc:83',
      starId: 'hoa_tinh',
      palace: 'quan_loc',
      encodeStatus: 'READY_PENDING_DECISION',
      requiredDecisions: [DK.SUP_BR, DK.SUP_SISHA, DK.SUP_ZONE],
      predicate: {
        op: 'and',
        items: [
          { op: 'brightness', target: 'quan_loc', star: 'hoa_tinh', grades: ['入廟'] },
          { op: 'supset_sisha', target: 'quan_loc', hostStarId: 'hoa_tinh', cohostStarIds: [], verb: 'gia', mode: 'exclusion' },
        ],
      },
    },
  };
  semBad.witnesses = {
    engineCastControls: {
      onlyOne: { input: { name: 'c', day: 5, month: 3, year: 1984, hour: 0, gender: 'nam' } },
    },
  };

  // 4. Cleared rights + authenticated source + OD-SRC-TB-01 raw text + Class D + RELEASED status claim
  const rightsTbBad = makeValidWave5Candidate({ unitId: 'P2:van_xuong:thien_di:84' });
  rightsTbBad.conditionsAndExceptions.p2Unit.unitId = 'P2:van_xuong:thien_di:84';
  rightsTbBad.sourceProvenance = {
    source: 'TAN_BIEN_THAI_THU_LANG',
    filePath: 'docs/tu-vi-dau-so-tan-bien.pdf',
    clause: 'Văn Xương cư Thiên Di trích nguyên văn Tân Biên.',
    sourceClass: 'CLASS_D',
    sourceAuthentication: 'AUTHENTICATED',
    rights: 'CLEARED',
  };
  rightsTbBad.releaseEligibility.publication = 'RELEASED';

  // 4b. Candidate with only a MATCH witness (missing negative witness)
  const missingNeg = makeValidWave5Candidate({ unitId: 'P2:van_xuong:thien_di:85' });
  missingNeg.conditionsAndExceptions.p2Unit.unitId = 'P2:van_xuong:thien_di:85';
  missingNeg.witnesses = {
    engineCastControls: {
      positiveOnly: { input: { name: 'c', day: 1, month: 4, year: 1990, hour: 0, gender: 'nam' } },
    },
  };

  const res = preflightSupportingBatches({
    repoRoot: ROOT,
    inlineBatches: [{ label: 'negative-gates.json', document: makeWave5Batch([edBad, noticeBad, noticeGood, semBad, rightsTbBad, missingNeg]) }],
  });

  assert.equal(res.preflightValid, false);
  const errCodes = new Set(res.errors.map((e) => e.code));
  for (const expectedCode of [
    'EDITORIAL_HAN_LEAK',
    'EDITORIAL_INTERNAL_CODE_LEAK',
    'EDITORIAL_PERSONAL_PREDICTION_HIT',
    'SECTION_SCOPE_NOTICE_MISSING',
    'J2_604_NOTICE_MISSING',
    'SOURCE_LINE_SHA256_MISMATCH',
    'FORBIDDEN_BRIGHTNESS_5_VIOLATION',
    'SELF_EXCLUSION_DISCLOSURE_MISSING',
    'MISSING_POSITIVE_MATCH_WITNESS',
    'MISSING_NEGATIVE_WITNESS',
    'SOURCE_AUTHENTICATION_MUST_BE_UNRESOLVED',
    'RIGHTS_STATUS_MUST_BE_UNRESOLVED',
    'OD_SRC_TB_01_RAW_TEXT_FORBIDDEN',
    'CLASS_D_MODERN_COPYRIGHTED_FORBIDDEN',
    'CANDIDATE_CLAIMS_RELEASED_STATUS',
  ]) {
    assert.equal(errCodes.has(expectedCode), true, `Expected error code ${expectedCode}, got: ${[...errCodes].join(', ')}`);
  }

  const goodReport = res.candidates.find((c) => c.unitId === 'P2:van_xuong:tu_tuc:82');
  assert.equal(goodReport?.preflightOk, true);
});

test('CLI supports --json, exits 2 on --require-active-authority under live AUTHORITY_V2, exits 1 on conflicts, and rejects mock flags', () => {
  const makeIo = () => {
    let out = '';
    let err = '';
    return {
      stdout: { write: (s) => { out += s; } },
      stderr: { write: (s) => { err += s; } },
      getOut: () => out,
      getErr: () => err,
    };
  };

  const ioJson = makeIo();
  const codeJson = runPreflightCli(['--json'], { repoRoot: ROOT, ...ioJson });
  assert.equal(codeJson, 1);
  const parsedJson = JSON.parse(ioJson.getOut());
  assert.equal(parsedJson.preflight.preflightValid, false);
  assert.equal(parsedJson.preflight.validationOk, true);
  assert.equal(parsedJson.preflight.conflicts.length, 3);
  assert.equal(parsedJson.preflight.promotionAuthorized, false);
  assert.equal(parsedJson.reviewPackage.publication, 'WITHHELD');
  assert.equal(parsedJson.reviewPackage.registeredInV3Release, false);

  const ioAuth = makeIo();
  const codeAuth = runPreflightCli(['--input', 'docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json', '--require-active-authority'], { repoRoot: ROOT, ...ioAuth });
  assert.equal(codeAuth, 2);

  const ioConflict = makeIo();
  const codeConflict = runPreflightCli([
    '--input', 'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
    '--input', 'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
  ], { repoRoot: ROOT, ...ioConflict });
  assert.equal(codeConflict, 1);

  const ioMock = makeIo();
  const codeMock = runPreflightCli(['--mock-authority'], { repoRoot: ROOT, ...ioMock });
  assert.equal(codeMock, 1);
  assert.match(ioMock.getErr(), /FORGED_OR_INVALID_AUTHORITY_REJECTED/);
});

test('All Wave 5 release batches C-K (71 cohorts), A-K (89 cohorts), and A-M (99 cohorts) have 0 validation errors with exact Tier-1/Wave-7.6 overlap detection', () => {
  const batchesDir = path.join(ROOT, 'docs/engineering/release-preparation/supporting-wave5-batches');
  const allBatchDirs = fs.readdirSync(batchesDir).filter((d) => /^batch-[a-m]-/.test(d)).sort();
  assert.equal(allBatchDirs.length, 13);
  const allBatchPaths = allBatchDirs.map((d) => path.join('docs/engineering/release-preparation/supporting-wave5-batches', d, 'batch.v1.json'));

  const cache = createChartCastCache();
  const resCK = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: allBatchPaths.slice(2, 11),
    chartCache: cache,
  });
  assert.equal(resCK.summary.candidateCount, 71);
  assert.deepEqual(resCK.errors, []);
  assert.equal(resCK.validationOk, true);
  assert.equal(resCK.hasConflicts, true);
  assert.equal(resCK.preflightValid, false);
  assert.equal(resCK.conflicts.length, 44);
  assert.deepEqual([...new Set(resCK.conflicts.map((c) => c.code))].sort(), ['V3_RELEASED_CELL_OVERLAP', 'V3_RELEASE_UNIT_ID_COLLISION']);
  assert.equal(resCK.promotionAuthorized, false);
  assert.equal(resCK.promotionStatus, 'BLOCKED_AWAITING_OWNER_ADOPTION');

  const resAK = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: allBatchPaths.slice(0, 11),
    chartCache: cache,
  });
  assert.equal(resAK.summary.candidateCount, 89);
  assert.deepEqual(resAK.errors, []);
  assert.equal(resAK.validationOk, true);
  assert.equal(resAK.hasConflicts, true);
  assert.equal(resAK.preflightValid, false);
  assert.equal(resAK.conflicts.length, 62);
  assert.deepEqual([...new Set(resAK.conflicts.map((c) => c.code))].sort(), ['V3_RELEASED_CELL_OVERLAP', 'V3_RELEASE_UNIT_ID_COLLISION']);

  const resAM = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: allBatchPaths,
    chartCache: cache,
  });
  assert.equal(resAM.summary.candidateCount, 99);
  assert.equal(resAM.summary.distinctCellCount, 94);
  assert.deepEqual(resAM.errors, []);
  assert.equal(resAM.validationOk, true);
  assert.equal(resAM.hasConflicts, true);
  const conflictCodes = new Set(resAM.conflicts.map((c) => c.code));
  assert.equal(conflictCodes.has('MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT'), true);
  assert.equal(conflictCodes.has('NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT'), true);
  assert.equal(conflictCodes.has('V3_REGISTERED_WITHHELD_CELL_OVERLAP'), true);
  assert.equal(conflictCodes.has('V3_RELEASED_CELL_OVERLAP'), true);
});

test('Hardened INTERNAL_CODE_RE rejects CSI-D-056, CLM-01, DE-P2-01, B3-ADJ-v1-016, and MDC-P2SETS/1 in candidate editorial fields', () => {
  const leakedCodes = [
    { token: 'CSI-D-056', field: 'paragraphs', line: 702 },
    { token: 'CLM-01', field: 'conditionVi', line: 625 },
    { token: 'DE-P2-01', field: 'detailVi', line: 626 },
    { token: 'B3-ADJ-v1-016', field: 'cautionVi', line: 627 },
    { token: 'MDC-P2SETS/1', field: 'sourceDisclosureVi', line: 628 },
  ];

  const candidates = leakedCodes.map(({ token, field, line }, idx) => {
    const uid = `P2:van_xuong:thien_di:${70 + idx}`;
    const cand = makeValidWave5Candidate({ unitId: uid });
    cand.conditionsAndExceptions.p2Unit.unitId = uid;
    cand.sourceProvenance.line = line;
    cand.sourceProvenance.lineSha256 = sha256Lf(J2_LINES[line - 1]);
    cand.sourceProvenance.clause = J2_LINES[line - 1];
    cand.sourceProvenance.clauseSha256 = sha256Lf(J2_LINES[line - 1]);
    if (field === 'paragraphs') {
      cand.editorial.paragraphs = [`Diễn giải tham chiếu mã nội bộ ${token} cần bị chặn.`];
    } else {
      cand.editorial[field] = `${cand.editorial[field]} (${token})`;
    }
    return cand;
  });

  const res = preflightSupportingBatches({
    repoRoot: ROOT,
    inlineBatches: [{ label: 'hardened-internal-code-leaks.json', document: makeWave5Batch(candidates) }],
  });

  assert.equal(res.preflightValid, false);
  assert.equal(res.validationOk, false);
  for (const { token, field } of leakedCodes) {
    const matching = res.errors.filter((e) => e.code === 'EDITORIAL_INTERNAL_CODE_LEAK' && e.detail.includes(field));
    assert.ok(matching.length >= 1, `Expected EDITORIAL_INTERNAL_CODE_LEAK for ${token} in ${field}`);
  }
  for (const c of res.candidates) {
    assert.equal(c.preflightOk, false);
    assert.equal(c.validationErrors.some((e) => e.code === 'EDITORIAL_INTERNAL_CODE_LEAK'), true);
  }
});

test('Workstream 2 P0 defects: linh_tinh:tai_bach:1 supctx_solo short-circuit, hoa_tinh:quan_loc:1 extended blockers, and post-authority classification', () => {
  const batchAPath = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json';
  const batchBPath = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json';
  const batchMPath = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json';
  const batchFPath = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-f-supctx-ext-gated/batch.v1.json';
  const wave14Path = 'docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json';
  const wave15Path = 'docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json';

  // Defect 1: P2:linh_tinh:tai_bach:1 short-circuits notSoloMajor -> NO_MATCH (NOT_SOLO) under active SUP-SOLO
  const bfDoc = JSON.parse(fs.readFileSync(path.join(ROOT, batchFPath), 'utf8'));
  const w14Doc = JSON.parse(fs.readFileSync(path.join(ROOT, wave14Path), 'utf8'));
  const linhBf = bfDoc.candidates.find((c) => c.unitId === 'P2:linh_tinh:tai_bach:1');
  const linhW14 = w14Doc.cohorts.find((c) => c.unitId === 'P2:linh_tinh:tai_bach:1');
  assert.ok(linhBf, 'Expected P2:linh_tinh:tai_bach:1 in batch-f');
  assert.ok(linhW14, 'Expected P2:linh_tinh:tai_bach:1 in wave14');

  const cache = createChartCastCache();
  const soloOnly = new Set([DK.SUP_SOLO]);
  const soloPlusBr = new Set([DK.SUP_SOLO, DK.SUP_BR]);

  for (const [label, p2Unit, ctrls] of [
    ['batch-f', linhBf.conditionsAndExceptions.p2Unit, linhBf.witnesses.engineCastControls],
    ['wave14', linhW14.p2Unit, linhW14.engineCastControls],
  ]) {
    assert.deepEqual(
      evaluateSupportingPendingUnit({ p2Unit, chart: cache.cast(ctrls.notSoloMajor).chart, active: soloOnly }),
      { status: 'NO_MATCH', reasons: ['NOT_SOLO'] },
      `${label}: notSoloMajor must short-circuit to NO_MATCH under active SUP-SOLO`,
    );
    assert.deepEqual(
      evaluateSupportingPendingUnit({ p2Unit, chart: cache.cast(ctrls.soloUnresolved).chart, active: soloOnly }),
      { status: 'UNRESOLVED', reasons: ['BRIGHTNESS_NO_J2_TABLE:LINH_TINH'], key: 'BRIGHTNESS_NO_J2_TABLE' },
      `${label}: soloUnresolved must stay UNRESOLVED under active SUP-SOLO`,
    );
    assert.deepEqual(
      evaluateSupportingPendingUnit({ p2Unit, chart: cache.cast(ctrls.soloUnresolved).chart, active: soloPlusBr }),
      { status: 'UNRESOLVED', reasons: ['BRIGHTNESS_NO_J2_TABLE:LINH_TINH'], key: 'BRIGHTNESS_NO_J2_TABLE' },
      `${label}: soloUnresolved must stay UNRESOLVED even under SUP-SOLO + SUP-BR`,
    );
    assert.deepEqual(
      evaluateSupportingPendingUnit({ p2Unit, chart: cache.cast(ctrls.negative).chart, active: soloOnly }),
      { status: 'NO_MATCH', reasons: ['HOST_ABSENT:linh_tinh@tai_bach'] },
      `${label}: negative must evaluate NO_MATCH`,
    );
  }

  // Defect 2 & Defect 3: P2:hoa_tinh:quan_loc:1 extended blockers + post-authority classification under live #859 authority
  const pfCleanAndF = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: [batchAPath, batchBPath, batchMPath, batchFPath],
    chartCache: cache,
  });
  assert.deepEqual(
    pfCleanAndF.authority.activeSupportingDecisions,
    SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => k !== DK.SUP_XIANGSHENG).sort(),
  );
  assert.equal(pfCleanAndF.summary.contractDecisionsUnlockedCount, 30);
  assert.equal(pfCleanAndF.summary.authorityUnlockedCount, 30);
  assert.equal(pfCleanAndF.summary.releaseEligiblePostAuthorityCount, 21);

  const fCandidates = pfCleanAndF.candidates.filter((c) => c.inputPath === batchFPath);
  assert.equal(fCandidates.length, 10);
  for (const c of fCandidates) {
    assert.ok(c.extraRegistrationBlockers.length > 0, `${c.unitId} in batch-f must declare extraRegistrationBlockers`);
    assert.equal(c.releaseEligiblePostAuthority, false, `${c.unitId} in batch-f must remain fail-closed (not releaseEligiblePostAuthority)`);
  }
  const hoaBfPreflight = fCandidates.find((c) => c.unitId === 'P2:hoa_tinh:quan_loc:1');
  assert.deepEqual(hoaBfPreflight.extraRegistrationBlockers, [
    'OD-D7-TEMPORAL-PROSE-01',
    'OD-P3-COSTARS',
    'OD-SUPBR-EXT-01',
  ]);
  assert.ok(hoaBfPreflight.extraBlockedOperands.includes('TEMPORAL_PROSE_WAN_NIAN_ZAO_NIAN'));

  const pfW15 = preflightSupportingBatches({ repoRoot: ROOT, inputs: [wave15Path], chartCache: cache });
  assert.equal(pfW15.validationOk, true);
  assert.equal(pfW15.preflightValid, false);
  assert.equal(pfW15.conflicts.length, 3);
  assert.equal(pfW15.summary.contractDecisionsUnlockedCount, 11);
  assert.equal(pfW15.summary.authorityUnlockedCount, 11);
  assert.equal(pfW15.summary.releaseEligiblePostAuthorityCount, 0);
  const hoaW15Preflight = pfW15.candidates.find((c) => c.unitId === 'P2:hoa_tinh:quan_loc:1');
  assert.deepEqual(hoaW15Preflight.extraRegistrationBlockers, [
    'OD-D7-TEMPORAL-PROSE-01',
    'OD-P3-COSTARS',
    'OD-SUPBR-EXT-01',
  ]);
  assert.ok(hoaW15Preflight.extraBlockedOperands.includes('TEMPORAL_PROSE_WAN_NIAN_ZAO_NIAN'));

  const wave7Clean20 = pfCleanAndF.candidates.filter((c) =>
    c.inputPath === batchAPath
    || c.inputPath === batchBPath
    || (c.inputPath === batchMPath && (c.unitId === 'P2:loc_ton:dien_trach:2' || c.unitId === 'P2:loc_ton:dien_trach:3')),
  );
  assert.equal(wave7Clean20.length, 20);

  let cleanUnlocked = 0;
  let cleanReleaseEligible = 0;
  for (const c of wave7Clean20) {
    const cls = classifyPostAuthorityEligibility({
      effectiveRequiredDecisions: c.effectiveRequiredDecisions,
      missingDecisions: [],
      hasUnresolvedLeaf: c.hasUnresolvedLeaf,
      extraBlockedOperands: c.extraBlockedOperands,
      extraRegistrationBlockers: c.extraRegistrationBlockers,
    });
    if (cls.contractDecisionsUnlocked) cleanUnlocked += 1;
    if (cls.releaseEligiblePostAuthority) cleanReleaseEligible += 1;
  }
  assert.equal(cleanUnlocked, 20);
  assert.equal(cleanReleaseEligible, 20);

  let fUnlocked = 0;
  let fReleaseEligible = 0;
  for (const c of fCandidates) {
    const cls = classifyPostAuthorityEligibility({
      effectiveRequiredDecisions: c.effectiveRequiredDecisions,
      missingDecisions: [],
      hasUnresolvedLeaf: c.hasUnresolvedLeaf,
      extraBlockedOperands: c.extraBlockedOperands,
      extraRegistrationBlockers: c.extraRegistrationBlockers,
    });
    if (cls.contractDecisionsUnlocked) fUnlocked += 1;
    if (cls.releaseEligiblePostAuthority) fReleaseEligible += 1;
  }
  assert.equal(fUnlocked, 10);
  assert.equal(fReleaseEligible, 0);

  const pkgBreakdown = summarizeAnti1ReviewPostAuthorityEligibility(pfCleanAndF);
  assert.equal(pkgBreakdown.contractDecisionsUnlockedCount, 30);
  assert.equal(pkgBreakdown.authorityUnlockedCount, 30);
  assert.equal(pkgBreakdown.releaseEligiblePostAuthorityCount, 21);
  const pkgFull = buildAnti1ReviewPackage(pfCleanAndF);
  assert.equal(pkgFull.counts.authorityUnlockedCandidates, 30);
  assert.equal(pkgFull.packageSha256, buildAnti1ReviewPackage({ repoRoot: ROOT, inputs: [batchAPath, batchBPath, batchMPath, batchFPath], chartCache: cache }).packageSha256);
});

test('P2:van_khuc:phuc_duc:1 preserves nestedRegistrationBlockers in release-QA without mutating extraRegistrationBlockers and batch-o ingests cleanly', () => {
  const cache = createChartCastCache();
  const batchKPath = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json';
  const pfK = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: [batchKPath],
    chartCache: cache,
  });
  assert.equal(pfK.validationOk, true, JSON.stringify(pfK.errors));
  assert.deepEqual(pfK.errors, []);
  assert.equal(pfK.hasConflicts, true);
  assert.equal(pfK.preflightValid, false);
  assert.equal(pfK.conflicts.length, 2);
  assert.deepEqual([...new Set(pfK.conflicts.map((c) => c.code))], ['V3_RELEASE_UNIT_ID_COLLISION']);
  const vk = pfK.candidates.find((c) => c.unitId === 'P2:van_khuc:phuc_duc:1');
  assert.deepEqual(vk.extraRegistrationBlockers, []);
  assert.deepEqual(vk.nestedRegistrationBlockers, [
    'SUPCTX_W1_RESTORATION_SCOPE',
    'W1_BRIGHTNESS_TABLE_CROSS_CHECK',
    'W1_V2_F0025_PRIMARY_RESTORATION',
  ]);
  assert.equal(vk.authorityUnlocked, true);
  assert.equal(vk.releaseEligiblePostAuthority, false);
  assert.equal(pfK.promotionAuthorized, false);
  assert.equal(pfK.promotionStatus, 'BLOCKED_PREFLIGHT_ERRORS');
  const kBreakdown = summarizeAnti1ReviewPostAuthorityEligibility(pfK);
  const vkBreakdown = kBreakdown.candidates.find((c) => c.unitId === 'P2:van_khuc:phuc_duc:1');
  assert.deepEqual(vkBreakdown.nestedRegistrationBlockers, vk.nestedRegistrationBlockers);
  assert.equal(pfK.publication, 'WITHHELD');
  assert.equal(pfK.registeredInV3Release, false);

  const qaRows = explainCandidateReleaseQa(pfK, []);
  const vkQa = qaRows.find((r) => r.unitId === 'P2:van_khuc:phuc_duc:1');
  assert.equal(vkQa.checks.semanticApplicability.status, 'BLOCKED');
  for (const b of [
    'EXTRA_REGISTRATION_BLOCKER:SUPCTX_W1_RESTORATION_SCOPE',
    'EXTRA_REGISTRATION_BLOCKER:W1_BRIGHTNESS_TABLE_CROSS_CHECK',
    'EXTRA_REGISTRATION_BLOCKER:W1_V2_F0025_PRIMARY_RESTORATION',
  ]) {
    assert.ok(vkQa.blockers.includes(b), `Missing release-QA blocker ${b}`);
  }

  const syntheticUnlockedRow = { ...vk, preflightOk: true, releaseEligiblePostAuthority: true };
  const [syntheticQa] = explainCandidateReleaseQa(
    { authority: pfK.authority, candidates: [syntheticUnlockedRow] },
    [],
  );
  assert.equal(syntheticQa.checks.semanticApplicability.status, 'BLOCKED');
  assert.ok(syntheticQa.blockers.includes('EXTRA_REGISTRATION_BLOCKER:W1_V2_F0025_PRIMARY_RESTORATION'));

  const batchOPath = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json';
  const pfO = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: [batchOPath],
    chartCache: cache,
  });
  assert.equal(pfO.summary.candidateCount, 2);
  assert.equal(pfO.summary.distinctCellCount, 2);
  assert.deepEqual(pfO.errors, []);
  assert.equal(pfO.preflightValid, true);
  for (const c of pfO.candidates) {
    assert.equal(c.hasUnresolvedLeaf, true);
    assert.equal(c.releaseEligiblePostAuthority, false);
  }
});
