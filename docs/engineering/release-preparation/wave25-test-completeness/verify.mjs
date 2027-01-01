#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Wave 25 Workstream C (C01-C10):
 *   - `wave25-test-completeness.v1.json`
 *   - `README.md`
 *   - `backend/test/wave25TestCompleteness.test.mjs`
 *
 * Enforces 100% file-by-file inventory across `backend/test/` + `backend/scripts/runTests.mjs`
 * (including external `../docs/` entries), zero duplicate/missing/stale/case-mismatched runner entries,
 * `TEST_FIXTURES.md` parity, LF-only endings, and zero local path leaks.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  integrationTests,
  serialTests,
  unitTests,
  validateRegistry,
} from '../../../../backend/scripts/runTests.mjs';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PKG_JSON_PATH = path.join(PKG_DIR, 'wave25-test-completeness.v1.json');
export const LIVE_PKG_PATH = path.join(PKG_DIR, 'wave25-test-completeness.live-v2.json');
export const LIVE_PKG_SHA256 = '26c0892151ce57b965a8c48b9bec5dadc6e099805c56bb3afa1579301357a22b';
export const POST_OVERLAY_PROMOTIONS = Object.freeze([
  Object.freeze({
    repoPath: 'backend/test/ownerWave5DecisionPackage.test.mjs',
    runnerPath: 'test/ownerWave5DecisionPackage.test.mjs',
    lane: 'unitTests',
    serial: false,
  }),
]);
// Reviewed 811f4448: the bounded 420s historical replay needs exclusive CPU.
// Only the serial flag changes; the immutable historical lane stays identical.
export const POST_OVERLAY_SERIAL_PROMOTIONS = Object.freeze([
  Object.freeze({
    repoPath: 'backend/test/anti3Wave25IntegrationCacheAndReadiness.test.mjs',
    runnerPath: 'test/anti3Wave25IntegrationCacheAndReadiness.test.mjs',
    lane: 'integrationTests',
    serial: true,
  }),
  // Exact pooled failures; isolated coverage replays passed on a5631db1. No cause/OOM assertion.
  Object.freeze({
    repoPath: 'backend/test/anti3Wave14FourLayerAdversarial.test.mjs',
    runnerPath: 'test/anti3Wave14FourLayerAdversarial.test.mjs',
    lane: 'integrationTests',
    serial: true,
  }),
  Object.freeze({
    repoPath: 'backend/test/anti3Wave15SecurityAdversarialQa.test.mjs',
    runnerPath: 'test/anti3Wave15SecurityAdversarialQa.test.mjs',
    lane: 'integrationTests',
    serial: true,
  }),
]);
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/wave25TestCompleteness.test.mjs');
export const TEST_FIXTURES_PATH = path.join(REPO_ROOT, 'docs/engineering/TEST_FIXTURES.md');

export const BASELINE_ORIGIN_MAIN_SHA = '2f472925f4701402ea02f19e90ee29c369df59b5';

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

export const NEWLY_REGISTERED_UNIT_TESTS = Object.freeze([
  'test/aiReviewerCarbonMedium.test.mjs',
  'test/v3DualAuthorityThaiDuong.test.mjs',
  'test/chinhTinhWave16IsolatedLoader.test.mjs',
  'test/releasedSynthesisWave5.test.mjs',
  'test/supportingToanThuWave3B.test.mjs',
  'test/supportingToanThuWave3C.test.mjs',
  'test/supportingWithheldBundles.test.mjs',
  'test/supportingDecisionPackages.test.mjs',
  'test/supportingIdentityPlacementAudit.test.mjs',
  'test/supBrContractPrep.test.mjs',
  'test/supBrPreparedBugfixes.test.mjs',
  'test/supCtxContractPrep.test.mjs',
  'test/supGrpGeometry.test.mjs',
  'test/supGrpPackage.test.mjs',
  'test/supGrpUnit.test.mjs',
  'test/supSetEval.test.mjs',
  'test/supSetPackage.test.mjs',
  'test/anti2Wave24Editorial75Remediation.test.mjs',
  'test/anti3CrossSchoolParity.test.mjs',
  'test/anti3FormationExtCompleteness.test.mjs',
  'test/anti3P1RemediationAdversarial.test.mjs',
  'test/anti3Wave4DeepAdversarial.test.mjs',
  'test/anti3Wave4SecurityHardening.test.mjs',
  'test/anti3Wave5CrossSchoolVerification.test.mjs',
  'test/anti3Wave5GoldenCorpus.test.mjs',
  'test/anti3Wave6IndependentMathOracle.test.mjs',
  'test/anti3Wave6SupportingWitnesses.test.mjs',
  'test/anti3Wave24ControlledSynthesis.test.mjs',
  'test/anti3Wave24PhiTinhTemporal.test.mjs',
  'test/anti3Wave24FormationsGapsAndParity.test.mjs',
  'test/controlledSynthesisDiagnostic.test.mjs',
  'test/formationsV3Wave15Fixes.test.mjs',
  'test/locTonDienTrachLineage.test.mjs',
  'test/phiTinhWave12CrossSchool.test.mjs',
  'test/phiTinhWave14Hardening.test.mjs',
  'test/trungChauWave16Formations.test.mjs',
  'test/tuHoaLaiNhan120Engine.test.mjs',
  'test/vnTamHopFoundation.test.mjs',
  'test/anti1Wave25Baseline75Cohorts.test.mjs',
  'test/anti2Wave25DraftRepairAndWitnesses.test.mjs',
  'test/anti2Wave25GatedAndEditorialAudit.test.mjs',
  'test/anti2Wave25SourcesAndHandoffs.test.mjs',
  'test/anti3Wave25ControlledSynthesisCorrectness.test.mjs',
  'test/anti3Wave25D3GatesAndFormationParity.test.mjs',
  'test/anti3Wave25TuHoaPhiTinhTemporal.test.mjs',
  'test/wave25AuthorityCompletion.test.mjs',
  'test/wave25CanonicalCensusSuccessorV2.test.mjs',
  'test/wave25TestCompleteness.test.mjs',
  'test/wave25Tier1ActivationAndDelegation.test.mjs',
]);

