import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ADOPTION_PROBLEM,
  activeDecisions,
  adoptionRecordProblems,
  parseAdoptionPins,
  trustedBaseProblems,
} from '../src/knowledge/semantics/domainContracts/authority.js';
import {
  V2_PINS_PATH,
  V2_RECORD_DIR,
  parseV2ScopeExtension,
  v2AdoptionPathFor,
} from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { DK, contractById } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { V3_DECISION_FOR_BLOCKER } from '../src/knowledge/v3Release/v3Inputs.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import {
  BASELINE_MAIN_SHA,
  EXPECTED_WAVE14_FIRST_PARENT_MERGES,
  OUTPUT_JSON_REL,
  PRIOR_WAVE14_BASELINE_SHA,
  PR909_MERGE_SHA,
  PR916_MERGE_SHA,
} from '../../docs/engineering/release-preparation/supporting-wave15-authority-readiness/build-and-verify.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const WAVE15_PR927_MERGE_SHA = '6eef58cf60c4cf09b3f3891e4590195a5a529461';
const HISTORICAL_V2_BASE = '048371b397227c5c585fb26be3c106e1a71eddd7';
const LIVE_V2_BASE = 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759';
const HISTORICAL_POST_ADOPTION_CHANGED_PATHS = new Set([
  'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
  'backend/src/knowledge/v3Release/v3-release.v1.json',
  'backend/src/knowledge/v3Release/v3Inputs.js',
]);
const lf = (s) => s.replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const readGitText = (rev, relPath) =>
  lf(execFileSync('git', ['show', `${rev}:${relPath}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));

const OWNED_FILES = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave15-authority-readiness/build-and-verify.mjs',
  'docs/engineering/release-preparation/supporting-wave15-authority-readiness/wave15-owner-decision-readiness.v1.json',
  'docs/engineering/release-preparation/supporting-wave15-authority-readiness/OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md',
  'docs/engineering/release-preparation/supporting-wave15-authority-readiness/README.md',
  'backend/test/supportingWave15AuthorityReadiness.test.mjs',
  'docs/planning/CURRENT_STATUS.md',
  'docs/planning/MASTER_ROADMAP.md',
  'backend/test/supportingWave14AuthorityReadiness.test.mjs',
  'backend/test/wave14MergeAuditAndDocs.test.mjs',
]);

let cachedPayload = null;
function getPayload() {
  if (!cachedPayload) {
    cachedPayload = JSON.parse(fs.readFileSync(path.join(ROOT, OUTPUT_JSON_REL), 'utf8'));
  }
  return cachedPayload;
}

test('Wave 15 authority readiness artifact matches PR #927 snapshot, LF-only, self-digested, refreshed to 9c8bb9b1, and enforces STOP boundary', () => {
  for (const relPath of OWNED_FILES) {
    const raw = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.equal(raw.includes('\r'), false, `${relPath} must be LF-only (hasCR=false)`);
  }

  const committedRaw = fs.readFileSync(path.join(ROOT, OUTPUT_JSON_REL), 'utf8');
  assert.equal(committedRaw, readGitText(WAVE15_PR927_MERGE_SHA, OUTPUT_JSON_REL), `${OUTPUT_JSON_REL} drifted from PR #927 snapshot`);

  const parsed = JSON.parse(committedRaw);
  const { packageSha256, ...body } = parsed;
  assert.equal(packageSha256, sha256Lf(canonicalJson(body)), 'packageSha256 mismatch');
  assert.equal(parsed.schema, 'b3.supporting-wave15-owner-decision-readiness/1');
  assert.equal(parsed.decisionId, 'OD-SUP-TIER1-01');
  assert.equal(parsed.status, 'AWAITING_OWNER_DECISION');
  assert.equal(parsed.ownerAuthorized, false);
  assert.equal(parsed.governanceStopEnforced, true);
  assert.equal(parsed.publication, 'WITHHELD');
  assert.equal(parsed.registeredInV3Release, false);
  assert.equal(parsed.interpretationAllowed, false);
  assert.equal(parsed.sourceAuthentication, 'UNRESOLVED');
  assert.equal(parsed.rights, 'UNRESOLVED');
  assert.equal(parsed.baselineMainSha, '9c8bb9b14b79d2c9b988870e53ffe298eb4a8def');
  assert.equal(parsed.supersedesBaselineMainSha, PRIOR_WAVE14_BASELINE_SHA);
});

test('Wave 15 revalidates #915-#924 merge chain, PR #909 & #916 preservation, all 28 pinned digests + 8 Wave 14 packages, and reviewedCommit ancestry + trap guards', () => {
  const payload = getPayload();
  assert.equal(Object.keys(payload.pinnedArtifacts).length, 28);
  assert.equal(Object.keys(payload.wave14IntegratedArtifacts).length, 8);

  for (const item of [
    ...Object.values(payload.pinnedArtifacts),
    ...Object.values(payload.wave14IntegratedArtifacts),
  ]) {
    const content = HISTORICAL_POST_ADOPTION_CHANGED_PATHS.has(item.path)
      ? readGitText(WAVE15_PR927_MERGE_SHA, item.path)
      : fs.readFileSync(path.join(ROOT, item.path), 'utf8');
    assert.equal(sha256Lf(content), item.lfSha256, `SHA-256 mismatch for ${item.path}`);
  }

  // Re-verify immutable #915-#924 first-parent merge sequence in Git
  const firstParentMerges = execFileSync(
    'git',
    ['rev-list', '--first-parent', '--reverse', `${PRIOR_WAVE14_BASELINE_SHA}..${BASELINE_MAIN_SHA}`],
    { cwd: ROOT, encoding: 'utf8' },
  )
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  assert.deepEqual(firstParentMerges, EXPECTED_WAVE14_FIRST_PARENT_MERGES.map((m) => m.commit));

  const reval = payload.wave14MergeRevalidation;
  assert.equal(reval.firstParentMergeCount, 10);
  assert.deepEqual(
    reval.firstParentMerges.map((m) => m.pr),
    [915, 916, 917, 918, 919, 920, 922, 923, 924, 921],
  );
  assert.equal(reval.pr909MergeCommit, PR909_MERGE_SHA);
  assert.equal(reval.pr909PreservedThrough9c8bb9b1, true);
  assert.equal(
    reval.verifiedCarbonReviewPackageSha256,
    '0bfc84a5bbf96b2c40d50a9e976a123e5b46b4482062300fc2841b5815019a69',
  );
  assert.equal(reval.pr916MergeCommit, PR916_MERGE_SHA);
  assert.equal(reval.pr916Wave14ReadinessPreservedThrough9c8bb9b1, true);
  assert.equal(
    reval.verifiedWave14ReadinessPackageSha256,
    'a797d74c2f7195c3f4e42c2d552b2f703495d129be08fb6695f90f2f84a64e15',
  );
  for (const relPath of [
    'docs/engineering/release-preparation/supporting-wave14-authority-readiness/build-and-verify.mjs',
    'docs/engineering/release-preparation/supporting-wave14-authority-readiness/wave14-owner-decision-readiness.v1.json',
    'docs/engineering/release-preparation/supporting-wave14-authority-readiness/OWNER_APPROVAL_READY_PACKAGE.md',
    'docs/engineering/release-preparation/supporting-wave14-authority-readiness/README.md',
  ]) {
    assert.equal(
      sha256Lf(fs.readFileSync(path.join(ROOT, relPath), 'utf8')),
      sha256Lf(readGitText(PR916_MERGE_SHA, relPath)),
      `Wave 14 readiness file drifted on disk: ${relPath}`,
    );
  }
  assert.equal(reval.pr920NamedStarsSupgrpCohostExtended, true);
  assert.equal(reval.v3DecisionForBlockerTier1EntriesCount, 0);
  // On live main post-#1029, the 5 adopted Tier-1 decision keys are wired in V3_DECISION_FOR_BLOCKER while S4 stays excluded
  for (const k of [DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP]) {
    assert.ok(Object.hasOwn(V3_DECISION_FOR_BLOCKER, k), `Live V3_DECISION_FOR_BLOCKER missing ${k}`);
  }
  assert.equal(Object.hasOwn(V3_DECISION_FOR_BLOCKER, DK.SUP_XIANGSHENG), false);

  const liveBase = makeTrustedBaseV2({ repoRoot: ROOT, revision: V3_DOMAIN_AUTHORITY_V2_BASE });
  const mainBase = makeTrustedBaseV2({ repoRoot: ROOT, revision: BASELINE_MAIN_SHA });

  const anc = payload.reviewedCommitAncestry.earliestValidReviewedCommits;
  assert.equal(anc['MDC-SUPBR/1'].commit, 'e0eb34cb597f4ebbaefdf042d1522f90fb807e3e');
  assert.equal(anc['MDC-SUPSET/1'].commit, 'bc96447fabbbab7297505d3940e84c3a4d9cad56');
  assert.equal(anc['MDC-SUPGRP/1'].commit, 'bc96447fabbbab7297505d3940e84c3a4d9cad56');

  for (const [cid, docKey, specKey] of [
    ['MDC-SUPBR/1', 'supbrContract', 'supbrSpec'],
    ['MDC-SUPSET/1', 'supsetContract', 'supsetSpec'],
    ['MDC-SUPGRP/1', 'supgrpContract', 'supgrpSpec'],
  ]) {
    const rev = anc[cid].commit;
    assert.equal(liveBase.isAncestor(rev), true);
    assert.equal(mainBase.isAncestor(rev), true);
    assert.equal(anc[cid].ancestorOf9c8bb9b1, true);
    assert.equal(sha256Lf(mainBase.readTextAt(rev, payload.pinnedArtifacts[docKey].path)), payload.pinnedArtifacts[docKey].lfSha256);
    assert.equal(sha256Lf(mainBase.readTextAt(rev, payload.pinnedArtifacts[specKey].path)), payload.pinnedArtifacts[specKey].lfSha256);
  }

  // Verify negative trap PRs #713, #727, #699 fail REVIEWED_CONTENT_CHANGED against 9c8bb9b1
  const supsetContract = contractById('MDC-SUPSET/1');
  const supgrpContract = contractById('MDC-SUPGRP/1');
  const buildFilled = (stagedRel, reviewedCommit) => {
    const obj = JSON.parse(fs.readFileSync(path.join(ROOT, stagedRel), 'utf8'));
    obj.adoptedAt = '2026-11-24T12:00:00Z';
    obj.reviewedCommit = reviewedCommit;
    obj.ownerStatement = {
      kind: 'github-issue-comment',
      url: 'https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-9999999999',
    };
    return `${JSON.stringify(obj, null, 2)}\n`;
  };

  for (const badSha of anc['MDC-SUPSET/1'].rejectedEarlierCommitsMissingSpec) {
    const probs = trustedBaseProblems(
      supsetContract,
      buildFilled(payload.pinnedArtifacts.supsetStagedAdoption.path, badSha),
      mainBase,
      v2AdoptionPathFor('MDC-SUPSET/1'),
    );
    assert.equal(probs.some((p) => p.code === ADOPTION_PROBLEM.REVIEWED_CONTENT_CHANGED), true);
  }
  for (const badSha of anc['MDC-SUPGRP/1'].rejectedEarlierCommitsMissingSpec) {
    const probs = trustedBaseProblems(
      supgrpContract,
      buildFilled(payload.pinnedArtifacts.supgrpStagedAdoption.path, badSha),
      mainBase,
      v2AdoptionPathFor('MDC-SUPGRP/1'),
    );
    assert.equal(probs.some((p) => p.code === ADOPTION_PROBLEM.REVIEWED_CONTENT_CHANGED), true);
  }
});

test('Wave 15 verifies historical pre-adoption AUTHORITY_V2 snapshot vs live post-#1028 OD-SUP-TIER1-01 authority, 9-key legacy rejection, and INERT guards', () => {
  const payload = getPayload();

  // 1. Historical pre-adoption snapshot anchored to WAVE15_PR927_MERGE_SHA (048371b3)
  assert.equal(V3_DOMAIN_AUTHORITY_BASE, '57eee2073cd44fc8c19cfb8aad15f92f2804af3f');
  const histRuntimeSrc = readGitText(WAVE15_PR927_MERGE_SHA, 'backend/src/knowledge/v3Release/v3Runtime.js');
  assert.equal(histRuntimeSrc.includes(`V3_DOMAIN_AUTHORITY_V2_BASE='${HISTORICAL_V2_BASE}'`), true);
  const histAuth = loadPublishedDomainAuthority(ROOT, Date.now(), V3_DOMAIN_AUTHORITY_BASE, HISTORICAL_V2_BASE);
  assert.deepEqual(
    [...activeDecisions(histAuth)].filter((k) => k.startsWith('MDC-SUP')).sort(),
    ['MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-SOLO', 'MDC-SUPCTX/1#SUP-ZONE'],
  );
  assert.equal(parseAdoptionPins(readGitText(WAVE15_PR927_MERGE_SHA, V2_PINS_PATH)).length, 5);
  const histV2Files = execFileSync('git', ['ls-tree', '--name-only', WAVE15_PR927_MERGE_SHA, `${V2_RECORD_DIR}/`], {
    cwd: ROOT,
    encoding: 'utf8',
  })
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  assert.equal(histV2Files.length, 8);
  assert.equal(payload.adoptionDirectoryAudit.tier1OwnerAuthorizationRecordsFound, 0);
  assert.equal(payload.adoptionDirectoryAudit.scope003ExistsInV2Dir, false);
  assert.equal(payload.adoptionDirectoryAudit.supbrV2RecordExists, false);
  assert.equal(payload.adoptionDirectoryAudit.supsetV2RecordExists, false);
  assert.equal(payload.adoptionDirectoryAudit.supgrpV2RecordExists, false);

  // 2. Live current-main authority invariants (post-#1066 Scope-005 adoption at fd6c5e1a)
  assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, LIVE_V2_BASE);
  const liveAuth = loadPublishedDomainAuthority();
  const activeSup = [...activeDecisions(liveAuth)].filter((k) => k.startsWith('MDC-SUP')).sort();
  assert.deepEqual(activeSup, [
    'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01',
    'MDC-SUPBR/1#SUP-BR',
    'MDC-SUPCTX-S4/1#PRE553-MENH',
    'MDC-SUPCTX-S4/1#SUP-XIANGSHENG',
    'MDC-SUPCTX/1#SUP-EX1',
    'MDC-SUPCTX/1#SUP-SOLO',
    'MDC-SUPCTX/1#SUP-ZONE',
    'MDC-SUPGRP/1#SUP-GRP',
    'MDC-SUPSET/1#SUP-JI',
    'MDC-SUPSET/1#SUP-SHA',
    'MDC-SUPSET/1#SUP-SISHA',
  ]);
  assert.equal(activeDecisions(liveAuth).has(DK.SUP_XIANGSHENG), true);
  assert.equal(activeDecisions(liveAuth).has(DK.D2_STRUCT), true);
  assert.equal(activeDecisions(liveAuth).has(DK.D4_A), true);
  assert.equal(activeDecisions(liveAuth).has(DK.D7_LN1), true);
  assert.equal(parseAdoptionPins(fs.readFileSync(path.join(ROOT, V2_PINS_PATH), 'utf8')).length, 24);
  assert.equal(fs.readdirSync(path.join(ROOT, V2_RECORD_DIR)).length, 30);

  // 3. Staged templates & legacy 9-key rejection remain fail-closed
  assert.deepEqual(payload.liveAuthority.scopeTemplateChecks, {
    scope003Combined6Key: { rawRejected: true, syntheticFilledAccepted: true },
    standaloneSupbr6Key: { rawRejected: true, syntheticFilledAccepted: true },
    standaloneSupset6Key: { rawRejected: true, syntheticFilledAccepted: true },
    standaloneSupgrp6Key: { rawRejected: true, syntheticFilledAccepted: true },
    legacySupset9KeyDoNotUse: { rawRejected: true, syntheticFilledAccepted: false },
    legacySupgrp9KeyDoNotUse: { rawRejected: true, syntheticFilledAccepted: false },
  });

  const rawScope003 = fs.readFileSync(path.join(ROOT, payload.pinnedArtifacts.authorityV2Scope003Staged.path), 'utf8');
  assert.equal(parseV2ScopeExtension(rawScope003, sha256Lf(rawScope003), []), null);

  for (const [cid, stagedKey] of [
    ['MDC-SUPBR/1', 'supbrStagedAdoption'],
    ['MDC-SUPSET/1', 'supsetStagedAdoption'],
    ['MDC-SUPGRP/1', 'supgrpStagedAdoption'],
  ]) {
    const c = contractById(cid);
    const rawRec = fs.readFileSync(path.join(ROOT, payload.pinnedArtifacts[stagedKey].path), 'utf8');
    const res = adoptionRecordProblems(c, rawRec, { now: Date.parse('2026-11-25T00:00:00Z'), trusted: [] });
    assert.equal(res.decisions.length, 0);
    assert.equal(res.problems.some((p) => p.code === ADOPTION_PROBLEM.ADOPTION_MALFORMED), true);
  }
});

