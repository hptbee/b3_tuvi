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
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import {
  BASELINE_MAIN_SHA,
  OUTPUT_JSON_REL,
  PR909_MERGE_SHA,
  computeWave14AuthorityReadiness,
} from '../../docs/engineering/release-preparation/supporting-wave14-authority-readiness/build-and-verify.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lf = (s) => s.replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

const OWNED_FILES = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave14-authority-readiness/build-and-verify.mjs',
  'docs/engineering/release-preparation/supporting-wave14-authority-readiness/wave14-owner-decision-readiness.v1.json',
  'docs/engineering/release-preparation/supporting-wave14-authority-readiness/OWNER_APPROVAL_READY_PACKAGE.md',
  'docs/engineering/release-preparation/supporting-wave14-authority-readiness/README.md',
  'backend/test/supportingWave14AuthorityReadiness.test.mjs',
]);

let cached = null;
const SCOPE_003_ADOPTED = fs.existsSync(path.join(ROOT, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json'));
const SNAPSHOT_DRIFT_REASON = 'HISTORICAL_SNAPSHOT_DRIFT: OD-SUP-TIER1-01 (scope-003) adopted in #1026 after pre-adoption Wave 14 baseline';
function getComputed() {
  if (!cached) cached = computeWave14AuthorityReadiness(ROOT);
  return cached;
}

test('Wave 14 authority readiness artifact is deterministic, LF-only, self-digested, refreshed to 289fc22d, and enforces STOP boundary', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { payload, files } = getComputed();
  assert.equal(Object.keys(files).length, 1);

  for (const relPath of OWNED_FILES) {
    const raw = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.equal(raw.includes('\r'), false, `${relPath} must be LF-only (hasCR=false)`);
  }

  const committedRaw = fs.readFileSync(path.join(ROOT, OUTPUT_JSON_REL), 'utf8');
  assert.equal(committedRaw, files[OUTPUT_JSON_REL], `${OUTPUT_JSON_REL} drifted from generator output`);

  const parsed = JSON.parse(committedRaw);
  const { packageSha256, ...body } = parsed;
  assert.equal(packageSha256, sha256Lf(canonicalJson(body)), 'packageSha256 mismatch');
  assert.equal(parsed.schema, 'b3.supporting-wave14-owner-decision-readiness/1');
  assert.equal(parsed.decisionId, 'OD-SUP-TIER1-01');
  assert.equal(parsed.status, 'AWAITING_OWNER_DECISION');
  assert.equal(parsed.ownerAuthorized, false);
  assert.equal(parsed.governanceStopEnforced, true);
  assert.equal(parsed.publication, 'WITHHELD');
  assert.equal(parsed.registeredInV3Release, false);
  assert.equal(parsed.interpretationAllowed, false);
  assert.equal(parsed.sourceAuthentication, 'UNRESOLVED');
  assert.equal(parsed.rights, 'UNRESOLVED');
  assert.equal(payload.baselineMainSha, '289fc22daa91216d1d4fe85d7d51682536742451');
  assert.equal(payload.supersedesBaselineMainSha, 'bce34b376faf34093d58dc94b6ac13a20f3600ce');
});

test('Wave 14 audit verifies PR #909 preservation on 289fc22d, all 28 pinned LF SHA-256 digests, and reviewedCommit Git ancestry + trap guards', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { payload } = getComputed();
  assert.equal(Object.keys(payload.pinnedArtifacts).length, 28);

  for (const item of Object.values(payload.pinnedArtifacts)) {
    const diskRaw = fs.readFileSync(path.join(ROOT, item.path), 'utf8');
    assert.equal(sha256Lf(diskRaw), item.lfSha256, `SHA-256 mismatch for ${item.path}`);
  }

  assert.equal(payload.pr909Audit.mergeCommit, PR909_MERGE_SHA);
  assert.equal(payload.pr909Audit.isAncestorOfBaselineMain, true);
  assert.equal(payload.pr909Audit.readinessFilesUnmodifiedThrough289fc22d, true);
  assert.equal(
    payload.pr909Audit.verifiedCarbonReviewPackageSha256,
    '0bfc84a5bbf96b2c40d50a9e976a123e5b46b4482062300fc2841b5815019a69',
  );

  // Verify ancestry against both live V3_DOMAIN_AUTHORITY_V2_BASE and 289fc22daa91216d1d4fe85d7d51682536742451
  const liveBase = makeTrustedBaseV2({ repoRoot: ROOT, revision: V3_DOMAIN_AUTHORITY_V2_BASE });
  const mainBase = makeTrustedBaseV2({
    repoRoot: ROOT,
    revision: BASELINE_MAIN_SHA,
  });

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
    assert.equal(sha256Lf(mainBase.readTextAt(rev, payload.pinnedArtifacts[docKey].path)), payload.pinnedArtifacts[docKey].lfSha256);
    assert.equal(sha256Lf(mainBase.readTextAt(rev, payload.pinnedArtifacts[specKey].path)), payload.pinnedArtifacts[specKey].lfSha256);
  }

  // Verify trap PRs #713, #727, #699 fail REVIEWED_CONTENT_CHANGED when tested through trustedBaseProblems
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

test('Wave 14 verifies live AUTHORITY_V2 fail-closed state, zero Owner approvals in adoption dirs, 9-key legacy rejection, and INERT guards', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { payload } = getComputed();

  assert.equal(V3_DOMAIN_AUTHORITY_BASE, '57eee2073cd44fc8c19cfb8aad15f92f2804af3f');
  assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, '048371b397227c5c585fb26be3c106e1a71eddd7');

  const liveAuth = loadPublishedDomainAuthority();
  const activeSup = [...activeDecisions(liveAuth)].filter((k) => k.startsWith('MDC-SUP')).sort();
  assert.deepEqual(activeSup, [
    'MDC-SUPCTX/1#SUP-EX1',
    'MDC-SUPCTX/1#SUP-SOLO',
    'MDC-SUPCTX/1#SUP-ZONE',
  ]);
  assert.equal(activeDecisions(liveAuth).has(DK.SUP_XIANGSHENG), false);
  assert.equal(activeDecisions(liveAuth).has(DK.D2_STRUCT), false);
  assert.equal(activeDecisions(liveAuth).has(DK.D4_A), false);
  assert.equal(activeDecisions(liveAuth).has(DK.D7_LN1), false);

  assert.deepEqual(payload.liveAuthority.scopeTemplateChecks, {
    scope003Combined6Key: { rawRejected: true, syntheticFilledAccepted: true },
    standaloneSupbr6Key: { rawRejected: true, syntheticFilledAccepted: true },
    standaloneSupset6Key: { rawRejected: true, syntheticFilledAccepted: true },
    standaloneSupgrp6Key: { rawRejected: true, syntheticFilledAccepted: true },
    legacySupset9KeyDoNotUse: { rawRejected: true, syntheticFilledAccepted: false },
    legacySupgrp9KeyDoNotUse: { rawRejected: true, syntheticFilledAccepted: false },
  });

  // Direct parseV2ScopeExtension check on raw scope-003.staged.json
  const rawScope003 = fs.readFileSync(path.join(ROOT, payload.pinnedArtifacts.authorityV2Scope003Staged.path), 'utf8');
  assert.equal(parseV2ScopeExtension(rawScope003, sha256Lf(rawScope003), []), null);

  // Direct raw adoptionRecordProblems check on staged adoption JSONs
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

  // Confirm zero Owner approval exists in docs/planning/adoption/ and docs/planning/adoption/v2/
  assert.equal(payload.adoptionDirectoryAudit.tier1OwnerAuthorizationRecordsFound, 0);
  assert.equal(payload.adoptionDirectoryAudit.scope003ExistsInV2Dir, false);
  assert.equal(payload.adoptionDirectoryAudit.supbrV2RecordExists, false);
  assert.equal(payload.adoptionDirectoryAudit.supsetV2RecordExists, false);
  assert.equal(payload.adoptionDirectoryAudit.supgrpV2RecordExists, false);
  assert.equal(parseAdoptionPins(fs.readFileSync(path.join(ROOT, V2_PINS_PATH), 'utf8')).length, 5);
  assert.equal(fs.readdirSync(path.join(ROOT, V2_RECORD_DIR)).length, 8);
});