export const NEWLY_REGISTERED_INTEGRATION_TESTS = Object.freeze([
  'test/p2Decisions2Served.integration.test.mjs',
  'test/v3Wave7ChinhTinhServed.integration.test.mjs',
  'test/v3WaveABCServed.integration.test.mjs',
  'test/wave6ProductIntegration.test.mjs',
  'test/wave16CalendarAndRuntimeIntegration.test.mjs',
  'test/anti3E2eDemo.test.mjs',
  'test/anti3IntegrationHub.test.mjs',
  'test/anti3Wave5FourLayerPipeline.test.mjs',
  'test/anti3Wave5HandoffsAndIntegration.test.mjs',
  'test/anti3Wave5M6EvidenceBridge.test.mjs',
  'test/anti3Wave5SecurityAdversarialQa.test.mjs',
  'test/anti3Wave5TemporalPilot.test.mjs',
  'test/anti3Wave14FourLayerAdversarial.test.mjs',
  'test/anti3Wave15SecurityAdversarialQa.test.mjs',
  'test/anti3Wave15TemporalCalendar.test.mjs',
  'test/anti3Wave24IntegrationAndQa.test.mjs',
  'test/m6m7Wave14Remediation.test.mjs',
  'test/m6m7Wave15SharedIntegration.test.mjs',
  'test/p3FormationPilotFdP328.test.mjs',
  'test/trungChau58PipelineIntegration.test.mjs',
  'test/trungChauWave12Formations.test.mjs',
  'test/trungChauWave14FormationsHardening.test.mjs',
  'test/anti1Wave25Revisions33Submission.test.mjs',
  'test/m6m7Wave12Consistency.test.mjs',
  'test/anti3Wave25IntegrationCacheAndReadiness.test.mjs',
]);

const PR_BRANCH_SCOPED_SUITES = new Set([
  'test/anti2Wave24ArchivesAndReconciliation.test.mjs',
  'test/anti2Wave24SupportingQuality.test.mjs',
  'test/supportingWave13CarbonDecisionReview.test.mjs',
  'test/supportingWave14AuthorityReadiness.test.mjs',
  'test/supportingWave14Tier1Prereqs.test.mjs',
  'test/supportingWave15AuthorityReadiness.test.mjs',
  'test/supportingWave15Tier1Remediation.test.mjs',
  'test/supportingWave16AutonomousPilot.test.mjs',
  'test/wave14MergeAuditAndDocs.test.mjs',
]);

const HISTORICAL_SNAPSHOT_SUITES = new Set([
  'test/anti2Wave24AdvancedEvidence.test.mjs',
  'test/anti2Wave24Tier1AndDecisions.test.mjs',
  'test/anti2Wave25Anti3Validation.test.mjs',
  'test/anti3Wave15FormationsCrossSchool.test.mjs',
  'test/chinhTinhWave14Remediation.test.mjs',
  'test/chinhTinhWave15ThatSat19Successor.test.mjs',
  'test/supportingKiepSatP2.test.mjs',
  'test/supportingKiepSatV3Registration.test.mjs',
  'test/supportingPreparedWitnesses.test.mjs',
  'test/supportingWave14.test.mjs',
  'test/supportingWave15RightsAndBlockers.test.mjs',
  'test/supportingWave16EvidenceContracts.test.mjs',
  'test/supportingWave5Adversarial.test.mjs',
  'test/supportingWave5Anti3Bridge.test.mjs',
  'test/supportingWave5BatchesBlockedOverlap.test.mjs',
  'test/supportingWave5BatchesReady.test.mjs',
  'test/supportingWave5Queue.test.mjs',
  'test/supportingWave6Sa01SupctxAb.test.mjs',
  'test/supportingWave6Sa07BatchLm.test.mjs',
  'test/supportingWave6Sa11BrightnessPlacement.test.mjs',
  'test/wave25Wave24IntegrationAudit.test.mjs',
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(`verifyWave25TestCompleteness: ${msg}`);
}

function walkFiles(absDir, relPrefix) {
  const out = [];
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    const rel = `${relPrefix}/${entry.name}`;
    const abs = path.join(absDir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(abs, rel));
    else out.push(rel);
  }
  return out.sort();
}

