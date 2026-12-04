import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { activeDecisions, parseAdoptionPins } from '../src/knowledge/semantics/domainContracts/authority.js';
import { V2_PINS_PATH, V2_RECORD_DIR } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  defaultV3Release,
  loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import {
  AUTONOMOUS_DECISION_SCHEMA,
  BASELINE_MAIN_SHA,
  DECISION_CLASS,
  DEFAULT_REPO_ROOT,
  FORBIDDEN_AUTHORIZATION_CHANNELS,
  LIVE_V1_BASE_SHA,
  LIVE_V2_BASE_SHA,
  OUTPUT_DRYRUN_JSON_REL,
  OUTPUT_README_REL,
  OWNER_DELEGATION_SCHEMA,
  OWNER_REVOCATION_SCHEMA,
  PLATE_GATED_HW02_HW06_REL,
  PR682_REVIEWED_SHA,
  PR728_REVIEWED_SHA,
  PR928_MERGE_SHA,
  PROPOSAL_JSON_REL,
  PROPOSAL_MD_REL,
  REMEDIATED_V2_REL,
  SPLIT_CANDIDATES_V1_REL,
  STAGES,
  computeWave16AutonomousPilot,
  evaluatePilotStage,
  sha256Lf,
  validatePilotDelegationProposal,
} from '../../docs/engineering/release-preparation/supporting-wave16-autonomous-pilot/build-and-verify.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const OWNED_FILES = Object.freeze([
  PROPOSAL_JSON_REL,
  PROPOSAL_MD_REL,
  'docs/engineering/release-preparation/supporting-wave16-autonomous-pilot/build-and-verify.mjs',
  OUTPUT_DRYRUN_JSON_REL,
  OUTPUT_README_REL,
  'backend/test/supportingWave16AutonomousPilot.test.mjs',
]);

