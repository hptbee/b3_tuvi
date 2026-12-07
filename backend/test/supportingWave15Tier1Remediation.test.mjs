import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../src/engine/chartInput.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import {
  rightsWordingIn,
  validPublicEditorial,
} from '../src/knowledge/v3Release/v3Content.js';
import {
  V3_DOMAIN_AUTHORITY_V2_BASE,
  loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import {
  expandDecisionPrerequisiteClosure,
  extractDirectPredicateLeafDecisionKeys,
} from '../../docs/engineering/release-preparation/supporting-wave12-tier1-remediation/build-and-verify.mjs';
import {
  BATCH_K1_RIGHTS_GATED_UNIT_IDS,
  BUNDLED_MULTI_REGIME_UNIT_IDS,
  DEFAULT_REPO_ROOT,
  EDITORIAL_REVIEW_STATUS,
  INPUT_ARTIFACT_PATHS,
  OUTPUT_README_REL,
  OUTPUT_SPLIT_JSON_REL,
  OUTPUT_V2_JSON_REL,
  REMEDIATED_PURE_J2_UNIT_IDS,
  computeCanonicalV3ContentDigests,
  computeWave15Tier1RemediationAndSplitCandidates,
  sha256Lf,
  verifyEditorialCleanlinessAndPins,
} from '../../docs/engineering/release-preparation/supporting-wave15-tier1-remediation/build-and-verify.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');

const BUILDER_SCRIPT_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/build-and-verify.mjs',
);
const REMEDIATION_V2_PATH = path.join(REPO_ROOT, OUTPUT_V2_JSON_REL);
const SPLIT_REGIME_V1_PATH = path.join(REPO_ROOT, OUTPUT_SPLIT_JSON_REL);
const README_PATH = path.join(REPO_ROOT, OUTPUT_README_REL);
const TEST_FILE_PATH = path.join(
  REPO_ROOT,
  'backend/test/supportingWave15Tier1Remediation.test.mjs',
);

const OWNED_FILES_REL = Object.freeze([
  'backend/test/supportingWave15Tier1Remediation.test.mjs',
  'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/README.md',
  'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/build-and-verify.mjs',
  'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json',
  'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json',
]);

const FORBIDDEN_PATH_PREFIXES = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/',
  'docs/engineering/release-preparation/supporting-wave12-tier1-remediation/',
  'backend/src/knowledge/v3Release/v3-release.v1.json',
  'docs/planning/adoption/v2/',
  'docs/planning/CURRENT_STATUS.md',
  'docs/planning/MASTER_ROADMAP.md',
]);

const CJK_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/u;
const SNAKE_ID_RE = /\b[a-z]+_[a-z0-9_]+\b/u;
const INTERNAL_CODE_RE =
  /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|OD-[A-Z0-9-]+|AUTHORITY_V2|P2:[a-z0-9_:]+|J[123]:\d+/u;

function computePackageSelfSha256(pkg) {
  const clone = structuredClone(pkg);
  delete clone.packageSha256;
  return sha256Lf(canonicalJson(clone));
}

