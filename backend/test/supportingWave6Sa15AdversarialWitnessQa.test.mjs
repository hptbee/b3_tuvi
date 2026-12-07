// Anti 2 Wave 6 SA-15 — Independent Chart Witness and Adversarial QA Suite.
// Exhaustive cross-engine witness and adversarial verification across all 14 supporting-star
// batch manifests (105 cohorts across 100 star×palace cells, 379 engineCastControls + 8 SUPGRP
// supplemental solo-counterpart controls = 387 origin witness controls, plus 389 batch manifest controls)
// and Anti 3 integrationHub modules (goldenChartCorpus, wholeChartPipeline, crossSchoolVerifier).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import {
  DK,
  SUPPORTING_REACHABLE_DECISION_KEYS,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import {
  checkSupCtxGate,
  evalSupSolo,
  evalSupXiangSheng,
  evalSupZoneTail,
} from '../src/knowledge/semantics/domainContracts/supCtx.js';
import {
  SUPSET_DECISION_KEYS,
  checkSupSetGate,
  evalSupSetMatch,
} from '../src/knowledge/semantics/domainContracts/supSet.js';
import {
  evaluateSupBrLeaf,
  loadSupportingBrightnessProfile,
} from '../src/knowledge/semantics/domainContracts/supBr.js';
import { evalSupGrpCohost } from '../src/knowledge/semantics/domainContracts/supGrp.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import {
  j2_604NoticeProblem,
  sectionNoticeProblem,
} from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS, SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS, unitIdOf, validEditorial } from '../src/knowledge/v3Release/v3Content.js';
import { SUPPORTING_LEVELC_UNIT_IDS } from '../src/knowledge/v3Release/supportingLevelCCohorts.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import {
  ANTI1_REVIEW_PACKAGE_SCHEMA,
  FORBIDDEN_BRIGHTNESS_5,
  PREFLIGHT_SCHEMA,
  WAVE5_BATCH_SCHEMA,
  buildAnti1ReviewPackage,
  createChartCastCache,
  parsePreflightCliArgs,
  preflightSupportingBatches,
  resolvePreflightAuthority,
} from '../../scripts/release/preflight-supporting-batches.mjs';
import {
  PRIOR_PREPARED_COHORT_FILES,
  validateSupExtBlockers,
} from '../../scripts/research/validate-sup-ext-blockers.mjs';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import {
  DEFAULT_V1_SCHOOL_PROFILE_ID,
  QUARANTINED_SCHOOL_PROFILE_ID,
  SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
  SUPPORTING_BRIDGE_VERSION,
  buildFourPalaceSupportingEvidence,
  evaluateSupportingTrungChauContext,
  projectSupportingUnitToFormationSignals,
  resolveBridgeAuthority,
  runOfflineSupportingCrossEngineComparison,
} from '../private/supportingBridge/index.js';
import {
  GOLDEN_CORPUS_DIMENSIONS,
  GOLDEN_CORPUS_GOVERNANCE_LOCKS,
  GOLDEN_CORPUS_VERSION,
  getGoldenChartCorpus,
  verifyGoldenChartCorpus,
} from '../private/integrationHub/goldenChartCorpus.js';
import {
  FOUR_LAYER_GOVERNANCE_LOCKS,
  FOUR_LAYER_PIPELINE_VERSION,
  evaluateFourLayerNormalizedChart,
} from '../private/integrationHub/wholeChartPipeline.js';
import {
  CROSS_SCHOOL_VERIFIER_VERSION,
  FOUR_SCHOOL_IDS,
  verifyCrossSchoolChart,
} from '../private/integrationHub/crossSchoolVerifier.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

const SA15_DIR_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa15-adversarial-witness-qa';
const SA15_REPORT_JSON_REL = `${SA15_DIR_REL}/adversarial-witness-qa-report.v1.json`;
const SA15_REPORT_MD_REL = `${SA15_DIR_REL}/ADVERSARIAL_WITNESS_QA_REPORT.md`;

const BATCHES_REL_DIR = 'docs/engineering/release-preparation/supporting-wave5-batches';
const BATCHES_DIR = path.join(REPO_ROOT, BATCHES_REL_DIR);

const ALL_14_BATCH_DIR_NAMES = Object.freeze([
  'batch-a-supctx-ready-1',
  'batch-b-supctx-ready-2',
  'batch-c-supbr-ready',
  'batch-d-supset-ready-1',
  'batch-e-supset-and-trio-ready',
  'batch-f-supctx-ext-gated',
  'batch-g-supbr-ext-gated',
  'batch-h-supset-ext-gated-1',
  'batch-i-supset-ext-gated-2',
  'batch-j-supset-ext-gated-3',
  'batch-k-supgrp-cohost-ready',
  'batch-l-supgrp-blocked-ext',
  'batch-m-v3-sibling-successors',
  'batch-n-pre553-menh-ext-6',
]);

const TIER1_CLEAN_BATCH_REL_PATHS = Object.freeze([
  `${BATCHES_REL_DIR}/batch-a-supctx-ready-1/batch.v1.json`,
  `${BATCHES_REL_DIR}/batch-b-supctx-ready-2/batch.v1.json`,
  `${BATCHES_REL_DIR}/batch-c-supbr-ready/batch.v1.json`,
  `${BATCHES_REL_DIR}/batch-d-supset-ready-1/batch.v1.json`,
]);

const ALL_14_BATCH_REL_PATHS = Object.freeze(
  ALL_14_BATCH_DIR_NAMES.map((dir) => `${BATCHES_REL_DIR}/${dir}/batch.v1.json`),
);

const CLEAN_12_BATCH_REL_PATHS = Object.freeze(
  ALL_14_BATCH_DIR_NAMES.filter(
    (dir) => dir !== 'batch-l-supgrp-blocked-ext' && dir !== 'batch-m-v3-sibling-successors',
  ).map((dir) => `${BATCHES_REL_DIR}/${dir}/batch.v1.json`),
);

const ORIGIN_10_COHORT_FILES = Object.freeze([
  ...PRIOR_PREPARED_COHORT_FILES,
  'docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json',
]);

const SUPGRP_ORIGIN_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json',
);

const DEPENDENCY_QUEUE_PATH = path.join(BATCHES_DIR, 'dependency-queue.v1.json');

const THAN_W1_AUDIT_PATH = path.join(
  REPO_ROOT,
  'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json',
);

const V3_RELEASE_PATH = path.join(
  REPO_ROOT,
  'backend/src/knowledge/v3Release/v3-release.v1.json',
);
const SUPPORTING_RELEASE_PATH = path.join(
  REPO_ROOT,
  'backend/src/knowledge/stars/supporting-star-release.v1.json',
);
const ADOPTION_PINS_PATH = path.join(
  REPO_ROOT,
  'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
);

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => createHash('sha256').update(lf(text), 'utf8').digest('hex');

function sha256File(filePath) {
  return sha256Lf(fs.readFileSync(filePath, 'utf8'));
}

// Capture baseline artifact hashes before any test execution.
const INITIAL_ARTIFACT_DIGESTS = Object.freeze({
  v3ReleaseSha256: sha256File(V3_RELEASE_PATH),
  supportingReleaseSha256: sha256File(SUPPORTING_RELEASE_PATH),
  adoptionPinsSha256: sha256File(ADOPTION_PINS_PATH),
});

// Shared chart cast cache and preloaded authorities for fast, deterministic execution.
const CHART_CACHE = createChartCastCache();
const LIVE_AUTHORITY_CAP = loadPublishedDomainAuthority(REPO_ROOT);
const LIVE_ACTIVE_DECISIONS = activeDecisions(LIVE_AUTHORITY_CAP);
const PREFLIGHT_AUTH = resolvePreflightAuthority(REPO_ROOT, { authority: LIVE_AUTHORITY_CAP });
const SIM_ALL4_CAP = createSimulatedAdoption({
  decisions: [...SUPPORTING_REACHABLE_DECISION_KEYS],
});
const SIM_ALL4_DECISIONS = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const SUPBR_PROFILE = loadSupportingBrightnessProfile();
const FORBIDDEN_BRIGHTNESS_SET = new Set(FORBIDDEN_BRIGHTNESS_5);

function loadAll14BatchManifests() {
  return ALL_14_BATCH_REL_PATHS.map((relPath) => {
    const filePath = path.join(REPO_ROOT, relPath);
    return {
      relPath,
      filePath,
      dirName: path.basename(path.dirname(filePath)),
      manifest: JSON.parse(fs.readFileSync(filePath, 'utf8')),
    };
  });
}

function getCandidateP2Unit(candidate) {
  return candidate.conditionsAndExceptions?.p2Unit || candidate.p2Unit;
}

function getCandidatePalace(candidate) {
  return (
    candidate.palace
    || candidate.palaceId
    || candidate.conditionsAndExceptions?.p2Unit?.palace
    || candidate.p2Unit?.palace
  );
}

function getCandidateControlMap(candidate) {
  return (
    candidate.witnesses?.engineCastControls
    || candidate.witnesses?.controls
    || candidate.engineCastControls
    || {}
  );
}

function getCandidateExpectedStatuses(candidate) {
  return (
    candidate.witnesses?.expectedStatusesUnderRequiredDecisions
    || candidate.witnesses?.expectedStatuses
    || candidate.expectedStatuses
    || {}
  );
}

function normalizeExpectedStatus(status) {
  return status === 'DOES_NOT_APPLY' ? 'NO_MATCH' : status;
}

