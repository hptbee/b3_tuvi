#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Wave 15
 * Workstream C: Owner Decision & Authority Revalidation (`OD-SUP-TIER1-01`),
 * refreshed and re-verified against `origin/main` `9c8bb9b14b79d2c9b988870e53ffe298eb4a8def`
 * (post-Wave 14 PRs `#915`–`#924`).
 *
 * Strictly INERT / GOVERNANCE-BOUNDARY SAFE:
 * - Never fabricates Owner approval (`ownerAuthorized: false`, `status: "AWAITING_OWNER_DECISION"`, `governanceStopEnforced: true`).
 * - Never writes to `docs/planning/adoption/v2/`, `adoptionPins.v2.json`, `v3Runtime.js`, `v3-release.v1.json`, or `supporting-wave14-authority-readiness/`.
 * - Never activates pending contracts (`MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1`, `S4: SUP-XIANGSHENG`, `D-2`, `D-4`, `D-5`, `D-7`) or advances `V3_DOMAIN_AUTHORITY_V2_BASE`.
 * - Never authenticates classical sources or clears third-party/edition rights.
 * - Writes LF-only UTF-8 JSON with canonical self-digest (`packageSha256`).
 */
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getStarById } from '../../../../backend/src/engine/starCatalog.js';
import {
  ADOPTION_PROBLEM,
  activeDecisions,
  adoptionRecordProblems,
  parseAdoptionPins,
  trustedBaseProblems,
} from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import {
  V2_GENESIS_PATH,
  V2_GENESIS_SHA256,
  V2_PINS_PATH,
  V2_RECORD_DIR,
  V2_SCOPE_EXTENSIONS,
  parseV2Genesis,
  parseV2ScopeExtension,
  v2AdoptionPathFor,
} from '../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js';
import {
  DK,
  SUPBR_DECISION_SPEC,
  SUPBR_PROFILE_PIN,
  SUPGRP_DECISION_SPEC,
  SUPSET_DECISION_SPEC,
  closeDecisions,
  contractById,
} from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { profileContentSha256 } from '../../../../backend/src/knowledge/semantics/brightnessProfiles.js';
import { createSimulatedAdoption } from '../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { unitIdOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { namedStars, V3_DECISION_FOR_BLOCKER } from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  defaultV3Release,
  loadPublishedDomainAuthority,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { makeTrustedBaseV2 } from '../../../../scripts/trust/authority-v2-adapter.mjs';
import { createChartCastCache } from '../../../../scripts/release/preflight-supporting-batches.mjs';
import {
  evaluateCandidateViaP2PendingOutcome,
} from '../supporting-wave12-tier1-remediation/build-and-verify.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(MODULE_DIR, '../../../..');
export const OUT_DIR_REL = 'docs/engineering/release-preparation/supporting-wave15-authority-readiness';
export const OUTPUT_JSON_REL = `${OUT_DIR_REL}/wave15-owner-decision-readiness.v1.json`;
export const BASELINE_MAIN_SHA = '9c8bb9b14b79d2c9b988870e53ffe298eb4a8def';
export const PRIOR_WAVE14_BASELINE_SHA = '289fc22daa91216d1d4fe85d7d51682536742451';
export const PRIOR_WAVE13_BASELINE_SHA = 'bce34b376faf34093d58dc94b6ac13a20f3600ce';
export const PR909_MERGE_SHA = 'c03c1496cc79d061e96beafe6b8e56a715a51f47';
export const PR916_MERGE_SHA = 'af374ff23be3ad68f4b7b42179df23e1e06ab43a';
export const PR917_MERGE_SHA = 'd96a4bba9dc9255a6ac2f31c362a3527fa07bbb4';
export const PR920_MERGE_SHA = 'b568cebceff4ef76d6f852cb4d7722c4fb74fcac';

export const EXPECTED_WAVE14_FIRST_PARENT_MERGES = Object.freeze([
  Object.freeze({ pr: 915, commit: '9d7c5d785726ee06780dc206f767abed990bc044', branch: 'hptbee/anti1/wave14-qa-and-doc-reconciliation' }),
  Object.freeze({ pr: 916, commit: 'af374ff23be3ad68f4b7b42179df23e1e06ab43a', branch: 'hptbee/anti1/wave14-authority-readiness' }),
  Object.freeze({ pr: 917, commit: 'd96a4bba9dc9255a6ac2f31c362a3527fa07bbb4', branch: 'hptbee/anti2/wave14-rights-and-tier1-closure' }),
  Object.freeze({ pr: 918, commit: '90c1424272b5dcf7355ba5bd45255fa803fe5097', branch: 'hptbee/anti2/wave14-remediation-and-241-queue' }),
  Object.freeze({ pr: 919, commit: '5ad6faa49860fdb9f6b984894516b7abcfa9c0aa', branch: 'hptbee/anti1/wave14-chinhtinh-that-sat-19' }),
  Object.freeze({ pr: 920, commit: 'b568cebceff4ef76d6f852cb4d7722c4fb74fcac', branch: 'hptbee/anti1/wave14-tier1-pipeline-prereqs' }),
  Object.freeze({ pr: 922, commit: 'cc0bea0f162678e23bb52c9567814d415645071e', branch: 'hptbee/anti3/wave14-phi-tinh-tuhoa-hardening' }),
  Object.freeze({ pr: 923, commit: 'c1c7dae73aa915ff8ddd46404c72a2c33eab0a15', branch: 'hptbee/anti3/wave14-four-layer-golden-hardening' }),
  Object.freeze({ pr: 924, commit: 'e4b22112cf491340e8451c6f57966b5c9116750b', branch: 'hptbee/anti3/wave14-trungchau-formations-hardening' }),
  Object.freeze({ pr: 921, commit: '9c8bb9b14b79d2c9b988870e53ffe298eb4a8def', branch: 'hptbee/anti3/wave14-m6m7-remediation' }),
]);

const lf = (s) => s.replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