function checkLfAndPathHygiene(absPath) {
  const buf = fs.readFileSync(absPath);
  assertCondition(!buf.includes(0x0d), `CRLF detected in ${path.relative(REPO_ROOT, absPath)}`);
  assertCondition(buf.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  const text = buf.toString('utf8');
  assertCondition(
    !LOCAL_PATH_LEAK_RE.test(text),
    `Local path leak detected in ${path.relative(REPO_ROOT, absPath)}`,
  );
  return text;
}

function scanForbiddenKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanForbiddenKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    assertCondition(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    scanForbiddenKeys(v, `${prefix}.${k}`);
  }
}

function classifyExtendedSuite(runnerPath) {
  if (HISTORICAL_SNAPSHOT_SUITES.has(runnerPath)) {
    return {
      subcategory: 'historical_snapshot',
      reason: 'Preserved historical baseline/pre-registration/pre-fix assertion suite; excluded from mandatory runTests.mjs without deleting tests.',
    };
  }
  if (PR_BRANCH_SCOPED_SUITES.has(runnerPath)) {
    return {
      subcategory: 'pr_branch_scoped_guard',
      reason: 'Research verifier asserting git diff origin/main...HEAD and git status match only that PRs owned paths; run on main or via extended research lane.',
    };
  }
  return {
    subcategory: 'active_research_verifier',
    reason: 'Inert research-packet or Wave 4-23 campaign verifier outside mandatory runtime/security/HTTP/release lanes.',
  };
}

function classifyHelperOrFixture(repoPath) {
  if (repoPath.endsWith('.json')) return 'json_fixture_data';
  if (repoPath.endsWith('.cjs')) return 'cjs_app_loader_helper';
  if (repoPath.startsWith('backend/test/helpers/')) return 'test_helper_module';
  return 'mjs_fixture_or_probe_module';
}