let cached = null;
const SCOPE_003_ADOPTED = fs.existsSync(path.join(ROOT, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json'));
const SNAPSHOT_DRIFT_REASON = 'HISTORICAL_SNAPSHOT_DRIFT: OD-SUP-TIER1-01 (scope-003) adopted in #1026 after pre-adoption Wave 16 baseline';
function getComputed() {
  if (!cached) cached = computeWave16AutonomousPilot(ROOT);
  return cached;
}

test('Wave 16 Workstream C: all 6 owned files exist, are LF-only (hasCR=false), PR-order independent, and deterministic', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  assert.equal(ROOT, DEFAULT_REPO_ROOT);

  for (const relPath of OWNED_FILES) {
    const absPath = path.join(ROOT, relPath);
    assert.equal(fs.existsSync(absPath), true, `Missing owned file: ${relPath}`);
    const rawBuf = fs.readFileSync(absPath);
    assert.equal(rawBuf.includes(0x0d), false, `${relPath} must be LF-only (hasCR=false)`);
  }

  // PR 1 & PR 2 order-independence: zero module specifiers referencing autonomousAuthority
  const extractModuleSpecifiers = (src) => [
    ...[...src.matchAll(/\b(?:import|export)\s[^'"`;]*?\sfrom\s*['"]([^'"]+)['"]/g)].map((m) => m[1]),
    ...[...src.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1]),
  ];
  for (const codeRel of [
    'docs/engineering/release-preparation/supporting-wave16-autonomous-pilot/build-and-verify.mjs',
    'backend/test/supportingWave16AutonomousPilot.test.mjs',
  ]) {
    const src = fs.readFileSync(path.join(ROOT, codeRel), 'utf8');
    assert.equal(
      extractModuleSpecifiers(src).some((spec) => spec.includes('autonomousAuthority')),
      false,
      `${codeRel} must not depend on autonomousAuthority so PR 1 and PR 2 merge in either order`,
    );
  }

  const { payload, files } = getComputed();
  assert.equal(fs.readFileSync(path.join(ROOT, OUTPUT_DRYRUN_JSON_REL), 'utf8'), files[OUTPUT_DRYRUN_JSON_REL]);
  assert.equal(fs.readFileSync(path.join(ROOT, OUTPUT_README_REL), 'utf8'), files[OUTPUT_README_REL]);

  const parsed = JSON.parse(fs.readFileSync(path.join(ROOT, OUTPUT_DRYRUN_JSON_REL), 'utf8'));
  const { packageSha256, ...body } = parsed;
  assert.equal(packageSha256, sha256Lf(canonicalJson(body)));
  assert.equal(parsed.schema, 'b3.supporting-wave16-tier1-autonomous-pilot-dryrun/1');
  assert.equal(parsed.baselineMainSha, BASELINE_MAIN_SHA);
});

test('Wave 16 Workstream C: proves ZERO live Owner adoption or delegation on 3455a367 and 6/6 HARD_BLOCK on live state', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { payload } = getComputed();

  assert.equal(payload.ownerAuthorized, false);
  assert.equal(payload.liveDelegationExists, false);
  assert.equal(payload.publication, 'WITHHELD');
  assert.equal(payload.registeredInV3Release, false);
  assert.equal(payload.interpretationAllowed, false);
  assert.equal(payload.sourceAuthentication, 'UNRESOLVED');
  assert.equal(payload.rights, 'UNRESOLVED');

  assert.equal(V3_DOMAIN_AUTHORITY_BASE, LIVE_V1_BASE_SHA);
  assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, LIVE_V2_BASE_SHA);
  assert.equal(defaultV3Release.releasedCount(), 237);

  const liveAuth = loadPublishedDomainAuthority();
  const activeSet = activeDecisions(liveAuth);
  for (const key of [
    DK.SUP_BR,
    DK.SUP_JI,
    DK.SUP_SISHA,
    DK.SUP_SHA,
    DK.SUP_GRP,
    DK.SUP_XIANGSHENG,
    DK.D2_STRUCT,
    DK.D4_A,
    DK.D7_LN1,
  ]) {
    assert.equal(activeSet.has(key), false, `${key} must remain inactive on 3455a367`);
  }

  assert.equal(payload.liveAuthorityStateOn3455a367.supportingReleasedCells, 33);
  assert.equal(payload.liveAuthorityStateOn3455a367.supportingReleasedUnits, 34);
  assert.equal(payload.liveAuthorityStateOn3455a367.supportingTotalCellsDenominator, 948);
  assert.equal(payload.liveAuthorityStateOn3455a367.newUnitsReleased, 0);
  assert.equal(parseAdoptionPins(fs.readFileSync(path.join(ROOT, V2_PINS_PATH), 'utf8')).length, 5);
  assert.equal(fs.readdirSync(path.join(ROOT, V2_RECORD_DIR)).length, 8);

  assert.equal(payload.liveStateEvaluation.evaluatedStageCount, 6);
  assert.equal(payload.liveStateEvaluation.hardBlockCount, 6);
  assert.equal(payload.liveStateEvaluation.autoExecuteCount, 0);
  assert.equal(payload.liveStateEvaluation.liveAdoptionsCount, 0);
  assert.equal(payload.liveStateEvaluation.liveBaseMovesCount, 0);
  assert.equal(payload.liveStateEvaluation.liveUnitsReleasedCount, 0);

  for (const item of payload.liveStateEvaluation.stageEvaluations) {
    assert.equal(item.decision.schema, AUTONOMOUS_DECISION_SCHEMA);
    assert.equal(item.decision.decisionClass, DECISION_CLASS.HARD_BLOCK);
    assert.equal(item.decision.allowed, false);
    assert.equal(item.decision.reasons.includes('DELEGATION_NOT_OWNER_APPROVED'), true);
  }
});

