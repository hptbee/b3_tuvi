import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  activeDecisions,
  COMBINED_AUTHORITY_MODE,
} from '../src/knowledge/semantics/domainContracts/authority.js';
import { closeDecisions } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
  checkSupGrpGate,
  evalSupGrpCohost,
  SUPGRP_CONTRACT,
  SUPGRP_DECISION_KEY,
  SUPGRP_FIXED_TRINE_ONLY_PAIRS,
  SUPGRP_NEVER_COHOST_PAIRS,
  SUPGRP_REACHABLE_COHOST_PAIRS,
} from '../src/knowledge/semantics/domainContracts/supGrp.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { sectionNoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import {
  buildAnti1ReviewPackage,
  createChartCastCache,
  FORBIDDEN_BRIGHTNESS_5,
  preflightSupportingBatches as runSupportingBatchPreflight,
  resolvePreflightAuthority,
} from '../../scripts/release/preflight-supporting-batches.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const CHART_CACHE = createChartCastCache();

const SA04_DIR = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa04-supgrp-batch-k',
);
const SA04_AUDIT_PATH = path.join(SA04_DIR, 'supgrp-batch-k-audit.v1.json');
const SA04_HANDOFF_PATH = path.join(SA04_DIR, 'HANDOFF_ANTI_1_BATCH_K.md');

const BATCH_K_REL_PATH =
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json';
const BATCH_K_ABS_PATH = path.join(REPO_ROOT, BATCH_K_REL_PATH);

const WAVE3_SUPGRP_REL_PATH =
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json';
const WAVE3_SUPGRP_ABS_PATH = path.join(REPO_ROOT, WAVE3_SUPGRP_REL_PATH);

const NAJ_W1_AUDIT_REL_PATH =
  'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/naj-w1-wave3-supporting-audit.json';
const NAJ_W1_AUDIT_ABS_PATH = path.join(REPO_ROOT, NAJ_W1_AUDIT_REL_PATH);

const EXPECTED_UNIT_IDS = Object.freeze([
  'P2:thien_hu:menh:1',
  'P2:thien_hu:phu_mau:1',
  'P2:thien_khoc:menh:1',
  'P2:thien_khoc:phu_mau:1',
  'P2:van_khuc:huynh_de:1',
  'P2:van_khuc:phuc_duc:1',
  'P2:van_xuong:huynh_de:1',
]);

const EXPECTED_SUBLANE_K1_UNITS = Object.freeze([
  'P2:thien_hu:menh:1',
  'P2:thien_hu:phu_mau:1',
  'P2:thien_khoc:menh:1',
  'P2:thien_khoc:phu_mau:1',
]);

const EXPECTED_SUBLANE_K2_UNITS = Object.freeze([
  'P2:van_khuc:huynh_de:1',
  'P2:van_xuong:huynh_de:1',
]);

const EXPECTED_SUBLANE_K3_UNITS = Object.freeze(['P2:van_khuc:phuc_duc:1']);

const HAN_CHAR_RE = /\p{Script=Han}/u;
const INTERNAL_CODE_LEAK_RE =
  /\b(?:MDC-[A-Z0-9/-]+|P2:[a-z0-9_:]+|SUP-(?:BR|EX1|ZONE|SOLO|XIANGSHENG|GRP|JI|SISHA|SHA)|J[123]:\d+|W1:v2_f\d+)\b/;

function sha256Lf(filePath) {
  const normalized = fs.readFileSync(filePath, 'utf8').replaceAll('\r\n', '\n');
  return crypto.createHash('sha256').update(normalized, 'utf8').digest('hex');
}

function collectPredicateOps(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string') out.push(node);
  if (Array.isArray(node.items)) {
    for (const child of node.items) collectPredicateOps(child, out);
  }
  return out;
}

function getLiveActiveDecisions() {
  return resolvePreflightAuthority(REPO_ROOT).liveActive;
}

