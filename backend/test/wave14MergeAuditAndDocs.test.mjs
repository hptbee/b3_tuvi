import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { getStarById } from '../src/engine/starCatalog.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS, unitIdOf } from '../src/knowledge/v3Release/v3Content.js';
import { SUPPORTING_LEVELC_UNIT_IDS } from '../src/knowledge/v3Release/supportingLevelCCohorts.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  defaultV3Release,
  loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import {
  AUDITED_MAIN_SHA,
  EXPECTED_PR_SEQUENCE,
  EXPECTED_V3_RELEASE_SHA256,
  OUTPUT_JSON_REL,
  OUTPUT_README_REL,
  PIPELINE_ARTIFACT_PATHS,
  PRIOR_MAIN_SHA,
  PROTECTED_PREFIXES_AND_FILES,
} from '../../docs/engineering/release-preparation/wave14-qa-and-merge-audit/build-and-verify.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PR915_MERGE_SHA = '9d7c5d785726ee06780dc206f767abed990bc044';
const EXPECTED_HISTORICAL_V2_BASE = '048371b397227c5c585fb26be3c106e1a71eddd7';
const EXPECTED_LIVE_V2_BASE = 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759';
const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const sha256Bytes = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const gitText = (...args) =>
  execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trimEnd();
const gitRawText = (...args) =>
  execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const gitBytes = (...args) =>
  execFileSync('git', args, { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });

const OWNED_FILES = Object.freeze([
  'docs/engineering/release-preparation/wave14-qa-and-merge-audit/build-and-verify.mjs',
  OUTPUT_JSON_REL,
  OUTPUT_README_REL,
  'backend/test/wave14MergeAuditAndDocs.test.mjs',
  'docs/planning/CURRENT_STATUS.md',
  'docs/planning/MASTER_ROADMAP.md',
]);

function summarizeV3Release(v3Data) {
  const candidates = v3Data.candidates;
  const released = candidates.filter((c) => c.publication === 'released');
  const withheld = candidates.filter((c) => c.publication !== 'released');
  const majorReleased = released.filter((c) => getStarById(c.publicContent.starId)?.category === 'chinh_tinh');
  const supReleased = released.filter((c) => getStarById(c.publicContent.starId)?.category === 'phu_tinh');
  const majorCells = new Set(majorReleased.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`));
  const supCells = new Set(supReleased.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`));
  const menhMajorStars = new Set(
    majorReleased.filter((c) => c.publicContent.palace === 'menh').map((c) => c.publicContent.starId),
  );
  return {
    registeredTotal: candidates.length,
    releasedTotal: released.length,
    withheldTotal: withheld.length,
    majorReleasedUnits: majorReleased.length,
    majorDistinctCells: majorCells.size,
    menhMajorStarsReleased: menhMajorStars.size,
    supReleasedUnits: supReleased.length,
    supDistinctCells: supCells.size,
    supReleasedCells: supCells,
    allRegisteredUnitIds: new Set(candidates.map((c) => unitIdOf(c.candidateId))),
  };
}

let cachedAuditDoc = null;
function getAuditDoc() {
  if (!cachedAuditDoc) {
    cachedAuditDoc = JSON.parse(fs.readFileSync(path.join(ROOT, OUTPUT_JSON_REL), 'utf8'));
  }
  return cachedAuditDoc;
}