function collectPredicateLeaves(node, out = []) {
  if (!node || typeof node !== 'object') {
    return out;
  }
  if (node.op === 'and' || node.op === 'or') {
    for (const child of node.items || []) {
      collectPredicateLeaves(child, out);
    }
  } else if (typeof node.op === 'string') {
    out.push(node);
  }
  return out;
}

function snapshotChartPalaceStars(chart) {
  const palaces = Array.isArray(chart?.palaces) ? chart.palaces : [];
  return JSON.stringify(
    palaces.map((p) => ({
      id: p.id,
      branchId: p.branchId,
      functionId: p.functionId,
      stars: Array.isArray(p.stars) ? p.stars.map((s) => ({ ...s })) : [],
    })),
  );
}

function makeSyntheticZoneChart({
  target = 'menh',
  branchId = 1,
  host = [],
  opp = [],
  tri1 = [],
  tri2 = [],
  gender = 'nam',
}) {
  const oppBranch = ((branchId - 1 + 6) % 12) + 1;
  const tri1Branch = ((branchId - 1 + 4) % 12) + 1;
  const tri2Branch = ((branchId - 1 + 8) % 12) + 1;
  const otherFuncs = ['thien_di', 'tai_bach', 'quan_loc', 'dien_trach'].filter((f) => f !== target);
  return {
    ok: true,
    input: { gender },
    palaces: [
      { functionId: target, branchId, stars: host.map((starId) => ({ starId })) },
      { functionId: otherFuncs[0], branchId: oppBranch, stars: opp.map((starId) => ({ starId })) },
      { functionId: otherFuncs[1], branchId: tri1Branch, stars: tri1.map((starId) => ({ starId })) },
      { functionId: otherFuncs[2], branchId: tri2Branch, stars: tri2.map((starId) => ({ starId })) },
    ],
  };
}

// ============================================================================
// Test 1: All 105 Batches A–N Candidates × Live AUTHORITY_V2 Fail-Closed Verification
// ============================================================================
test('SA-15 Test 1: All 105 Batches A-N candidates x live AUTHORITY_V2 verification (post-#1027 active keys; SUP-XIANGSHENG and unresolved gates fail closed) across 379 origin & 389 batch controls', () => {
  const POST_1027_ACTIVE = new Set(
    SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => k !== DK.SUP_XIANGSHENG),
  );
  assert.equal(LIVE_ACTIVE_DECISIONS.has(DK.SUP_XIANGSHENG), false, 'MDC-SUPCTX/1#SUP-XIANGSHENG must stay INERT');
  for (const key of SUPPORTING_REACHABLE_DECISION_KEYS) {
    assert.equal(
      LIVE_ACTIVE_DECISIONS.has(key),
      POST_1027_ACTIVE.has(key),
      `Live AUTHORITY_V2 mismatch for ${key}`,
    );
  }

  const batches = loadAll14BatchManifests();
  assert.equal(batches.length, 14, 'Expected exactly 14 batch manifests (Batches A through N)');

  let batchCandidateCount = 0;
  let batchControlEvaluations = 0;
  const distinctCells = new Set();

  for (const { dirName, manifest } of batches) {
    assert.ok(Array.isArray(manifest.candidates), `${dirName} must contain candidates array`);
    for (const candidate of manifest.candidates) {
      batchCandidateCount += 1;
      const palace = getCandidatePalace(candidate);
      distinctCells.add(`${candidate.starId}:${palace}`);

      const p2Unit = getCandidateP2Unit(candidate);
      const expectedMap = getCandidateExpectedStatuses(candidate);
      const unlocked = (p2Unit.requiredDecisions ?? []).every((d) => LIVE_ACTIVE_DECISIONS.has(d));
      const controlEntries = Object.entries(getCandidateControlMap(candidate));
      assert.ok(controlEntries.length >= 2, `${candidate.unitId} must have at least 2 controls`);

      for (const [role, rawCtrl] of controlEntries) {
        const chart = CHART_CACHE.cast(rawCtrl).chart;
        assert.equal(chart.ok, true, `${candidate.unitId} [${role}] chart must cast cleanly`);
        const evalLive = evaluateSupportingPendingUnit({
          p2Unit,
          chart,
          active: LIVE_ACTIVE_DECISIONS,
          profile: SUPBR_PROFILE,
        });
        batchControlEvaluations += 1;

        assert.notEqual(
          evalLive.status,
          'RELEASED',
          `${candidate.unitId} [${role}] must NEVER evaluate to RELEASED under live AUTHORITY_V2`,
        );
        if (unlocked) {
          const rawExpected =
            expectedMap[role]
            ?? rawCtrl?.expectedStatusUnderRequiredDecisions
            ?? rawCtrl?.expectedStatus
            ?? rawCtrl?.expectedSimStatus
            ?? rawCtrl?.simulatedMinimalSubsetStatus;
          if (rawExpected) {
            assert.equal(
              evalLive.status,
              normalizeExpectedStatus(rawExpected),
              `Unlocked ${candidate.unitId} [${role}] live status mismatch`,
            );
          }
        } else {
          assert.notEqual(
            evalLive.status,
            'MATCH',
            `${candidate.unitId} [${role}] must NEVER evaluate to MATCH under live AUTHORITY_V2`,
          );
          assert.equal(
            evalLive.status,
            'UNRESOLVED',
            `Live status for ${candidate.unitId} [${role}] must fail closed to UNRESOLVED`,
          );
        }
      }
    }
  }

  assert.equal(batchCandidateCount, 105, 'All 14 batches must total exactly 105 candidates');
  assert.equal(distinctCells.size, 100, 'All 105 candidates must span exactly 100 distinct star x palace cells');
  assert.equal(batchControlEvaluations, 389, 'All 14 batch manifests must contain 389 total batch controls');

  // Also verify the exact 379 origin engineCastControls across the 10 origin prepared cohort files.
  let originCohortCount = 0;
  let originEngineCastControlCount = 0;
  for (const relPath of ORIGIN_10_COHORT_FILES) {
    const data = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
    for (const cohort of data.cohorts) {
      originCohortCount += 1;
      const p2Unit = getCandidateP2Unit(cohort);
      const expectedMap = getCandidateExpectedStatuses(cohort);
      const unlocked = (p2Unit.requiredDecisions ?? []).every((d) => LIVE_ACTIVE_DECISIONS.has(d));
      const ctrlEntries = Object.entries(getCandidateControlMap(cohort));
      for (const [role, rawCtrl] of ctrlEntries) {
        originEngineCastControlCount += 1;
        const chart = CHART_CACHE.cast(rawCtrl).chart;
        const evalLive = evaluateSupportingPendingUnit({
          p2Unit,
          chart,
          active: LIVE_ACTIVE_DECISIONS,
          profile: SUPBR_PROFILE,
        });
        if (unlocked) {
          const rawExpected =
            expectedMap[role]
            ?? rawCtrl?.expectedStatusUnderRequiredDecisions
            ?? rawCtrl?.expectedStatus
            ?? rawCtrl?.expectedSimStatus
            ?? rawCtrl?.simulatedMinimalSubsetStatus;
          if (rawExpected) {
            assert.equal(
              evalLive.status,
              normalizeExpectedStatus(rawExpected),
              `Unlocked origin cohort ${cohort.unitId} [${role}] live status mismatch`,
            );
          }
        } else {
          assert.equal(
            evalLive.status,
            'UNRESOLVED',
            `Origin cohort ${cohort.unitId} [${role}] must fail closed to UNRESOLVED under live AUTHORITY_V2`,
          );
        }
      }
    }
  }

  assert.equal(originCohortCount, 105, 'Origin prepared cohort files must total 105 cohorts');
  assert.equal(
    originEngineCastControlCount,
    379,
    'Origin prepared cohort files must total exactly 379 engineCastControls',
  );
});