test('Wave 6 SA-04: audit JSON and handoff Markdown exist, use LF-only line endings, pass checkMarkdownFile, and pin source SHA-256 digests', () => {
  assert.equal(fs.existsSync(SA04_AUDIT_PATH), true, 'supgrp-batch-k-audit.v1.json must exist');
  assert.equal(fs.existsSync(SA04_HANDOFF_PATH), true, 'HANDOFF_ANTI_1_BATCH_K.md must exist');

  const rawAudit = fs.readFileSync(SA04_AUDIT_PATH, 'utf8');
  const rawHandoff = fs.readFileSync(SA04_HANDOFF_PATH, 'utf8');
  assert.equal(
    rawAudit.includes('\r'),
    false,
    'supgrp-batch-k-audit.v1.json must use LF line endings',
  );
  assert.equal(
    rawHandoff.includes('\r'),
    false,
    'HANDOFF_ANTI_1_BATCH_K.md must use LF line endings',
  );

  const linkErrors = checkMarkdownFile(SA04_HANDOFF_PATH, REPO_ROOT);
  assert.deepEqual(
    linkErrors,
    [],
    `Expected 0 broken links in HANDOFF_ANTI_1_BATCH_K.md, got: ${linkErrors.join('; ')}`,
  );

  const audit = JSON.parse(rawAudit);
  assert.equal(audit.schema, 'b3.wave6-sa04-supgrp-k-audit/1');
  assert.equal(audit.workstreamId, 'SA-04');
  assert.equal(audit.sourceAnti, 'Anti 2');
  assert.equal(audit.targetAnti, 'Anti 1');
  assert.equal(audit.bidirectionalPartnerAnti, 'Anti 3');
  assert.equal(audit.designatedIntegrationWriter, 'Anti 1');
  assert.equal(audit.publication, 'WITHHELD');
  assert.equal(audit.registeredInV3Release, false);
  assert.equal(audit.interpretationAllowed, false);
  assert.equal(audit.sourceAuthentication, 'UNRESOLVED');
  assert.equal(audit.rights, 'UNRESOLVED');

  assert.equal(audit.inputs.batchK.path, BATCH_K_REL_PATH);
  assert.equal(audit.inputs.batchK.lfSha256, sha256Lf(BATCH_K_ABS_PATH));
  assert.equal(audit.inputs.supgrpPreparedCohorts.path, WAVE3_SUPGRP_REL_PATH);
  assert.equal(audit.inputs.supgrpPreparedCohorts.lfSha256, sha256Lf(WAVE3_SUPGRP_ABS_PATH));
  assert.equal(audit.inputs.najW1Wave3SupportingAudit.path, NAJ_W1_AUDIT_REL_PATH);
  assert.equal(audit.inputs.najW1Wave3SupportingAudit.lfSha256, sha256Lf(NAJ_W1_AUDIT_ABS_PATH));

  assert.equal(audit.summary.totalCohorts, 7);
  assert.equal(audit.summary.distinctCells, 7);
  assert.equal(audit.summary.totalBatchWitnessControls, 37);
  assert.equal(audit.summary.supplementalSoloAndAbsentNegativeControls, 8);
  assert.equal(audit.summary.subLaneCount, 3);
  assert.equal(audit.summary.subLaneK1Cohorts, 4);
  assert.equal(audit.summary.subLaneK2Cohorts, 2);
  assert.equal(audit.summary.subLaneK3Cohorts, 1);
  assert.equal(audit.summary.preflightValidationErrors, 0);
  assert.equal(audit.summary.preflightConflicts, 0);
});