test('Wave 14 audit artifact & README match PR #915 snapshot, self-digest, LF-only endings, and zero-release locks', () => {
  for (const relPath of [OUTPUT_JSON_REL, OUTPUT_README_REL]) {
    const rawBuf = fs.readFileSync(path.join(ROOT, relPath));
    assert.equal(rawBuf.includes(0x0d), false, `${relPath} must use LF line endings`);
    const committedText = lf(gitRawText('show', `${PR915_MERGE_SHA}:${relPath}`));
    assert.equal(rawBuf.toString('utf8'), committedText, `${relPath} drifted from frozen PR #915 snapshot`);
  }

  const auditDoc = getAuditDoc();
  const { packageSha256, ...body } = auditDoc;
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

test('Forensic audit of #909-#914 proves exact branch topology, 0 clobbered #909 bytes, 0 conflicts, and historical vs live v3-release integrity', () => {
  const auditDoc = getAuditDoc();
  const m = auditDoc.mergeSequenceAudit;

  // Re-verify immutable Git topology and v3-release preservation across bce34b37..289fc22d
  const chain = gitText('rev-list', '--first-parent', '--reverse', `${PRIOR_MAIN_SHA}..${AUDITED_MAIN_SHA}`)
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  assert.deepEqual(chain, [
    'c03c1496cc79d061e96beafe6b8e56a715a51f47',
    'c7233e6c6c9dfeb664176aa17abdc8de782115ff',
    '289fc22daa91216d1d4fe85d7d51682536742451',
  ]);
  assert.deepEqual(m.mainFirstParentChain, chain);
  assert.equal(m.commits.length, 6);
  assert.deepEqual(
    m.commits.map((c) => c.pr),
    [909, 910, 911, 912, 913, 914],
  );
  for (const spec of EXPECTED_PR_SEQUENCE) {
    const [fullSha, parentsRaw, subject] = gitText('show', '--no-patch', '--format=%H%n%P%n%s', spec.commit).split('\n');
    assert.equal(fullSha, spec.commit);
    assert.equal(parentsRaw.split(' ').filter(Boolean).length, 2);
    assert.equal(subject.includes(`#${spec.pr}`), true);
  }
  for (const [check, ok] of Object.entries(m.topologyChecks)) {
    assert.equal(ok, true, `Topology check failed: ${check}`);
  }

  const pr909Files = gitText('diff', '--name-only', `${EXPECTED_PR_SEQUENCE[0].commit}^1`, EXPECTED_PR_SEQUENCE[0].commit)
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  assert.equal(pr909Files.length, 7);
  assert.equal(
    gitText('diff', `${EXPECTED_PR_SEQUENCE[0].commit}..${AUDITED_MAIN_SHA}`, '--', ...pr909Files),
    '',
    'Detected post-#909 modifications before 289fc22d',
  );
  assert.equal(m.pr909Preservation.pr909FileCount, 7);
  assert.equal(m.pr909Preservation.postMergeDiffByteCount, 0);
  assert.equal(m.pr909Preservation.clobberedOrLostBytes, 0);
  assert.equal(m.pr909Preservation.allBlobsIdenticalAt289fc22d, true);

  const rangeFiles = gitText('diff', '--name-only', PRIOR_MAIN_SHA, AUDITED_MAIN_SHA)
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  assert.equal(rangeFiles.length, 25);
  assert.equal(
    rangeFiles.some((p) => PROTECTED_PREFIXES_AND_FILES.some((prefix) => p.startsWith(prefix))),
    false,
  );
  assert.equal(m.fileIntegrity.totalNetChangedFilesInRange, 25);
  assert.equal(m.fileIntegrity.duplicateOrConflictingFilesCount, 0);
  assert.equal(m.fileIntegrity.unexpectedProtectedRuntimeOrReleaseEditsCount, 0);

  for (const rev of [PRIOR_MAIN_SHA, EXPECTED_PR_SEQUENCE[0].commit, EXPECTED_PR_SEQUENCE[1].commit, AUDITED_MAIN_SHA]) {
    assert.equal(
      sha256Bytes(gitBytes('show', `${rev}:${PIPELINE_ARTIFACT_PATHS.v3ReleaseV1}`)),
      EXPECTED_V3_RELEASE_SHA256,
      `Historical v3-release.v1.json SHA-256 mismatch at ${rev}`,
    );
  }
  assert.equal(m.v3ReleasePreservation.expectedSha256, EXPECTED_V3_RELEASE_SHA256);
  assert.equal(m.v3ReleasePreservation.diskSha256, EXPECTED_V3_RELEASE_SHA256);
  assert.equal(m.v3ReleasePreservation.diskHasCr, false);
  assert.equal(m.v3ReleasePreservation.preservedUnchanged, true);

  // Live disk invariant: v3-release.v1.json stays LF-only with 270/281 released post-Tier-1
  const liveV3Bytes = fs.readFileSync(path.join(ROOT, PIPELINE_ARTIFACT_PATHS.v3ReleaseV1));
  assert.equal(liveV3Bytes.includes(0x0d), false, 'Live v3-release.v1.json must be LF-only');
  const liveV3Summary = summarizeV3Release(JSON.parse(liveV3Bytes.toString('utf8')));
  assert.equal(liveV3Summary.releasedTotal, 1151);
  assert.equal(liveV3Summary.registeredTotal, 1162);
  assert.equal(liveV3Summary.withheldTotal, 11);
  assert.equal(defaultV3Release.releasedCount(), 1151);
});

test('Historical 289fc22d coverage, 241/948 disjoint pipeline, and live main runtime invariants all verify with 0 overlaps', () => {
  const auditDoc = getAuditDoc();
  const cov = auditDoc.liveCoverageAndPipeline;

  // General star libraries on disk match Wave 14 snapshot
  const starRel = JSON.parse(fs.readFileSync(path.join(ROOT, PIPELINE_ARTIFACT_PATHS.starReleaseV2), 'utf8'));
  const supRel = JSON.parse(fs.readFileSync(path.join(ROOT, PIPELINE_ARTIFACT_PATHS.supportingStarReleaseV1), 'utf8'));
  assert.equal(starRel.stars.filter((s) => s.publication === 'released').length, 14);
  assert.equal(starRel.stars.length, 14);
  assert.equal(supRel.stars.filter((s) => s.publication === 'released').length, 79);
  assert.equal(supRel.stars.length, 79);
  assert.equal(cov.generalLibraries.majorStars.released, 14);
  assert.equal(cov.generalLibraries.majorStars.total, 14);
  assert.equal(cov.generalLibraries.supportingStars.released, 79);
  assert.equal(cov.generalLibraries.supportingStars.total, 79);

  // Historical 289fc22d V3 contextual snapshot anchored via git show 289fc22d
  const histV3 = summarizeV3Release(
    JSON.parse(gitText('show', `${AUDITED_MAIN_SHA}:${PIPELINE_ARTIFACT_PATHS.v3ReleaseV1}`)),
  );
  assert.equal(histV3.registeredTotal, 248);
  assert.equal(histV3.releasedTotal, 237);
  assert.equal(histV3.withheldTotal, 11);
  assert.equal(histV3.majorReleasedUnits, 203);
  assert.equal(histV3.majorDistinctCells, 155);
  assert.equal(histV3.menhMajorStarsReleased, 14);
  assert.equal(histV3.supReleasedUnits, 34);
  assert.equal(histV3.supDistinctCells, 33);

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

  // Historical 289fc22d runtime authority pins vs live post-#1028 authority pins
  const histRuntimeSrc = gitText('show', `${AUDITED_MAIN_SHA}:backend/src/knowledge/v3Release/v3Runtime.js`);
  assert.equal(histRuntimeSrc.includes(`V3_DOMAIN_AUTHORITY_V2_BASE='${EXPECTED_HISTORICAL_V2_BASE}'`), true);
  const histAuth = loadPublishedDomainAuthority(ROOT, Date.now(), V3_DOMAIN_AUTHORITY_BASE, EXPECTED_HISTORICAL_V2_BASE);
  assert.notEqual(histAuth, null);

  const rt = cov.runtimeAuthorityAndServing;
  assert.equal(rt.v3DomainAuthorityBaseV2, EXPECTED_HISTORICAL_V2_BASE);
  assert.equal(rt.runtimeAuthorizedUnits, 237);
  assert.equal(rt.v3CommittedUnservedCount, 0);
  assert.equal(rt.witnessedServingOn289fc22d.servedUnits, 234);
  assert.equal(rt.witnessedServingOn289fc22d.contractHeldNotEvaluableUnits, 3);
  assert.equal(rt.witnessedServingOn289fc22d.withheldServedCount, 0);
  assert.equal(rt.witnessedServingOn289fc22d.supportingUnitsServed, 34);
  assert.equal(rt.witnessedServingOn289fc22d.supportingDistinctCellsServed, 33);

  assert.equal(V3_DOMAIN_AUTHORITY_BASE, '57eee2073cd44fc8c19cfb8aad15f92f2804af3f');
  assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, EXPECTED_LIVE_V2_BASE);
  const liveV3 = summarizeV3Release(JSON.parse(fs.readFileSync(path.join(ROOT, PIPELINE_ARTIFACT_PATHS.v3ReleaseV1), 'utf8')));
  assert.equal(liveV3.registeredTotal, 1162);
  assert.equal(liveV3.releasedTotal, 1151);
  assert.equal(liveV3.withheldTotal, 11);
  assert.equal(liveV3.majorDistinctCells, 155);
  assert.equal(liveV3.supDistinctCells, 926);
  assert.equal(defaultV3Release.releasedCount(), 1151);

  // Recompute 241/948 disjoint candidate pipeline on disk and confirm 0 overlaps
  const partition = JSON.parse(fs.readFileSync(path.join(ROOT, PIPELINE_ARTIFACT_PATHS.partition948), 'utf8'));
  assert.equal(partition.cells.length, 948);
  const baseline178 = new Set();
  const barred43 = new Set();
  for (const row of partition.cells) {
    if (/^CAT(1_|2_|3|5)/.test(row.category)) baseline178.add(row.cell);
    else if (/^CAT7[BCDE]_/.test(row.category)) barred43.add(row.cell);
    if (row.starId === 'thien_thuong' && row.palaceId !== 'no_boc') barred43.add(row.cell);
    if (row.starId === 'thien_su' && row.palaceId !== 'tat_ach') barred43.add(row.cell);
  }
  const batchKeys = ['wave12R1A', 'wave12R1B', 'wave12R1C', 'wave13R2A', 'wave13R2B', 'wave13R2C', 'wave13R2D'];
  const buckets = [['baseline178', baseline178]];
  let batchUnionCount = 0;
  const explicitS004Set = new Set(SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS);
  const levelCSet = new Set(SUPPORTING_LEVELC_UNIT_IDS);
  for (const k of batchKeys) {
    const doc = JSON.parse(fs.readFileSync(path.join(ROOT, PIPELINE_ARTIFACT_PATHS[k]), 'utf8'));
    const cells = new Set(doc.candidates.map((c) => c.cell ?? `${c.starId}:${c.palace}`));
    for (const c of doc.candidates) {
      assert.equal(
        liveV3.allRegisteredUnitIds.has(c.unitId),
        explicitS004Set.has(c.unitId) || levelCSet.has(c.unitId),
        `${k} unit ${c.unitId} unexpected live V3 registration state`,
      );
    }
    batchUnionCount += cells.size;
    buckets.push([k, cells]);
  }
  buckets.push(['barred43', barred43]);
  let pairsChecked = 0;
  for (let i = 0; i < buckets.length; i++) {
    for (let j = i + 1; j < buckets.length; j++) {
      pairsChecked += 1;
      for (const cell of buckets[i][1]) {
        assert.equal(buckets[j][1].has(cell), false, `Overlap between ${buckets[i][0]} and ${buckets[j][0]}: ${cell}`);
      }
    }
  }
  assert.equal(pairsChecked, 36);
  assert.equal(baseline178.size + batchUnionCount, 241);
  assert.equal(barred43.size, 43);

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
      assert.equal(filePath.endsWith('v3-release.v1.json'), false, `Prohibited edit in ${filePath}`);
    }
  }
});