test('Wave 15 Workstream B: all 5 owned files exist, are LF-only (hasCR=false), and builder/verifier matches disk artifacts byte-for-byte', (t) => {
  assert.equal(REPO_ROOT, DEFAULT_REPO_ROOT);

  const ownedAbsPaths = [
    BUILDER_SCRIPT_PATH,
    REMEDIATION_V2_PATH,
    SPLIT_REGIME_V1_PATH,
    README_PATH,
    TEST_FILE_PATH,
  ];
  for (const absPath of ownedAbsPaths) {
    assert.equal(fs.existsSync(absPath), true, `Missing owned file: ${absPath}`);
    const raw = fs.readFileSync(absPath);
    assert.equal(
      raw.includes(0x0d),
      false,
      `CRLF detected in ${path.relative(REPO_ROOT, absPath)}`,
    );
  }

  if (V3_DOMAIN_AUTHORITY_V2_BASE !== '048371b397227c5c585fb26be3c106e1a71eddd7') {
    return t.skip('HISTORICAL_SNAPSHOT_DRIFT: Wave 15 builder requires pre-adoption V2 base 048371b3 (and pre-REVISIONS-32 v3-release digest)');
  }

  const built = computeWave15Tier1RemediationAndSplitCandidates(REPO_ROOT);
  assert.equal(
    fs.readFileSync(REMEDIATION_V2_PATH, 'utf8'),
    built.files[OUTPUT_V2_JSON_REL],
  );
  assert.equal(
    fs.readFileSync(SPLIT_REGIME_V1_PATH, 'utf8'),
    built.files[OUTPUT_SPLIT_JSON_REL],
  );
  assert.equal(
    fs.readFileSync(README_PATH, 'utf8'),
    built.files[OUTPUT_README_REL],
  );

  assert.equal(
    built.v2Payload.packageSha256,
    computePackageSelfSha256(built.v2Payload),
  );
  assert.equal(
    built.splitPayload.packageSha256,
    computePackageSelfSha256(built.splitPayload),
  );

  assert.equal(
    built.v2Payload.runtimeAndEditorialVerificationSummary.pureJ2CandidateCount,
    24,
  );
  assert.equal(
    built.v2Payload.runtimeAndEditorialVerificationSummary.liveAuthorityMatchCount,
    0,
  );
  assert.equal(
    built.v2Payload.runtimeAndEditorialVerificationSummary
      .allUnresolvedOnLiveAuthority,
    true,
  );
  assert.equal(
    built.splitPayload.splitArchitectureSummary.splitRegimeBundledCellsCount,
    4,
  );
  assert.equal(
    built.splitPayload.splitArchitectureSummary.splitRegimeAtomicCandidateCount,
    13,
  );
  assert.equal(
    built.splitPayload.splitArchitectureSummary.totalAtomicPureJ2Candidates,
    33,
  );
  assert.equal(
    built.splitPayload.splitArchitectureSummary
      .orphanedRequiredDecisionsAcrossAll13SplitUnits,
    0,
  );
  assert.equal(
    built.splitPayload.splitArchitectureSummary.liveAuthorityMatchCount,
    0,
  );
});

