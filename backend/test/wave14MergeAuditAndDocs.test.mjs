import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import {
  AUDITED_MAIN_SHA,
  EXPECTED_V3_RELEASE_SHA256,
  OUTPUT_JSON_REL,
  OUTPUT_README_REL,
  PRIOR_MAIN_SHA,
  buildWave14MergeAndCoverageAudit,
} from '../../docs/engineering/release-preparation/wave14-qa-and-merge-audit/build-and-verify.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

const OWNED_FILES = Object.freeze([
  'docs/engineering/release-preparation/wave14-qa-and-merge-audit/build-and-verify.mjs',
  OUTPUT_JSON_REL,
  OUTPUT_README_REL,
  'backend/test/wave14MergeAuditAndDocs.test.mjs',
  'docs/planning/CURRENT_STATUS.md',
  'docs/planning/MASTER_ROADMAP.md',
]);

let cachedAudit = null;
function getAudit() {
  if (!cachedAudit) cachedAudit = buildWave14MergeAndCoverageAudit(ROOT);
  return cachedAudit;
}

test('Wave 14 audit artifact & README match deterministic generator, self-digest, LF-only endings, and zero-release locks', () => {
  const { auditDoc, files } = getAudit();

  for (const relPath of [OUTPUT_JSON_REL, OUTPUT_README_REL]) {
    const rawBuf = fs.readFileSync(path.join(ROOT, relPath));
    assert.equal(rawBuf.includes(0x0d), false, `${relPath} must use LF line endings`);
    assert.equal(rawBuf.toString('utf8'), files[relPath], `${relPath} drifted from generator output`);
  }

  const parsed = JSON.parse(fs.readFileSync(path.join(ROOT, OUTPUT_JSON_REL), 'utf8'));
  const { packageSha256, ...body } = parsed;
  assert.equal(packageSha256, sha256Lf(canonicalJson(body)), 'packageSha256 self-digest mismatch');
  assert.equal(auditDoc.auditedMainSha, AUDITED_MAIN_SHA);
  assert.equal(auditDoc.priorMainSha, PRIOR_MAIN_SHA);
  assert.equal(auditDoc.publication, 'WITHHELD');
  assert.equal(auditDoc.registeredInV3Release, false);
  assert.equal(auditDoc.interpretationAllowed, false);
  assert.equal(auditDoc.ownerAuthorized, false);
  assert.equal(auditDoc.sourceAuthentication, 'UNRESOLVED');
  assert.equal(auditDoc.rights, 'UNRESOLVED');
  assert.equal(auditDoc.newV3ReleasesClaimed, 0);
});

test('Forensic audit of #909-#914 proves exact branch topology, 0 clobbered #909 bytes, 0 conflicts, and v3-release SHA-256 preservation', () => {
  const { auditDoc } = getAudit();
  const m = auditDoc.mergeSequenceAudit;

  assert.equal(m.commits.length, 6);
  assert.deepEqual(
    m.commits.map((c) => c.pr),
    [909, 910, 911, 912, 913, 914],
  );
  assert.deepEqual(m.mainFirstParentChain, [
    'c03c1496cc79d061e96beafe6b8e56a715a51f47',
    'c7233e6c6c9dfeb664176aa17abdc8de782115ff',
    '289fc22daa91216d1d4fe85d7d51682536742451',
  ]);
  for (const [check, ok] of Object.entries(m.topologyChecks)) {
    assert.equal(ok, true, `Topology check failed: ${check}`);
  }

  assert.equal(m.pr909Preservation.pr909FileCount, 7);
  assert.equal(m.pr909Preservation.postMergeDiffByteCount, 0);
  assert.equal(m.pr909Preservation.clobberedOrLostBytes, 0);
  assert.equal(m.pr909Preservation.allBlobsIdenticalAt289fc22d, true);

  assert.equal(m.fileIntegrity.totalNetChangedFilesInRange, 25);
  assert.equal(m.fileIntegrity.duplicateOrConflictingFilesCount, 0);
  assert.equal(m.fileIntegrity.unexpectedProtectedRuntimeOrReleaseEditsCount, 0);

  assert.equal(m.v3ReleasePreservation.expectedSha256, EXPECTED_V3_RELEASE_SHA256);
  assert.equal(m.v3ReleasePreservation.diskSha256, EXPECTED_V3_RELEASE_SHA256);
  assert.equal(m.v3ReleasePreservation.diskHasCr, false);
  assert.equal(m.v3ReleasePreservation.preservedUnchanged, true);
});