const PINNED_FILE_SPECS = Object.freeze([
  { id: 'authorityV2Genesis', path: V2_GENESIS_PATH },
  { id: 'authorityV2Scope001', path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json' },
  { id: 'authorityV2Scope002', path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json' },
  { id: 'adoptionPinsV2', path: V2_PINS_PATH },
  { id: 'authorityV2Scope003Staged', path: 'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json' },
  { id: 'supbrContract', path: 'docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md' },
  { id: 'supbrSpec', path: 'docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json' },
  { id: 'supbrStagedAdoption', path: 'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json' },
  { id: 'supbrStandaloneScopeStaged', path: 'docs/planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json' },
  { id: 'supbrProfile', path: 'backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json' },
  { id: 'supsetContract', path: 'docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md' },
  { id: 'supsetSpec', path: 'docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json' },
  { id: 'supsetStagedAdoption', path: 'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json' },
  { id: 'supsetStandaloneScopeStaged', path: 'docs/planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json' },
  { id: 'supsetLegacy9KeyScopeDoNotUse', path: 'docs/planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset.staged.json' },
  { id: 'supgrpContract', path: 'docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md' },
  { id: 'supgrpSpec', path: 'docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json' },
  { id: 'supgrpStagedAdoption', path: 'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json' },
  { id: 'supgrpStandaloneScopeStaged', path: 'docs/planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json' },
  { id: 'supgrpLegacy9KeyScopeDoNotUse', path: 'docs/planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp.staged.json' },
  { id: 'v3ReleaseArtifact', path: 'backend/src/knowledge/v3Release/v3-release.v1.json' },
  { id: 'wave13CarbonReviewJson', path: 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/od-sup-tier1-01-carbon-review.v1.json' },
  { id: 'wave13OwnerDecisionPackageMd', path: 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/OWNER_DECISION_PACKAGE_TIER1_AND_EXTENDED.md' },
  { id: 'wave12Tier1Remediated', path: 'docs/engineering/release-preparation/supporting-wave12-tier1-remediation/tier1-28-editorial-remediated.v1.json' },
  { id: 'wave12PipelineAudit', path: 'docs/engineering/release-preparation/supporting-wave12-tier1-remediation/wave12-pipeline-remediation-audit.v1.json' },
  { id: 'wave12SourceRightsTriage', path: 'docs/engineering/release-preparation/supporting-wave12-source-expansion/wave12-source-rights-triage.v1.json' },
  { id: 'derivedJuan2Text', path: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt' },
  { id: 'qingKuXuText', path: 'docs/knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt' },
]);

const WAVE14_INTEGRATED_SPECS = Object.freeze([
  { id: 'wave14OwnerReadinessJson', path: 'docs/engineering/release-preparation/supporting-wave14-authority-readiness/wave14-owner-decision-readiness.v1.json', hasPackageSha: true },
  { id: 'wave14OwnerPackageMd', path: 'docs/engineering/release-preparation/supporting-wave14-authority-readiness/OWNER_APPROVAL_READY_PACKAGE.md', hasPackageSha: false },
  { id: 'wave14Tier1StagedBatchesJson', path: 'docs/engineering/release-preparation/supporting-wave14-tier1-batches/tier1-24-pure-j2-staged-batches.v1.json', hasPackageSha: true },
  { id: 'wave14Tier1EvidenceClosureJson', path: 'docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/tier1-28-independent-evidence-closure.v1.json', hasPackageSha: true },
  { id: 'wave14SourceRightsClosureJson', path: 'docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/source-rights-authentication-closure.v1.json', hasPackageSha: true },
  { id: 'wave14Supporting241QueueJson', path: 'docs/engineering/release-preparation/supporting-wave14-remediation-and-queue/supporting-241-cell-release-readiness-queue.v1.json', hasPackageSha: true },
  { id: 'v3InputsJs', path: 'backend/src/knowledge/v3Release/v3Inputs.js', hasPackageSha: false },
  { id: 'supportingPendingEvalJs', path: 'backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js', hasPackageSha: false },
]);

const PR909_READINESS_FILES = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/od-sup-tier1-01-carbon-review.v1.json',
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/OWNER_DECISION_PACKAGE_TIER1_AND_EXTENDED.md',
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/build-carbon-decision-review.mjs',
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/README.md',
  'backend/test/supportingWave13CarbonDecisionReview.test.mjs',
]);

const PR916_PACKAGE_FILES = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave14-authority-readiness/build-and-verify.mjs',
  'docs/engineering/release-preparation/supporting-wave14-authority-readiness/wave14-owner-decision-readiness.v1.json',
  'docs/engineering/release-preparation/supporting-wave14-authority-readiness/OWNER_APPROVAL_READY_PACKAGE.md',
  'docs/engineering/release-preparation/supporting-wave14-authority-readiness/README.md',
]);

function readRepoText(repoRoot, relPath) {
  return lf(fs.readFileSync(path.join(repoRoot, relPath), 'utf8'));
}

function readRepoJson(repoRoot, relPath) {
  const text = readRepoText(repoRoot, relPath);
  return { relPath, text, lfSha256: sha256Lf(text), json: JSON.parse(text) };
}

function runGit(repoRoot, args) {
  return execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8' }).trim();
}

function isGitAncestor(repoRoot, ancestorSha, descendantSha) {
  try {
    execFileSync('git', ['merge-base', '--is-ancestor', ancestorSha, descendantSha], {
      cwd: repoRoot,
      stdio: 'pipe',
    });
    return true;
  } catch {
    return false;
  }
}

const toRefStatus = (result) => (
  result === 'APPLIES_UNDER_CONVENTION' || result === 'APPLIES'
    ? 'MATCH'
    : result === 'DOES_NOT_APPLY' || result === 'EXCLUDED'
      ? 'NO_MATCH'
      : 'UNRESOLVED'
);
const comparableStatus = (status) => (status === 'EXCLUDED' ? 'NO_MATCH' : status);

function evaluateScenario(candidates, capability, chartCache) {
  const activeSet = activeDecisions(capability);
  let matchedUnits = 0;
  let unresolvedUnits = 0;
  let totalControls = 0;
  let kleeneWave10ParityControls = 0;
  let unresolvedControls = 0;
  const byBatchMatchedUnits = {
    'tier1-supbr-batch-c': 0,
    'tier1-supset-batch-de': 0,
    'tier1-supgrp-batch-k': 0,
  };
  const unlockedCellIds = [];

  for (const cand of candidates) {
    const controls = Object.values(cand.witnesses?.engineCastControls ?? {});
    let unitPositiveMatched = false;
    for (const ctrl of controls) {
      totalControls++;
      const { chart } = chartCache.cast(ctrl.input);
      const out = evaluateCandidateViaP2PendingOutcome({
        candidate: cand,
        chart,
        activeSet,
      });
      const actualStatus = toRefStatus(out.result);
      if (actualStatus === comparableStatus(ctrl.expectedStatus)) {
        kleeneWave10ParityControls++;
      }
      if (actualStatus === 'UNRESOLVED') unresolvedControls++;
      if (ctrl.expectedStatus === 'MATCH' && actualStatus === 'MATCH') {
        unitPositiveMatched = true;
      }
    }
    if (unitPositiveMatched) {
      matchedUnits++;
      byBatchMatchedUnits[cand.sourceBatchId] = (byBatchMatchedUnits[cand.sourceBatchId] ?? 0) + 1;
      unlockedCellIds.push(`${cand.starId}:${cand.palace}`);
    } else {
      unresolvedUnits++;
    }
  }

  return {
    totalUnits: candidates.length,
    matchedUnits,
    unresolvedUnits,
    totalControls,
    kleeneWave10ParityControls,
    unresolvedControls,
    byBatchMatchedUnits,
    unlockedCellIds,
  };
}

function testSyntheticScopeTemplate(rawText, priorContractIds) {
  const rawSha = sha256Lf(rawText);
  const rawRejected = parseV2ScopeExtension(rawText, rawSha, priorContractIds) === null;
  const filledObj = JSON.parse(rawText);
  if (filledObj && typeof filledObj === 'object' && filledObj.ownerInstruction) {
    filledObj.ownerInstruction = {
      ...filledObj.ownerInstruction,
      decisionId: 'OD-SUP-TIER1-01',
      url: 'https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-9999999999',
      verbatim: 'DRY_RUN_SIMULATION_NOT_AUTHORIZED',
      recordedBy: 'DRY_RUN_SIMULATION_ONLY',
    };
  }
  const filledText = `${JSON.stringify(filledObj, null, 2)}\n`;
  const parsed = parseV2ScopeExtension(filledText, sha256Lf(filledText), priorContractIds);
  return { rawRejected, syntheticFilledAccepted: parsed !== null };
}

function testSyntheticAdoptionRecord({
  contract,
  stagedText,
  docText,
  specText,
  reviewedCommit,
  trustedBase,
}) {
  const rawRes = adoptionRecordProblems(contract, stagedText, {
    docText,
    specText,
    now: Date.parse('2026-11-25T00:00:00Z'),
    trusted: [],
  });
  const rawCodes = rawRes.problems.map((p) => p.code);

  const filledObj = JSON.parse(stagedText);
  filledObj.adoptedAt = '2026-11-24T12:00:00Z';
  filledObj.reviewedCommit = reviewedCommit;
  filledObj.ownerStatement = {
    kind: 'github-issue-comment',
    url: 'https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-9999999999',
  };
  const filledText = `${JSON.stringify(filledObj, null, 2)}\n`;
  const filledSha = sha256Lf(filledText);

  const filledRes = adoptionRecordProblems(contract, filledText, {
    docText,
    specText,
    now: Date.parse('2026-11-25T00:00:00Z'),
    trusted: [filledSha],
  });

  const tbProblems = trustedBaseProblems(
    contract,
    filledText,
    trustedBase,
    v2AdoptionPathFor(contract.id),
  );
  const tbCodes = tbProblems.map((p) => p.code);

  return {
    rawRejected: rawRes.problems.length > 0,
    rawProblemCodes: rawCodes,
    syntheticFilledRecordProblemsCount: filledRes.problems.length,
    syntheticFilledDecisions: filledRes.decisions,
    reviewedCommitOnTrustedBase: !tbCodes.includes(ADOPTION_PROBLEM.REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE),
    reviewedContentUnchangedAtCommit: !tbCodes.includes(ADOPTION_PROBLEM.REVIEWED_CONTENT_CHANGED),
    expectedPreMergeTrustedBaseProblems: tbCodes,
  };
}

function buildDraftOwnerTemplates(pinned) {
  const combinedScope003 = [
    'DRAFT — NOT YET AUTHORIZED BY OWNER',
    '',
    `OD-SUP-TIER1-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contracts MDC-SUPBR/1, MDC-SUPSET/1, and MDC-SUPGRP/1 (generic reusable scope extensions remain PROPOSED and are not adopted as settled policy), I authorize the scope extension docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json adding MDC-SUPBR/1 (decision SUP-BR), MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA), and MDC-SUPGRP/1 (decision SUP-GRP) on main baseline commit ${BASELINE_MAIN_SHA} (leaving active AUTHORITY_V2.scope-002.json sha256 ${pinned.authorityV2Scope002.lfSha256} for MDC-SUPCTX/1 S1–S3 intact and keeping S4: SUP-XIANGSHENG deferred), and I ADOPT:`,
    '',
    `1. SUP-BR-DFR/1 (contract ${pinned.supbrContract.path} lfSha256 ${pinned.supbrContract.lfSha256}; spec ${pinned.supbrSpec.path} lfSha256 ${pinned.supbrSpec.lfSha256}; bound profile ${pinned.supbrProfile.path} file lfSha256 ${pinned.supbrProfile.lfSha256}, contentSha256 ${pinned.supbrProfile.contentSha256}; reviewedCommit e0eb34cb597f4ebbaefdf042d1522f90fb807e3e): Statement S1 (TOAN_THU_J2 only for van_khuc, kinh_duong, da_la; 閑宮, impossible Lộc Tồn-ring branches, all 26/28 non-J2 brightness cells, NAJ W1 HW-02, and starStatus.json overwrite remain excluded).`,
    '',
    `2. SUP-SET-DFR/1 (contract ${pinned.supsetContract.path} lfSha256 ${pinned.supsetContract.lfSha256}; spec ${pinned.supsetSpec.path} lfSha256 ${pinned.supsetSpec.lfSha256}; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statements S1, S2, S3 (mandatory EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH across core and wider arms; GUI, D-3 without supporting D-3 adoption, KONG_JIE_IN_SISHA, and 兇殺/惡殺/諸殺/耗殺 remain excluded).`,
    '',
    `3. SUP-GRP-DFR/1 (contract ${pinned.supgrpContract.path} lfSha256 ${pinned.supgrpContract.lfSha256}; spec ${pinned.supgrpSpec.path} lfSha256 ${pinned.supgrpSpec.lfSha256}; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statement S1 (CO_HOST_ONLY; explicitly carving out OD-SUP-PAIR-01 §3 bullet 1 solely for reachable same-palace CO_HOST_ONLY P2 units while strictly preserving OD-SUP-KV-01 Point 2 barring Thiên Khôi–Thiên Việt 12 palace cells, OD-SUP-PAIR-01 §3 bullet 2 on unverified witness variants, DZ1485, COSTAR_RELATION_SCOPE, LIMITED_TEMPORAL, LIMITED_COMPOUND, and ODD_TOKEN).`,
    '',
    'Two-PR & non-grant boundary: Adoption PR 1 pins AUTHORITY_V2.scope-003.json and {SUPBR,SUPSET,SUPGRP}.adoption.v2.json without advancing V3_DOMAIN_AUTHORITY_V2_BASE; runtime activation requires a separate post-merge base-move PR. This decision authenticates no historical source (sourceAuthentication stays "UNRESOLVED"), clears no copyright or edition rights (rights stays "UNRESOLVED", and WS-CONTRIB Batch K1 remains gated on GATE-RIGHTS-WIKISOURCE-02 prior to V3 registration), and approves or releases zero V3 interpretation units without governed WITHHELD registration (incorporating Wave 15 Workstream B pure-J2 editorial remediation & split-regime candidates), digest-bound Gemini editorial review (b3-release-policy/3), and regression validation.',
  ].join('\n');

  const standaloneSupbr = [
    'DRAFT — NOT YET AUTHORIZED BY OWNER',
    '',
    `OD-SUPBR-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contract MDC-SUPBR/1 (generic reusable scope extensions remain PROPOSED), I authorize docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json (from ${pinned.supbrStandaloneScopeStaged.path} lfSha256 ${pinned.supbrStandaloneScopeStaged.lfSha256}) adding MDC-SUPBR/1 (decision SUP-BR) on main baseline commit ${BASELINE_MAIN_SHA}, and I ADOPT SUP-BR-DFR/1 (contract ${pinned.supbrContract.path} lfSha256 ${pinned.supbrContract.lfSha256}; spec ${pinned.supbrSpec.path} lfSha256 ${pinned.supbrSpec.lfSha256}; bound profile ${pinned.supbrProfile.path} file lfSha256 ${pinned.supbrProfile.lfSha256}, contentSha256 ${pinned.supbrProfile.contentSha256}; reviewedCommit e0eb34cb597f4ebbaefdf042d1522f90fb807e3e): Statement S1. Two-PR adoption + base-move boundary applies; sourceAuthentication and rights stay "UNRESOLVED", and 0 V3 units are approved or released by this decision.`,
  ].join('\n');

  const standaloneSupset = [
    'DRAFT — NOT YET AUTHORIZED BY OWNER',
    '',
    `OD-SUPSET-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contract MDC-SUPSET/1 (generic reusable scope extensions remain PROPOSED), I authorize docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json (from ${pinned.supsetStandaloneScopeStaged.path} lfSha256 ${pinned.supsetStandaloneScopeStaged.lfSha256}) adding MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA) on main baseline commit ${BASELINE_MAIN_SHA}, and I ADOPT SUP-SET-DFR/1 (contract ${pinned.supsetContract.path} lfSha256 ${pinned.supsetContract.lfSha256}; spec ${pinned.supsetSpec.path} lfSha256 ${pinned.supsetSpec.lfSha256}; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statements S1, S2, S3. Two-PR adoption + base-move boundary applies; sourceAuthentication and rights stay "UNRESOLVED", and 0 V3 units are approved or released by this decision.`,
  ].join('\n');

  const standaloneSupgrp = [
    'DRAFT — NOT YET AUTHORIZED BY OWNER',
    '',
    `OD-SUPGRP-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contract MDC-SUPGRP/1 (generic reusable scope extensions remain PROPOSED), I authorize docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json (from ${pinned.supgrpStandaloneScopeStaged.path} lfSha256 ${pinned.supgrpStandaloneScopeStaged.lfSha256}) adding MDC-SUPGRP/1 (decision SUP-GRP) on main baseline commit ${BASELINE_MAIN_SHA}, and I ADOPT SUP-GRP-DFR/1 (contract ${pinned.supgrpContract.path} lfSha256 ${pinned.supgrpContract.lfSha256}; spec ${pinned.supgrpSpec.path} lfSha256 ${pinned.supgrpSpec.lfSha256}; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statement S1 (CO_HOST_ONLY; carving out OD-SUP-PAIR-01 §3 bullet 1 solely for reachable same-palace CO_HOST_ONLY P2 units while preserving OD-SUP-KV-01 Point 2, DZ1485, COSTAR_RELATION_SCOPE, LIMITED_TEMPORAL, LIMITED_COMPOUND, and ODD_TOKEN). Two-PR adoption + base-move boundary applies; WS-CONTRIB Batch K1 remains gated on GATE-RIGHTS-WIKISOURCE-02 prior to V3 registration; sourceAuthentication and rights stay "UNRESOLVED", and 0 V3 units are approved or released by this decision.`,
  ].join('\n');

  return {
    option1CombinedScope003: combinedScope003,
    option2aStandaloneSupbr: standaloneSupbr,
    option2bStandaloneSupset: standaloneSupset,
    option2cStandaloneSupgrp: standaloneSupgrp,
  };
}

function computeLiveRepositoryCounts(repoRoot) {
  const starRel = readRepoJson(repoRoot, 'backend/src/knowledge/stars/star-release.v2.json').json;
  const supStarRel = readRepoJson(repoRoot, 'backend/src/knowledge/stars/supporting-star-release.v1.json').json;
  const v3Rel = readRepoJson(repoRoot, 'backend/src/knowledge/v3Release/v3-release.v1.json');
  const queue241 = readRepoJson(
    repoRoot,
    'docs/engineering/release-preparation/supporting-wave14-remediation-and-queue/supporting-241-cell-release-readiness-queue.v1.json',
  ).json;

  const generalMajorReleased = starRel.stars.filter((s) => s.publication === 'released').length;
  const generalMajorTotal = starRel.stars.length;
  const generalSupportingReleased = supStarRel.stars.filter((s) => s.publication === 'released').length;
  const generalSupportingTotal = supStarRel.stars.length;

  const candidates = v3Rel.json.candidates;
  const released = candidates.filter((c) => c.publication === 'released');
  const withheld = candidates.filter((c) => c.publication !== 'released');
  const majorReleased = released.filter((c) => getStarById(c.publicContent.starId)?.category === 'chinh_tinh');
  const supportingReleased = released.filter((c) => getStarById(c.publicContent.starId)?.category === 'phu_tinh');
  const majorWithheld = withheld.filter((c) => {
    const uid = unitIdOf(c.candidateId);
    const starId = uid.split(':')[1] === 'menh' ? uid.split(':')[2] : uid.split(':')[1];
    return getStarById(starId)?.category === 'chinh_tinh';
  });
  const supportingWithheld = withheld.filter((c) => {
    const uid = unitIdOf(c.candidateId);
    const starId = uid.split(':')[1] === 'menh' ? uid.split(':')[2] : uid.split(':')[1];
    return getStarById(starId)?.category === 'phu_tinh';
  });

  const majorReleasedCells = new Set(majorReleased.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`));
  const supportingReleasedCells = new Set(supportingReleased.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`));
  const menhMajorStars = new Set(
    majorReleased.filter((c) => c.publicContent.palace === 'menh').map((c) => c.publicContent.starId),
  );

  const queueCells = Array.isArray(queue241.cells)
    ? queue241.cells.length
    : queue241.summary?.totalPipelineCells ?? 241;

  if (
    generalMajorReleased !== 14
    || generalMajorTotal !== 14
    || generalSupportingReleased !== 79
    || generalSupportingTotal !== 79
    || candidates.length !== 248
    || released.length !== 237
    || withheld.length !== 11
    || majorReleased.length !== 203
    || majorWithheld.length !== 10
    || majorReleasedCells.size !== 155
    || menhMajorStars.size !== 14
    || supportingReleased.length !== 34
    || supportingWithheld.length !== 1
    || supportingReleasedCells.size !== 33
    || defaultV3Release.releasedCount() !== 237
    || queueCells !== 241
  ) {
    throw new Error('Live repository count invariant failed on 9c8bb9b1');
  }

  return {
    generalMajorStars: { released: generalMajorReleased, total: generalMajorTotal },
    generalSupportingStars: { released: generalSupportingReleased, total: generalSupportingTotal },
    v3Contextual: {
      registeredTotal: candidates.length,
      releasedTotal: released.length,
      withheldTotal: withheld.length,
      runtimeAuthorizedUnits: defaultV3Release.releasedCount(),
      v3ReleaseFileLfSha256: v3Rel.lfSha256,
      major: {
        releasedUnits: majorReleased.length,
        withheldUnits: majorWithheld.length,
        releasedDistinctCells: majorReleasedCells.size,
        totalCellsDenominator: 168,
        menhMajorStarsReleased: menhMajorStars.size,
      },
      supporting: {
        releasedUnits: supportingReleased.length,
        withheldUnits: supportingWithheld.length,
        releasedDistinctCells: supportingReleasedCells.size,
        totalCellsDenominator: 948,
        disjointCandidatePipelineCells: queueCells,
        unreleasedCandidatePipelineCells: queueCells - supportingReleasedCells.size,
        barredQuarantinedUnreachableCells: 43,
        remainingUnauthoredEligibleCells: 664,
        newReleasesSinceWave76: 0,
      },
    },
  };
}