test('Wave 15 Workstream B: all 4 pure-J2 pre-editorial defects from PR #917 §1.2 are fixed with deterministic digests and exact J2 spans', () => {
  const v2 = JSON.parse(fs.readFileSync(REMEDIATION_V2_PATH, 'utf8'));
  const w12 = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, INPUT_ARTIFACT_PATHS.wave12EditorialRemediatedJson),
      'utf8',
    ),
  );
  const w14Closure = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, INPUT_ARTIFACT_PATHS.anti2Wave14EvidenceClosureJson),
      'utf8',
    ),
  );
  const w14Batches = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, INPUT_ARTIFACT_PATHS.wave14PureJ2StagedBatchesJson),
      'utf8',
    ),
  );

  assert.equal(
    v2.schema,
    'b3.supporting-wave15-tier1-pure-j2-editorial-remediated/2',
  );
  assert.equal(v2.wave, 'WAVE_15');
  assert.equal(v2.ownerAuthorized, false);
  assert.equal(v2.publication, 'WITHHELD');
  assert.equal(v2.registeredInV3Release, false);
  assert.equal(v2.interpretationAllowed, false);
  assert.equal(v2.editorialReviewStatus, EDITORIAL_REVIEW_STATUS);
  assert.equal(v2.candidates.length, 24);

  assert.equal(
    v2.inputArtifactPins.anti2Wave14EvidenceClosureJson.packageSha256,
    w14Closure.packageSha256,
  );
  assert.equal(
    v2.inputArtifactPins.wave14PureJ2StagedBatchesJson.packageSha256,
    w14Batches.packageSha256,
  );
  assert.equal(
    v2.inputArtifactPins.wave12EditorialRemediatedJson.packageSha256,
    w12.packageSha256,
  );

  const j2Path = path.join(REPO_ROOT, INPUT_ARTIFACT_PATHS.derivedJuan2);
  const j2Raw = fs.readFileSync(j2Path);
  assert.equal(j2Raw.includes(0x0d), false);
  const j2Text = j2Raw.toString('utf8');
  assert.equal(
    sha256Lf(j2Text),
    'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7',
  );
  const j2Lines = j2Text.split('\n');

  const v2ById = new Map(v2.candidates.map((c) => [c.unitId, c]));

  // 1. HIGH defect fix: P2:van_khuc:no_boc:1 (J2:728)
  const vkNoBoc = v2ById.get('P2:van_khuc:no_boc:1');
  assert.ok(vkNoBoc);
  assert.equal(vkNoBoc.wave15EditorialRemediation.remediatedInV2, true);
  assert.equal(vkNoBoc.wave15EditorialRemediation.severity, 'HIGH');
  assert.notEqual(
    vkNoBoc.wave15EditorialRemediation.beforeContentDigest,
    vkNoBoc.wave15EditorialRemediation.afterContentDigest,
  );
  assert.equal(
    vkNoBoc.editorial.detailVi.includes(
      'Ở bảy chi còn lại không nêu trong bảng độ sáng',
    ),
    false,
    'detailVi must not falsely claim the 7 unstated branches apply the malefic limb on the base brightness-gated unit',
  );
  assert.equal(
    vkNoBoc.editorial.detailVi.includes(
      'không áp dụng tại bảy chi đó',
    ),
    true,
  );
  assert.equal(
    vkNoBoc.editorial.exclusionVi.includes(
      'lời luận theo nhánh nhập miếu đắc lực này bị loại trừ',
    ),
    true,
  );
  assert.deepEqual(
    vkNoBoc.wave15EditorialRemediation.splitRegimeCompanionUnitIds,
    ['P2:van_khuc:no_boc:1', 'P2:van_khuc:no_boc:2', 'P2:van_khuc:no_boc:3'],
  );

  // 2. MODERATE defect fix: P2:da_la:tai_bach:1 (J2:658)
  const dlTaiBach = v2ById.get('P2:da_la:tai_bach:1');
  assert.ok(dlTaiBach);
  assert.equal(dlTaiBach.wave15EditorialRemediation.remediatedInV2, true);
  assert.equal(dlTaiBach.wave15EditorialRemediation.severity, 'MODERATE');
  assert.notEqual(
    dlTaiBach.wave15EditorialRemediation.beforeContentDigest,
    dlTaiBach.wave15EditorialRemediation.afterContentDigest,
  );
  assert.equal(
    dlTaiBach.editorial.exclusionVi.includes(
      'lời luận theo nhánh nhập miếu sinh tài này bị loại trừ',
    ),
    true,
  );
  assert.deepEqual(
    dlTaiBach.wave15EditorialRemediation.splitRegimeCompanionUnitIds,
    ['P2:da_la:tai_bach:1', 'P2:da_la:tai_bach:2', 'P2:da_la:tai_bach:3'],
  );

  // 3. MODERATE defect fix: P2:loc_ton:tat_ach:1 (J2:682)
  const ltTatAch = v2ById.get('P2:loc_ton:tat_ach:1');
  assert.ok(ltTatAch);
  assert.equal(ltTatAch.wave15EditorialRemediation.remediatedInV2, true);
  assert.equal(ltTatAch.wave15EditorialRemediation.severity, 'MODERATE');
  assert.notEqual(
    ltTatAch.wave15EditorialRemediation.beforeContentDigest,
    ltTatAch.wave15EditorialRemediation.afterContentDigest,
  );
  assert.equal(
    ltTatAch.editorial.paragraphs[1].includes('tứ chi tất gặp thương tật'),
    true,
  );
  assert.equal(
    ltTatAch.editorial.paragraphs[1].includes(
      'mang tật nhưng vẫn kéo dài tuổi thọ',
    ),
    true,
  );
  assert.equal(ltTatAch.editorial.detailVi.includes('“mai”'), true);
  assert.equal(ltTatAch.editorial.detailVi.includes('“mân”'), false);
  assert.deepEqual(
    ltTatAch.editorialVerification.personalPredictionHits,
    [],
  );

  // 4. MINOR defect fix: P2:da_la:menh:1 (J2:472)
  const dlMenh = v2ById.get('P2:da_la:menh:1');
  assert.ok(dlMenh);
  assert.equal(dlMenh.wave15EditorialRemediation.remediatedInV2, true);
  assert.equal(dlMenh.wave15EditorialRemediation.severity, 'MINOR');
  assert.notEqual(
    dlMenh.wave15EditorialRemediation.beforeContentDigest,
    dlMenh.wave15EditorialRemediation.afterContentDigest,
  );
  assert.equal(
    dlMenh.editorial.sourceDisclosureVi.includes('câu thơ thất ngôn'),
    true,
  );
  assert.equal(
    dlMenh.editorial.sourceDisclosureVi.includes('câu thơ lục ngôn'),
    false,
  );

  // Check all 24 candidates for recordOf digest parity and J2 span SHA-256
  let remediatedCount = 0;
  for (const cand of v2.candidates) {
    const sp = cand.sourceProvenance;
    assert.equal(sp.sourceId, 'TOAN_THU_J2');
    const spanText = j2Lines.slice(sp.line - 1, sp.endLine).join('\n');
    assert.equal(spanText, sp.clause);
    assert.equal(sha256Lf(spanText), sp.lfSpanSha256);

    const rec = computeCanonicalV3ContentDigests({
      unitId: cand.unitId,
      clause: sp.clause,
      anchors: cand.anchors,
      predicate: cand.conditionsAndExceptions.p2Unit.predicate,
      requiredDecisions: cand.conditionsAndExceptions.p2Unit.requiredDecisions,
      valence: cand.clausePolarity.overallValence ?? cand.clausePolarity.valence,
      editorial: cand.editorial,
      sourceProvenance: sp,
    });
    assert.equal(cand.contentDigest, rec.contentDigest);
    assert.equal(cand.candidateId, rec.candidateId);
    assert.equal(cand.recordId, rec.recordId);

    if (cand.wave15EditorialRemediation.remediatedInV2) {
      remediatedCount += 1;
    }
  }
  assert.equal(remediatedCount, 4);
  assert.equal(REMEDIATED_PURE_J2_UNIT_IDS.length, 4);
});