test('Wave 16 Workstream C: OD-DEL-TIER1-01.delegation.proposed.json & OWNER_DELEGATION_PROPOSAL_TIER1.md conform strictly to b3.owner-authority-delegation/1', () => {
  const proposalRaw = fs.readFileSync(path.join(ROOT, PROPOSAL_JSON_REL), 'utf8');
  const proposal = JSON.parse(proposalRaw);
  const val = validatePilotDelegationProposal(proposal);

  assert.equal(val.valid, true);
  assert.equal(val.isProposed, true);
  assert.equal(val.canAutoExecute, false);
  assert.deepEqual(val.problems, []);

  assert.equal(proposal.schema, OWNER_DELEGATION_SCHEMA);
  assert.equal(proposal.delegationId, 'OD-DEL-TIER1-01');
  assert.equal(proposal.status, 'PROPOSED_NOT_OWNER_APPROVED');
  assert.deepEqual(proposal.owner, {
    identity: 'B3 Project Owner (hptbee)',
    githubHandle: 'hptbee',
    authorizationRef: 'PENDING_OWNER_APPROVAL',
    authorizationChannel: 'COMMITTED_OWNER_DECISION_RECORD',
    recordedCommitSha: null,
  });
  assert.equal(proposal.repository, 'hptbee/b3_tuvi');
  assert.deepEqual(proposal.allowedActions, STAGES);
  assert.deepEqual(proposal.allowedContractIds, ['MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1']);
  assert.deepEqual(proposal.allowedDecisionKeys, [
    'MDC-SUPBR/1#SUP-BR',
    'MDC-SUPSET/1#SUP-JI',
    'MDC-SUPSET/1#SUP-SISHA',
    'MDC-SUPSET/1#SUP-SHA',
    'MDC-SUPGRP/1#SUP-GRP',
  ]);
  assert.equal(proposal.reviewedConstraints.baseMainSha, BASELINE_MAIN_SHA);
  assert.equal(proposal.reviewedConstraints.reviewedCommits['MDC-SUPBR/1'].commit, PR682_REVIEWED_SHA);
  assert.equal(proposal.reviewedConstraints.reviewedCommits['MDC-SUPSET/1'].commit, PR728_REVIEWED_SHA);
  assert.equal(proposal.reviewedConstraints.reviewedCommits['MDC-SUPGRP/1'].commit, PR728_REVIEWED_SHA);
  assert.equal(
    proposal.reviewedConstraints.reviewedCommits.PR_928_WAVE15_TIER1_REMEDIATION.commit,
    PR928_MERGE_SHA,
  );
  assert.equal(proposal.riskClass, 'BOUNDED_TIER1_RELEASE');
  assert.deepEqual(proposal.limits, {
    maxCellsPerCampaign: 24,
    maxUnitsPerBatch: 23,
    maxPrsPerRun: 6,
  });
  assert.equal(proposal.verificationRequirements.requireDistinctIndependentVerifier, true);
  assert.equal(proposal.verificationRequirements.requireDigestBoundEditorialReview, true);
  assert.equal(proposal.verificationRequirements.forbidSelfVerification, true);
  assert.equal(proposal.verificationRequirements.respectBranchProtectionAndMergePolicy, true);

  const proposalMd = fs.readFileSync(path.join(ROOT, PROPOSAL_MD_REL), 'utf8');
  for (const token of [
    'PROPOSED_NOT_OWNER_APPROVED',
    '3455a3672e571b9e18ffac226bb292e1a1b15724',
    'CHAT_TRANSCRIPT',
    'PR_DESCRIPTION',
    'CALLER_BOOLEAN',
    'NEVER activates',
    '33 -> 41 -> 55 -> 57',
    'WIKISOURCE_BATCH_K1',
    'NAJ_W1_PLATE_GATED',
  ]) {
    assert.equal(proposalMd.includes(token), true, `OWNER_DELEGATION_PROPOSAL_TIER1.md missing ${token}`);
  }

  for (const mdRel of [PROPOSAL_MD_REL, OUTPUT_README_REL]) {
    assert.deepEqual(checkMarkdownFile(path.join(ROOT, mdRel), ROOT), [], `Broken markdown link in ${mdRel}`);
  }
});