test('Wave 15 verifies GitHub approval instructions, 9c8bb9b1 CURRENT_STATUS/MASTER_ROADMAP sync with verbatim historical preservation, doc-links, and protected scope', () => {
  const payload = getPayload();

  // 1. Historical counts on 9c8bb9b1 (anchored via git show 9c8bb9b1) + live v3-release.v1.json counts on disk
  const counts = payload.liveRepositoryCountsOn9c8bb9b1;
  assert.deepEqual(counts.generalMajorStars, { released: 14, total: 14 });
  assert.deepEqual(counts.generalSupportingStars, { released: 79, total: 79 });
  assert.equal(counts.v3Contextual.registeredTotal, 248);
  assert.equal(counts.v3Contextual.releasedTotal, 237);
  assert.equal(counts.v3Contextual.withheldTotal, 11);
  assert.equal(counts.v3Contextual.major.releasedDistinctCells, 155);
  assert.equal(counts.v3Contextual.supporting.releasedUnits, 34);
  assert.equal(counts.v3Contextual.supporting.releasedDistinctCells, 33);
  assert.equal(counts.v3Contextual.supporting.disjointCandidatePipelineCells, 241);
  assert.equal(counts.v3Contextual.supporting.newReleasesSinceWave76, 0);

  const histV3 = JSON.parse(readGitText(BASELINE_MAIN_SHA, 'backend/src/knowledge/v3Release/v3-release.v1.json'));
  assert.equal(histV3.candidates.length, 248);
  assert.equal(histV3.candidates.filter((c) => c.publication === 'released').length, 237);
  assert.equal(histV3.candidates.filter((c) => c.publication !== 'released').length, 11);

  const liveV3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));
  assert.equal(liveV3.candidates.length, 1162);
  assert.equal(liveV3.candidates.filter((c) => c.publication === 'released').length, 1151);
  assert.equal(liveV3.candidates.filter((c) => c.publication !== 'released').length, 11);

  // 2. OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md content & 6-step sequence
  assert.equal(payload.postApprovalSixStepSequence.steps.length, 6);
  const instructionsPath = 'docs/engineering/release-preparation/supporting-wave15-authority-readiness/OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md';
  const readmePath = 'docs/engineering/release-preparation/supporting-wave15-authority-readiness/README.md';
  const instructionsMd = fs.readFileSync(path.join(ROOT, instructionsPath), 'utf8');
  assert.equal(instructionsMd.includes(BASELINE_MAIN_SHA), true);
  assert.equal(instructionsMd.includes(payload.draftOwnerTemplates.option1CombinedScope003), true);
  assert.equal(instructionsMd.includes(payload.draftOwnerTemplates.option2aStandaloneSupbr), true);
  assert.equal(instructionsMd.includes(payload.draftOwnerTemplates.option2bStandaloneSupset), true);
  assert.equal(instructionsMd.includes(payload.draftOwnerTemplates.option2cStandaloneSupgrp), true);
  for (const token of [
    'Step 1 — PR 1',
    'Step 2 — Merge PR 1',
    'Step 3 — PR 2',
    'Step 4 — Verify Active Authority',
    'Step 5 — Register `WITHHELD`',
    'Step 6 — Independent `gemini-4-carbon-high`',
    '33 -> 41 -> 55 -> 57',
    '57 -> 61',
    'GATE-RIGHTS-WIKISOURCE-02',
    'SPLIT_REGIME_CANDIDATES',
    'Wave 15 Workstream B',
    'P2:van_khuc:no_boc:1',
    'P2:da_la:tai_bach:1',
    'P2:loc_ton:tat_ach:1',
    'P2:da_la:menh:1',
    'STOP',
  ]) {
    assert.equal(instructionsMd.includes(token), true, `OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md missing ${token}`);
  }

  // 3. CURRENT_STATUS.md & MASTER_ROADMAP.md reconciliation + verbatim historical preservation
  const currentStatus = fs.readFileSync(path.join(ROOT, 'docs/planning/CURRENT_STATUS.md'), 'utf8');
  const masterRoadmap = fs.readFileSync(path.join(ROOT, 'docs/planning/MASTER_ROADMAP.md'), 'utf8');
  for (const token of [
    '9c8bb9b1',
    '#915',
    '#916',
    '#917',
    '#918',
    '#919',
    '#920',
    '#921',
    '#922',
    '#923',
    '#924',
    '14/14',
    '79/79',
    '237/248',
    '155/168',
    '33/948',
    '241/948',
    'OD-SUP-TIER1-01',
    'AWAITING_OWNER_DECISION',
    'NOT_RUN — Docker DEFERRED',
  ]) {
    assert.equal(currentStatus.includes(token), true, `CURRENT_STATUS.md missing ${token}`);
    assert.equal(masterRoadmap.includes(token), true, `MASTER_ROADMAP.md missing ${token}`);
  }

  const baseCurrentStatus = lf(
    execFileSync('git', ['show', `${BASELINE_MAIN_SHA}:docs/planning/CURRENT_STATUS.md`], { cwd: ROOT, encoding: 'utf8' }),
  );
  const statusMarker = '<!-- END VERIFIED STATUS 2026-11-16 -->';
  assert.equal(
    currentStatus.slice(currentStatus.indexOf(statusMarker)),
    baseCurrentStatus.slice(baseCurrentStatus.indexOf(statusMarker)),
    'Historical blocks in CURRENT_STATUS.md below END VERIFIED STATUS 2026-11-16 must remain byte-for-byte identical',
  );

  const baseMasterRoadmap = lf(
    execFileSync('git', ['show', `${BASELINE_MAIN_SHA}:docs/planning/MASTER_ROADMAP.md`], { cwd: ROOT, encoding: 'utf8' }),
  );
  const roadmapMarker = '## Historical execution roadmap — Knowledge Activation, Wave 5';
  assert.equal(
    masterRoadmap.slice(masterRoadmap.indexOf(roadmapMarker)),
    baseMasterRoadmap.slice(baseMasterRoadmap.indexOf(roadmapMarker)),
    'Historical blocks in MASTER_ROADMAP.md from Wave 5 onward must remain byte-for-byte identical',
  );

  for (const mdRel of [instructionsPath, readmePath, 'docs/planning/CURRENT_STATUS.md', 'docs/planning/MASTER_ROADMAP.md']) {
    assert.deepEqual(checkMarkdownFile(path.join(ROOT, mdRel), ROOT), [], `Broken markdown link in ${mdRel}`);
  }

  // 4. Protected-path invariants + branch-scoped exclusive ownership check
  const porcelain = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: ROOT, encoding: 'utf8' });
  const branchDiff = execFileSync('git', ['diff', '--name-only', 'origin/main...HEAD'], { cwd: ROOT, encoding: 'utf8' });
  const touched = new Set([
    ...porcelain.split('\n').filter(Boolean).map((line) => line.slice(3).trim()),
    ...branchDiff.split('\n').map((s) => s.trim()).filter(Boolean),
  ]);
  const scope003Adopted = fs.existsSync(path.join(ROOT, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json'));
  for (const p of touched) {
    if (!scope003Adopted) {
      assert.equal(p.startsWith('docs/planning/adoption/v2/'), false, `Prohibited edit in ${p}`);
      assert.equal(p.endsWith('adoptionPins.v2.json'), false, `Prohibited edit in ${p}`);
      assert.equal(p.endsWith('v3Runtime.js'), false, `Prohibited edit in ${p}`);
      assert.equal(p.endsWith('v3-release.v1.json'), false, `Prohibited edit in ${p}`);
    }
    assert.equal(p.startsWith('docs/engineering/release-preparation/supporting-wave14-authority-readiness/'), false, `Prohibited edit in ${p}`);
  }

  const currentBranch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
  if (currentBranch === 'anti1/wave15-authority-and-status-sync') {
    const w15Diff = execFileSync('git', ['diff', '--name-only', `${BASELINE_MAIN_SHA}...HEAD`], { cwd: ROOT, encoding: 'utf8' });
    const w15Touched = new Set([
      ...touched,
      ...w15Diff.split('\n').map((s) => s.trim()).filter(Boolean),
    ]);
    const allowed = new Set(OWNED_FILES);
    for (const p of w15Touched) {
      assert.equal(allowed.has(p), true, `Out-of-scope file touched on anti1/wave15-authority-and-status-sync: ${p}`);
    }
  }
});