test('Wave 15 Workstream B: all 13 SPLIT_REGIME_CANDIDATES replace the 4 bundled pure-J2 cells with 0 orphaned requiredDecisions and full dark-hole closure', () => {
  const splitPkg = JSON.parse(fs.readFileSync(SPLIT_REGIME_V1_PATH, 'utf8'));

  assert.equal(
    splitPkg.schema,
    'b3.supporting-wave15-tier1-split-regime-candidates/1',
  );
  assert.equal(
    splitPkg.splitArchitectureSummary.splitRegimeBundledCellsCount,
    4,
  );
  assert.equal(
    splitPkg.splitArchitectureSummary.splitRegimeAtomicCandidateCount,
    13,
  );
  assert.equal(
    splitPkg.splitArchitectureSummary.singleRegimePureJ2CellsCount,
    20,
  );
  assert.equal(
    splitPkg.splitArchitectureSummary.totalAtomicPureJ2Candidates,
    33,
  );
  assert.equal(splitPkg.candidates.length, 13);
  assert.equal(splitPkg.thirtyThreeAtomicPureJ2Roster.length, 33);
  assert.equal(splitPkg.bundledCellsResolutionTable.length, 4);
  assert.deepEqual(
    splitPkg.splitArchitectureSummary.replacedBundledUnitIds,
    [...BUNDLED_MULTI_REGIME_UNIT_IDS],
  );

  const byUnitId = new Map(splitPkg.candidates.map((c) => [c.unitId, c]));
  const expectedUnitIds = [
    'P2:da_la:phuc_duc:1',
    'P2:da_la:phuc_duc:2',
    'P2:da_la:phuc_duc:3',
    'P2:da_la:phuc_duc:4',
    'P2:kinh_duong:thien_di:1',
    'P2:kinh_duong:thien_di:2',
    'P2:kinh_duong:thien_di:3',
    'P2:van_khuc:no_boc:1',
    'P2:van_khuc:no_boc:2',
    'P2:van_khuc:no_boc:3',
    'P2:da_la:tai_bach:1',
    'P2:da_la:tai_bach:2',
    'P2:da_la:tai_bach:3',
  ];
  assert.deepEqual(
    splitPkg.candidates.map((c) => c.unitId),
    expectedUnitIds,
  );

  // Verify 0 orphaned requiredDecisions on every atomic split-regime candidate
  for (const cand of splitPkg.candidates) {
    assert.deepEqual(cand.decisionKeyAudit.orphanedDecisionKeys, []);
    assert.equal(cand.decisionKeyAudit.zeroOrphanedDecisions, true);
    const directKeys = [
      ...extractDirectPredicateLeafDecisionKeys(
        cand.conditionsAndExceptions.p2Unit.predicate,
      ),
    ].sort();
    const closedKeys = [...expandDecisionPrerequisiteClosure(directKeys)].sort();
    assert.deepEqual(
      [...cand.conditionsAndExceptions.p2Unit.requiredDecisions].sort(),
      closedKeys,
      `Orphaned or mismatched requiredDecisions on ${cand.unitId}`,
    );

    const rec = computeCanonicalV3ContentDigests({
      unitId: cand.unitId,
      clause: cand.sourceProvenance.clause,
      anchors: cand.anchors,
      predicate: cand.conditionsAndExceptions.p2Unit.predicate,
      requiredDecisions: cand.conditionsAndExceptions.p2Unit.requiredDecisions,
      valence: cand.clausePolarity.overallValence,
      editorial: cand.editorial,
      sourceProvenance: cand.sourceProvenance,
    });
    assert.equal(cand.contentDigest, rec.contentDigest);
    assert.equal(cand.candidateId, rec.candidateId);
    assert.equal(cand.recordId, rec.recordId);
  }

  // Verify P2:da_la:phuc_duc:1..4 eliminates the 3 orphaned decisions from the tautology
  assert.deepEqual(
    byUnitId.get('P2:da_la:phuc_duc:1').conditionsAndExceptions.p2Unit
      .requiredDecisions,
    ['MDC-SUPCTX/1#SUP-SOLO'],
  );
  assert.deepEqual(
    byUnitId.get('P2:da_la:phuc_duc:2').conditionsAndExceptions.p2Unit
      .requiredDecisions,
    ['MDC-SUPBR/1#SUP-BR'],
  );
  assert.deepEqual(
    byUnitId.get('P2:da_la:phuc_duc:3').conditionsAndExceptions.p2Unit
      .requiredDecisions,
    ['MDC-SUPBR/1#SUP-BR'],
  );
  assert.deepEqual(
    byUnitId.get('P2:da_la:phuc_duc:4').conditionsAndExceptions.p2Unit
      .requiredDecisions,
    ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI'],
  );

  // Verify P2:kinh_duong:thien_di:3 preserves 陷地有成 MIXED polarity
  const kdXian = byUnitId.get('P2:kinh_duong:thien_di:3');
  assert.equal(kdXian.clausePolarity.overallValence, 'MIXED');
  assert.equal(
    kdXian.editorial.paragraphs[0].includes(
      'tuy có thành tựu nhưng kẻ dưới nhiều điều không đủ',
    ),
    true,
  );
  assert.equal(
    kdXian.simulatedPostAdoptionEvaluation.scope003ByControl.miaoWithJi.status,
    'NO_MATCH',
  );
  assert.equal(
    byUnitId.get('P2:kinh_duong:thien_di:1').simulatedPostAdoptionEvaluation
      .scope003ByControl.miaoWithJi.status,
    'MATCH',
  );
  assert.equal(
    byUnitId.get('P2:kinh_duong:thien_di:2').simulatedPostAdoptionEvaluation
      .scope003ByControl.miaoWithJi.status,
    'MATCH',
  );

  // Verify P2:van_khuc:no_boc:1..3 closes both the 入廟 + lục sát dark hole and the 7-unstated-branches malefic limb
  assert.equal(
    byUnitId.get('P2:van_khuc:no_boc:1').simulatedPostAdoptionEvaluation
      .scope003ByControl.miaoWithMalefic.status,
    'EXCLUDED',
  );
  assert.equal(
    byUnitId.get('P2:van_khuc:no_boc:2').simulatedPostAdoptionEvaluation
      .scope003ByControl.miaoWithMalefic.status,
    'NO_MATCH',
  );
  assert.equal(
    byUnitId.get('P2:van_khuc:no_boc:3').simulatedPostAdoptionEvaluation
      .scope003ByControl.miaoWithMalefic.status,
    'MATCH',
  );
  assert.equal(
    byUnitId.get('P2:van_khuc:no_boc:1').simulatedPostAdoptionEvaluation
      .scope003ByControl.unstatedBranchWithMalefic.status,
    'NO_MATCH',
  );
  assert.equal(
    byUnitId.get('P2:van_khuc:no_boc:2').simulatedPostAdoptionEvaluation
      .scope003ByControl.unstatedBranchWithMalefic.status,
    'NO_MATCH',
  );
  assert.equal(
    byUnitId.get('P2:van_khuc:no_boc:3').simulatedPostAdoptionEvaluation
      .scope003ByControl.unstatedBranchWithMalefic.status,
    'MATCH',
  );

  // Verify P2:da_la:tai_bach:1..3 closes the 入廟 + 空劫 dark hole
  assert.equal(
    byUnitId.get('P2:da_la:tai_bach:1').simulatedPostAdoptionEvaluation
      .scope003ByControl.miaoWithKongJie.status,
    'EXCLUDED',
  );
  assert.equal(
    byUnitId.get('P2:da_la:tai_bach:2').simulatedPostAdoptionEvaluation
      .scope003ByControl.miaoWithKongJie.status,
    'NO_MATCH',
  );
  assert.equal(
    byUnitId.get('P2:da_la:tai_bach:3').simulatedPostAdoptionEvaluation
      .scope003ByControl.miaoWithKongJie.status,
    'MATCH',
  );
  assert.equal(
    byUnitId.get('P2:da_la:tai_bach:2').simulatedPostAdoptionEvaluation
      .scope003ByControl.xianWithKongJie.status,
    'MATCH',
  );
  assert.equal(
    byUnitId.get('P2:da_la:tai_bach:3').simulatedPostAdoptionEvaluation
      .scope003ByControl.xianWithKongJie.status,
    'MATCH',
  );
});