test('Wave 6 SA-04: all 7 Batch K candidates pass runSupportingBatchPreflight, 8-field editorial rules, and fail-closed live authority checks', () => {
  const preflight = runSupportingBatchPreflight({
    repoRoot: REPO_ROOT,
    inputs: [BATCH_K_REL_PATH],
    chartCache: CHART_CACHE,
  });
  assert.equal(
    preflight.preflightValid,
    true,
    `Expected Batch K preflight valid, got errors: ${preflight.errors.join('; ')}`,
  );
  assert.equal(preflight.summary.candidateCount, 7);
  assert.equal(preflight.summary.distinctCellCount, 7);
  assert.deepEqual(preflight.errors, []);
  assert.deepEqual(preflight.conflicts, []);

  const reviewPkg = buildAnti1ReviewPackage(preflight);
  assert.equal(preflight.promotionAuthorized, false);
  assert.match(reviewPkg.packageSha256, /^[a-f0-9]{64}$/);
  const preSupctxAuth = loadPublishedDomainAuthority(REPO_ROOT, Date.now(), V3_DOMAIN_AUTHORITY_BASE, 'd539bf6e1f1c0464b448273265ad5457e93b8864');
  const preSupctxPkg = buildAnti1ReviewPackage(
    runSupportingBatchPreflight({
      repoRoot: REPO_ROOT,
      inputs: [BATCH_K_REL_PATH],
      authority: preSupctxAuth,
      chartCache: CHART_CACHE,
    }),
  );
  const audit = JSON.parse(fs.readFileSync(SA04_AUDIT_PATH, 'utf8'));
  assert.equal(preSupctxPkg.packageSha256, audit.summary.anti1ReviewPackageSha256);

  const batchK = JSON.parse(fs.readFileSync(BATCH_K_ABS_PATH, 'utf8'));
  assert.equal(batchK.verifiedWitnessControlCount, 37);
  const unitIds = batchK.candidates.map((c) => c.unitId).sort();
  assert.deepEqual(unitIds, [...EXPECTED_UNIT_IDS]);

  const liveActive = getLiveActiveDecisions();
  assert.equal(liveActive.has(SUPGRP_DECISION_KEY), true, 'Post-#1027 V2 base activates MDC-SUPGRP/1#SUP-GRP');

  const forbiddenBrightnessSet = new Set(FORBIDDEN_BRIGHTNESS_5);

  for (const candidate of batchK.candidates) {
    assert.equal(candidate.publication, 'WITHHELD');
    assert.equal(candidate.registrationStatus, 'NOT_REGISTERED');
    assert.equal(candidate.registeredInV3Release, false);
    assert.equal(candidate.interpretationAllowed, false);
    assert.equal(candidate.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
    assert.equal(candidate.sourceProvenance.rights, 'UNRESOLVED');

    const proseTexts = [
      ...candidate.editorial.paragraphs,
      candidate.editorial.conditionVi,
      candidate.editorial.exclusionVi,
      candidate.editorial.cautionVi,
      candidate.editorial.detailVi,
      candidate.editorial.relationNoticeVi,
      candidate.editorial.attributionVi,
      candidate.editorial.sourceDisclosureVi,
    ];
    for (const text of proseTexts) {
      assert.equal(
        HAN_CHAR_RE.test(text),
        false,
        `${candidate.unitId} Vietnamese editorial prose must contain 0 Han characters`,
      );
      assert.equal(
        INTERNAL_CODE_LEAK_RE.test(text),
        false,
        `${candidate.unitId} Vietnamese editorial prose must contain 0 internal code leaks`,
      );
      assert.deepEqual(
        personalPredictionHits(text),
        [],
        `${candidate.unitId} editorial prose must have 0 personal prediction hits`,
      );
    }

    assert.equal(
      sectionNoticeProblem({
        palace: candidate.palace,
        relationNoticeVi: candidate.editorial.relationNoticeVi,
        conditionVi: candidate.editorial.conditionVi,
      }),
      null,
      `${candidate.unitId} must satisfy OD-H5 section notice rules`,
    );

    const p2Unit = candidate.conditionsAndExceptions.p2Unit;
    const ops = collectPredicateOps(p2Unit.predicate);
    const reqClosed = closeDecisions(candidate.requiredDecisionKeys);
    const hasUnresolvedLeaf = ops.some((n) => n.op === 'unresolved');
    const fullyUnlocked = !hasUnresolvedLeaf && [...reqClosed].every((k) => liveActive.has(k));
    for (const [slotName, control] of Object.entries(candidate.witnesses.controls)) {
      const cast = CHART_CACHE.cast(control.input);
      const liveEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart: cast.chart,
        active: liveActive,
      });
      const expectedLiveStatus = fullyUnlocked
        ? (candidate.witnesses.expectedStatuses?.[slotName] ?? control.simulatedMinimalSubsetStatus)
        : 'UNRESOLVED';
      assert.equal(
        liveEval.status,
        expectedLiveStatus,
        `${candidate.unitId} slot ${slotName} must match post-#1027 live authority status (${expectedLiveStatus})`,
      );
    }

    if (forbiddenBrightnessSet.has(candidate.starId)) {
      assert.equal(
        ops.some((n) => n.op === 'brightness'),
        false,
        `${candidate.unitId} (${candidate.starId}) is in FORBIDDEN_BRIGHTNESS_5 and must not invoke brightness op`,
      );
      assert.equal(
        candidate.requiredDecisionKeys.includes('MDC-SUPBR/1#SUP-BR'),
        false,
        `${candidate.unitId} must not require MDC-SUPBR/1#SUP-BR`,
      );
    }
  }
});