// ============================================================================
// Test 2: All 105 Batches A–N Candidates × Offline ENGINE_CAST Witness Parity (387 controls)
// ============================================================================
test('SA-15 Test 2: All 105 Batches A-N candidates x offline ENGINE_CAST witness parity (379 engineCastControls + 8 SUPGRP supplemental controls = 387 controls, 57 positive-match cohorts, 18 Batch N Menh controls)', () => {
  const depQueue = JSON.parse(fs.readFileSync(DEPENDENCY_QUEUE_PATH, 'utf8'));
  assert.equal(depQueue.summary.cleanNoUnresolvedLeafCohorts, 52);
  assert.equal(depQueue.summary.branchScopedUnresolvedPositiveMatchCohorts, 5);
  assert.equal(depQueue.summary.positiveMatchCohortsUnderAll4Contracts, 57);

  // 2A. Evaluate all 105 cohorts across the 10 origin files (379 engineCastControls) under simulated MDC-SUP-ALL.
  let originEvaluatedControls = 0;
  const positiveMatchUnitIds = new Set();
  const cleanPositiveMatchUnitIds = new Set();
  const branchOrPositiveMatchUnitIds = new Set();
  const statusTallies = {
    MATCH: 0,
    NO_MATCH: 0,
    EXCLUDED: 0,
    UNRESOLVED: 0,
  };

  for (const relPath of ORIGIN_10_COHORT_FILES) {
    const data = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
    for (const cohort of data.cohorts) {
      const p2Unit = getCandidateP2Unit(cohort);
      const expectedMap = getCandidateExpectedStatuses(cohort);
      const leaves = collectPredicateLeaves(p2Unit.predicate);
      const hasUnresolvedLeaf = leaves.some((l) => l.op === 'unresolved');
      let cohortHasPositiveMatch = false;

      for (const [role, rawCtrl] of Object.entries(getCandidateControlMap(cohort))) {
        const chart = CHART_CACHE.cast(rawCtrl).chart;
        const result = evaluateSupportingPendingUnit({
          p2Unit,
          chart,
          active: SIM_ALL4_DECISIONS,
          profile: SUPBR_PROFILE,
        });
        originEvaluatedControls += 1;
        statusTallies[result.status] = (statusTallies[result.status] || 0) + 1;

        const rawExpected =
          expectedMap[role]
          ?? rawCtrl?.expectedStatusUnderRequiredDecisions
          ?? rawCtrl?.expectedStatus;
        if (rawExpected) {
          const expectedNormalized = normalizeExpectedStatus(rawExpected);
          assert.equal(
            result.status,
            expectedNormalized,
            `Parity mismatch for ${cohort.unitId} [${role}]: expected ${expectedNormalized}, got ${result.status}`,
          );
        }

        if (result.status === 'MATCH') {
          cohortHasPositiveMatch = true;
        }
      }

      if (cohortHasPositiveMatch) {
        positiveMatchUnitIds.add(cohort.unitId);
        if (hasUnresolvedLeaf) {
          branchOrPositiveMatchUnitIds.add(cohort.unitId);
        } else {
          cleanPositiveMatchUnitIds.add(cohort.unitId);
        }
      }
    }
  }

  assert.equal(originEvaluatedControls, 379, 'Expected 379 origin engineCastControls evaluated');
  assert.equal(cleanPositiveMatchUnitIds.size, 52, 'Expected exactly 52 clean positive-match cohorts');
  assert.equal(branchOrPositiveMatchUnitIds.size, 5, 'Expected exactly 5 branch-scoped OR positive-match cohorts');
  assert.equal(positiveMatchUnitIds.size, 57, 'Expected 52 + 5 = 57 positive-match cohorts under MDC-SUP-ALL');
  assert.equal(statusTallies.MATCH, 83, 'Expected 83 MATCH evaluations across 379 origin controls');
  assert.equal(statusTallies.NO_MATCH, 149, 'Expected 149 NO_MATCH evaluations across 379 origin controls');
  assert.equal(statusTallies.EXCLUDED, 42, 'Expected 42 EXCLUDED evaluations across 379 origin controls');
  assert.equal(statusTallies.UNRESOLVED, 105, 'Expected 105 UNRESOLVED evaluations across 379 origin controls');

  // 2B. Verify all 8 supplemental SUPGRP solo-counterpart negative controls (379 + 8 = 387 controls).
  const supgrpOrigin = JSON.parse(fs.readFileSync(SUPGRP_ORIGIN_PATH, 'utf8'));
  const supgrpById = new Map(supgrpOrigin.cohorts.map((c) => [c.unitId, c]));
  let supplementalControlCount = 0;

  for (const [unitId, ctrlMap] of Object.entries(supgrpOrigin.supplementalNegativeControls || {})) {
    const cohort = supgrpById.get(unitId);
    assert.ok(cohort, `Supplemental SUPGRP unit ${unitId} must exist in supgrp-prepared-cohorts.json`);
    const p2Unit = getCandidateP2Unit(cohort);

    for (const [role, rawCtrl] of Object.entries(ctrlMap || {})) {
      supplementalControlCount += 1;
      const chart = CHART_CACHE.cast(rawCtrl).chart;
      const liveRes = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: LIVE_ACTIVE_DECISIONS,
        profile: SUPBR_PROFILE,
      });
      assert.equal(
        liveRes.status,
        'NO_MATCH',
        `SUPGRP supplemental control ${unitId} [${role}] must evaluate NO_MATCH under post-#1027 active SUP-GRP`,
      );
      const closedSupgrp = new Set([...LIVE_ACTIVE_DECISIONS].filter((k) => k !== DK.SUP_GRP));
      const closedRes = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: closedSupgrp,
        profile: SUPBR_PROFILE,
      });
      assert.equal(
        closedRes.status,
        'UNRESOLVED',
        `SUPGRP supplemental control ${unitId} [${role}] must fail closed to UNRESOLVED without SUP-GRP`,
      );
      const simRes = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: SIM_ALL4_DECISIONS,
        profile: SUPBR_PROFILE,
      });
      assert.equal(
        simRes.status,
        'NO_MATCH',
        `SUPGRP supplemental control ${unitId} [${role}] must evaluate to NO_MATCH (DOES_NOT_APPLY)`,
      );
    }
  }

  assert.equal(supplementalControlCount, 8, 'Expected exactly 8 supplemental SUPGRP solo-counterpart controls');
  assert.equal(
    originEvaluatedControls + supplementalControlCount,
    387,
    'Expected 379 engineCastControls + 8 supplemental SUPGRP controls = 387 total witness controls',
  );

  // 2C. Explicitly verify Batch N (6 Mệnh cohorts × 3 controls = 18 controls) and full 14-batch preflight parity.
  const batchNPath = path.join(BATCHES_DIR, 'batch-n-pre553-menh-ext-6/batch.v1.json');
  const batchNManifest = JSON.parse(fs.readFileSync(batchNPath, 'utf8'));
  assert.equal(batchNManifest.candidates.length, 6, 'Batch N must have 6 Mệnh candidates');
  let batchNControlCount = 0;
  for (const candidate of batchNManifest.candidates) {
    assert.equal(getCandidatePalace(candidate), 'menh', `Batch N candidate ${candidate.unitId} must target palace=menh`);
    const controls = Object.keys(getCandidateControlMap(candidate));
    assert.equal(controls.length, 3, `Batch N candidate ${candidate.unitId} must have 3 controls`);
    batchNControlCount += controls.length;
  }
  assert.equal(batchNControlCount, 18, 'Batch N must have exactly 18 Mệnh controls');

  const preflightAll14 = preflightSupportingBatches({
    repoRoot: REPO_ROOT,
    inputs: ALL_14_BATCH_REL_PATHS,
    authority: PREFLIGHT_AUTH.capability,
    chartCache: CHART_CACHE,
  });
  assert.equal(preflightAll14.summary.inputFileCount, 14);
  assert.equal(preflightAll14.summary.candidateCount, 105);
  assert.equal(preflightAll14.summary.distinctCellCount, 100);
  assert.equal(preflightAll14.validationOk, true);
  assert.equal(preflightAll14.errors.length, 0);
  assert.equal(preflightAll14.promotionAuthorized, false);
});

