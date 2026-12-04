import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseV2ScopeExtension } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import {
  OUTPUT_JSON_REL,
  computeWave13CarbonDecisionReview,
} from '../../docs/engineering/release-preparation/supporting-wave10-tier1-readiness/build-carbon-decision-review.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lf = (s) => s.replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

let cached = null;
const SCOPE_003_ADOPTED = fs.existsSync(path.join(ROOT, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json'));
const SNAPSHOT_DRIFT_REASON = 'HISTORICAL_SNAPSHOT_DRIFT: OD-SUP-TIER1-01 (scope-003) adopted in #1026 after pre-adoption Wave 13 baseline';
function getComputed() {
  if (!cached) cached = computeWave13CarbonDecisionReview(ROOT);
  return cached;
}

test('Wave 13 Carbon decision review artifact is deterministic, LF-only, self-digested, and strictly AWAITING_OWNER_DECISION / WITHHELD', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { payload, files } = getComputed();
  assert.equal(Object.keys(files).length, 1);

  const absOut = path.join(ROOT, OUTPUT_JSON_REL);
  const committedRaw = fs.readFileSync(absOut, 'utf8');
  assert.equal(committedRaw.includes('\r'), false, `${OUTPUT_JSON_REL} must use LF line endings`);
  assert.equal(committedRaw, files[OUTPUT_JSON_REL], `${OUTPUT_JSON_REL} drifted from generator output`);

  const parsed = JSON.parse(committedRaw);
  const { packageSha256, ...body } = parsed;
  assert.equal(packageSha256, sha256Lf(canonicalJson(body)), 'packageSha256 mismatch');
  assert.equal(parsed.decisionId, 'OD-SUP-TIER1-01');
  assert.equal(parsed.status, 'AWAITING_OWNER_DECISION');
  assert.equal(parsed.ownerAuthorized, false);
  assert.equal(parsed.publication, 'WITHHELD');
  assert.equal(parsed.registeredInV3Release, false);
  assert.equal(parsed.interpretationAllowed, false);
  assert.equal(parsed.sourceAuthentication, 'UNRESOLVED');
  assert.equal(parsed.rights, 'UNRESOLVED');
  assert.equal(payload.baselineMainSha, 'bce34b376faf34093d58dc94b6ac13a20f3600ce');
});

test('Wave 13 review verifies all 16 pinned LF SHA-256 digests, live fail-closed scope-003, and earliest valid reviewedCommit ancestry', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { payload } = getComputed();
  assert.equal(Object.keys(payload.pinnedArtifacts).length, 16);

  for (const item of Object.values(payload.pinnedArtifacts)) {
    const diskRaw = fs.readFileSync(path.join(ROOT, item.path), 'utf8');
    assert.equal(sha256Lf(diskRaw), item.lfSha256, `SHA-256 mismatch for ${item.path}`);
  }

  assert.equal(payload.liveAuthority.rawStagedScope003RejectedFailClosed, true);
  assert.equal(payload.liveAuthority.syntheticFilledScope003Parsed, true);
  assert.deepEqual(payload.liveAuthority.nonActivatedGuards, {
    supXiangshengActiveInScope003: false,
    d2ActiveInScope003: false,
    d4ActiveInScope003: false,
    d7ActiveInScope003: false,
  });

  // Verify raw staged scope-003 template parses as null directly
  const rawScope003 = fs.readFileSync(path.join(ROOT, payload.pinnedArtifacts.authorityV2Scope003Staged.path), 'utf8');
  assert.equal(parseV2ScopeExtension(rawScope003, sha256Lf(rawScope003), []), null);

  // Verify earliest valid reviewedCommit pins against live V3_DOMAIN_AUTHORITY_V2_BASE ancestry
  const base = makeTrustedBaseV2({
    repoRoot: ROOT,
    revision: payload.liveAuthority.v3DomainAuthorityV2Base,
  });
  const ancestry = payload.reviewedCommitAncestry.earliestValidReviewedCommits;
  const checkCommit = (commit, docPath, docSha, specPath, specSha) => {
    assert.equal(base.isAncestor(commit), true, `${commit} must be ancestor of trusted V2 base`);
    assert.equal(sha256Lf(base.readTextAt(commit, docPath)), docSha, `${docPath} must match pinned digest at ${commit}`);
    assert.equal(sha256Lf(base.readTextAt(commit, specPath)), specSha, `${specPath} must match pinned digest at ${commit}`);
  };
  checkCommit(
    ancestry['MDC-SUPBR/1'].commit,
    payload.pinnedArtifacts.supbrContract.path,
    payload.pinnedArtifacts.supbrContract.lfSha256,
    payload.pinnedArtifacts.supbrSpec.path,
    payload.pinnedArtifacts.supbrSpec.lfSha256,
  );
  checkCommit(
    ancestry['MDC-SUPSET/1'].commit,
    payload.pinnedArtifacts.supsetContract.path,
    payload.pinnedArtifacts.supsetContract.lfSha256,
    payload.pinnedArtifacts.supsetSpec.path,
    payload.pinnedArtifacts.supsetSpec.lfSha256,
  );
  checkCommit(
    ancestry['MDC-SUPGRP/1'].commit,
    payload.pinnedArtifacts.supgrpContract.path,
    payload.pinnedArtifacts.supgrpContract.lfSha256,
    payload.pinnedArtifacts.supgrpSpec.path,
    payload.pinnedArtifacts.supgrpSpec.lfSha256,
  );
});