test('Wave 6 SA-04: all 8 supplemental negative controls and 4 primary solo-Khoc controls prove solo thien_khoc and solo thien_hu evaluate to DOES_NOT_APPLY (NO_MATCH) under CO_HOST_ONLY', () => {
  const batchK = JSON.parse(fs.readFileSync(BATCH_K_ABS_PATH, 'utf8'));
  const wave3Prepared = JSON.parse(fs.readFileSync(WAVE3_SUPGRP_ABS_PATH, 'utf8'));
  const audit = JSON.parse(fs.readFileSync(SA04_AUDIT_PATH, 'utf8'));

  assert.equal(SUPGRP_CONTRACT, 'MDC-SUPGRP/1');
  assert.equal(SUPGRP_DECISION_KEY, 'MDC-SUPGRP/1#SUP-GRP');
  assert.equal(SUPGRP_REACHABLE_COHOST_PAIRS.length, 8);
  assert.equal(SUPGRP_FIXED_TRINE_ONLY_PAIRS.length, 2);
  assert.equal(SUPGRP_NEVER_COHOST_PAIRS.length, 2);

  const liveActive = getLiveActiveDecisions();
  const closedLiveActive = new Set([...liveActive].filter((k) => k !== SUPGRP_DECISION_KEY));
  const supgrpGateClosed = checkSupGrpGate([SUPGRP_DECISION_KEY], closedLiveActive);
  assert.equal(supgrpGateClosed.ok, false);

  const supgrpActive = new Set([...liveActive, SUPGRP_DECISION_KEY]);
  const supgrpGateOpen = checkSupGrpGate([SUPGRP_DECISION_KEY], supgrpActive);
  assert.equal(supgrpGateOpen.ok, true);

  const batchKByUnitId = new Map(batchK.candidates.map((c) => [c.unitId, c]));
  let verifiedSupplementalCount = 0;

  for (const unitId of EXPECTED_SUBLANE_K1_UNITS) {
    const candidate = batchKByUnitId.get(unitId);
    assert.ok(candidate, `Missing Batch K candidate ${unitId}`);
    const p2Unit = candidate.conditionsAndExceptions.p2Unit;
    const suppForUnit = wave3Prepared.supplementalNegativeControls[unitId];
    assert.ok(suppForUnit, `Missing Wave 3 supplementalNegativeControls for ${unitId}`);

    // 1. Primary negative control (solo thien_khoc at target palace without thien_hu)
    const primaryNeg = candidate.witnesses.controls.negative;
    const primaryNegChart = CHART_CACHE.cast(primaryNeg.input).chart;
    const primaryNegLive = evaluateSupportingPendingUnit({
      p2Unit,
      chart: primaryNegChart,
      active: closedLiveActive,
    });
    assert.equal(primaryNegLive.status, 'UNRESOLVED');

    const primaryNegSim = evaluateSupportingPendingUnit({
      p2Unit,
      chart: primaryNegChart,
      active: supgrpActive,
    });
    assert.equal(
      primaryNegSim.status,
      'NO_MATCH',
      `${unitId} primary negative (solo thien_khoc) must evaluate to NO_MATCH under MDC-SUPGRP/1`,
    );

    const directPrimaryNeg = evalSupGrpCohost({
      stars: ['thien_khoc', 'thien_hu'],
      hostStars: new Set(primaryNeg.palaceStars),
      target: candidate.palace,
      hostStarId: candidate.starId,
      active: supgrpActive,
    });
    assert.equal(directPrimaryNeg.result, 'NO_MATCH');
    assert.equal(directPrimaryNeg.reason, 'COHOST_PAIR_INCOMPLETE');

    // 2. Supplemental soloThienHu and bothAbsent controls (8 total across 4 units)
    for (const [slotKey, control] of Object.entries(suppForUnit)) {
      const castChart = CHART_CACHE.cast(control.input).chart;
      const liveEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart: castChart,
        active: closedLiveActive,
      });
      assert.equal(
        liveEval.status,
        'UNRESOLVED',
        `${unitId} supplemental.${slotKey} must evaluate to UNRESOLVED under filtered closed authority`,
      );

      const simEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart: castChart,
        active: supgrpActive,
      });
      assert.equal(
        simEval.status,
        'NO_MATCH',
        `${unitId} supplemental.${slotKey} must evaluate to NO_MATCH under MDC-SUPGRP/1`,
      );
      assert.deepEqual(simEval.reasons, control.verifiedSimReasons);

      const directEval = evalSupGrpCohost({
        stars: ['thien_khoc', 'thien_hu'],
        hostStars: new Set(control.palaceStars),
        target: candidate.palace,
        hostStarId: candidate.starId,
        active: supgrpActive,
      });
      assert.equal(
        directEval.result,
        'NO_MATCH',
        `${unitId} supplemental.${slotKey} direct evalSupGrpCohost must return NO_MATCH`,
      );
      assert.equal(directEval.reason, 'COHOST_PAIR_INCOMPLETE');

      verifiedSupplementalCount += 1;
    }
  }

  assert.equal(verifiedSupplementalCount, 8);
  assert.equal(audit.supplementalNegativeControlsAudit.totalControls, 8);
  assert.equal(audit.supplementalNegativeControlsAudit.controls.length, 8);
  assert.equal(
    audit.supplementalNegativeControlsAudit.primarySoloThienKhocCounterparts.length,
    4,
  );
});