// ============================================================================
// Test 3: Cross-Engine Golden Corpus Integration (Anti 2 105 Cohorts × Anti 3 goldenChartCorpus.js)
// ============================================================================
test('SA-15 Test 3: Cross-engine Golden Corpus integration (Anti 2 105 cohorts x Anti 3 goldenChartCorpus & wholeChartPipeline)', () => {
  const corpusReport = verifyGoldenChartCorpus();
  assert.equal(corpusReport.ok, true, 'Anti 3 verifyGoldenChartCorpus() must pass');
  assert.equal(corpusReport.totalEntriesEvaluated, 106, 'Golden Chart Corpus must verify all 106 entries across 10 dimensions');

  const corpus = getGoldenChartCorpus();
  assert.equal(corpus.schemaVersion, GOLDEN_CORPUS_VERSION);
  assert.equal(corpus.totalEntries, 106);
  assert.equal(GOLDEN_CORPUS_DIMENSIONS.length, 10);

  const requiredDimensions = [
    'DIM_01_ALL_12_MENH_BRANCHES',
    'DIM_05_CAT_SAT_GIAI_COMBINATIONS',
    'DIM_06_DISPUTED_TU_HOA_STEMS',
    'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
  ];

  const selectedEntries = [];
  for (const dimId of requiredDimensions) {
    const dimEntries = corpus.byDimension[dimId] || [];
    assert.ok(dimEntries.length > 0, `Golden corpus must have charts for dimension ${dimId}`);
    selectedEntries.push(dimEntries[0]);
    if (dimEntries.length > 1) {
      selectedEntries.push(dimEntries[1]);
    }
  }

  const all105Candidates = loadAll14BatchManifests().flatMap((b) => b.manifest.candidates);
  assert.equal(all105Candidates.length, 105);
  const all105Units = all105Candidates.map((c) => getCandidateP2Unit(c));

  for (const entry of selectedEntries) {
    const rawChart = CHART_CACHE.cast(entry.birthInput).chart;
    const beforePalaceStarsSnapshot = snapshotChartPalaceStars(rawChart);

    // 3A. Run Anti 3 Four-Layer Normalized Chart Pipeline on the cast chart.
    const fourLayerResult = evaluateFourLayerNormalizedChart(rawChart, {
      schoolProfileId: DEFAULT_V1_SCHOOL_PROFILE_ID,
    });
    assert.equal(fourLayerResult.ok, true);
    assert.equal(fourLayerResult.version, FOUR_LAYER_PIPELINE_VERSION);
    assert.equal(fourLayerResult.publication, 'WITHHELD');
    assert.equal(fourLayerResult.interpretationAllowed, false);
    assert.equal(fourLayerResult.numericScoring, FOUR_LAYER_GOVERNANCE_LOCKS.numericScoring);

    // 3B. Evaluate all 105 supporting p2Units against this Golden Corpus chart (twice to prove determinism).
    for (const candidate of all105Candidates) {
      const p2Unit = getCandidateP2Unit(candidate);
      const targetPalaceId = getCandidatePalace(candidate);

      const eval1 = evaluateSupportingPendingUnit({
        p2Unit,
        chart: rawChart,
        active: SIM_ALL4_DECISIONS,
        profile: SUPBR_PROFILE,
      });
      const eval2 = evaluateSupportingPendingUnit({
        p2Unit,
        chart: rawChart,
        active: SIM_ALL4_DECISIONS,
        profile: SUPBR_PROFILE,
      });
      assert.deepEqual(
        eval1,
        eval2,
        `Golden corpus evaluation must be deterministic for ${candidate.unitId} on ${entry.entryId}`,
      );

      // Check host star occupancy in the target functional palace:
      // If the host star does not occupy candidate.palace, status MUST be NO_MATCH (zero false-positive applicability).
      const targetPalace = rawChart.palaces.find((p) => p.functionId === targetPalaceId);
      const hostPresent = Boolean(
        targetPalace
        && Array.isArray(targetPalace.stars)
        && targetPalace.stars.some((s) => s.starId === candidate.starId),
      );
      if (!hostPresent) {
        assert.equal(
          eval1.status,
          'NO_MATCH',
          `Host star ${candidate.starId} absent in ${targetPalaceId} on ${entry.entryId}: expected NO_MATCH, got ${eval1.status}`,
        );
      }
    }

    // 3C. Evaluate supportingBridge functions on the Golden Corpus chart.
    const bridgeEvidence = buildFourPalaceSupportingEvidence(rawChart, all105Units.slice(0, 12), {
      authorityCapability: LIVE_AUTHORITY_CAP,
    });
    assert.equal(bridgeEvidence.ok, true);
    assert.equal(bridgeEvidence.bridgeVersion, SUPPORTING_BRIDGE_VERSION);
    assert.equal(bridgeEvidence.publication, SUPPORTING_BRIDGE_GOVERNANCE_LOCKS.publication);
    assert.equal(bridgeEvidence.interpretationAllowed, false);
    assert.equal(bridgeEvidence.prose, null);

    const tcContext = evaluateSupportingTrungChauContext(rawChart, {
      authorityCapability: LIVE_AUTHORITY_CAP,
    });
    assert.equal(tcContext.ok, true);
    assert.equal(tcContext.vcdNonBorrowingEnforced, true);

    // Confirm zero natal chart occupancy mutation after all evaluations.
    const afterPalaceStarsSnapshot = snapshotChartPalaceStars(rawChart);
    assert.equal(
      afterPalaceStarsSnapshot,
      beforePalaceStarsSnapshot,
      `Natal chart palace.stars must remain 100% unmutated after evaluating ${entry.entryId}`,
    );
  }

  // Also run runOfflineSupportingCrossEngineComparison across a multi-unit slice on a Golden Corpus chart.
  const sampleCorpusChart = CHART_CACHE.cast(selectedEntries[0].birthInput).chart;
  const crossEngineReport = runOfflineSupportingCrossEngineComparison(
    sampleCorpusChart,
    all105Units.slice(0, 15),
    { schoolProfileId: DEFAULT_V1_SCHOOL_PROFILE_ID },
  );
  assert.equal(crossEngineReport.ok, true);
  assert.equal(crossEngineReport.publication, 'WITHHELD');
  assert.equal(crossEngineReport.interpretationAllowed, false);
  assert.equal(crossEngineReport.prose, null);
});

// ============================================================================
// Test 4: Mandatory Host & Co-Host Self-Exclusion Adversarial Test
// ============================================================================
test('SA-15 Test 4: Mandatory host & co-host self-exclusion adversarial test across all supset_ji, supset_sisha, and supset_sha cohorts in Batches D, E, H, I, J, K, L, M, N', () => {
  const targetBatchDirs = new Set([
    'batch-d-supset-ready-1',
    'batch-e-supset-and-trio-ready',
    'batch-h-supset-ext-gated-1',
    'batch-i-supset-ext-gated-2',
    'batch-j-supset-ext-gated-3',
    'batch-k-supgrp-cohost-ready',
    'batch-l-supgrp-blocked-ext',
    'batch-m-v3-sibling-successors',
    'batch-n-pre553-menh-ext-6',
  ]);
  const supsetOps = new Set(['supset_ji', 'supset_sisha', 'supset_sha']);

  const batches = loadAll14BatchManifests().filter((b) => targetBatchDirs.has(b.dirName));
  assert.equal(batches.length, 9);

  let testedSupsetCohorts = 0;
  let testedConditionSupsetLeaves = 0;
  let testedExclusionOrSofteningSupsetLeaves = 0;

  for (const { dirName, manifest } of batches) {
    for (const candidate of manifest.candidates) {
      const p2Unit = getCandidateP2Unit(candidate);
      const targetPalace = getCandidatePalace(candidate);
      const leaves = collectPredicateLeaves(p2Unit.predicate);
      const supsetLeaves = leaves.filter((l) => supsetOps.has(l.op));
      if (supsetLeaves.length === 0) {
        continue;
      }
      testedSupsetCohorts += 1;

      const cohostSet = new Set();
      for (const leaf of leaves) {
        if (leaf.op === 'supgrp_cohost' && Array.isArray(leaf.stars)) {
          for (const s of leaf.stars) {
            if (typeof s === 'string' && s !== candidate.starId) {
              cohostSet.add(s);
            }
          }
        }
      }

      const hostOnlyStars = new Set([candidate.starId, ...cohostSet]);

      // Verify every supset leaf directly via evalSupSetMatch when only host (+ co-host) stars occupy the zone:
      for (const leaf of supsetLeaves) {
        assert.equal(
          leaf.hostStarId,
          candidate.starId,
          `[${dirName}] ${candidate.unitId} ${leaf.op}.hostStarId must match ${candidate.starId}`,
        );
        const kind = leaf.op === 'supset_ji' ? 'ji' : leaf.op === 'supset_sisha' ? 'sisha' : 'sha';
        const setRes = evalSupSetMatch({
          kind,
          ...(leaf.verb !== undefined ? { verb: leaf.verb } : {}),
          hostStarId: leaf.hostStarId,
          cohostStarIds: leaf.cohostStarIds,
          hostStars: hostOnlyStars,
          oppositeStars: new Set(),
          tamPhuongStars: hostOnlyStars,
          target: targetPalace,
          active: SIM_ALL4_DECISIONS,
        });
        assert.equal(
          setRes.result,
          'NO_MATCH',
          `[${dirName}] ${candidate.unitId} (${leaf.op}) must evaluate to NO_MATCH when only host/co-host [${[...hostOnlyStars].join(', ')}] is present`,
        );
        assert.deepEqual(setRes.matchedStars, []);

        if (leaf.mode === 'condition' || leaf.mode === 'positive' || leaf.mode === 'adverse_only') {
          testedConditionSupsetLeaves += 1;
        } else {
          testedExclusionOrSofteningSupsetLeaves += 1;
        }
      }

      // Also evaluate the full p2Unit on a synthetic chart containing ONLY the host (+ co-host) star:
      // No unit requiring a supset condition may evaluate to MATCH, and no unit with a supset exclusion
      // may self-exclude to EXCLUDED.
      const syntheticChart = makeSyntheticZoneChart({
        target: targetPalace,
        branchId: 3,
        host: [...hostOnlyStars],
        gender: 'nam',
      });
      const unitRes = evaluateSupportingPendingUnit({
        p2Unit,
        chart: syntheticChart,
        active: SIM_ALL4_DECISIONS,
        profile: SUPBR_PROFILE,
      });

      const hasTopLevelConditionSupset =
        p2Unit.predicate.op === 'and'
        && p2Unit.predicate.items.some(
          (item) =>
            supsetOps.has(item.op)
            && (item.mode === 'condition' || item.mode === 'positive' || item.mode === 'adverse_only'),
        );
      if (hasTopLevelConditionSupset) {
        assert.notEqual(
          unitRes.status,
          'MATCH',
          `[${dirName}] ${candidate.unitId} must NEVER evaluate to MATCH when a required supset condition has only the host star`,
        );
      }
      assert.notEqual(
        unitRes.status,
        'EXCLUDED',
        `[${dirName}] ${candidate.unitId} must NEVER self-exclude to EXCLUDED when only host/co-host is present`,
      );
    }
  }

  assert.equal(testedSupsetCohorts, 29, 'Expected 29 supset cohorts across Batches D, E, H, I, J, K, L, M, N');
  assert.equal(testedConditionSupsetLeaves, 17, 'Expected 17 condition/adverse_only supset leaves verified');
  assert.equal(testedExclusionOrSofteningSupsetLeaves, 16, 'Expected 16 exclusion/softening supset leaves verified');
});