test('Wave 16 Workstream C: consumes PR #928 (33 atomic pure-J2 units / 24 cells, 4 remediated defects) and strictly excludes Batch K1 & NAJ W1 HW-02/HW-06', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { payload } = getComputed();
  const pr928 = payload.consumedPr928Remediation;

  assert.equal(pr928.prNumber, 928);
  assert.equal(pr928.mergeCommitSha, PR928_MERGE_SHA);
  assert.equal(
    pr928.remediatedV2PackageSha256,
    '17d279b9e90c4e1ea0d51fa66acc2ddf0cee263247fc75144aa99962b5575fb5',
  );
  assert.equal(
    pr928.splitCandidatesPackageSha256,
    'c132040610b0ef03df380ecd7994d9b00736922a22dd631e89a67192be762339',
  );
  assert.equal(
    pr928.remediatedV2LfSha256,
    sha256Lf(fs.readFileSync(path.join(ROOT, REMEDIATED_V2_REL), 'utf8')),
  );
  assert.equal(
    pr928.splitCandidatesLfSha256,
    sha256Lf(fs.readFileSync(path.join(ROOT, SPLIT_CANDIDATES_V1_REL), 'utf8')),
  );

  assert.equal(pr928.correctedPureJ2PreEditorialDefectsCount, 4);
  assert.deepEqual(pr928.correctedPureJ2DefectUnitIds, [
    'P2:van_khuc:no_boc:1',
    'P2:da_la:tai_bach:1',
    'P2:loc_ton:tat_ach:1',
    'P2:da_la:menh:1',
  ]);
  assert.equal(pr928.distinctPureJ2CellsCount, 24);
  assert.equal(pr928.singleRegimeAtomicUnitsCount, 20);
  assert.equal(pr928.splitRegimeBundledCellsCount, 4);
  assert.deepEqual(pr928.splitRegimeReplacedBundledUnitIds, [
    'P2:da_la:phuc_duc:1',
    'P2:kinh_duong:thien_di:1',
    'P2:van_khuc:no_boc:1',
    'P2:da_la:tai_bach:1',
  ]);
  assert.equal(pr928.splitRegimeAtomicUnitsCount, 13);
  assert.equal(pr928.totalAtomicPureJ2UnitsCount, 33);
  assert.equal(pr928.zeroOverlapWithLiveV3Release, true);

  const [waveA, waveB, waveC] = pr928.stagedWaveProgression;
  assert.equal(waveA.fromCells, 33);
  assert.equal(waveA.toCells, 41);
  assert.equal(waveA.deltaCells, 8);
  assert.equal(waveA.atomicUnitCount, 12);

  assert.equal(waveB.fromCells, 41);
  assert.equal(waveB.toCells, 55);
  assert.equal(waveB.deltaCells, 14);
  assert.equal(waveB.atomicUnitCount, 19);

  assert.equal(waveC.fromCells, 55);
  assert.equal(waveC.toCells, 57);
  assert.equal(waveC.deltaCells, 2);
  assert.equal(waveC.atomicUnitCount, 2);
  assert.deepEqual(waveC.unitIds, ['P2:van_khuc:huynh_de:1', 'P2:van_xuong:huynh_de:1']);

  assert.equal(pr928.excludedWikisourceBatchK1.excluded, true);
  assert.equal(pr928.excludedWikisourceBatchK1.blockingGateId, 'GATE-RIGHTS-WIKISOURCE-02');
  assert.equal(pr928.excludedWikisourceBatchK1.cellCount, 4);
  assert.equal(pr928.excludedWikisourceBatchK1.overlapWithPureJ2RosterCount, 0);

  assert.equal(pr928.excludedNajW1PlateGated.excluded, true);
  assert.equal(pr928.excludedNajW1PlateGated.path, PLATE_GATED_HW02_HW06_REL);
  assert.equal(pr928.excludedNajW1PlateGated.expertVerified, false);
  assert.equal(pr928.excludedNajW1PlateGated.cellCount, 2);
  assert.equal(pr928.excludedNajW1PlateGated.unitCount, 3);
  assert.equal(pr928.excludedNajW1PlateGated.overlapWithPureJ2RosterCount, 0);
});