test('Live recomputed coverage & Supporting-Star candidate pipeline verify 237/248 V3, 241/948 disjoint cells, and 0 overlaps', () => {
  const { auditDoc } = getAudit();
  const cov = auditDoc.liveCoverageAndPipeline;

  assert.equal(cov.generalLibraries.majorStars.released, 14);
  assert.equal(cov.generalLibraries.majorStars.total, 14);
  assert.equal(cov.generalLibraries.supportingStars.released, 79);
  assert.equal(cov.generalLibraries.supportingStars.total, 79);

  const v3 = cov.v3ContextualRelease;
  assert.equal(v3.registeredTotal, 248);
  assert.equal(v3.releasedTotal, 237);
  assert.equal(v3.withheldTotal, 11);
  assert.equal(v3.major.releasedUnits, 203);
  assert.equal(v3.major.releasedDistinctCells, 155);
  assert.equal(v3.major.menhMajorStarsReleased, 14);
  assert.equal(v3.supporting.releasedUnits, 34);
  assert.equal(v3.supporting.releasedDistinctCells, 33);
  assert.equal(v3.newReleasesSincePriorMainBce34b37, 0);

  const rt = cov.runtimeAuthorityAndServing;
  assert.equal(rt.v3DomainAuthorityBaseV2, '048371b397227c5c585fb26be3c106e1a71eddd7');
  assert.equal(rt.runtimeAuthorizedUnits, 237);
  assert.equal(rt.v3CommittedUnservedCount, 0);
  assert.equal(rt.witnessedServingOn289fc22d.servedUnits, 234);
  assert.equal(rt.witnessedServingOn289fc22d.contractHeldNotEvaluableUnits, 3);
  assert.equal(rt.witnessedServingOn289fc22d.withheldServedCount, 0);
  assert.equal(rt.witnessedServingOn289fc22d.supportingUnitsServed, 34);
  assert.equal(rt.witnessedServingOn289fc22d.supportingDistinctCellsServed, 33);

  const pipe = cov.supportingCandidatePipeline;
  assert.equal(pipe.baseline178Cells, 178);
  assert.equal(pipe.wave12Cells, 38);
  assert.equal(pipe.wave13Cells, 25);
  assert.equal(pipe.totalDisjointPipelineCells, 241);
  assert.equal(pipe.barredQuarantinedUnreachableCells, 43);
  assert.equal(pipe.remainingUnauthoredEligibleCells, 664);
  assert.equal(pipe.partitionEquationVerified, true);
  assert.equal(pipe.disjointnessProof.pairwisePairsChecked, 36);
  assert.equal(pipe.disjointnessProof.pairwiseTotalOverlapCells, 0);
  assert.equal(pipe.disjointnessProof.zeroOverlapAcrossAllBatchesAndBarredSets, true);

  assert.equal(cov.wave13GovernanceArtifacts.carbonDecisionReview.status, 'AWAITING_OWNER_DECISION');
  assert.equal(cov.wave13GovernanceArtifacts.carbonDecisionReview.ownerAuthorized, false);
  assert.equal(cov.wave13GovernanceArtifacts.sourceExpansionDiscoveries.authenticatedSourcesCount, 0);
  assert.equal(cov.wave13GovernanceArtifacts.sourceExpansionDiscoveries.clearedRightsCount, 0);
  assert.equal(cov.wave13GovernanceArtifacts.sourceExpansionDiscoveries.releasedCount, 0);

  assert.equal(auditDoc.executedQaEvidence.allExecutedChecksPassed, true);
  assert.ok(
    auditDoc.executedQaEvidence.notRunChecks.some((c) => c.status === 'NOT_RUN — Docker DEFERRED'),
    'Docker deferral must be explicitly marked NOT_RUN — Docker DEFERRED',
  );
});