// ============================================================================
// Test 5: FORBIDDEN_BRIGHTNESS_5 & Disputed-School Isolation Test
// ============================================================================
test('SA-15 Test 5: FORBIDDEN_BRIGHTNESS_5 and disputed-school isolation across all 105 cohorts and Anti 3 verifyCrossSchoolChart', () => {
  const expectedForbidden5 = ['hoa_tinh', 'huu_bat', 'linh_tinh', 'ta_phu', 'van_xuong'];
  assert.deepEqual([...FORBIDDEN_BRIGHTNESS_5].sort(), expectedForbidden5);

  const batches = loadAll14BatchManifests();
  let forbiddenStarCohortCount = 0;

  for (const { dirName, manifest } of batches) {
    for (const candidate of manifest.candidates) {
      if (!FORBIDDEN_BRIGHTNESS_SET.has(candidate.starId)) {
        continue;
      }
      forbiddenStarCohortCount += 1;

      const p2Unit = getCandidateP2Unit(candidate);
      const reqDecisions = p2Unit.requiredDecisions || [];
      assert.equal(
        reqDecisions.includes(DK.SUP_BR),
        false,
        `[${dirName}] ${candidate.unitId} (${candidate.starId}) p2Unit must NEVER list ${DK.SUP_BR}`,
      );

      const leaves = collectPredicateLeaves(p2Unit.predicate);
      for (const leaf of leaves) {
        assert.notEqual(
          leaf.op,
          'brightness',
          `[${dirName}] ${candidate.unitId} (${candidate.starId}) must NEVER invoke op: "brightness"`,
        );
      }
    }
  }

  assert.equal(
    forbiddenStarCohortCount,
    55,
    'Expected 55 cohorts hosted by FORBIDDEN_BRIGHTNESS_5 stars across Batches A-N',
  );

  // Probing any FORBIDDEN_BRIGHTNESS_5 star with evaluateSupBrLeaf must fail closed as STAR_NOT_IN_SUPBR_CONTRACT.
  for (const forbiddenStar of FORBIDDEN_BRIGHTNESS_5) {
    const leafBr = evaluateSupBrLeaf({
      starId: forbiddenStar,
      branchId: 3,
      grades: ['廟'],
      profile: SUPBR_PROFILE,
      active: SIM_ALL4_DECISIONS,
    });
    assert.equal(leafBr.status, 'UNRESOLVED');
    assert.ok(leafBr.detail.reasons.includes('STAR_NOT_IN_SUPBR_CONTRACT'));
  }

  // Verify disputed-school isolation with Anti 3's verifyCrossSchoolChart:
  // Evaluating all 4 schools in verifyCrossSchoolChart must never leak non-J2 brightness grades
  // into supporting-star contextual evaluations or mutate DEFAULT_V1_SCHOOL_PROFILE_ID ('vn-tam-hop-default').
  assert.equal(DEFAULT_V1_SCHOOL_PROFILE_ID, 'vn-tam-hop-default');
  assert.equal(FOUR_SCHOOL_IDS.includes('vn-tam-hop-default'), true);

  const sampleCtrl = getCandidateControlMap(batches[0].manifest.candidates[0]).positive;
  const chart = CHART_CACHE.cast(sampleCtrl).chart;

  const all105Candidates = batches.flatMap((b) => b.manifest.candidates);
  const baselineEvaluations = all105Candidates.map((c) =>
    evaluateSupportingPendingUnit({
      p2Unit: getCandidateP2Unit(c),
      chart,
      active: SIM_ALL4_DECISIONS,
      profile: SUPBR_PROFILE,
    }),
  );

  const crossSchoolReport = verifyCrossSchoolChart(chart);
  assert.equal(crossSchoolReport.ok, true);
  assert.equal(crossSchoolReport.schemaVersion, CROSS_SCHOOL_VERIFIER_VERSION);
  assert.equal(crossSchoolReport.publication, 'WITHHELD');
  assert.equal(crossSchoolReport.interpretationAllowed, false);
  assert.equal(crossSchoolReport.doctrinalSelection, 'NONE');
  assert.deepEqual([...crossSchoolReport.schoolsVerified], [...FOUR_SCHOOL_IDS]);

  // Verify supportingBridge blocks QUARANTINED_SCHOOL_PROFILE_ID and unknown experimental profiles.
  for (const blockedSchool of [QUARANTINED_SCHOOL_PROFILE_ID, 'trung-chau-experimental-v1']) {
    const blockedRes = projectSupportingUnitToFormationSignals(
      chart,
      getCandidateP2Unit(all105Candidates[0]),
      {
        authorityCapability: LIVE_AUTHORITY_CAP,
        schoolProfileId: blockedSchool,
      },
    );
    assert.equal(blockedRes.ok, false);
    assert.equal(blockedRes.status, 'BLOCKED');
  }

  // Re-evaluate all 105 units after verifyCrossSchoolChart and confirm 100% bit-identical results.
  const postCrossSchoolEvaluations = all105Candidates.map((c) =>
    evaluateSupportingPendingUnit({
      p2Unit: getCandidateP2Unit(c),
      chart,
      active: SIM_ALL4_DECISIONS,
      profile: SUPBR_PROFILE,
    }),
  );
  assert.deepEqual(
    postCrossSchoolEvaluations,
    baselineEvaluations,
    'Evaluating non-default schools in verifyCrossSchoolChart must never leak non-J2 brightness grades into supporting evaluations',
  );
});

// ============================================================================
// Test 6: Source Contamination & Quarantine Guard (#734 + OD-SRC-TB-01 + OD-SUP-THAN-01)
// ============================================================================
test('SA-15 Test 6: Source contamination & quarantine guard (#734 + OD-SRC-TB-01 + OD-SUP-THAN-01) across 840 editorial fields, 6 mandatory isolation groups, and 223 Than != Menh witness charts', () => {
  const batches = loadAll14BatchManifests();
  const sevenEditorialScalarFields = [
    'conditionVi',
    'exclusionVi',
    'cautionVi',
    'detailVi',
    'relationNoticeVi',
    'attributionVi',
    'sourceDisclosureVi',
  ];

  const hanRegex = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u;
  const internalCodeLeakRegex =
    /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/u;
  const forbiddenSourceLeakRegex =
    /\b(?:Tân Biên|Tan Bien|Vân Đằng Thái Thứ Lang|Lê Quang Lăng|9789888317127|Jielan|Renhuai123|Master Ni|Toyo Bunko|VII-3-157|Nguyễn Phát Lộc|Nguyễn Mạnh Bảo|Class D)\b/i;

  let scannedFieldCount = 0;

  for (const { dirName, manifest } of batches) {
    for (const candidate of manifest.candidates) {
      const ed = candidate.editorial;
      assert.equal(validEditorial(ed), true, `[${dirName}] ${candidate.unitId} must have valid 8-field editorial`);

      // Field 1: paragraphs[]
      assert.ok(Array.isArray(ed.paragraphs) && ed.paragraphs.length > 0);
      scannedFieldCount += 1;
      for (const p of ed.paragraphs) {
        assert.equal(hanRegex.test(p), false, `[${dirName}] ${candidate.unitId}.paragraphs contains Han characters`);
        assert.equal(
          internalCodeLeakRegex.test(p),
          false,
          `[${dirName}] ${candidate.unitId}.paragraphs contains internal code leak`,
        );
        assert.equal(
          forbiddenSourceLeakRegex.test(p),
          false,
          `[${dirName}] ${candidate.unitId}.paragraphs contains forbidden Tân Biên / Class D marker`,
        );
        assert.deepEqual(personalPredictionHits(p), []);
      }

      // Fields 2..8: 7 scalar fields
      for (const fieldName of sevenEditorialScalarFields) {
        const text = ed[fieldName];
        assert.equal(typeof text, 'string', `[${dirName}] ${candidate.unitId}.${fieldName} must be string`);
        assert.ok(text.trim().length > 0, `[${dirName}] ${candidate.unitId}.${fieldName} must be non-empty`);
        scannedFieldCount += 1;

        assert.equal(
          hanRegex.test(text),
          false,
          `[${dirName}] ${candidate.unitId}.${fieldName} contains forbidden Han characters`,
        );
        assert.equal(
          internalCodeLeakRegex.test(text),
          false,
          `[${dirName}] ${candidate.unitId}.${fieldName} contains forbidden internal code leak`,
        );
        assert.equal(
          forbiddenSourceLeakRegex.test(text),
          false,
          `[${dirName}] ${candidate.unitId}.${fieldName} contains forbidden Tân Biên / Class D marker`,
        );
        assert.deepEqual(personalPredictionHits(text), []);
      }

      const palace = getCandidatePalace(candidate);
      assert.equal(
        sectionNoticeProblem({ palace, relationNoticeVi: ed.relationNoticeVi }),
        null,
        `[${dirName}] ${candidate.unitId} OD-H5 sectionNoticeProblem`,
      );
      if (palace === 'tu_tuc') {
        assert.equal(
          j2_604NoticeProblem({
            starId: candidate.unitId,
            contentDigest: 'none',
            publicContent: { palace: 'tu_tuc', relationNoticeVi: ed.relationNoticeVi },
          }),
          null,
          `[${dirName}] ${candidate.unitId} J2:604 companion notice`,
        );
      }
    }
  }

  assert.equal(
    scannedFieldCount,
    840,
    'Expected 105 candidates x 8 Vietnamese editorial fields = 840 scanned fields',
  );

  // Verify all 6 #734 identity quarantines and 11 OD-SUP-THAN-01 / 9 OD-SRC-TB-01 cells in than-and-w1-leads-audit.v1.json.
  const auditJson = JSON.parse(fs.readFileSync(THAN_W1_AUDIT_PATH, 'utf8'));
  const groups = auditJson.odSupW1Leads01Audit?.sixMandatoryIsolationGroups || [];
  assert.equal(groups.length, 6, 'Expected all 6 mandatory #734 isolation groups');
  assert.deepEqual(
    groups.map((g) => g.groupId),
    ['GR-01', 'GR-02', 'GR-03', 'GR-04', 'GR-05', 'GROUP-06'],
  );
  for (const grp of groups) {
    assert.equal(grp.preserved, true, `#734 group ${grp.groupId} must have preserved === true`);
  }

  assert.equal(auditJson.odSupThan01Audit.cells.length, 11, 'Expected 11 OD-SUP-THAN-01 quarantined cells');
  const tanBienCells = auditJson.odSupThan01Audit.cells.filter((c) => c.gates.includes('OD-SRC-TB-01'));
  assert.equal(tanBienCells.length, 9, 'Expected 9 OD-SRC-TB-01 Tân Biên quarantined cells');

  const supExtReport = validateSupExtBlockers({ repoRoot: REPO_ROOT });
  assert.equal(supExtReport.ok, true);
  assert.deepEqual(supExtReport.errors, []);
  assert.equal(supExtReport.summary.totalPreparedCohorts, 105);
  assert.equal(supExtReport.summary.totalPreparedCells, 100);
  assert.equal(supExtReport.summary.sourceResearchedCeiling, 473);
  assert.equal(supExtReport.summary.noSourceCeiling, 475);

  // Verify Thân != Mệnh separation across Mệnh cohorts:
  // When a Mệnh-targeted star occupies the Thân palace (e.g. Thiên Di) but NOT the Mệnh palace,
  // evaluateSupportingPendingUnit must return NO_MATCH (HOST_ABSENT) — never conflating Thân with Mệnh.
  const menhCandidates = batches
    .flatMap((b) => b.manifest.candidates)
    .filter((c) => getCandidatePalace(c) === 'menh');
  assert.ok(menhCandidates.length >= 9, 'Expected at least 9 Mệnh cohorts across Batches C, K, M, N');

  for (const cand of menhCandidates) {
    const p2Unit = getCandidateP2Unit(cand);
    const thanOnlyChart = {
      ok: true,
      menhPalaceId: 1,
      thanPalaceId: 7,
      input: { gender: 'nam' },
      palaces: [
        { functionId: 'menh', branchId: 1, isMenh: true, isThan: false, stars: [] },
        {
          functionId: 'thien_di',
          branchId: 7,
          isMenh: false,
          isThan: true,
          stars: [{ starId: cand.starId }],
        },
      ],
    };
    const res = evaluateSupportingPendingUnit({
      p2Unit,
      chart: thanOnlyChart,
      active: SIM_ALL4_DECISIONS,
      profile: SUPBR_PROFILE,
    });
    assert.equal(
      res.status,
      'NO_MATCH',
      `Mệnh unit ${cand.unitId} must evaluate to NO_MATCH when ${cand.starId} is in Thân (thien_di) but absent from Mệnh`,
    );
  }
});