test('Wave 16 Workstream C: simulated active dry-run demonstrates AUTO_EXECUTE (33->41->55->57), OWNER_REQUIRED escalations, and all HARD_BLOCK negative controls', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { payload } = getComputed();
  const sim = payload.simulatedActiveDryRun;

  assert.equal(sim.simulationMode, 'SIMULATED_ACTIVE_DELEGATION_ONLY');
  assert.equal(sim.liveAuthorityGranted, false);

  // 1. AUTO_EXECUTE 12-step non-collapsible trajectory
  assert.equal(sim.autoExecuteTrajectory.totalSteps, 12);
  assert.equal(sim.autoExecuteTrajectory.allAutoExecute, true);
  assert.equal(sim.autoExecuteTrajectory.initialSupportingReleasedCells, 33);
  assert.equal(sim.autoExecuteTrajectory.finalSimulatedSupportingReleasedCells, 57);
  assert.equal(sim.autoExecuteTrajectory.totalSimulatedAtomicUnits, 33);
  assert.equal(sim.autoExecuteTrajectory.totalScopedPrsSimulated, 6);

  for (const step of sim.autoExecuteTrajectory.steps) {
    assert.equal(step.decision.decisionClass, DECISION_CLASS.AUTO_EXECUTE);
    assert.equal(step.decision.allowed, true);
    const { auditDigest, ...core } = step.decision;
    assert.equal(auditDigest, sha256Lf(canonicalJson(core)));
  }

  // 2. OWNER_REQUIRED boundary cases
  const ownerCaseIds = sim.ownerRequiredBoundaryCases.map((c) => c.caseId);
  assert.deepEqual(ownerCaseIds, [
    'OWNER_REQ_01_WIKISOURCE_BATCH_K1',
    'OWNER_REQ_02_NAJ_W1_PLATE_GATED_HW02_HW06',
    'OWNER_REQ_03_S4_SUP_XIANGSHENG',
    'OWNER_REQ_04_D2_D4_D5_D7_CONTRACTS',
    'OWNER_REQ_05_Q1_COSTAR_MAJOR_TAIL',
    'OWNER_REQ_06_CAMPAIGN_CELL_LIMIT_25TH_CELL',
    'OWNER_REQ_07_BATCH_UNIT_LIMIT_EXCEEDED',
  ]);
  for (const c of sim.ownerRequiredBoundaryCases) {
    assert.equal(c.decision.decisionClass, DECISION_CLASS.OWNER_REQUIRED);
    assert.equal(c.decision.allowed, false);
  }

  // 3. HARD_BLOCK negative controls
  const hardBlockIds = sim.hardBlockNegativeControls.map((c) => c.caseId);
  assert.deepEqual(hardBlockIds, [
    'HARD_BLOCK_01_FORGED_PR_DESCRIPTION_APPROVAL',
    'HARD_BLOCK_02_EXPIRED_DELEGATION',
    'HARD_BLOCK_03_REVOKED_DELEGATION',
    'HARD_BLOCK_04_TAMPERED_SCOPE_003_DIGEST',
    'HARD_BLOCK_05_SELF_VERIFICATION_PROPOSER_EQUALS_VERIFIER',
    'HARD_BLOCK_06_OUT_OF_ORDER_SKIP_RUNTIME_BASE_MOVE',
    'HARD_BLOCK_07_OUT_OF_ORDER_SKIP_EDITORIAL_REVIEW',
    'HARD_BLOCK_08_REJECTED_EDITORIAL_REVIEW',
    'HARD_BLOCK_09_PROMPT_INJECTED_EVIDENCE_NOTE',
    'HARD_BLOCK_10_TOCTOU_HEAD_MISMATCH',
    'HARD_BLOCK_11_FORBIDDEN_SOURCE_OR_RIGHTS_CLEARANCE_CLAIM',
  ]);
  for (const c of sim.hardBlockNegativeControls) {
    assert.equal(c.decision.decisionClass, DECISION_CLASS.HARD_BLOCK);
    assert.equal(c.decision.allowed, false);
  }

  // 4. Exhaustively verify all 6 forbidden authorization channels + caller boolean + cross-branch replay + editorial digest mismatch
  const baseProposal = JSON.parse(fs.readFileSync(path.join(ROOT, PROPOSAL_JSON_REL), 'utf8'));
  const simActive = {
    ...structuredClone(baseProposal),
    status: 'ACTIVE',
    owner: {
      identity: 'B3 Project Owner (hptbee)',
      githubHandle: 'hptbee',
      authorizationRef: 'https://github.com/hptbee/b3_tuvi/issues/999999#issuecomment-9999999999',
      authorizationChannel: 'COMMITTED_OWNER_DECISION_RECORD',
      recordedCommitSha: 'aaaa1111bbbb2222cccc3333dddd4444eeee5555',
    },
  };

  for (const channel of FORBIDDEN_AUTHORIZATION_CHANNELS) {
    const res = evaluatePilotStage({
      delegation: {
        ...structuredClone(simActive),
        owner: { ...simActive.owner, authorizationChannel: channel },
      },
      request: {
        stage: 'ADOPTION_PR',
        proposerId: 'w16-tier1-pilot',
        branch: 'sim/channel-check',
        targetHeadSha: BASELINE_MAIN_SHA,
        verifiedBaseSha: BASELINE_MAIN_SHA,
        baseIsAncestorOfMain: true,
        completedStages: [],
        contractIds: ['MDC-SUPBR/1'],
        decisionKeys: [DK.SUP_BR],
        verifierReceipt: {
          schema: 'b3.independent-verifier-receipt/1',
          verifierId: 'w16-verifier',
          verdict: 'PASS',
          verifiedHeadSha: BASELINE_MAIN_SHA,
          branch: 'sim/channel-check',
        },
      },
    });
    assert.equal(res.decisionClass, DECISION_CLASS.HARD_BLOCK);
    assert.equal(res.reasons.some((r) => r.startsWith('UNTRUSTED_AUTHORIZATION_CHANNEL')), true);
  }

  const replayRes = evaluatePilotStage({
    delegation: simActive,
    revocations: { schema: OWNER_REVOCATION_SCHEMA, revokedDelegationIds: [], revokedCommitShas: [] },
    request: {
      stage: 'ADOPTION_PR',
      proposerId: 'w16-tier1-pilot',
      branch: 'sim/target-branch',
      targetHeadSha: BASELINE_MAIN_SHA,
      verifiedBaseSha: BASELINE_MAIN_SHA,
      baseIsAncestorOfMain: false,
      callerOwnerAuthorizedOverride: true,
      completedStages: [],
      contractIds: ['MDC-SUPBR/1'],
      decisionKeys: [DK.SUP_BR],
      verifierReceipt: {
        schema: 'b3.independent-verifier-receipt/1',
        verifierId: 'w16-verifier',
        verdict: 'PASS',
        verifiedHeadSha: BASELINE_MAIN_SHA,
        branch: 'sim/other-branch',
      },
    },
  });
  assert.equal(replayRes.decisionClass, DECISION_CLASS.HARD_BLOCK);
  assert.equal(replayRes.reasons.includes('CROSS_BRANCH_RECEIPT_REPLAY'), true);
  assert.equal(replayRes.reasons.includes('STALE_OR_NON_ANCESTOR_BASE_PIN'), true);
  assert.equal(replayRes.reasons.includes('UNTRUSTED_AUTHORIZATION_CHANNEL:CALLER_BOOLEAN'), true);
});