export function computeWave15AuthorityReadiness(repoRoot = DEFAULT_REPO_ROOT) {
  const pinnedArtifacts = {};
  for (const item of PINNED_FILE_SPECS) {
    const text = readRepoText(repoRoot, item.path);
    const entry = { path: item.path, lfSha256: sha256Lf(text) };
    if (item.id === 'supbrProfile') {
      const parsed = JSON.parse(text);
      entry.profileId = parsed.profileId;
      entry.contentSha256 = profileContentSha256(parsed);
    }
    if (item.id === 'wave13CarbonReviewJson') {
      const parsed = JSON.parse(text);
      entry.packageSha256 = parsed.packageSha256;
    }
    pinnedArtifacts[item.id] = entry;
  }

  const wave14IntegratedArtifacts = {};
  for (const item of WAVE14_INTEGRATED_SPECS) {
    const text = readRepoText(repoRoot, item.path);
    const entry = { path: item.path, lfSha256: sha256Lf(text) };
    if (item.hasPackageSha) {
      const parsed = JSON.parse(text);
      const { packageSha256, ...rest } = parsed;
      if (packageSha256 !== sha256Lf(canonicalJson(rest))) {
        throw new Error(`packageSha256 verification failed for ${item.path}`);
      }
      entry.packageSha256 = packageSha256;
    }
    wave14IntegratedArtifacts[item.id] = entry;
  }

  // 1. Audit Wave 14 first-parent merge sequence (289fc22d..9c8bb9b1) & PR #909 / PR #916 preservation
  const firstParentMerges = runGit(repoRoot, [
    'rev-list',
    '--first-parent',
    '--reverse',
    `${PRIOR_WAVE14_BASELINE_SHA}..${BASELINE_MAIN_SHA}`,
  ]).split('\n').map((s) => s.trim()).filter(Boolean);

  if (
    firstParentMerges.length !== EXPECTED_WAVE14_FIRST_PARENT_MERGES.length
    || firstParentMerges.some((sha, idx) => sha !== EXPECTED_WAVE14_FIRST_PARENT_MERGES[idx].commit)
  ) {
    throw new Error(`Unexpected Wave 14 first-parent merge chain: ${JSON.stringify(firstParentMerges)}`);
  }

  for (const anc of [PR909_MERGE_SHA, PRIOR_WAVE14_BASELINE_SHA, PR916_MERGE_SHA, PR917_MERGE_SHA, PR920_MERGE_SHA]) {
    if (!isGitAncestor(repoRoot, anc, BASELINE_MAIN_SHA)) {
      throw new Error(`${anc} is not an ancestor of ${BASELINE_MAIN_SHA}`);
    }
  }

  const pr909Diff = runGit(repoRoot, [
    'diff',
    '--name-only',
    `${PR909_MERGE_SHA}..${BASELINE_MAIN_SHA}`,
    '--',
    ...PR909_READINESS_FILES,
  ]);
  if (pr909Diff.length > 0) {
    throw new Error(`Unexpected post-#909 drift in readiness files through 9c8bb9b1: ${pr909Diff}`);
  }

  const pr916Diff = runGit(repoRoot, [
    'diff',
    '--name-only',
    `${PR916_MERGE_SHA}..${BASELINE_MAIN_SHA}`,
    '--',
    ...PR916_PACKAGE_FILES,
  ]);
  if (pr916Diff.length > 0) {
    throw new Error(`Unexpected post-#916 drift in supporting-wave14-authority-readiness package files: ${pr916Diff}`);
  }
  for (const relPath of PR916_PACKAGE_FILES) {
    const rawAtMerge = execFileSync('git', ['show', `${PR916_MERGE_SHA}:${relPath}`], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    const atMerge = lf(rawAtMerge);
    const onDisk = readRepoText(repoRoot, relPath);
    if (sha256Lf(atMerge) !== sha256Lf(onDisk)) {
      throw new Error(`supporting-wave14-authority-readiness file modified on disk: ${relPath}`);
    }
  }

  const wave13Review = readRepoJson(repoRoot, pinnedArtifacts.wave13CarbonReviewJson.path).json;
  const { packageSha256: wave13PkgSha, ...wave13Body } = wave13Review;
  if (wave13PkgSha !== sha256Lf(canonicalJson(wave13Body))) {
    throw new Error('PR #909 od-sup-tier1-01-carbon-review.v1.json failed canonical packageSha256 check');
  }

  // Verify PR #920 v3Inputs.js:90 namedStars() supgrp_cohost prerequisite is active on 9c8bb9b1 while V3_DECISION_FOR_BLOCKER stays fail-closed
  const supgrpNamed = [...namedStars({ op: 'supgrp_cohost', stars: ['thien_khoc', 'thien_hu'] })].sort();
  if (JSON.stringify(supgrpNamed) !== JSON.stringify(['thien_hu', 'thien_khoc'])) {
    throw new Error('Expected PR #920 namedStars() extension for supgrp_cohost.stars on 9c8bb9b1');
  }
  const prematureTier1Blockers = Object.keys(V3_DECISION_FOR_BLOCKER).filter((k) => /SUPBR|SUPSET|SUPGRP/.test(k));
  if (prematureTier1Blockers.length > 0) {
    throw new Error(`Premature Tier-1 blocker wiring in V3_DECISION_FOR_BLOCKER: ${prematureTier1Blockers.join(', ')}`);
  }

  // 2. Cross-check code pins in contracts.js / authorityV2.js against repository bytes
  const genesisText = readRepoText(repoRoot, V2_GENESIS_PATH);
  const genesisParsed = parseV2Genesis(genesisText);
  if (!genesisParsed || sha256Lf(genesisText) !== V2_GENESIS_SHA256) {
    throw new Error('AUTHORITY_V2.genesis.json failed parseV2Genesis verification');
  }

  const supbrContract = contractById('MDC-SUPBR/1');
  const supsetContract = contractById('MDC-SUPSET/1');
  const supgrpContract = contractById('MDC-SUPGRP/1');
  if (supbrContract?.docSha256 !== pinnedArtifacts.supbrContract.lfSha256) {
    throw new Error('MDC-SUPBR/1 docSha256 mismatch');
  }
  if (supsetContract?.docSha256 !== pinnedArtifacts.supsetContract.lfSha256) {
    throw new Error('MDC-SUPSET/1 docSha256 mismatch');
  }
  if (supgrpContract?.docSha256 !== pinnedArtifacts.supgrpContract.lfSha256) {
    throw new Error('MDC-SUPGRP/1 docSha256 mismatch');
  }
  if (SUPBR_DECISION_SPEC.sha256 !== pinnedArtifacts.supbrSpec.lfSha256) {
    throw new Error('SUPBR_DECISION_SPEC sha256 mismatch');
  }
  if (SUPSET_DECISION_SPEC.sha256 !== pinnedArtifacts.supsetSpec.lfSha256) {
    throw new Error('SUPSET_DECISION_SPEC sha256 mismatch');
  }
  if (SUPGRP_DECISION_SPEC.sha256 !== pinnedArtifacts.supgrpSpec.lfSha256) {
    throw new Error('SUPGRP_DECISION_SPEC sha256 mismatch');
  }
  if (SUPBR_PROFILE_PIN.profileContentSha256 !== pinnedArtifacts.supbrProfile.contentSha256) {
    throw new Error('SUPBR_PROFILE_PIN profileContentSha256 mismatch');
  }

  // 3. Verify live scope extensions & staged/legacy fail-closed behavior
  const priorContractIds = [...genesisParsed.contracts.map((c) => c.contractId)];
  for (const extPin of V2_SCOPE_EXTENSIONS) {
    const extText = readRepoText(repoRoot, extPin.path);
    const extParsed = parseV2ScopeExtension(extText, extPin.sha256, priorContractIds);
    if (!extParsed) throw new Error(`Pinned extension failed parseV2ScopeExtension: ${extPin.path}`);
    for (const c of extParsed.contracts) priorContractIds.push(c.contractId);
  }

  const scope003Check = testSyntheticScopeTemplate(
    readRepoText(repoRoot, pinnedArtifacts.authorityV2Scope003Staged.path),
    priorContractIds,
  );
  const standaloneSupbrScopeCheck = testSyntheticScopeTemplate(
    readRepoText(repoRoot, pinnedArtifacts.supbrStandaloneScopeStaged.path),
    priorContractIds,
  );
  const standaloneSupsetScopeCheck = testSyntheticScopeTemplate(
    readRepoText(repoRoot, pinnedArtifacts.supsetStandaloneScopeStaged.path),
    priorContractIds,
  );
  const standaloneSupgrpScopeCheck = testSyntheticScopeTemplate(
    readRepoText(repoRoot, pinnedArtifacts.supgrpStandaloneScopeStaged.path),
    priorContractIds,
  );
  const legacySupset9KeyCheck = testSyntheticScopeTemplate(
    readRepoText(repoRoot, pinnedArtifacts.supsetLegacy9KeyScopeDoNotUse.path),
    priorContractIds,
  );
  const legacySupgrp9KeyCheck = testSyntheticScopeTemplate(
    readRepoText(repoRoot, pinnedArtifacts.supgrpLegacy9KeyScopeDoNotUse.path),
    priorContractIds,
  );

  if (
    !scope003Check.rawRejected
    || !scope003Check.syntheticFilledAccepted
    || !standaloneSupbrScopeCheck.rawRejected
    || !standaloneSupbrScopeCheck.syntheticFilledAccepted
    || !standaloneSupsetScopeCheck.rawRejected
    || !standaloneSupsetScopeCheck.syntheticFilledAccepted
    || !standaloneSupgrpScopeCheck.rawRejected
    || !standaloneSupgrpScopeCheck.syntheticFilledAccepted
    || !legacySupset9KeyCheck.rawRejected
    || legacySupset9KeyCheck.syntheticFilledAccepted
    || !legacySupgrp9KeyCheck.rawRejected
    || legacySupgrp9KeyCheck.syntheticFilledAccepted
  ) {
    throw new Error('Scope extension template fail-closed / dry-run check failed');
  }

  // 4. Verify Git ancestry of reviewedCommit against live V3_DOMAIN_AUTHORITY_V2_BASE, 289fc22d, and 9c8bb9b1
  const liveTrustedBaseV2 = makeTrustedBaseV2({
    repoRoot,
    revision: V3_DOMAIN_AUTHORITY_V2_BASE,
  });
  const headMainTrustedBaseV2 = makeTrustedBaseV2({
    repoRoot,
    revision: BASELINE_MAIN_SHA,
  });

  const supbrCommit = 'e0eb34cb597f4ebbaefdf042d1522f90fb807e3e';
  const supsetAndSupgrpCommit = 'bc96447fabbbab7297505d3940e84c3a4d9cad56';
  const invalidEarlierCommits = {
    pr713SupsetNoSpec: '6253baabb97262203b8827616408f07e3106f593',
    pr727SupsetNoSpec: '8177c6b280c983307c1eff0d4ce5f808a95d68d3',
    pr699SupgrpNoSpec: '0d8381b7f4bc45d42e38b1034f4b6fd9113e29d8',
  };

  for (const sha of [supbrCommit, supsetAndSupgrpCommit, V3_DOMAIN_AUTHORITY_V2_BASE]) {
    if (!liveTrustedBaseV2.isAncestor(sha) && sha !== BASELINE_MAIN_SHA) {
      throw new Error(`${sha} is not an ancestor of live V3_DOMAIN_AUTHORITY_V2_BASE`);
    }
    if (!headMainTrustedBaseV2.isAncestor(sha)) {
      throw new Error(`${sha} is not an ancestor of ${BASELINE_MAIN_SHA}`);
    }
  }

  // Verify negative trap commits lack the draft spec JSON and fail REVIEWED_CONTENT_CHANGED
  if (
    headMainTrustedBaseV2.readTextAt(invalidEarlierCommits.pr713SupsetNoSpec, pinnedArtifacts.supsetSpec.path) !== null
    || headMainTrustedBaseV2.readTextAt(invalidEarlierCommits.pr727SupsetNoSpec, pinnedArtifacts.supsetSpec.path) !== null
    || headMainTrustedBaseV2.readTextAt(invalidEarlierCommits.pr699SupgrpNoSpec, pinnedArtifacts.supgrpSpec.path) !== null
  ) {
    throw new Error('Expected earlier PRs #713/#727/#699 to lack draft spec JSON at reviewedCommit');
  }

  const supbrRecordDryRun = testSyntheticAdoptionRecord({
    contract: supbrContract,
    stagedText: readRepoText(repoRoot, pinnedArtifacts.supbrStagedAdoption.path),
    docText: readRepoText(repoRoot, pinnedArtifacts.supbrContract.path),
    specText: readRepoText(repoRoot, pinnedArtifacts.supbrSpec.path),
    reviewedCommit: supbrCommit,
    trustedBase: headMainTrustedBaseV2,
  });
  const supsetRecordDryRun = testSyntheticAdoptionRecord({
    contract: supsetContract,
    stagedText: readRepoText(repoRoot, pinnedArtifacts.supsetStagedAdoption.path),
    docText: readRepoText(repoRoot, pinnedArtifacts.supsetContract.path),
    specText: readRepoText(repoRoot, pinnedArtifacts.supsetSpec.path),
    reviewedCommit: supsetAndSupgrpCommit,
    trustedBase: headMainTrustedBaseV2,
  });
  const supgrpRecordDryRun = testSyntheticAdoptionRecord({
    contract: supgrpContract,
    stagedText: readRepoText(repoRoot, pinnedArtifacts.supgrpStagedAdoption.path),
    docText: readRepoText(repoRoot, pinnedArtifacts.supgrpContract.path),
    specText: readRepoText(repoRoot, pinnedArtifacts.supgrpSpec.path),
    reviewedCommit: supsetAndSupgrpCommit,
    trustedBase: headMainTrustedBaseV2,
  });

  for (const [label, dr] of [
    ['MDC-SUPBR/1', supbrRecordDryRun],
    ['MDC-SUPSET/1', supsetRecordDryRun],
    ['MDC-SUPGRP/1', supgrpRecordDryRun],
  ]) {
    if (
      !dr.rawRejected
      || dr.syntheticFilledRecordProblemsCount !== 0
      || !dr.reviewedCommitOnTrustedBase
      || !dr.reviewedContentUnchangedAtCommit
    ) {
      throw new Error(`Synthetic adoption record check failed for ${label}: ${JSON.stringify(dr)}`);
    }
  }

  // 5. Audit docs/planning/adoption/ and docs/planning/adoption/v2/ for zero Owner authorization
  const topAdoptionFiles = fs
    .readdirSync(path.join(repoRoot, 'docs/planning/adoption'), { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => `docs/planning/adoption/${d.name}`)
    .sort();
  const v2AdoptionFiles = fs
    .readdirSync(path.join(repoRoot, V2_RECORD_DIR), { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => `${V2_RECORD_DIR}/${d.name}`)
    .sort();
  const v2Pins = parseAdoptionPins(readRepoText(repoRoot, V2_PINS_PATH));
  if (!v2Pins || v2Pins.length !== 5) {
    throw new Error(`Expected 5 active adoptionPins.v2.json entries, got ${v2Pins?.length}`);
  }

  const unauthorizedHits = [];
  for (const relPath of [...topAdoptionFiles, ...v2AdoptionFiles]) {
    const txt = readRepoText(repoRoot, relPath);
    if (/OD-SUP-TIER1-01|OD-SUPBR-01|OD-SUPSET-01|OD-SUPGRP-01|SUPBR\.adoption|SUPSET\.adoption|SUPGRP\.adoption|AUTHORITY_V2\.scope-003/.test(txt)) {
      unauthorizedHits.push(relPath);
    }
  }
  if (unauthorizedHits.length > 0) {
    throw new Error(`Unexpected Tier-1 adoption hit in live adoption directories: ${unauthorizedHits.join(', ')}`);
  }

  // 6. Verify live AUTHORITY_V2 fail-closed state & non-activated guards
  const activeAuthority = loadPublishedDomainAuthority();
  const activeAllKeys = [...activeDecisions(activeAuthority)].sort();
  const activeSupportingKeys = activeAllKeys.filter((k) => k.startsWith('MDC-SUP'));
  const simulatedClosedKeys = [...closeDecisions([
    ...activeAllKeys,
    DK.SUP_BR,
    DK.SUP_JI,
    DK.SUP_SISHA,
    DK.SUP_SHA,
    DK.SUP_GRP,
  ])].filter((k) => k.startsWith('MDC-SUP')).sort();

  const nonActivatedGuards = {
    supbrActiveOnLive: activeAllKeys.includes(DK.SUP_BR),
    supsetActiveOnLive: [DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA].some((k) => activeAllKeys.includes(k)),
    supgrpActiveOnLive: activeAllKeys.includes(DK.SUP_GRP),
    supXiangshengActiveOnLive: activeAllKeys.includes(DK.SUP_XIANGSHENG),
    supXiangshengActiveInScope003: simulatedClosedKeys.includes(DK.SUP_XIANGSHENG),
    d2ActiveInScope003: simulatedClosedKeys.includes(DK.D2_STRUCT) || activeAllKeys.includes(DK.D2_STRUCT),
    d4ActiveInScope003: simulatedClosedKeys.includes(DK.D4_A) || activeAllKeys.includes(DK.D4_A),
    d7ActiveInScope003: simulatedClosedKeys.includes(DK.D7_LN1) || activeAllKeys.includes(DK.D7_LN1),
  };
  if (Object.values(nonActivatedGuards).some(Boolean)) {
    throw new Error(`Unexpected activation of pending/deferred contract: ${JSON.stringify(nonActivatedGuards)}`);
  }

  // 7. Recompute live counts, V3 baseline & Tier-1 28-unit / 125-control simulation + rights partition + PR #917/#920 alignment
  const liveRepositoryCountsOn9c8bb9b1 = computeLiveRepositoryCounts(repoRoot);
  const MAJOR_STAR_IDS = new Set([
    'tu_vi', 'thien_phu', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thai_am',
    'tham_lang', 'cu_mon', 'thien_tuong', 'thien_co', 'thien_luong', 'that_sat', 'pha_quan',
  ]);
  const decodeUnitId = (cid) => Buffer.from(cid.slice(4), 'base64url').toString('utf8');
  const v3Release = readRepoJson(repoRoot, pinnedArtifacts.v3ReleaseArtifact.path).json;
  const releasedV3Units = v3Release.candidates.filter((c) => c.publication === 'released');
  const withheldV3Units = v3Release.candidates.filter((c) => c.publication === 'withheld');
  const releasedSupportingUnits = releasedV3Units.filter((c) => !MAJOR_STAR_IDS.has(c.publicContent.starId));
  const releasedSupportingCells = new Set(
    releasedSupportingUnits.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`),
  );
  const registeredUnitIdSet = new Set(v3Release.candidates.map((c) => decodeUnitId(c.candidateId)));

  const remediatedPack = readRepoJson(repoRoot, pinnedArtifacts.wave12Tier1Remediated.path).json;
  const wave12Audit = readRepoJson(repoRoot, pinnedArtifacts.wave12PipelineAudit.path).json;
  const rightsTriage = readRepoJson(repoRoot, pinnedArtifacts.wave12SourceRightsTriage.path).json;

  const candidates = remediatedPack.candidates;
  const tier1CellSet = new Set(candidates.map((c) => `${c.starId}:${c.palace}`));
  const unitCollisions = candidates.filter((c) => registeredUnitIdSet.has(c.unitId)).map((c) => c.unitId);
  const cellCollisions = [...tier1CellSet].filter((cell) => releasedSupportingCells.has(cell));
  if (unitCollisions.length || cellCollisions.length) {
    throw new Error(`Unexpected overlap with v3-release.v1.json: units=${unitCollisions.join(',')} cells=${cellCollisions.join(',')}`);
  }

  const pureJ2Cells = [];
  const wsContribBatchK1Cells = [];
  for (const cand of candidates) {
    const src = cand.sourceProvenance?.sourceId ?? cand.sourceProvenance?.sourceFamily;
    const cell = `${cand.starId}:${cand.palace}`;
    if (src === 'TOAN_THU_J2') pureJ2Cells.push(cell);
    else wsContribBatchK1Cells.push(cell);
  }
  pureJ2Cells.sort();
  wsContribBatchK1Cells.sort();
  if (pureJ2Cells.length !== 24 || wsContribBatchK1Cells.length !== 4) {
    throw new Error(`Expected 24 pure-J2 and 4 WS-CONTRIB cells, got ${pureJ2Cells.length} / ${wsContribBatchK1Cells.length}`);
  }

  const chartCache = createChartCastCache();
  const liveRun = evaluateScenario(candidates, activeAuthority, chartCache);
  const simSupbrOnly = evaluateScenario(
    candidates,
    createSimulatedAdoption({ decisions: [...activeAllKeys, DK.SUP_BR] }),
    chartCache,
  );
  const simSupsetStandalone = evaluateScenario(
    candidates,
    createSimulatedAdoption({ decisions: [...activeAllKeys, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA] }),
    chartCache,
  );
  const simSupbrAndSupset = evaluateScenario(
    candidates,
    createSimulatedAdoption({ decisions: [...activeAllKeys, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA] }),
    chartCache,
  );
  const simSupgrpStandalone = evaluateScenario(
    candidates,
    createSimulatedAdoption({ decisions: [...activeAllKeys, DK.SUP_GRP] }),
    chartCache,
  );
  const simScope003All = evaluateScenario(
    candidates,
    createSimulatedAdoption({ decisions: [...activeAllKeys, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP] }),
    chartCache,
  );

  if (
    liveRun.matchedUnits !== 0
    || liveRun.unresolvedControls !== 125
    || simSupbrOnly.matchedUnits !== 8
    || simSupsetStandalone.matchedUnits !== 10
    || simSupbrAndSupset.matchedUnits !== 22
    || simSupgrpStandalone.matchedUnits !== 6
    || simScope003All.matchedUnits !== 28
    || simScope003All.kleeneWave10ParityControls !== 124
    || remediatedPack.runtimeVerificationSummary.simulatedKleeneParityCountWithCleanTamPhuongWitness !== 125
  ) {
    throw new Error('Unexpected Tier-1 simulation trajectory counts');
  }

  const draftOwnerTemplates = buildDraftOwnerTemplates(pinnedArtifacts);

  const body = {
    schema: 'b3.supporting-wave15-owner-decision-readiness/1',
    wave: 'WAVE_15',
    workstream: 'WORKSTREAM_C_OWNER_DECISION_AND_AUTHORITY_REVALIDATION',
    decisionId: 'OD-SUP-TIER1-01',
    status: 'AWAITING_OWNER_DECISION',
    ownerAuthorized: false,
    governanceStopEnforced: true,
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    baselineMainSha: BASELINE_MAIN_SHA,
    supersedesBaselineMainSha: PRIOR_WAVE14_BASELINE_SHA,
    priorWave13BaselineMainSha: PRIOR_WAVE13_BASELINE_SHA,
    wave14MergeRevalidation: {
      range: `${PRIOR_WAVE14_BASELINE_SHA.slice(0, 8)}..${BASELINE_MAIN_SHA.slice(0, 8)}`,
      firstParentMergeCount: EXPECTED_WAVE14_FIRST_PARENT_MERGES.length,
      firstParentMerges: EXPECTED_WAVE14_FIRST_PARENT_MERGES,
      pr909PreservedThrough9c8bb9b1: true,
      pr909MergeCommit: PR909_MERGE_SHA,
      verifiedCarbonReviewPackageSha256: wave13PkgSha,
      pr916Wave14ReadinessPreservedThrough9c8bb9b1: true,
      pr916MergeCommit: PR916_MERGE_SHA,
      verifiedWave14ReadinessPackageSha256: wave14IntegratedArtifacts.wave14OwnerReadinessJson.packageSha256,
      pr920NamedStarsSupgrpCohostExtended: true,
      v3DecisionForBlockerTier1EntriesCount: prematureTier1Blockers.length,
      pr917EditorialHandoffTrackedInWave15WorkstreamB: {
        pureJ2PreEditorialDefects: [
          'P2:van_khuc:no_boc:1 (HIGH: detailVi/exclusionVi vs {入廟, 陷地} predicate)',
          'P2:da_la:tai_bach:1 (MODERATE: exclusionVi EXCLUDED dark hole on 入廟 + 空劫)',
          'P2:loc_ton:tat_ach:1 (MODERATE: 延生 gloss, 四肢必傷殘 strength per OD-INTERP-02, 玫 mai transliteration)',
          'P2:da_la:menh:1 (MINOR: J2:472 thất ngôn quatrain label)',
        ],
        splitRegimeBundledUnits: [
          'P2:da_la:phuc_duc:1 (4 atomic regimes)',
          'P2:kinh_duong:thien_di:1 (3 atomic regimes)',
          'P2:van_khuc:no_boc:1 (3 atomic regimes)',
          'P2:da_la:tai_bach:1 (3 atomic regimes)',
        ],
        remediationLocation: 'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/',
      },
    },
    adoptionDirectoryAudit: {
      topLevelAdoptionFileCount: topAdoptionFiles.length,
      v2AdoptionFileCount: v2AdoptionFiles.length,
      v2AdoptionFiles,
      activeAdoptionPinsV2Count: v2Pins.length,
      tier1OwnerAuthorizationRecordsFound: 0,
      scope003ExistsInV2Dir: fs.existsSync(path.join(repoRoot, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json')),
      supbrV2RecordExists: fs.existsSync(path.join(repoRoot, v2AdoptionPathFor('MDC-SUPBR/1'))),
      supsetV2RecordExists: fs.existsSync(path.join(repoRoot, v2AdoptionPathFor('MDC-SUPSET/1'))),
      supgrpV2RecordExists: fs.existsSync(path.join(repoRoot, v2AdoptionPathFor('MDC-SUPGRP/1'))),
    },
    liveAuthority: {
      v3DomainAuthorityBase: V3_DOMAIN_AUTHORITY_BASE,
      v3DomainAuthorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      activeSupportingKeys,
      simulatedScope003SupportingKeys: simulatedClosedKeys,
      scopeTemplateChecks: {
        scope003Combined6Key: scope003Check,
        standaloneSupbr6Key: standaloneSupbrScopeCheck,
        standaloneSupset6Key: standaloneSupsetScopeCheck,
        standaloneSupgrp6Key: standaloneSupgrpScopeCheck,
        legacySupset9KeyDoNotUse: legacySupset9KeyCheck,
        legacySupgrp9KeyDoNotUse: legacySupgrp9KeyCheck,
      },
      adoptionRecordTemplateDryRuns: {
        'MDC-SUPBR/1': supbrRecordDryRun,
        'MDC-SUPSET/1': supsetRecordDryRun,
        'MDC-SUPGRP/1': supgrpRecordDryRun,
      },
      nonActivatedGuards,
    },
    liveRepositoryCountsOn9c8bb9b1,
    v3BaselinePreserved: {
      totalRecords: v3Release.candidates.length,
      releasedTotalUnits: releasedV3Units.length,
      withheldTotalUnits: withheldV3Units.length,
      releasedSupportingUnits: releasedSupportingUnits.length,
      releasedSupportingCells: releasedSupportingCells.size,
      totalSupportingCellsDenominator: 948,
      tier1UnitIdCollisions: unitCollisions.length,
      tier1CellCollisions: cellCollisions.length,
    },
    pinnedArtifacts,
    wave14IntegratedArtifacts,
    reviewedCommitAncestry: {
      authorityV2GenesisIntroCommit: liveTrustedBaseV2.genesisIntroduction(),
      authorityV2GenesisMainMergeCommit: '8bb26890320da7fd7cf233428b1127339a704995',
      verifiedAgainstLiveV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      verifiedAgainstCurrentMainHead: BASELINE_MAIN_SHA,
      earliestValidReviewedCommits: {
        'MDC-SUPBR/1': {
          commit: supbrCommit,
          pr: 682,
          ancestorOfLiveV2Base: true,
          ancestorOf289fc22d: true,
          ancestorOf9c8bb9b1: true,
          contractAndSpecMatchPinnedSha256: true,
        },
        'MDC-SUPSET/1': {
          commit: supsetAndSupgrpCommit,
          pr: 728,
          ancestorOfLiveV2Base: true,
          ancestorOf289fc22d: true,
          ancestorOf9c8bb9b1: true,
          contractAndSpecMatchPinnedSha256: true,
          rejectedEarlierCommitsMissingSpec: [
            invalidEarlierCommits.pr713SupsetNoSpec,
            invalidEarlierCommits.pr727SupsetNoSpec,
          ],
        },
        'MDC-SUPGRP/1': {
          commit: supsetAndSupgrpCommit,
          pr: 728,
          ancestorOfLiveV2Base: true,
          ancestorOf289fc22d: true,
          ancestorOf9c8bb9b1: true,
          contractAndSpecMatchPinnedSha256: true,
          rejectedEarlierCommitsMissingSpec: [
            invalidEarlierCommits.pr699SupgrpNoSpec,
          ],
        },
      },
    },
    sourceAndRightsBoundary: {
      tier1TotalCells: 28,
      authenticatedSourcesCount: 0,
      clearedRightsCount: 0,
      pureJ2IzTranscription: {
        gateId: 'GATE-RIGHTS-IZTRO-01',
        cellCount: pureJ2Cells.length,
        cells: pureJ2Cells,
        sourceWitnessPath: pinnedArtifacts.derivedJuan2Text.path,
        sourceWitnessLfSha256: pinnedArtifacts.derivedJuan2Text.lfSha256,
        rightsStatus: 'UNRESOLVED',
        blocksDomainAdoption: false,
        blocksPostActivationWithheldRegistration: false,
        precedentNote: 'Follows 226 existing released J2-lineage V3 units (rights: "UNRESOLVED", PROVENANCE_NOTE_VI; PR #917 exact census refining PR #909 ~222 estimate) while GATE-RIGHTS-IZTRO-01 (root MIT LICENSE vs ancientBook-2.html footer) stays open on the Owner/Legal queue.',
      },
      wsContribBatchK1KhocHu: {
        gateId: 'GATE-RIGHTS-WIKISOURCE-02',
        cellCount: wsContribBatchK1Cells.length,
        cells: wsContribBatchK1Cells,
        sourceWitnessPath: pinnedArtifacts.qingKuXuText.path,
        sourceWitnessLfSha256: pinnedArtifacts.qingKuXuText.lfSha256,
        rightsStatus: 'UNRESOLVED',
        blocksDomainAdoption: false,
        blocksV3RegistrationUntilOwnerRules: true,
        blockingGaps: [
          'qing-ku-xu.txt (zh.wikisource.org oldid=7913704, CC BY-SA 3.0/4.0 + GFDL) lacks segregated full CC BY-SA/GFDL attribution notice while repo root has license: null.',
          'docs/knowledge/sources.json:21 (ziwei-quanshu-tradition) states "Không chép nguyên văn." with no Wikisource edition entry.',
          'backend/src/knowledge/v3Release/v3Inputs.js has 0 WS-CONTRIB / J1 cohort verifiers (note: namedStars() for op === "supgrp_cohost" is already landed via PR #920), plus minor "bán" wording alignment on P2:thien_hu:phu_mau:1.',
        ],
      },
      stage4PlateGatesExcluded: [
        'HW-02 (P2:van_khuc:phuc_duc:1, W1_NAJ v2_f0025.jpg)',
        'HW-06 (P2:thien_ma:phu_the:1,:2, W1_NAJ v2_f0006.jpg)',
      ],
    },
    tier1TrajectoryAndControls: {
      editorialPrecheckPassCount: remediatedPack.editorialRemediationSummary.afterPassPrecheckCount,
      editorialRemediationAuditVerified: wave12Audit.cat3cAndCat3dConcreteDefectAudit.defectSummary.postOverlayEditorialPassCount,
      sourceRightsTriageCellsTotal: rightsTriage.antiDoubleCountingLock.totalDistinctCellsTriagedAcrossCohorts,
      kleeneParityWithCleanTamPhuongWitness: remediatedPack.runtimeVerificationSummary.simulatedKleeneParityCountWithCleanTamPhuongWitness,
      liveBaseline: liveRun,
      simulatedSupbrOnly: simSupbrOnly,
      simulatedSupsetStandalone: simSupsetStandalone,
      simulatedSupbrAndSupset: simSupbrAndSupset,
      simulatedSupgrpStandalone: simSupgrpStandalone,
      simulatedScope003Combined: simScope003All,
      conditionalProgression: {
        baselineReleasedSupportingCells: 33,
        afterSupbrCells: 41,
        afterSupsetStandaloneCells: 43,
        afterSupbrAndSupsetCells: 55,
        afterScope003PureJ2Cells: 57,
        afterScope003FullTier1CellsAfterWikisourceGate: 61,
        automaticV3ReleasesUponOwnerAdoption: 0,
      },
    },
    draftOwnerTemplates,
    postApprovalSixStepSequence: {
      prerequisiteStopGate: 'Explicit Owner comment/review permalink from hptbee matching OWNER_INSTRUCTION_URL (#issuecomment-N or #pullrequestreview-N) on GitHub.',
      steps: [
        {
          step: 1,
          id: 'PR1_ADOPTION_RECORD_AND_PINS_NO_BASE_MOVE',
          summary: 'Open PR 1 materializing docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json (from canonical 6-key staged template, never 9-key legacy files) and {SUPBR,SUPSET,SUPGRP}.adoption.v2.json (reviewedCommit e0eb34cb597f4ebbaefdf042d1522f90fb807e3e for SUPBR; bc96447fabbbab7297505d3940e84c3a4d9cad56 for SUPSET/SUPGRP), appending LF SHA-256 pins to adoptionPins.v2.json and V2_SCOPE_EXTENSIONS / V3_V2_SCOPE_EXTENSIONS while keeping V3_DOMAIN_AUTHORITY_V2_BASE at 048371b397227c5c585fb26be3c106e1a71eddd7 and v3-release.v1.json untouched.',
        },
        {
          step: 2,
          id: 'MERGE_PR1_TO_MAIN',
          summary: 'Validate domainAuthorityV2*.test.mjs + buildV3Release.mjs --check, complete independent code/security review, merge PR 1 to origin/main, and record its exact 40-hex merge commit <PR1_MERGE_SHA>.',
        },
        {
          step: 3,
          id: 'PR2_POST_MERGE_BASE_MOVE',
          summary: 'Branch fresh from <PR1_MERGE_SHA>, advance V3_DOMAIN_AUTHORITY_V2_BASE in backend/src/knowledge/v3Release/v3Runtime.js to <PR1_MERGE_SHA>, update authority/wiring assertions and static authority tables, keep v3-release.v1.json untouched (0 automatic releases), and merge PR 2.',
        },
        {
          step: 4,
          id: 'VERIFY_ACTIVE_AUTHORITY_AND_ISOLATION',
          summary: 'Verify loadPublishedDomainAuthority() / activeDecisions() lifts exact adopted Tier-1 keys (SUP-BR, SUP-JI, SUP-SISHA, SUP-SHA, SUP-GRP) while keeping MDC-SUPCTX/1#SUP-XIANGSHENG (S4), MDC-D2/1, MDC-D4/1, MDC-D7/1, and D-5 strictly INERT (false) and v3-release.v1.json at 0 automatic releases.',
        },
        {
          step: 5,
          id: 'REGISTER_WITHHELD_PURE_J2_COHORTS',
          summary: 'Wire V3_DECISION_FOR_BLOCKER entries in backend/src/knowledge/v3Release/v3Inputs.js:121 (building on PR #920 namedStars() supgrp_cohost.stars & supportingPendingEval.js hardening), register ONLY the Wave 15 Workstream B remediated/split-regime 24 pure-J2 Tier-1 cells as WITHHELD V3 cohorts, and hold all 4 WS-CONTRIB Batch K1 Khốc–Hư cells out of v3-release.v1.json pending GATE-RIGHTS-WIKISOURCE-02.',
        },
        {
          step: 6,
          id: 'INDEPENDENT_CARBON_HIGH_REVIEW_AND_INDIVIDUAL_PUBLICATION',
          summary: 'Run genuine 1-per-digest default-tier gemini-4-carbon-high editorial review (b3-release-policy/3), rebuild v3-release.v1.json, run real ENGINE_CAST chart -> HTTP -> React serving & privacy regression suites, and publish ONLY individually approved units along the conditional 33 -> 41 -> 55 -> 57 trajectory (57 -> 61 remains gated on GATE-RIGHTS-WIKISOURCE-02).',
        },
      ],
    },
  };

  const packageSha256 = sha256Lf(canonicalJson(body));
  const fullPayload = { ...body, packageSha256 };
  const jsonText = `${JSON.stringify(fullPayload, null, 2)}\n`;
  return { payload: fullPayload, files: { [OUTPUT_JSON_REL]: jsonText } };
}

function main() {
  const args = process.argv.slice(2);
  const mode = args.includes('--write') ? 'write' : args.includes('--check') ? 'check' : null;
  if (!mode) {
    console.error('Usage: node build-and-verify.mjs <--write|--check>');
    process.exit(1);
  }
  const { payload, files } = computeWave15AuthorityReadiness(DEFAULT_REPO_ROOT);
  if (mode === 'write') {
    for (const [relPath, text] of Object.entries(files)) {
      const abs = path.join(DEFAULT_REPO_ROOT, relPath);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, text, 'utf8');
    }
    console.log(JSON.stringify({
      ok: true,
      mode: 'write',
      file: OUTPUT_JSON_REL,
      packageSha256: payload.packageSha256,
      baselineMainSha: payload.baselineMainSha,
    }));
    return;
  }
  for (const [relPath, expected] of Object.entries(files)) {
    const abs = path.join(DEFAULT_REPO_ROOT, relPath);
    if (!fs.existsSync(abs)) {
      console.error(`MISSING: ${relPath}`);
      process.exit(1);
    }
    const actual = fs.readFileSync(abs, 'utf8');
    if (actual.includes('\r')) {
      console.error(`CRLF_DETECTED: ${relPath}`);
      process.exit(1);
    }
    if (actual !== expected) {
      console.error(`DRIFT_DETECTED: ${relPath}`);
      process.exit(1);
    }
  }
  console.log(JSON.stringify({
    ok: true,
    mode: 'check',
    file: OUTPUT_JSON_REL,
    packageSha256: payload.packageSha256,
    baselineMainSha: payload.baselineMainSha,
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