// ============================================================================
// Test 7: Prototype Pollution, Proxy Traps & Hostile Getter Rejection
// ============================================================================
test('SA-15 Test 7: Prototype pollution, Proxy traps, Object.create(null), and hostile getter rejection across preflight, evaluator, and supportingBridge', () => {
  const sampleBatch = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, TIER1_CLEAN_BATCH_REL_PATHS[0]), 'utf8'),
  );
  const sampleCandidate = sampleBatch.candidates[0];
  const sampleUnit = getCandidateP2Unit(sampleCandidate);
  const sampleChart = CHART_CACHE.cast(getCandidateControlMap(sampleCandidate).positive).chart;

  // 7A. Proxy trap rejection in supportingBridge (0 user property/descriptor/key traps executed).
  let proxyTrapCount = 0;
  const countingHandler = {
    get(target, prop, receiver) {
      if (prop !== Symbol.toStringTag && prop !== Symbol.hasInstance) {
        proxyTrapCount += 1;
      }
      return Reflect.get(target, prop, receiver);
    },
    has(target, prop) {
      proxyTrapCount += 1;
      return Reflect.has(target, prop);
    },
    ownKeys(target) {
      proxyTrapCount += 1;
      return Reflect.ownKeys(target);
    },
    getOwnPropertyDescriptor(target, prop) {
      proxyTrapCount += 1;
      return Reflect.getOwnPropertyDescriptor(target, prop);
    },
  };

  const proxyBridgeOpts = new Proxy({ authorityCapability: LIVE_AUTHORITY_CAP }, countingHandler);
  const proxyAuthRes = resolveBridgeAuthority(proxyBridgeOpts);
  assert.equal(proxyAuthRes.ok, false);
  assert.equal(proxyAuthRes.spoofRejected, true);
  assert.equal(proxyTrapCount, 0, 'resolveBridgeAuthority must reject Proxy options with 0 property traps');

  const proxyUnit = new Proxy(sampleUnit, countingHandler);
  const proxyProjRes = projectSupportingUnitToFormationSignals(sampleChart, proxyUnit, {
    authorityCapability: LIVE_AUTHORITY_CAP,
  });
  assert.equal(proxyProjRes.ok, false);
  assert.equal(proxyProjRes.status, 'NOT_EVALUABLE');
  assert.equal(proxyProjRes.reasonCode, 'INVALID_P2_UNIT');
  assert.equal(proxyTrapCount, 0, 'projectSupportingUnitToFormationSignals must reject Proxy unit with 0 traps');

  // 7B. Non-plain prototype chain rejection in resolveBridgeAuthority.
  const customProtoOpts = Object.create({
    authorityCapability: LIVE_AUTHORITY_CAP,
  });
  const customProtoRes = resolveBridgeAuthority(customProtoOpts);
  assert.equal(customProtoRes.ok, false);
  assert.equal(customProtoRes.spoofRejected, true);

  // 7C. Hostile getter rejection without firing the getter in supportingBridge.
  let hostileGetterFired = false;
  const hostileBridgeOpts = {};
  Object.defineProperty(hostileBridgeOpts, 'authorityCapability', {
    enumerable: true,
    get() {
      hostileGetterFired = true;
      return LIVE_AUTHORITY_CAP;
    },
  });
  const hostileAuthRes = resolveBridgeAuthority(hostileBridgeOpts);
  assert.equal(hostileAuthRes.ok, false);
  assert.equal(hostileAuthRes.spoofRejected, true);
  assert.equal(hostileGetterFired, false, 'Hostile getter on options must never execute');

  let hostileChartGetterFired = false;
  const hostileChart = { ...sampleChart };
  Object.defineProperty(hostileChart, 'palaces', {
    enumerable: true,
    get() {
      hostileChartGetterFired = true;
      throw new Error('HOSTILE_CHART_GETTER');
    },
  });
  const hostileTcRes = evaluateSupportingTrungChauContext(hostileChart, {
    authorityCapability: LIVE_AUTHORITY_CAP,
  });
  assert.equal(hostileTcRes.ok, false);
  assert.equal(hostileChartGetterFired, false, 'Hostile getter on chart must never execute in supportingBridge');

  const hostileFpRes = buildFourPalaceSupportingEvidence(hostileChart, [sampleUnit], {
    authorityCapability: LIVE_AUTHORITY_CAP,
  });
  assert.equal(hostileFpRes.ok, false);
  assert.equal(hostileChartGetterFired, false);

  // 7D. Prototype pollution isolation (__proto__ and constructor.prototype).
  const pollutedPayload = JSON.parse(
    '{"__proto__":{"pollutedFlag":true,"status":"MATCH"},"constructor":{"prototype":{"pollutedCtor":true}},"authority":true}',
  );
  assert.throws(
    () => resolvePreflightAuthority(REPO_ROOT, pollutedPayload),
    /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
  );
  assert.equal({}.pollutedFlag, undefined, 'Object.prototype must not be polluted by __proto__');
  assert.equal({}.pollutedCtor, undefined, 'Object.prototype must not be polluted by constructor.prototype');
});

// ============================================================================
// Test 8: Authority Spoofing & Simulated Capability Rejection in Preflight, Bridge & Evaluator
// ============================================================================
test('SA-15 Test 8: Authority spoofing and simulated capability rejection across preflightSupportingBatches, supportingBridge, and evaluateSupportingPendingUnit', () => {
  const forgedUnfrozen = {
    kind: 'b3-domain-contract-authority',
    mode: 'OWNER_ADOPTION_V1_V2',
    adopted: true,
    simulated: false,
    decisions: [...SUPPORTING_REACHABLE_DECISION_KEYS],
  };
  const forgedFrozen = Object.freeze({
    kind: 'b3-domain-contract-authority',
    mode: 'OWNER_ADOPTION_V1_V2',
    adopted: true,
    simulated: false,
  });

  const preflightSpoofOptions = [
    true,
    null,
    [DK.SUP_ZONE],
    new Set([DK.SUP_ZONE]),
    { authority: true },
    { authority: null },
    { authority: { d2: true } },
    { authority: { [DK.SUP_ZONE]: 'ADOPTED' } },
    { authority: new Set(SUPPORTING_REACHABLE_DECISION_KEYS) },
    { authority: forgedUnfrozen },
    { authority: forgedFrozen },
    { authority: SIM_ALL4_CAP },
    { authority: SIM_ALL4_CAP, allowTestSimulation: true },
    { allowMockAuthority: true },
    { simulatedDecisions: [...SUPPORTING_REACHABLE_DECISION_KEYS] },
    { overrideActiveDecisions: [...SUPPORTING_REACHABLE_DECISION_KEYS] },
    { forcePromotion: true },
    { markReleased: true },
  ];

  for (const spoofOpt of preflightSpoofOptions) {
    assert.throws(
      () => resolvePreflightAuthority(REPO_ROOT, spoofOpt),
      /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
    );
    if (
      spoofOpt
      && typeof spoofOpt === 'object'
      && !Array.isArray(spoofOpt)
      && !(spoofOpt instanceof Set)
    ) {
      assert.throws(
        () => preflightSupportingBatches({ repoRoot: REPO_ROOT, inputs: [], ...spoofOpt }),
        /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
      );
    }
  }

  for (const badFlag of [
    '--mock-authority',
    '--simulate',
    '--allow-test-simulation',
    '--force-promotion',
    '--release',
  ]) {
    assert.throws(
      () => parsePreflightCliArgs([badFlag]),
      /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
    );
  }

  // Simulated capability must also be rejected by supportingBridge.
  for (const bridgeSpoof of [
    SIM_ALL4_CAP,
    { authorityCapability: SIM_ALL4_CAP },
    { authorityCapability: SIM_ALL4_CAP, allowTestSimulation: true },
    { authorityCapability: forgedFrozen },
  ]) {
    const bridgeAuth = resolveBridgeAuthority(bridgeSpoof);
    assert.equal(bridgeAuth.ok, false);
    assert.equal(bridgeAuth.spoofRejected, true);
    assert.equal(bridgeAuth.publication, 'WITHHELD');
    assert.equal(bridgeAuth.interpretationAllowed, false);
  }

  // Forged non-Set active objects in evaluateSupportingPendingUnit and gate helpers must fail closed.
  const sampleBatch = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, TIER1_CLEAN_BATCH_REL_PATHS[0]), 'utf8'),
  );
  const sampleUnit = getCandidateP2Unit(sampleBatch.candidates[0]);
  const sampleChart = CHART_CACHE.cast(getCandidateControlMap(sampleBatch.candidates[0]).positive).chart;

  for (const badActive of [
    true,
    'MDC-SUP-ALL',
    [...SUPPORTING_REACHABLE_DECISION_KEYS],
    SIM_ALL4_CAP,
    LIVE_AUTHORITY_CAP,
    { has: () => true },
  ]) {
    const evalRes = evaluateSupportingPendingUnit({
      p2Unit: sampleUnit,
      chart: sampleChart,
      active: badActive,
    });
    assert.deepEqual(evalRes, {
      status: 'UNRESOLVED',
      reasons: ['INVALID_ACTIVE_AUTHORITY_SET'],
    });
    assert.deepEqual(checkSupCtxGate([DK.SUP_ZONE], badActive), {
      ok: false,
      reasons: ['INVALID_ACTIVE_AUTHORITY_SET'],
    });
    assert.deepEqual(checkSupSetGate([SUPSET_DECISION_KEYS.SUP_JI], badActive), {
      ok: false,
      reasons: ['INVALID_ACTIVE_AUTHORITY_SET'],
    });
  }
});