test('CURRENT_STATUS.md & MASTER_ROADMAP.md reconcile to 289fc22d, preserve historical blocks verbatim, pass doc-links, and keep LF-only', () => {
  for (const relPath of OWNED_FILES) {
    const raw = fs.readFileSync(path.join(ROOT, relPath));
    assert.equal(raw.includes(0x0d), false, `CRLF found in ${relPath}`);
  }

  for (const mdRel of [OUTPUT_README_REL, 'docs/planning/CURRENT_STATUS.md', 'docs/planning/MASTER_ROADMAP.md']) {
    assert.deepEqual(checkMarkdownFile(path.join(ROOT, mdRel), ROOT), [], `Broken markdown link in ${mdRel}`);
  }

  const currentStatus = fs.readFileSync(path.join(ROOT, 'docs/planning/CURRENT_STATUS.md'), 'utf8');
  const masterRoadmap = fs.readFileSync(path.join(ROOT, 'docs/planning/MASTER_ROADMAP.md'), 'utf8');

  for (const token of ['289fc22d', '#909–#914', '241/948', '33/948', 'OD-SUP-TIER1-01', 'AWAITING_OWNER_DECISION', 'NOT_RUN — Docker DEFERRED']) {
    assert.equal(currentStatus.includes(token), true, `CURRENT_STATUS.md missing ${token}`);
    assert.equal(masterRoadmap.includes(token), true, `MASTER_ROADMAP.md missing ${token}`);
  }

  // Verify historical sections below the live blocks remain byte-for-byte identical to origin/main 289fc22d
  const oldCurrentStatus = lf(
    execFileSync('git', ['show', `${AUDITED_MAIN_SHA}:docs/planning/CURRENT_STATUS.md`], { cwd: ROOT, encoding: 'utf8' }),
  );
  const statusMarker = '<!-- END VERIFIED STATUS 2026-11-16 -->';
  assert.equal(
    currentStatus.slice(currentStatus.indexOf(statusMarker)),
    oldCurrentStatus.slice(oldCurrentStatus.indexOf(statusMarker)),
    'Historical blocks in CURRENT_STATUS.md must remain untouched verbatim',
  );

  const oldMasterRoadmap = lf(
    execFileSync('git', ['show', `${AUDITED_MAIN_SHA}:docs/planning/MASTER_ROADMAP.md`], { cwd: ROOT, encoding: 'utf8' }),
  );
  const roadmapMarker = '## Historical execution roadmap — Knowledge Activation, Wave 5';
  assert.equal(
    masterRoadmap.slice(masterRoadmap.indexOf(roadmapMarker)),
    oldMasterRoadmap.slice(oldMasterRoadmap.indexOf(roadmapMarker)),
    'Historical blocks in MASTER_ROADMAP.md must remain untouched verbatim',
  );

  // Verify historical PR #915 (9d7c5d78) exclusive file scope and live protected-path invariants
  const PR915_MERGE_SHA = '9d7c5d785726ee06780dc206f767abed990bc044';
  const pr915Diff = execFileSync('git', ['diff', '--name-only', `${PR915_MERGE_SHA}^1..${PR915_MERGE_SHA}`], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const ownedSet = new Set(OWNED_FILES);
  for (const filePath of pr915Diff.split('\n').map((s) => s.trim()).filter(Boolean)) {
    assert.equal(ownedSet.has(filePath), true, `Unexpected edit outside exclusive PR #915 owned files: ${filePath}`);
  }

  const scope003Adopted = fs.existsSync(path.join(ROOT, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json'));
  const porcelain = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: ROOT, encoding: 'utf8' });
  const branchDiff = execFileSync('git', ['diff', '--name-only', 'origin/main...HEAD'], { cwd: ROOT, encoding: 'utf8' });
  const touched = new Set([
    ...porcelain.split('\n').filter(Boolean).map((l) => l.slice(3).trim()),
    ...branchDiff.split('\n').map((s) => s.trim()).filter(Boolean),
  ]);
  for (const filePath of touched) {
    if (!scope003Adopted) {
      assert.equal(filePath.startsWith('docs/planning/adoption/v2/'), false, `Prohibited edit in ${filePath}`);
      assert.equal(filePath.endsWith('adoptionPins.v2.json'), false, `Prohibited edit in ${filePath}`);
    }
    assert.equal(filePath.endsWith('v3-release.v1.json'), false, `Prohibited edit in ${filePath}`);
  }
});