test('Wave 15 Workstream B: Wikisource Batch K1 (4 Khoc-Hu cells) is strictly isolated behind GATE-RIGHTS-WIKISOURCE-02 and never absorbed into pure-J2', () => {
  const v2 = JSON.parse(fs.readFileSync(REMEDIATION_V2_PATH, 'utf8'));
  const splitPkg = JSON.parse(fs.readFileSync(SPLIT_REGIME_V1_PATH, 'utf8'));

  const k1Ids = new Set(BATCH_K1_RIGHTS_GATED_UNIT_IDS);

  for (const cand of v2.candidates) {
    assert.equal(k1Ids.has(cand.unitId), false);
    assert.equal(cand.sourceProvenance.sourceId, 'TOAN_THU_J2');
    assert.notEqual(cand.sourceBatchId, 'K');
  }
  for (const cand of splitPkg.candidates) {
    assert.equal(k1Ids.has(cand.unitId), false);
    assert.equal(cand.sourceProvenance.sourceId, 'TOAN_THU_J2');
    assert.notEqual(cand.sourceBatchId, 'K');
  }
  for (const item of splitPkg.thirtyThreeAtomicPureJ2Roster) {
    assert.equal(k1Ids.has(item.unitId), false);
  }

  assert.equal(v2.excludedBatchK1.isolatedFromPureJ2ReleasePath, true);
  assert.equal(v2.excludedBatchK1.absorbedIntoPureJ2ReleasePath, false);
  assert.equal(v2.excludedBatchK1.unitCount, 4);
  assert.equal(
    v2.excludedBatchK1.blockingGateId,
    'GATE-RIGHTS-WIKISOURCE-02',
  );
  assert.equal(
    v2.excludedBatchK1.pr917FifthMinorDefectTracked.unitId,
    'P2:thien_hu:phu_mau:1',
  );
  assert.equal(
    v2.excludedBatchK1.pr917FifthMinorDefectTracked.detail.includes('"bán"'),
    true,
  );
  assert.equal(
    splitPkg.excludedBatchK1Summary.isolatedFromPureJ2ReleasePath,
    true,
  );
  assert.equal(
    splitPkg.excludedBatchK1Summary.absorbedIntoPureJ2ReleasePath,
    false,
  );
  assert.equal(
    splitPkg.excludedBatchK1Summary.blockingGateId,
    'GATE-RIGHTS-WIKISOURCE-02',
  );
});