test('Wave 6 SA-04: Sub-Lanes K1, K2, and K3 unlock strictly under their designated contract stacks and preserve all 6 mandatory #734 quarantine groups', () => {
  const batchK = JSON.parse(fs.readFileSync(BATCH_K_ABS_PATH, 'utf8'));
  const najW1Audit = JSON.parse(fs.readFileSync(NAJ_W1_AUDIT_ABS_PATH, 'utf8'));
  const audit = JSON.parse(fs.readFileSync(SA04_AUDIT_PATH, 'utf8'));

  const byUnitId = new Map(batchK.candidates.map((c) => [c.unitId, c]));
  const subLaneById = new Map(audit.subLanes.map((s) => [s.subLaneId, s]));
  const liveActive = getLiveActiveDecisions();

  // Sub-Lane K1: 4 Khoc-Hu cohorts unlock under MDC-SUPGRP/1 alone (+ TOAN_THU_WIKISOURCE_J1 originSourceTag)
  const subLaneK1 = subLaneById.get('SUB_LANE_K1_KHOC_HU_J1_COHOST');
  assert.ok(subLaneK1);
  assert.deepEqual(subLaneK1.unitIds, [...EXPECTED_SUBLANE_K1_UNITS]);
  const nonSupCtxLive = [...liveActive].filter((k) => !k.startsWith('MDC-SUPCTX/'));
  const k1Active = new Set([...nonSupCtxLive, 'MDC-SUPGRP/1#SUP-GRP']);
  for (const unitId of EXPECTED_SUBLANE_K1_UNITS) {
    const candidate = byUnitId.get(unitId);
    assert.deepEqual(candidate.requiredContracts, ['MDC-SUPGRP/1']);
    assert.deepEqual(candidate.requiredDecisionKeys, ['MDC-SUPGRP/1#SUP-GRP']);
    assert.equal(candidate.sourceProvenance.originSourceTag, 'TOAN_THU_WIKISOURCE_J1');

    const p2Unit = candidate.conditionsAndExceptions.p2Unit;
    for (const [slotName, control] of Object.entries(candidate.witnesses.controls)) {
      const castChart = CHART_CACHE.cast(control.input).chart;
      const res = evaluateSupportingPendingUnit({
        p2Unit,
        chart: castChart,
        active: k1Active,
      });
      assert.equal(
        res.status,
        control.simulatedMinimalSubsetStatus,
        `Sub-Lane K1 ${unitId} slot ${slotName} mismatch under MDC-SUPGRP/1 alone`,
      );
    }
  }

  // Sub-Lane K2: 2 Xuong-Khuc Huynh De pure J2 cohorts stay UNRESOLVED under SUPGRP alone and unlock under SUPGRP + SUPCTX
  const subLaneK2 = subLaneById.get('SUB_LANE_K2_XUONG_KHUC_HUYNH_DE_PURE_J2');
  assert.ok(subLaneK2);
  assert.deepEqual(subLaneK2.unitIds, [...EXPECTED_SUBLANE_K2_UNITS]);
  const k2Active = new Set([
    ...liveActive,
    'MDC-SUPGRP/1#SUP-GRP',
    'MDC-SUPCTX/1#SUP-EX1',
    'MDC-SUPCTX/1#SUP-ZONE',
  ]);
  for (const unitId of EXPECTED_SUBLANE_K2_UNITS) {
    const candidate = byUnitId.get(unitId);
    assert.deepEqual(candidate.requiredContracts, ['MDC-SUPCTX/1', 'MDC-SUPGRP/1']);
    assert.deepEqual(candidate.requiredDecisionKeys, [
      'MDC-SUPCTX/1#SUP-EX1',
      'MDC-SUPCTX/1#SUP-ZONE',
      'MDC-SUPGRP/1#SUP-GRP',
    ]);
    assert.deepEqual(
      candidate.conditionsAndExceptions.extraRegistrationBlockers,
      [],
      `Sub-Lane K2 ${unitId} is pure J2 and must have 0 extra registration blockers`,
    );
    assert.equal(candidate.sourceProvenance.originSourceTag, 'J2');

    const p2Unit = candidate.conditionsAndExceptions.p2Unit;
    const posChart = CHART_CACHE.cast(candidate.witnesses.controls.positiveMui.input).chart;
    const underSupgrpOnly = evaluateSupportingPendingUnit({
      p2Unit,
      chart: posChart,
      active: k1Active,
    });
    assert.equal(
      underSupgrpOnly.status,
      'UNRESOLVED',
      `Sub-Lane K2 ${unitId} must remain UNRESOLVED under MDC-SUPGRP/1 alone without MDC-SUPCTX/1`,
    );

    for (const [slotName, control] of Object.entries(candidate.witnesses.controls)) {
      const castChart = CHART_CACHE.cast(control.input).chart;
      const res = evaluateSupportingPendingUnit({
        p2Unit,
        chart: castChart,
        active: k2Active,
      });
      assert.equal(
        res.status,
        control.simulatedMinimalSubsetStatus,
        `Sub-Lane K2 ${unitId} slot ${slotName} mismatch under MDC-SUPGRP/1 + MDC-SUPCTX/1`,
      );
    }
  }

  // Sub-Lane K3: 1 W1 primary restoration cohort (P2:van_khuc:phuc_duc:1) unlocks under Trio SUPBR + SUPCTX + SUPSET
  const subLaneK3 = subLaneById.get('SUB_LANE_K3_VAN_KHUC_PHUC_DUC_W1_RESTORATION');
  assert.ok(subLaneK3);
  assert.deepEqual(subLaneK3.unitIds, [...EXPECTED_SUBLANE_K3_UNITS]);
  const k3Active = new Set([
    ...liveActive,
    'MDC-SUPBR/1#SUP-BR',
    'MDC-SUPCTX/1#SUP-EX1',
    'MDC-SUPCTX/1#SUP-ZONE',
    'MDC-SUPSET/1#SUP-JI',
  ]);
  for (const unitId of EXPECTED_SUBLANE_K3_UNITS) {
    const candidate = byUnitId.get(unitId);
    assert.deepEqual(candidate.requiredContracts, [
      'MDC-SUPBR/1',
      'MDC-SUPCTX/1',
      'MDC-SUPSET/1',
    ]);
    assert.deepEqual(candidate.requiredDecisionKeys, [
      'MDC-SUPBR/1#SUP-BR',
      'MDC-SUPCTX/1#SUP-EX1',
      'MDC-SUPCTX/1#SUP-ZONE',
      'MDC-SUPSET/1#SUP-JI',
    ]);
    assert.deepEqual(candidate.conditionsAndExceptions.extraRegistrationBlockers, [
      'W1_V2_F0025_PRIMARY_RESTORATION',
      'W1_BRIGHTNESS_TABLE_CROSS_CHECK',
      'SUPCTX_W1_RESTORATION_SCOPE',
    ]);
    assert.equal(candidate.conditionsAndExceptions.selfExclusionApplied, true);

    const p2Unit = candidate.conditionsAndExceptions.p2Unit;
    const ops = collectPredicateOps(p2Unit.predicate);
    const supSetNode = ops.find((n) => n.op === 'supset_ji');
    assert.ok(supSetNode, 'P2:van_khuc:phuc_duc:1 must include supset_ji');
    assert.equal(supSetNode.hostStarId, 'van_khuc');

    for (const [slotName, control] of Object.entries(candidate.witnesses.controls)) {
      const castChart = CHART_CACHE.cast(control.input).chart;
      const res = evaluateSupportingPendingUnit({
        p2Unit,
        chart: castChart,
        active: k3Active,
      });
      assert.equal(
        res.status,
        control.simulatedMinimalSubsetStatus,
        `Sub-Lane K3 ${unitId} slot ${slotName} mismatch under SUPBR + SUPCTX + SUPSET`,
      );
    }
  }

  // Verify all 6 mandatory #734 quarantine isolation groups and school boundaries remain preserved
  const quarantineAudit = audit.schoolBoundariesAndQuarantineVerification;
  assert.equal(quarantineAudit.mandatoryIsolationGroups6.length, 6);
  assert.equal(najW1Audit.mandatoryIsolationGroups6.length, 6);
  for (let i = 0; i < 6; i += 1) {
    assert.equal(
      quarantineAudit.mandatoryIsolationGroups6[i].id,
      najW1Audit.mandatoryIsolationGroups6[i].id,
    );
    assert.equal(quarantineAudit.mandatoryIsolationGroups6[i].preserved, true);
  }
  assert.equal(
    quarantineAudit.strictEditionAndAuthorSeparation.tiepLam1581VsNajW1NonIdentityConfirmed,
    najW1Audit.strictEditionAndAuthorSeparation.tiepLam1581VsNajW1.nonIdentityConfirmed,
  );
  assert.equal(
    quarantineAudit.strictEditionAndAuthorSeparation.toyoBunkoVII3157HasImage,
    najW1Audit.strictEditionAndAuthorSeparation.toyoBunkoVII_3_157.hasImage,
  );
  assert.equal(
    quarantineAudit.strictEditionAndAuthorSeparation.nguyenPhatLocVsNguyenManhBaoNeverMerged,
    najW1Audit.strictEditionAndAuthorSeparation.nguyenPhatLocVsNguyenManhBao.mustNeverMergeAuthors,
  );
  assert.equal(
    quarantineAudit.strictEditionAndAuthorSeparation.classDModernCopyrightedTextExcluded,
    najW1Audit.governance.modernCopyrightedTextExcluded,
  );
});