test('Wave 13 Tier-1 trajectory proves 0 live MATCH, 28/28 simulated unlock (33->41->55->57->61), 0 V3 overlaps, and LF-only changed files', (t) => {
  if (SCOPE_003_ADOPTED) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { payload } = getComputed();
  const traj = payload.tier1TrajectoryAndControls;

  assert.equal(traj.editorialPrecheckPassCount, 28);
  assert.equal(traj.liveBaseline.matchedUnits, 0);
  assert.equal(traj.liveBaseline.unresolvedControls, 125);
  assert.equal(traj.simulatedSupbrOnly.matchedUnits, 8);
  assert.equal(traj.simulatedSupsetStandalone.matchedUnits, 10);
  assert.equal(traj.simulatedSupbrAndSupset.matchedUnits, 22);
  assert.equal(traj.simulatedSupgrpStandalone.matchedUnits, 6);
  assert.equal(traj.simulatedScope003Combined.matchedUnits, 28);
  assert.equal(traj.simulatedScope003Combined.kleeneWave10ParityControls, 124);
  assert.equal(traj.kleeneParityWithCleanTamPhuongWitness, 125);
  assert.deepEqual(traj.conditionalProgression, {
    baselineReleasedSupportingCells: 33,
    afterSupbrCells: 41,
    afterSupbrAndSupsetCells: 55,
    afterScope003PureJ2Cells: 57,
    afterScope003FullTier1Cells: 61,
    automaticV3ReleasesUponOwnerAdoption: 0,
  });

  assert.equal(payload.v3BaselinePreserved.releasedTotalUnits, 237);
  assert.equal(payload.v3BaselinePreserved.withheldTotalUnits, 11);
  assert.equal(payload.v3BaselinePreserved.releasedSupportingUnits, 34);
  assert.equal(payload.v3BaselinePreserved.releasedSupportingCells, 33);
  assert.equal(payload.v3BaselinePreserved.tier1UnitIdCollisions, 0);
  assert.equal(payload.v3BaselinePreserved.tier1CellCollisions, 0);

  assert.equal(payload.adversarialChallengeSummary.hashPinnedArtifactsInvalidated, 0);
  const clsCounts = payload.adversarialChallengeSummary.classificationCounts;
  assert.equal(
    Object.values(clsCounts).reduce((a, b) => a + b, 0),
    payload.adversarialChallengeSummary.totalClassifiedChallenges,
  );
  assert.equal(payload.sourceAndRightsSummary.authenticatedSourcesCount, 0);
  assert.equal(payload.sourceAndRightsSummary.clearedRightsCount, 0);
  assert.deepEqual(payload.sourceAndRightsSummary.byRightsLayer, {
    'IZ-TRANSCRIPTION': 24,
    'WS-CONTRIB': 4,
  });

  // Verify Wave 13 docs/scripts use LF line endings and zero active adoption files were touched
  const wave13Docs = [
    'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/build-carbon-decision-review.mjs',
    'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/OWNER_DECISION_PACKAGE_TIER1_AND_EXTENDED.md',
    'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/README.md',
    'docs/planning/CURRENT_STATUS.md',
    'docs/planning/MASTER_ROADMAP.md',
    'backend/test/supportingWave13CarbonDecisionReview.test.mjs',
  ];
  for (const relPath of wave13Docs) {
    const raw = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.equal(raw.includes('\r'), false, `${relPath} must use LF line endings`);
  }

  // Verify protected authority/release files remain unmodified in working tree AND branch diff vs origin/main (unless OD-SUP-TIER1-01 scope-003 adopted)
  const scope003Adopted = fs.existsSync(path.join(ROOT, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json'));
  const porcelain = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const branchDiff = execFileSync('git', ['diff', '--name-only', 'origin/main...HEAD'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const touchedPaths = new Set([
    ...porcelain.split('\n').filter(Boolean).map((line) => line.slice(3).trim()),
    ...branchDiff.split('\n').map((s) => s.trim()).filter(Boolean),
  ]);
  for (const filePath of touchedPaths) {
    if (!scope003Adopted) {
      assert.equal(filePath.startsWith('docs/planning/adoption/v2/'), false, `Prohibited edit in ${filePath}`);
      assert.equal(filePath.endsWith('adoptionPins.v2.json'), false, `Prohibited edit in ${filePath}`);
    }
    assert.equal(filePath.endsWith('v3-release.v1.json'), false, `Prohibited edit in ${filePath}`);
  }
});