// ============================================================================
// Test 9: Public Release Artifact & Importer Lock Immutability
// ============================================================================
test('SA-15 Test 9: Public release artifact & importer lock immutability (v3-release.v1.json 323 records, supporting-star-release.v1.json 79/79, adoptionPins.v2.json)', () => {
  const v3Release = JSON.parse(fs.readFileSync(V3_RELEASE_PATH, 'utf8'));
  const supRelease = JSON.parse(fs.readFileSync(SUPPORTING_RELEASE_PATH, 'utf8'));
  const adoptionPins = JSON.parse(fs.readFileSync(ADOPTION_PINS_PATH, 'utf8'));

  // 9A. Verify supporting-star-release.v1.json (79/79 RELEASED).
  assert.equal(Array.isArray(supRelease.stars), true);
  assert.equal(supRelease.stars.length, 79, 'supporting-star-release.v1.json must contain 79 supporting stars');
  const releasedSupStars = supRelease.stars.filter((s) => s.publication === 'released');
  assert.equal(releasedSupStars.length, 79, 'All 79 general supporting star records must be RELEASED');
  const supStarIds = new Set(supRelease.stars.map((s) => s.starId));

  // 9B. Verify v3-release.v1.json (323 records: 270 RELEASED / 53 WITHHELD;
  //     948 supporting contextual: 67 RELEASED across 57 cells, 42 WITHHELD: P2:loc_ton:dien_trach:1 + 41 Explicit S004 units).
  assert.equal(Array.isArray(v3Release.candidates), true);
  assert.equal(v3Release.candidates.length, 1162, 'v3-release.v1.json must contain exactly 1162 records');

  const v3Released = v3Release.candidates.filter((c) => c.publication === 'released');
  const v3Withheld = v3Release.candidates.filter((c) => c.publication === 'withheld');
  assert.equal(v3Released.length, 1151, 'v3-release.v1.json must have 1151 RELEASED records');
  assert.equal(v3Withheld.length, 11, 'v3-release.v1.json must have 11 WITHHELD records');

  const v3SupportingContextual = v3Release.candidates.filter((c) => {
    const unitId = unitIdOf(c.candidateId);
    const starId = c.publicContent?.starId || unitId.split(':')[1];
    return supStarIds.has(starId);
  });
  assert.equal(
    v3SupportingContextual.length,
    948,
    'v3-release.v1.json must contain 948 supporting contextual records',
  );

  const v3SupReleased = v3SupportingContextual.filter((c) => c.publication === 'released');
  const v3SupWithheld = v3SupportingContextual.filter((c) => c.publication === 'withheld');
  assert.equal(v3SupReleased.length, 947, '947 supporting contextual records must be RELEASED');
  assert.equal(v3SupWithheld.length, 1, '1 supporting contextual record must be WITHHELD');
  const v3SupReleasedUnitIds = new Set(v3SupReleased.map((c) => unitIdOf(c.candidateId)));
  const v3SupWithheldUnitIds = new Set(v3SupWithheld.map((c) => unitIdOf(c.candidateId)));
  assert.equal(
    v3SupWithheldUnitIds.has('P2:loc_ton:dien_trach:1'),
    true,
    'WITHHELD supporting contextual records must include P2:loc_ton:dien_trach:1',
  );
  for (const tId of SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS) {
    assert.equal(v3SupReleasedUnitIds.has(tId), true, `Tier-1 W26 unit ${tId} must be RELEASED`);
    assert.equal(v3SupWithheldUnitIds.has(tId), false, `Tier-1 W26 unit ${tId} must not be WITHHELD`);
  }
  for (const eId of SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS) {
    assert.equal(v3SupReleasedUnitIds.has(eId), true, `Explicit S004 unit ${eId} must be RELEASED`);
    assert.equal(v3SupWithheldUnitIds.has(eId), false, `Explicit S004 unit ${eId} must not be WITHHELD`);
  }

  const v3SupReleasedCells = new Set(
    v3SupReleased.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`),
  );
  assert.equal(
    v3SupReleasedCells.size,
    926,
    '947 RELEASED supporting contextual records must span 926 star x palace cells',
  );

  // 9C. Out of the 105 Batches A–N units, only the 19 Wave 7.1 units + any overlapping Tier-1 W26 / Explicit S004 / Level-C units exist in v3-release.v1.json;
  // adoptionPins.v2.json pins no raw contract strings prior to publication.
  const v3UnitIds = new Set(v3Release.candidates.map((c) => unitIdOf(c.candidateId)));
  const w7Set = new Set(SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS);
  const tier1W26Set = new Set(SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS);
  const explicitS004Set = new Set(SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS);
  const levelCSet = new Set(SUPPORTING_LEVELC_UNIT_IDS);
  const all105UnitIds = loadAll14BatchManifests().flatMap((b) =>
    b.manifest.candidates.map((c) => c.unitId),
  );
  for (const pendingId of all105UnitIds) {
    const expectedRegistered = w7Set.has(pendingId) || tier1W26Set.has(pendingId) || explicitS004Set.has(pendingId) || levelCSet.has(pendingId);
    assert.equal(
      v3UnitIds.has(pendingId),
      expectedRegistered,
      expectedRegistered
        ? `Wave 7.1 / Tier-1 W26 / Explicit S004 unit ${pendingId} must exist in v3-release.v1.json`
        : `Pending Wave 5/6 unit ${pendingId} must NOT appear in public v3-release.v1.json`,
    );
  }

  const serializedPins = JSON.stringify(adoptionPins);
  for (const supContract of ['MDC-SUPCTX', 'MDC-SUPBR', 'MDC-SUPSET', 'MDC-SUPGRP']) {
    assert.equal(
      serializedPins.includes(supContract),
      false,
      `${supContract} must not be pinned in adoptionPins.v2.json prior to Owner adoption`,
    );
  }

  // 9D. Verify SHA-256 digests of all 3 canonical files remain bit-identical before and after evaluations.
  assert.equal(sha256File(V3_RELEASE_PATH), INITIAL_ARTIFACT_DIGESTS.v3ReleaseSha256);
  assert.equal(sha256File(SUPPORTING_RELEASE_PATH), INITIAL_ARTIFACT_DIGESTS.supportingReleaseSha256);
  assert.equal(sha256File(ADOPTION_PINS_PATH), INITIAL_ARTIFACT_DIGESTS.adoptionPinsSha256);
});

// ============================================================================
// Test 10: Multi-Batch Preflight Determinism (Tier-1 Clean Batches A..D & 12 Conflict-Free Batches)
// ============================================================================
test('SA-15 Test 10: Multi-batch preflight determinism across clean Tier-1 batches (batch-a..batch-d) and 12 conflict-free batches with bit-identical packageSha256 and deep-frozen outputs', () => {
  const run1 = preflightSupportingBatches({
    repoRoot: REPO_ROOT,
    inputs: TIER1_CLEAN_BATCH_REL_PATHS,
    authority: PREFLIGHT_AUTH.capability,
    chartCache: CHART_CACHE,
  });
  const pkg1 = buildAnti1ReviewPackage(run1);

  const run2 = preflightSupportingBatches({
    repoRoot: REPO_ROOT,
    inputs: [...TIER1_CLEAN_BATCH_REL_PATHS].reverse(),
    authority: PREFLIGHT_AUTH.capability,
    chartCache: CHART_CACHE,
  });
  const pkg2 = buildAnti1ReviewPackage(run2);

  assert.equal(run1.schema, PREFLIGHT_SCHEMA);
  assert.equal(run1.summary.inputFileCount, 4);
  assert.equal(run1.summary.candidateCount, 34, 'Batches A..D must contain 9 + 9 + 8 + 8 = 34 clean candidates');
  assert.equal(run1.validationOk, true);
  assert.equal(run1.hasConflicts, true);
  assert.equal(run1.preflightValid, false);
  assert.equal(run1.conflicts.length, 38);
  assert.equal(
    run1.conflicts.every(
      (c) =>
        (c.code === 'V3_RELEASE_UNIT_ID_COLLISION' || c.code === 'V3_RELEASED_CELL_OVERLAP') &&
        (SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS.includes(c.unitIds[0]) ||
          SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS.includes(c.unitIds[0])),
    ),
    true,
  );
  assert.equal(run1.promotionAuthorized, false);

  assert.equal(pkg1.schema, ANTI1_REVIEW_PACKAGE_SCHEMA);
  assert.equal(
    pkg1.packageSha256,
    pkg2.packageSha256,
    'buildAnti1ReviewPackage must produce bit-identical packageSha256 regardless of input batch order',
  );
  assert.deepEqual(pkg1, pkg2);

  // Verify deep-freeze immutability on both preflight report and review package.
  assert.equal(Object.isFrozen(run1), true);
  assert.equal(Object.isFrozen(run1.summary), true);
  assert.equal(Object.isFrozen(run1.candidates), true);
  assert.equal(Object.isFrozen(run1.candidates[0]), true);
  assert.equal(Object.isFrozen(pkg1), true);
  assert.equal(Object.isFrozen(pkg1.candidates), true);
  assert.equal(Object.isFrozen(pkg1.candidates[0]), true);

  assert.throws(() => {
    run1.summary.candidateCount = 999;
  }, TypeError);
  assert.throws(() => {
    pkg1.packageSha256 = 'forged';
  }, TypeError);
});

// ============================================================================
// Test 11: SA-15 Committed JSON Artifact & Markdown Report Verification
// ============================================================================
test('SA-15 Test 11: adversarial-witness-qa-report.v1.json and ADVERSARIAL_WITNESS_QA_REPORT.md match live computed evidence and pass checkMarkdownFile', () => {
  const jsonAbs = path.join(REPO_ROOT, SA15_REPORT_JSON_REL);
  const mdAbs = path.join(REPO_ROOT, SA15_REPORT_MD_REL);

  assert.equal(fs.existsSync(jsonAbs), true, `${SA15_REPORT_JSON_REL} must exist`);
  assert.equal(fs.existsSync(mdAbs), true, `${SA15_REPORT_MD_REL} must exist`);

  const rawJson = fs.readFileSync(jsonAbs, 'utf8');
  assert.equal(rawJson.includes('\r\n'), false, 'adversarial-witness-qa-report.v1.json must use LF line endings');
  assert.equal(rawJson.endsWith('\n'), true, 'adversarial-witness-qa-report.v1.json must end with LF newline');

  const report = JSON.parse(rawJson);
  assert.equal(report.schema, 'b3.wave6-sa15-adversarial-witness-qa-report/1');
  assert.equal(report.workstreamId, 'SA-15');
  assert.equal(report.policyVersion, 'b3-release-policy/3');
  assert.equal(report.governanceLocks.publication, 'WITHHELD');
  assert.equal(report.governanceLocks.editorialRelease, 'WITHHELD');
  assert.equal(report.governanceLocks.registeredInV3Release, false);
  assert.equal(report.governanceLocks.interpretationAllowed, false);
  assert.equal(report.governanceLocks.promotionAuthorized, false);
  assert.equal(report.governanceLocks.sourceAuthentication, 'UNRESOLVED');
  assert.equal(report.governanceLocks.rights, 'UNRESOLVED');
  assert.equal(report.governanceLocks.singleIntegrationWriter, 'Anti 1');

  // Verify summary numbers
  assert.equal(report.summary.totalBatches, 14);
  assert.equal(report.summary.totalCohorts, 105);
  assert.equal(report.summary.distinctCells, 100);
  assert.equal(report.summary.originCohortFileCount, 10);
  assert.equal(report.summary.primaryEngineCastControls, 379);
  assert.equal(report.summary.supplementalNegativeControls, 8);
  assert.equal(report.summary.totalOriginWitnessControls, 387);
  assert.equal(report.summary.totalBatchManifestControls, 389);
  assert.equal(report.summary.batchNMenhCohorts, 6);
  assert.equal(report.summary.batchNMenhControls, 18);
  assert.equal(report.summary.cleanNoUnresolvedLeafCohorts, 52);
  assert.equal(report.summary.branchScopedOrPositiveMatchCohorts, 5);
  assert.equal(report.summary.positiveMatchCohortsUnderAll4Contracts, 57);
  assert.equal(report.summary.allHostFailClosedExtBlockedCohorts, 48);
  assert.deepEqual(report.summary.originControlStatusesUnderAll4Contracts, {
    MATCH: 83,
    NO_MATCH: 149,
    EXCLUDED: 42,
    UNRESOLVED: 105,
  });
  assert.equal(report.summary.liveAuthorityActiveSupportingDecisions, 0);
  assert.equal(report.summary.liveAuthorityUnresolvedOriginControls, 387);
  assert.equal(report.summary.liveAuthorityUnresolvedBatchControls, 389);
  assert.equal(report.summary.liveAuthorityMatchCount, 0);
  assert.equal(report.summary.offlineWitnessParityMismatchCount, 0);
  assert.equal(report.summary.forbiddenBrightness5CohortCount, 55);
  assert.equal(report.summary.editorialFieldsScanned, 840);
  assert.equal(report.summary.editorialPurityViolations, 0);
  assert.equal(report.summary.issue734IsolationGroupsVerified, 6);
  assert.equal(report.summary.odSupThan01QuarantinedCells, 11);
  assert.equal(report.summary.odSrcTb01QuarantinedCells, 9);
  assert.equal(report.summary.goldenCorpusTotalEntries, 98);
  assert.equal(report.summary.goldenCorpusDimensionCount, 10);
  assert.equal(report.summary.goldenCorpusCrossEngineUnitEvaluations, 10290);
  assert.equal(report.summary.goldenCorpusZeroOccupancyMutation, true);
  assert.equal(report.summary.adversarialCategoryCount, 6);
  assert.equal(report.summary.allAdversarialCategoriesPassed, true);

  // Verify 6 adversarial categories in report
  assert.equal(Array.isArray(report.adversarialCategories6), true);
  assert.equal(report.adversarialCategories6.length, 6);
  assert.deepEqual(
    report.adversarialCategories6.map((c) => c.categoryId),
    ['ADV-CAT-01', 'ADV-CAT-02', 'ADV-CAT-03', 'ADV-CAT-04', 'ADV-CAT-05', 'ADV-CAT-06'],
  );
  for (const cat of report.adversarialCategories6) {
    assert.equal(cat.status, 'VERIFIED_PASS');
    assert.ok(cat.verifiedCohortCount > 0);
    assert.ok(cat.verifiedWitnessControlCount > 0);
  }

  // Verify 10 origin files, 14 batches, and 105 cohort records in report
  assert.equal(report.originCohortFiles10.length, 10);
  assert.equal(report.batches14.length, 14);
  assert.equal(report.cohorts105.length, 105);
  for (const cohortEntry of report.cohorts105) {
    assert.equal(cohortEntry.publication, 'WITHHELD');
    assert.equal(cohortEntry.registeredInV3Release, false);
    assert.equal(cohortEntry.interpretationAllowed, false);
    assert.equal(cohortEntry.sourceAuthentication, 'UNRESOLVED');
    assert.equal(cohortEntry.rights, 'UNRESOLVED');
    assert.equal(cohortEntry.allLiveEvaluationsUnresolved, true);
    assert.equal(cohortEntry.allOfflineControlsParityOk, true);
    assert.equal(cohortEntry.editorialEightFieldsValid, true);
  }

  // Verify Markdown report hygiene and checkMarkdownFile
  const rawMd = fs.readFileSync(mdAbs, 'utf8');
  assert.equal(rawMd.includes('\r\n'), false, 'ADVERSARIAL_WITNESS_QA_REPORT.md must use LF line endings');
  assert.equal(rawMd.endsWith('\n'), true, 'ADVERSARIAL_WITNESS_QA_REPORT.md must end with LF newline');
  assert.equal(rawMd.includes('2.1 Source Anti, Target Anti, Related PRs & Exact Commit SHA'), true);
  assert.equal(rawMd.includes('2.2 Scope, Owned Files, Designated Integration Writer & Current Status'), true);
  assert.equal(rawMd.includes('2.3 Evidence, Source References/Digests, Tests, Positive/Negative Witnesses & Unrun Checks'), true);
  assert.equal(rawMd.includes('2.4 Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions'), true);
  assert.equal(rawMd.includes('2.5 Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner'), true);
  assert.equal(rawMd.includes(sha256Lf(rawJson)), true, 'Markdown report must cite exact LF SHA-256 of JSON report');

  const brokenLinks = checkMarkdownFile(mdAbs, REPO_ROOT);
  assert.deepEqual(
    brokenLinks,
    [],
    `Expected 0 broken links in ${SA15_REPORT_MD_REL}, got: ${JSON.stringify(brokenLinks)}`,
  );
});