test('Wave 15 Workstream B: every v2 and split-regime candidate passes live ENGINE_CAST witness evaluation, closed-gate UNRESOLVED control, 100% scope-003 parity, and automated editorial precheck', (t) => {
  if (V3_DOMAIN_AUTHORITY_V2_BASE !== '048371b397227c5c585fb26be3c106e1a71eddd7') {
    return t.skip('HISTORICAL_SNAPSHOT_DRIFT: Wave 15 remediation test pins pre-adoption V2 base 048371b3 (trustedBaseRevisionV2 & liveEval==UNRESOLVED)');
  }
  const v2 = JSON.parse(fs.readFileSync(REMEDIATION_V2_PATH, 'utf8'));
  const splitPkg = JSON.parse(fs.readFileSync(SPLIT_REGIME_V1_PATH, 'utf8'));

  const liveCap = loadPublishedDomainAuthority(REPO_ROOT);
  const liveActive = activeDecisions(liveCap);
  const simScope003Set = activeDecisions(
    createSimulatedAdoption({
      decisions: [
        ...liveActive,
        DK.SUP_BR,
        DK.SUP_JI,
        DK.SUP_SISHA,
        DK.SUP_SHA,
        DK.SUP_GRP,
      ],
    }),
  );

  const chartCache = new Map();
  const getCastChart = (rawInput) => {
    const parsed = validateChartInput(rawInput);
    assert.equal(parsed.ok, true);
    const key = JSON.stringify(parsed.value);
    if (!chartCache.has(key)) {
      chartCache.set(key, normalizedChartCastOf(parsed.value));
    }
    return chartCache.get(key).chart;
  };

  for (const cand of [...v2.candidates, ...splitPkg.candidates]) {
    assert.equal(cand.publication, 'WITHHELD');
    assert.equal(cand.registeredInV3Release, false);
    assert.equal(cand.interpretationAllowed, false);
    assert.equal(cand.editorialReviewStatus, EDITORIAL_REVIEW_STATUS);
    assert.equal(
      cand.preAdoptionEvaluation.trustedBaseRevisionV2,
      V3_DOMAIN_AUTHORITY_V2_BASE,
    );

    const check = verifyEditorialCleanlinessAndPins(cand);
    assert.equal(check.validPublicEditorial, true);
    assert.equal(check.rightsWordingIn, false);
    assert.deepEqual(check.personalPredictionHits, []);
    assert.equal(check.hanCharacterLeak, false);
    assert.equal(check.snakeCaseLeak, false);
    assert.equal(check.internalCodeLeak, false);

    assert.equal(validPublicEditorial(cand.editorial), true);
    assert.equal(
      rightsWordingIn({
        ...cand.editorial,
        sourceExplanationVi: cand.editorial.detailVi,
      }),
      false,
    );

    const proseBlob = [
      ...cand.editorial.paragraphs,
      cand.editorial.conditionVi,
      cand.editorial.exclusionVi,
      cand.editorial.cautionVi,
      cand.editorial.detailVi,
      cand.editorial.relationNoticeVi,
      cand.editorial.attributionVi,
      cand.editorial.sourceDisclosureVi,
    ].join('\n');
    assert.deepEqual(personalPredictionHits(proseBlob), []);
    assert.equal(CJK_RE.test(proseBlob), false);
    assert.equal(SNAKE_ID_RE.test(proseBlob), false);
    assert.equal(INTERNAL_CODE_RE.test(proseBlob), false);

    // Witness categories
    const cats = cand.witnesses.witnessClassificationByCategory;
    assert.ok(cats.positiveControls.length >= 1, `Missing positive control on ${cand.unitId}`);
    assert.ok(cats.negativeControls.length >= 1, `Missing negative control on ${cand.unitId}`);
    assert.ok(
      cats.preAdoptionLiveAuthorityUnresolvedControls.length >= 2,
      `Missing pre-adoption unresolved controls on ${cand.unitId}`,
    );
    assert.ok(
      cats.complementExclusionControls.length >= 1,
      `Missing complement/exclusion controls on ${cand.unitId}`,
    );

    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    const liveGateDecisions =
      cand.decisionKeyAudit?.cellCoherenceGateDecisions ?? p2Unit.requiredDecisions;

    for (const [ctrlKey, ctrl] of Object.entries(
      cand.witnesses.engineCastControls,
    )) {
      assert.equal(ctrl.validateChartInputOk, true);
      assert.equal(
        ctrl.input.gender === 1 || ctrl.input.gender === -1,
        true,
        `${cand.unitId}.${ctrlKey} gender must be 1 or -1`,
      );
      const chart = getCastChart(ctrl.input);

      const liveEval = evaluateSupportingPendingUnit({
        p2Unit: { ...p2Unit, requiredDecisions: liveGateDecisions },
        chart,
        active: liveActive,
        requireExplicitSource: true,
      });
      assert.equal(liveEval.status, 'UNRESOLVED');
      assert.equal(
        cand.preAdoptionEvaluation.byControl[ctrlKey].status,
        'UNRESOLVED',
      );

      const simEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: simScope003Set,
        requireExplicitSource: true,
      });
      assert.equal(simEval.status, cand.witnesses.expectedStatuses[ctrlKey]);
      assert.equal(
        simEval.status,
        cand.simulatedPostAdoptionEvaluation.scope003ByControl[ctrlKey].status,
      );
    }
  }
});