test('Wave 14 verifies 24 pure-J2 vs 4 WS-CONTRIB Batch K1 boundary, 28/125 simulation trajectory, Owner package wording, and exclusive file ownership', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { payload } = getComputed();

  assert.equal(payload.sourceAndRightsBoundary.authenticatedSourcesCount, 0);
  assert.equal(payload.sourceAndRightsBoundary.clearedRightsCount, 0);
  assert.equal(payload.sourceAndRightsBoundary.pureJ2IzTranscription.gateId, 'GATE-RIGHTS-IZTRO-01');
  assert.equal(payload.sourceAndRightsBoundary.pureJ2IzTranscription.cellCount, 24);
  assert.equal(payload.sourceAndRightsBoundary.pureJ2IzTranscription.rightsStatus, 'UNRESOLVED');
  assert.equal(payload.sourceAndRightsBoundary.wsContribBatchK1KhocHu.gateId, 'GATE-RIGHTS-WIKISOURCE-02');
  assert.equal(payload.sourceAndRightsBoundary.wsContribBatchK1KhocHu.cellCount, 4);
  assert.deepEqual(payload.sourceAndRightsBoundary.wsContribBatchK1KhocHu.cells, [
    'thien_hu:menh',
    'thien_hu:phu_mau',
    'thien_khoc:menh',
    'thien_khoc:phu_mau',
  ]);
  assert.equal(payload.sourceAndRightsBoundary.wsContribBatchK1KhocHu.blocksDomainAdoption, false);
  assert.equal(payload.sourceAndRightsBoundary.wsContribBatchK1KhocHu.blocksV3RegistrationUntilOwnerRules, true);

  const traj = payload.tier1TrajectoryAndControls;
  assert.equal(traj.liveBaseline.matchedUnits, 0);
  assert.equal(traj.liveBaseline.unresolvedControls, 125);
  assert.equal(traj.simulatedSupbrOnly.matchedUnits, 8);
  assert.equal(traj.simulatedSupsetStandalone.matchedUnits, 10);
  assert.equal(traj.simulatedSupbrAndSupset.matchedUnits, 22);
  assert.equal(traj.simulatedSupgrpStandalone.matchedUnits, 6);
  assert.equal(traj.simulatedScope003Combined.matchedUnits, 28);
  assert.equal(traj.simulatedScope003Combined.kleeneWave10ParityControls, 124);
  assert.equal(traj.kleeneParityWithCleanTamPhuongWitness, 125);
  assert.equal(traj.conditionalProgression.automaticV3ReleasesUponOwnerAdoption, 0);

  // Verify OWNER_APPROVAL_READY_PACKAGE.md contains exact refreshed templates & STOP notice
  const pkgMd = fs.readFileSync(
    path.join(ROOT, 'docs/engineering/release-preparation/supporting-wave14-authority-readiness/OWNER_APPROVAL_READY_PACKAGE.md'),
    'utf8',
  );
  assert.equal(pkgMd.includes(BASELINE_MAIN_SHA), true);
  assert.equal(pkgMd.includes(payload.draftOwnerTemplates.option1CombinedScope003), true);
  assert.equal(pkgMd.includes(payload.draftOwnerTemplates.option2aStandaloneSupbr), true);
  assert.equal(pkgMd.includes(payload.draftOwnerTemplates.option2bStandaloneSupset), true);
  assert.equal(pkgMd.includes(payload.draftOwnerTemplates.option2cStandaloneSupgrp), true);
  assert.equal(pkgMd.includes('GATE-RIGHTS-IZTRO-01'), true);
  assert.equal(pkgMd.includes('GATE-RIGHTS-WIKISOURCE-02'), true);
  assert.equal(pkgMd.includes('STOP'), true);

  // Verify historical PR #916 (af374ff2) exclusive file scope and live protected-path invariants
  const PR916_MERGE_SHA = 'af374ff23be3ad68f4b7b42179df23e1e06ab43a';
  const pr916Diff = execFileSync('git', ['diff', '--name-only', `${PR916_MERGE_SHA}^1..${PR916_MERGE_SHA}`], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const allowed = new Set(OWNED_FILES);
  for (const p of pr916Diff.split('\n').map((s) => s.trim()).filter(Boolean)) {
    assert.equal(allowed.has(p), true, `Out-of-scope file touched in PR #916: ${p}`);
  }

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
    assert.equal(p.endsWith('v3-release.v1.json'), false, `Prohibited edit in ${p}`);
  }
});