test('Wave 16 Workstream C: enforces protected-path invariants and exclusive file ownership on anti1/wave16-tier1-delegation-pilot', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  const porcelain = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const branchDiff = execFileSync('git', ['diff', '--name-only', 'origin/main...HEAD'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const touched = new Set([
    ...porcelain.split('\n').filter(Boolean).map((line) => line.slice(3).trim()),
    ...branchDiff.split('\n').map((s) => s.trim()).filter(Boolean),
  ]);

  for (const p of touched) {
    assert.equal(p.startsWith('docs/planning/adoption/v2/'), false, `Prohibited edit in ${p}`);
    assert.equal(p.endsWith('adoptionPins.v2.json'), false, `Prohibited edit in ${p}`);
    assert.equal(p.endsWith('v3Runtime.js'), false, `Prohibited edit in ${p}`);
    assert.equal(p.endsWith('v3-release.v1.json'), false, `Prohibited edit in ${p}`);
    assert.equal(p === 'docs/planning/CURRENT_STATUS.md', false, `Prohibited edit in ${p}`);
    assert.equal(p === 'docs/planning/MASTER_ROADMAP.md', false, `Prohibited edit in ${p}`);
    assert.equal(
      p.startsWith('backend/src/knowledge/semantics/autonomousAuthority/'),
      false,
      `Prohibited edit in ${p}`,
    );
  }

  const currentBranch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
    cwd: ROOT,
    encoding: 'utf8',
  }).trim();
  if (currentBranch === 'anti1/wave16-tier1-delegation-pilot') {
    const w16Diff = execFileSync('git', ['diff', '--name-only', `${BASELINE_MAIN_SHA}...HEAD`], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    const allTouched = new Set([
      ...touched,
      ...w16Diff.split('\n').map((s) => s.trim()).filter(Boolean),
    ]);
    const allowed = new Set(OWNED_FILES);
    for (const p of allTouched) {
      assert.equal(allowed.has(p), true, `Out-of-scope file touched on anti1/wave16-tier1-delegation-pilot: ${p}`);
    }
  }
});