test('Wave 15 Workstream B: live v3-release.v1.json and protected Wave 12/14/governance paths are untouched', () => {
  const v3Rel = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, INPUT_ARTIFACT_PATHS.v3Release), 'utf8'),
  );
  const releasedCount = v3Rel.candidates.filter(
    (c) => c.publication === 'released',
  ).length;
  const withheldCount = v3Rel.candidates.filter(
    (c) => c.publication === 'withheld',
  ).length;
  assert.equal(v3Rel.candidates.length, 1162);
  assert.equal(releasedCount, 1151);
  assert.equal(withheldCount, 11);

  const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  }).trim();

  if (branch === 'anti1/wave15-tier1-editorial-remediation') {
    const diffOut = execFileSync(
      'git',
      ['diff', '--name-only', 'origin/main...HEAD'],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    )
      .trim()
      .split(/\r?\n/)
      .filter(Boolean);
    const statusOut = execFileSync(
      'git',
      ['status', '--porcelain', '-uall'],
      {
        cwd: REPO_ROOT,
        encoding: 'utf8',
      },
    )
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => line.slice(3).trim());

    const touched = [...new Set([...diffOut, ...statusOut])].sort();
    for (const relPath of touched) {
      for (const prefix of FORBIDDEN_PATH_PREFIXES) {
        assert.equal(
          relPath === prefix || relPath.startsWith(prefix),
          false,
          `Forbidden path modified on branch: ${relPath}`,
        );
      }
      assert.equal(
        OWNED_FILES_REL.includes(relPath),
        true,
        `Non-owned path modified on branch: ${relPath}`,
      );
    }
  }
});