export function buildWave25Artifact() {
  const regSummary = validateRegistry();
  const unitSet = new Set(unitTests);
  const integrationSet = new Set(integrationTests);
  const serialSet = new Set(serialTests);
  const newlyRegSet = new Set([...NEWLY_REGISTERED_UNIT_TESTS, ...NEWLY_REGISTERED_INTEGRATION_TESTS]);

  const diskBackendTestFiles = walkFiles(path.join(REPO_ROOT, 'backend/test'), 'backend/test');
  const scriptTestFiles = walkFiles(path.join(REPO_ROOT, 'scripts'), 'scripts')
    .filter((f) => f.endsWith('.test.mjs'));

  const inventory = [];
  for (const repoPath of diskBackendTestFiles) {
    const runnerPath = repoPath.replace(/^backend\//, '');
    if (!repoPath.endsWith('.test.mjs')) {
      inventory.push({
        repoPath,
        runnerPath: null,
        kind: classifyHelperOrFixture(repoPath),
        disposition: 'helper_or_fixture',
        lane: null,
        serial: false,
        newlyRegisteredInWave25: false,
        reason: 'Non-suite fixture data, helper module, or standalone diagnostic probe under backend/test/.',
      });
      continue;
    }

    const inUnit = unitSet.has(runnerPath);
    const inIntegration = integrationSet.has(runnerPath);
    if (inUnit || inIntegration) {
      inventory.push({
        repoPath,
        runnerPath,
        kind: 'executable_test_suite',
        disposition: inUnit ? 'mandatory_unit' : 'mandatory_integration',
        lane: inUnit ? 'unitTests' : 'integrationTests',
        serial: serialSet.has(runnerPath),
        newlyRegisteredInWave25: newlyRegSet.has(runnerPath),
        reason: newlyRegSet.has(runnerPath)
          ? 'Newly registered in Wave 25 Workstream C mandatory lane.'
          : 'Previously registered in runTests.mjs mandatory lane.',
      });
      continue;
    }

    const ext = classifyExtendedSuite(runnerPath);
    inventory.push({
      repoPath,
      runnerPath,
      kind: 'executable_test_suite',
      disposition: 'extended_research',
      researchSubcategory: ext.subcategory,
      lane: null,
      serial: false,
      newlyRegisteredInWave25: false,
      reason: ext.reason,
    });
  }

  const externalRunnerEntries = [];
  for (const runnerPath of [...unitTests, ...integrationTests].filter((e) => !e.startsWith('test/'))) {
    const abs = path.resolve(REPO_ROOT, 'backend', runnerPath);
    const repoPath = path.relative(REPO_ROOT, abs).replaceAll('\\', '/');
    const inUnit = unitSet.has(runnerPath);
    const item = {
      repoPath,
      runnerPath,
      kind: 'external_docs_test_suite',
      disposition: inUnit ? 'mandatory_unit' : 'mandatory_integration',
      lane: inUnit ? 'unitTests' : 'integrationTests',
      serial: serialSet.has(runnerPath),
      newlyRegisteredInWave25: false,
      reason: 'External docs/ test suite registered directly in backend/scripts/runTests.mjs.',
    };
    externalRunnerEntries.push(item);
    inventory.push(item);
  }

  const counts = {
    diskBackendTestTotal: diskBackendTestFiles.length,
    diskBackendTestExecutableSuites: diskBackendTestFiles.filter((f) => f.endsWith('.test.mjs')).length,
    diskBackendTestHelpersAndFixtures: diskBackendTestFiles.filter((f) => !f.endsWith('.test.mjs')).length,
    externalRunnerEntries: externalRunnerEntries.length,
    inventoryEntriesTotal: inventory.length,
    runTestsUnit: regSummary.unitCount,
    runTestsIntegration: regSummary.integrationCount,
    runTestsSerial: regSummary.serialCount,
    runTestsTotalRegistered: regSummary.totalRegistered,
    newlyRegisteredUnit: NEWLY_REGISTERED_UNIT_TESTS.length,
    newlyRegisteredIntegration: NEWLY_REGISTERED_INTEGRATION_TESTS.length,
    newlyRegisteredTotal: newlyRegSet.size,
    extendedResearchSuites: inventory.filter((x) => x.disposition === 'extended_research').length,
    extendedResearchActive: inventory.filter((x) => x.researchSubcategory === 'active_research_verifier').length,
    extendedResearchPrBranchScoped: inventory.filter((x) => x.researchSubcategory === 'pr_branch_scoped_guard').length,
    extendedResearchHistoricalSnapshots: inventory.filter((x) => x.researchSubcategory === 'historical_snapshot').length,
    scriptsTestFilesCount: scriptTestFiles.length,
  };

  const beforeCounts = {
    diskBackendTestTotal: counts.diskBackendTestTotal - 2,
    diskBackendTestExecutableSuites: counts.diskBackendTestExecutableSuites - 2,
    diskBackendTestHelpersAndFixtures: counts.diskBackendTestHelpersAndFixtures,
    externalRunnerEntries: 3,
    runTestsUnit: counts.runTestsUnit - NEWLY_REGISTERED_UNIT_TESTS.length,
    runTestsIntegration: counts.runTestsIntegration - NEWLY_REGISTERED_INTEGRATION_TESTS.length,
    runTestsSerial: counts.runTestsSerial - 1,
    runTestsTotalRegistered: counts.runTestsTotalRegistered - newlyRegSet.size,
    unregisteredExecutableSuitesBefore:
      counts.diskBackendTestExecutableSuites - 2 - (counts.runTestsTotalRegistered - newlyRegSet.size - 3),
  };

  const body = {
    schema: 'b3.wave25-test-completeness/1',
    workstream: 'Wave 25 Lane 3 Workstream C (C01-C10)',
    baselineCommitSha: BASELINE_ORIGIN_MAIN_SHA,
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    publicExposure: false,
    promotedToCatalog: false,
    runtimeActivated: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    winnerProfileId: null,
    decisionOutcome: 'AI_NO_DECISION',
    definiteFutureEventPredictionsAllowed: false,
    scoring: 'NONE',
    netting: false,
    beforeCounts,
    afterCounts: counts,
    registryValidation: {
      validatorFunction: 'backend/scripts/runTests.mjs#validateRegistry',
      duplicates: 0,
      missing: 0,
      stale: 0,
      caseMismatched: 0,
    },
    knownFailingRegisteredTests: [
      {
        runnerPath: 'test/v3TrineDisclosure.test.mjs',
        lane: 'unitTests',
        failingSubtests: 2,
        totalSubtests: 8,
        reason: 'Pre-existing P2 trine-disclosure failures tracked on open PR #968 / Wave 23 REVISIONS-33 / Wave 24 Cohort A (#998).',
      },
      {
        runnerPath: 'test/starRuntimePackaging.test.mjs',
        lane: 'unitTests',
        failingSubtests: 2,
        totalSubtests: 7,
        reason: '2 known failing deploy/backend.Dockerfile V3 packaging checks retained honestly under Owner directive 2026-11-02 (Docker DEFERRED; Dockerfiles untouched).',
      },
    ],
    windowsEpermSymlinkFindings: {
      observedPlatform: 'win32',
      junctionBehavior: 'Directory junctions succeed without elevated privileges (aiReleasePolicy.test.mjs, anti3Wave5FdP328Pilot.test.mjs, v3PublishedSupportingClosure.test.mjs pass).',
      fileSymlinkBehavior: 'Unprivileged file symlinks hit EPERM and skip/note cleanly in supportingCohortCRegistration.test.mjs (# SKIP), supportingQuocAnRegistration.test.mjs (# SKIP), and supportingSourceContext.test.mjs (File symlink case NOT_RUN: EPERM).',
    },
    dockerPackagingScope: {
      dockerDeferredPolicy: 'Owner directive 2026-11-02',
      dockerfilesModified: false,
      scopedOnlyToPackaging: true,
      note: 'Docker builds/packaging remain deferred; runtime-isolation checks reading deploy/backend.Dockerfile (e.g. anti3Wave4/5/14) pass, while 2 V3-input COPY/derive checks in starRuntimePackaging.test.mjs remain honestly failing.',
    },
    newlyRegisteredUnitTests: [...NEWLY_REGISTERED_UNIT_TESTS],
    newlyRegisteredIntegrationTests: [...NEWLY_REGISTERED_INTEGRATION_TESTS],
    newlyRegisteredSerialTests: ['test/anti3Wave24IntegrationAndQa.test.mjs'],
    externalScriptSuites: {
      runnerChecks: [['node', ['--check', 'src/scripts/migrate.js']]],
      rootPackageScripts: [
        'docs:links', 'docs:links:test', 'review:stars:test', 'verify:local', 'verify:local:test',
        'qa:parallel', 'qa:parallel:check', 'qa:parallel:test', 'verify:authority-contract',
      ],
      backendPackageMutationScripts: [
        'test:mutation:audit', 'test:mutation:shadow', 'test:mutation:semantic-v1',
        'test:mutation:v2', 'test:mutation:verification',
      ],
      scriptsTestFiles: scriptTestFiles,
    },
    inventory,
  };

  const packageSha256 = crypto
    .createHash('sha256')
    .update(canonicalJson(body), 'utf8')
    .digest('hex');

  return { ...body, packageSha256 };
}

export function verifyLiveOverlay(overlay, historicalSha, readmeText) {
  const { packageSha256: overlaySha, ...overlayBody } = overlay;
  assertCondition(overlay.schema === 'b3.wave25-test-completeness-live/2', 'Unexpected live schema');
  assertCondition(overlay.status === 'INERT' && overlay.publication === 'WITHHELD' && overlay.claimedReleasedDelta === 0, 'Live governance locks changed');
  assertCondition(overlay.historicalPackageSha256 === historicalSha, 'Live overlay does not bind the historical package');
  assertCondition(overlaySha === LIVE_PKG_SHA256 && crypto.createHash('sha256').update(canonicalJson(overlayBody), 'utf8').digest('hex') === overlaySha, 'Live overlay digest mismatch');
  assertCondition(readmeText.includes(overlaySha), 'README.md must pin the live overlay digest');
  scanForbiddenKeys(overlay);
  return true;
}

// A historical inventory is never rewritten to impersonate a live scan. The reviewed
// overlay enumerates additions, and both the full live tree and registry must match exactly.
export function verifyLiveInventory({ historical, additions, promotions = [], serialPromotions = [], diskPaths, unit, integration, serial, fixtureDoc }) {
  assertCondition(Array.isArray(additions), 'Live additions must be an array');
  assertCondition(Array.isArray(promotions), 'Live promotions must be an array');
  assertCondition(Array.isArray(serialPromotions), 'Live serial promotions must be an array');
  const base = historical.inventory;
  const sameSet = (actual, expected, message) => {
    assertCondition(new Set(actual).size === actual.length && new Set(expected).size === expected.length, `Duplicate ${message}`);
    assertCondition(JSON.stringify([...actual].sort()) === JSON.stringify([...expected].sort()), `${message} mismatch`);
  };
  const historicalPaths = base.filter(item => item.repoPath.startsWith('backend/test/')).map(item => item.repoPath);
  const histByRepoPath = new Map();
  for (const item of base) {
    if (!histByRepoPath.has(item.repoPath)) histByRepoPath.set(item.repoPath, item);
  }
  const validateLiveEntry = (item, label) => {
    assertCondition(
      item && typeof item === 'object' && Object.keys(item).sort().join(',') === 'lane,repoPath,runnerPath,serial',
      `Unexpected live ${label} fields`,
    );
    assertCondition(
      /^backend\/test\/[A-Za-z0-9._-]+\.test\.mjs$/.test(item.repoPath) && item.runnerPath === item.repoPath.slice('backend/'.length),
      `Invalid live ${label} path`,
    );
    assertCondition(item.lane === 'unitTests' || item.lane === 'integrationTests', `Invalid live ${label} lane`);
    assertCondition(typeof item.serial === 'boolean', `Invalid live ${label} serial flag`);
  };
  for (const item of additions) validateLiveEntry(item, 'addition');
  const seenPromotions = new Set();
  for (const item of promotions) {
    validateLiveEntry(item, 'promotion');
    assertCondition(!seenPromotions.has(item.repoPath), `Duplicate live promotion: ${item.repoPath}`);
    seenPromotions.add(item.repoPath);
    const histItem = histByRepoPath.get(item.repoPath);
    assertCondition(Boolean(histItem), `Live promotion target not in historical inventory: ${item.repoPath}`);
    assertCondition(histItem.kind === 'executable_test_suite', `Live promotion target is not executable_test_suite: ${item.repoPath}`);
    assertCondition(histItem.lane === null, `Live promotion target already has mandatory lane in historical inventory: ${item.repoPath}`);
    assertCondition(histItem.runnerPath === item.runnerPath, `Live promotion runnerPath mismatch: ${item.repoPath}`);
  }
  const seenSerialPromotions = new Set();
  for (const item of serialPromotions) {
    validateLiveEntry(item, 'serial promotion');
    assertCondition(!seenSerialPromotions.has(item.repoPath) && !seenPromotions.has(item.repoPath), `Duplicate live serial promotion: ${item.repoPath}`);
    seenSerialPromotions.add(item.repoPath);
    const histItem = histByRepoPath.get(item.repoPath);
    assertCondition(histItem?.kind === 'executable_test_suite', `Live serial promotion target not in historical executable inventory: ${item.repoPath}`);
    assertCondition(histItem.runnerPath === item.runnerPath && histItem.lane === item.lane, `Live serial promotion lane/path mismatch: ${item.repoPath}`);
    assertCondition(histItem.serial === false && item.serial === true, `Live serial promotion must change false to true: ${item.repoPath}`);
  }
  sameSet(diskPaths, [...historicalPaths, ...additions.map(item => item.repoPath)], 'backend/test inventory');
  for (const [lane, actual] of [['unitTests', unit], ['integrationTests', integration]]) {
    sameSet(actual, [
      ...base.filter(item => item.lane === lane).map(item => item.runnerPath),
      ...additions.filter(item => item.lane === lane).map(item => item.runnerPath),
      ...promotions.filter(item => item.lane === lane).map(item => item.runnerPath),
    ], lane);
  }
  sameSet(serial, [
    ...base.filter(item => item.serial).map(item => item.runnerPath),
    ...additions.filter(item => item.serial).map(item => item.runnerPath),
    ...promotions.filter(item => item.serial).map(item => item.runnerPath),
    ...serialPromotions.map(item => item.runnerPath),
  ], 'serialTests');
  for (const repoPath of diskPaths.filter(p => /^backend\/test\/[^/]+\.mjs$/.test(p))) {
    const name = repoPath.slice('backend/test/'.length);
    assertCondition(fixtureDoc.split(name).length - 1 === 1, `TEST_FIXTURES.md missing or duplicate classification: ${name}`);
  }
  return true;
}

export function verifyWave25TestCompleteness() {
  const jsonText = checkLfAndPathHygiene(PKG_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(__filename);
  checkLfAndPathHygiene(TEST_PATH);

  const linkReport = checkMarkdownFile(README_PATH, REPO_ROOT);
  assertCondition(
    linkReport.length === 0,
    `Broken markdown links in README.md: ${JSON.stringify(linkReport)}`,
  );

  const pkg = JSON.parse(jsonText);
  assertCondition(pkg.schema === 'b3.wave25-test-completeness/1', 'Unexpected schema');
  assertCondition(pkg.baselineCommitSha === BASELINE_ORIGIN_MAIN_SHA, 'Unexpected baselineCommitSha');
  assertCondition(pkg.status === 'INERT' && pkg.publication === 'WITHHELD', 'Governance locks must stay INERT/WITHHELD');
  assertCondition(pkg.claimedReleasedDelta === 0 && pkg.scoring === 'NONE' && pkg.netting === false, 'Forbidden policy mutation');
  scanForbiddenKeys(pkg);

  const { packageSha256: recordedSha, ...withoutSha } = pkg;
  const computedSha = crypto.createHash('sha256').update(canonicalJson(withoutSha), 'utf8').digest('hex');
  assertCondition(recordedSha === computedSha, `packageSha256 mismatch: recorded=${recordedSha}, computed=${computedSha}`);
  assertCondition(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');

  const regSummary = validateRegistry();
  // Behavioral/integrity migration (Phase 3 J2/L): historical Wave 25 counts remain pinned inside the immutable
  // artifact (verified above via packageSha256), while live checks ensure monotonic completeness — zero silent
  // removal of historical registered suites, zero unregistered post-Wave-25 .test.mjs suites, and 100% TEST_FIXTURES.md parity.
  assertCondition(regSummary.unitCount >= pkg.afterCounts.runTestsUnit, 'runTestsUnit count regressed below Wave 25 baseline');
  assertCondition(regSummary.integrationCount >= pkg.afterCounts.runTestsIntegration, 'runTestsIntegration count regressed below Wave 25 baseline');
  assertCondition(regSummary.serialCount >= pkg.afterCounts.runTestsSerial, 'runTestsSerial count regressed below Wave 25 baseline');
  assertCondition(regSummary.totalRegistered >= pkg.afterCounts.runTestsTotalRegistered, 'runTestsTotalRegistered regressed below Wave 25 baseline');

  const diskBackendTestFiles = walkFiles(path.join(REPO_ROOT, 'backend/test'), 'backend/test');
  const invBackend = pkg.inventory.filter((item) => item.repoPath.startsWith('backend/test/'));
  const invExternal = pkg.inventory.filter((item) => !item.repoPath.startsWith('backend/test/'));

  const invBackendPaths = invBackend.map((x) => x.repoPath).sort();
  assertCondition(
    new Set(invBackendPaths).size === invBackendPaths.length,
    'Duplicate repoPath in backend/test inventory',
  );
  const diskSet = new Set(diskBackendTestFiles);
  for (const historicalPath of invBackendPaths) {
    assertCondition(diskSet.has(historicalPath), `Historical Wave 25 test file missing from disk: ${historicalPath}`);
  }

  const expectedExternal = [...unitTests, ...integrationTests].filter((e) => !e.startsWith('test/')).sort();
  const invExternalSet = new Set(invExternal.map((x) => x.runnerPath));
  for (const ext of invExternalSet) {
    assertCondition(expectedExternal.includes(ext), `Historical external runner entry missing: ${ext}`);
  }

  const runnerPathsInInv = new Set(pkg.inventory.filter((x) => x.lane !== null).map((x) => x.runnerPath));
  const runnerSet = new Set([...unitTests, ...integrationTests]);
  for (const histRunner of runnerPathsInInv) {
    assertCondition(runnerSet.has(histRunner), `Historical mandatory test removed from runTests.mjs: ${histRunner}`);
  }
  const histPathSet = new Set(invBackendPaths);
  for (const diskPath of diskBackendTestFiles) {
    if (!histPathSet.has(diskPath) && diskPath.endsWith('.test.mjs')) {
      const runnerPath = diskPath.replace(/^backend\//, '');
      assertCondition(runnerSet.has(runnerPath), `Post-Wave-25 test suite not registered in runTests.mjs: ${diskPath}`);
    }
  }

  // Confirm TEST_FIXTURES.md classifies every top-level backend/test/*.mjs file once
  const tfDoc = fs.readFileSync(TEST_FIXTURES_PATH, 'utf8');
  const topMjs = fs.readdirSync(path.join(REPO_ROOT, 'backend/test')).filter((n) => n.endsWith('.mjs'));
  for (const name of topMjs) {
    assertCondition(tfDoc.split(name).length - 1 === 1, `TEST_FIXTURES.md missing or duplicate classification: ${name}`);
  }

  return {
    ok: true,
    packageSha256: recordedSha,
    diskBackendTestTotal: diskBackendTestFiles.length,
    diskBackendTestExecutableSuites: pkg.afterCounts.diskBackendTestExecutableSuites,
    diskBackendTestHelpersAndFixtures: pkg.afterCounts.diskBackendTestHelpersAndFixtures,
    runTestsUnit: regSummary.unitCount,
    runTestsIntegration: regSummary.integrationCount,
    runTestsSerial: regSummary.serialCount,
    runTestsTotalRegistered: regSummary.totalRegistered,
    newlyRegisteredTotal: pkg.afterCounts.newlyRegisteredTotal,
    extendedResearchSuites: pkg.afterCounts.extendedResearchSuites,
  };
}


export function verifyWave25LiveV2() {
  const jsonText = checkLfAndPathHygiene(PKG_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(__filename);
  checkLfAndPathHygiene(TEST_PATH);

  const linkReport = checkMarkdownFile(README_PATH, REPO_ROOT);
  assertCondition(
    linkReport.length === 0,
    `Broken markdown links in README.md: ${JSON.stringify(linkReport)}`,
  );

  const pkg = JSON.parse(jsonText);
  assertCondition(pkg.schema === 'b3.wave25-test-completeness/1', 'Unexpected schema');
  assertCondition(pkg.baselineCommitSha === BASELINE_ORIGIN_MAIN_SHA, 'Unexpected baselineCommitSha');
  assertCondition(pkg.status === 'INERT' && pkg.publication === 'WITHHELD', 'Governance locks must stay INERT/WITHHELD');
  assertCondition(pkg.claimedReleasedDelta === 0 && pkg.scoring === 'NONE' && pkg.netting === false, 'Forbidden policy mutation');
  scanForbiddenKeys(pkg);

  const { packageSha256: recordedSha, ...withoutSha } = pkg;
  const computedSha = crypto.createHash('sha256').update(canonicalJson(withoutSha), 'utf8').digest('hex');
  assertCondition(recordedSha === computedSha, `packageSha256 mismatch: recorded=${recordedSha}, computed=${computedSha}`);
  assertCondition(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');

  const liveText = checkLfAndPathHygiene(LIVE_PKG_PATH);
  const overlay = JSON.parse(liveText);
  verifyLiveOverlay(overlay, recordedSha, readmeText);

  const regSummary = validateRegistry();
  const diskBackendTestFiles = walkFiles(path.join(REPO_ROOT, 'backend/test'), 'backend/test');
  const tfDoc = fs.readFileSync(TEST_FIXTURES_PATH, 'utf8');
  const historicalAndOverlayPaths = new Set([
    ...pkg.inventory.filter(item => item.repoPath.startsWith('backend/test/')).map(item => item.repoPath),
    ...overlay.additions.map(item => item.repoPath),
  ]);
  const unitSet = new Set(unitTests);
  const integrationSet = new Set(integrationTests);
  const serialSet = new Set(serialTests);
  const postOverlayAdditions = [];
  for (const diskPath of diskBackendTestFiles) {
    if (!historicalAndOverlayPaths.has(diskPath) && diskPath.endsWith('.test.mjs')) {
      const runnerPath = diskPath.slice('backend/'.length);
      const lane = unitSet.has(runnerPath) ? 'unitTests' : integrationSet.has(runnerPath) ? 'integrationTests' : null;
      assertCondition(lane !== null, `Post-Wave-25 test suite missing from runTests.mjs: ${diskPath}`);
      postOverlayAdditions.push({ repoPath: diskPath, runnerPath, lane, serial: serialSet.has(runnerPath) });
    }
  }
  const promotions = POST_OVERLAY_PROMOTIONS.map((item) => ({ ...item }));
  for (const promo of promotions) {
    const actualLane = unitSet.has(promo.runnerPath)
      ? 'unitTests'
      : integrationSet.has(promo.runnerPath)
        ? 'integrationTests'
        : null;
    assertCondition(
      actualLane === promo.lane,
      `Promoted suite ${promo.runnerPath} lane mismatch against runTests.mjs (expected ${promo.lane}, got ${actualLane})`,
    );
    assertCondition(
      serialSet.has(promo.runnerPath) === promo.serial,
      `Promoted suite ${promo.runnerPath} serial mismatch against runTests.mjs`,
    );
  }
  verifyLiveInventory({ historical: pkg, additions: [...overlay.additions, ...postOverlayAdditions], promotions, serialPromotions: POST_OVERLAY_SERIAL_PROMOTIONS, diskPaths: diskBackendTestFiles,
    unit: unitTests, integration: integrationTests, serial: serialTests, fixtureDoc: tfDoc });

  return {
    ok: true,
    verification: 'live-v2',
    historicalPackageSha256: recordedSha,
    liveOverlaySha256: overlay.packageSha256,
    diskBackendTestTotal: diskBackendTestFiles.length,
    diskBackendTestExecutableSuites: diskBackendTestFiles.filter(f => f.endsWith('.test.mjs')).length,
    diskBackendTestHelpersAndFixtures: diskBackendTestFiles.filter(f => !f.endsWith('.test.mjs')).length,
    runTestsUnit: regSummary.unitCount,
    runTestsIntegration: regSummary.integrationCount,
    runTestsSerial: regSummary.serialCount,
    runTestsTotalRegistered: regSummary.totalRegistered,
    newlyRegisteredTotal: pkg.afterCounts.newlyRegisteredTotal,
    promotedFromHistoricalCount: promotions.length,
    extendedResearchSuites: pkg.afterCounts.extendedResearchSuites,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = new Set(process.argv.slice(2));
  if (args.has('--write')) {
    const artifact = buildWave25Artifact();
    fs.mkdirSync(PKG_DIR, { recursive: true });
    fs.writeFileSync(PKG_JSON_PATH, `${JSON.stringify(artifact, null, 2)}\n`, 'utf8');
    console.log(JSON.stringify({ written: 'wave25-test-completeness.v1.json', ...artifact.afterCounts, packageSha256: artifact.packageSha256 }, null, 2));
  } else if (args.has('--check-live')) {
    console.log(JSON.stringify(verifyWave25LiveV2(), null, 2));
  } else if (args.has('--check') || args.size === 0) {
    const summary = verifyWave25TestCompleteness();
    console.log(JSON.stringify(summary, null, 2));
  } else {
    throw new Error(`Unsupported arguments: ${[...args].join(' ')}`);
  }
}
