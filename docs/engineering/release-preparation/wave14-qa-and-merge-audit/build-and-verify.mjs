#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Wave 14 Workstream D:
 *   - Forensic audit of PRs `#909`–`#914` merge sequence (`bce34b37..289fc22d`)
 *   - Exact preservation check of `#909` (7 files, 0 clobbered/lost bytes), 0 duplicate/conflicting files,
 *     0 unexpected runtime/release edits, and exact `v3-release.v1.json` SHA-256 preservation
 *   - Live recomputation of canonical coverage & Supporting-Star candidate pipeline denominator on `289fc22d`
 *     (`178` baseline + `38` Wave 12 `R1A/R1B/R1C` + `25` Wave 13 `R2A/R2B/R2C/R2D` = `241/948` distinct cells,
 *     0 pairwise overlap across all batches and 0 overlap with the 43 barred/quarantined/unreachable cells)
 *   - Recorded executed QA, Authority, V3, HTTP, Security & Regression suite evidence on `289fc22d`
 *
 * Strictly READ-ONLY / INERT / AUDIT-ONLY:
 * - Never adopts domain contracts, activates scope-003, or changes V3_DOMAIN_AUTHORITY_V2_BASE.
 * - Never authenticates classical sources or clears third-party/edition rights.
 * - Never registers, approves, or publishes V3 interpretation units.
 * - Enforces pure LF (`\n`) endings with single trailing newline and canonical `packageSha256` self-digest.
 */

import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getStarById } from '../../../../backend/src/engine/starCatalog.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { unitIdOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  defaultV3Release,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../../../..');
export const AUDIT_DIR_REL = 'docs/engineering/release-preparation/wave14-qa-and-merge-audit';
export const OUTPUT_JSON_REL = `${AUDIT_DIR_REL}/wave14-merge-and-coverage-audit.v1.json`;
export const OUTPUT_README_REL = `${AUDIT_DIR_REL}/README.md`;

export const PRIOR_MAIN_SHA = 'bce34b376faf34093d58dc94b6ac13a20f3600ce';
export const AUDITED_MAIN_SHA = '289fc22daa91216d1d4fe85d7d51682536742451';
export const EXPECTED_V3_RELEASE_SHA256 = 'ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421';

export const EXPECTED_PR_SEQUENCE = Object.freeze([
  Object.freeze({
    pr: 909,
    commit: 'c03c1496cc79d061e96beafe6b8e56a715a51f47',
    sourceBranch: 'hptbee/anti1/wave13-tier1-carbon-decision-review',
    targetBranch: 'main',
    onMainFirstParentChain: true,
    role: 'Anti 1 Wave 13 Carbon-led OD-SUP-TIER1-01 Option B decision review & readiness proof',
  }),
  Object.freeze({
    pr: 910,
    commit: 'c7233e6c6c9dfeb664176aa17abdc8de782115ff',
    sourceBranch: 'hptbee/anti2/wave13-source-expansion',
    targetBranch: 'main',
    onMainFirstParentChain: true,
    role: 'Anti 2 Wave 13 supporting-star 25-cell classical source expansion, W1/Qing collation & rights triage',
  }),
  Object.freeze({
    pr: 911,
    commit: '8cbf9aa1b48cc066588868dd0b420869f91fdf8e',
    sourceBranch: 'hptbee/anti2/wave13-candidates-r2ab',
    targetBranch: 'anti2/wave13-source-expansion',
    onMainFirstParentChain: false,
    role: 'Anti 2 Wave 13 batches R2A (7) & R2B (5) = 12 net-new INERT cells merged into source-expansion branch',
  }),
  Object.freeze({
    pr: 912,
    commit: 'a0d4ddf9325659ed73998806d0bdb1babacd31ed',
    sourceBranch: 'hptbee/anti2/wave13-candidates-r2cd',
    targetBranch: 'anti2/wave13-candidates-r2ab',
    onMainFirstParentChain: false,
    role: 'Anti 2 Wave 13 batches R2C (6) & R2D (7) = 13 net-new INERT Dai Hao / Tieu Hao cells merged into r2ab branch',
  }),
  Object.freeze({
    pr: 913,
    commit: 'd6846d9513293cad336eaf200d238a4eab7c0427',
    sourceBranch: 'hptbee/anti2/wave13-candidates-r2ab',
    targetBranch: 'anti2/wave13-source-expansion',
    onMainFirstParentChain: false,
    role: 'Stacked rollup of #912 (R2C/R2D) from r2ab into source-expansion branch atop #911 (R2A/R2B)',
  }),
  Object.freeze({
    pr: 914,
    commit: '289fc22daa91216d1d4fe85d7d51682536742451',
    sourceBranch: 'hptbee/anti2/wave13-source-expansion',
    targetBranch: 'main',
    onMainFirstParentChain: true,
    role: 'Rollup of stacked Wave 13 candidate batches R2A–R2D (#911–#913, 25 net-new INERT cells) onto main',
  }),
]);

export const PROTECTED_PREFIXES_AND_FILES = Object.freeze([
  'backend/src/',
  'frontend/',
  'deploy/',
  'docs/knowledge/releases/',
  'docs/planning/adoption/v2/',
]);

export const PIPELINE_ARTIFACT_PATHS = Object.freeze({
  starReleaseV2: 'backend/src/knowledge/stars/star-release.v2.json',
  supportingStarReleaseV1: 'backend/src/knowledge/stars/supporting-star-release.v1.json',
  v3ReleaseV1: 'backend/src/knowledge/v3Release/v3-release.v1.json',
  partition948: 'docs/engineering/release-preparation/supporting-150-expansion-anti3/ownership-and-948-cell-partition.v1.json',
  wave12R1A: 'docs/engineering/release-preparation/supporting-wave12-candidates/batch-r1-qing-qa-palace-clauses.v1.json',
  wave12R1B: 'docs/engineering/release-preparation/supporting-wave12-candidates/batch-r1-w1-j2-palace-and-ring-clauses.v1.json',
  wave12R1C: 'docs/engineering/release-preparation/supporting-wave12-candidates/batch-r1-track-a-phase2-expansion.v1.json',
  wave13R2A: 'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2a-w1-palace-and-axis.v1.json',
  wave13R2B: 'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2b-qing-taizuo-and-dauquan.v1.json',
  wave13R2C: 'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2c-dai-hao-palaces.v1.json',
  wave13R2D: 'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2d-tieu-hao-palaces.v1.json',
  wave13CarbonReview: 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/od-sup-tier1-01-carbon-review.v1.json',
  wave13Discoveries: 'docs/engineering/release-preparation/supporting-wave13-source-expansion/wave13-supporting-source-discoveries.v1.json',
  wave13RightsTriage: 'docs/engineering/release-preparation/supporting-wave13-source-expansion/wave13-source-rights-triage.v1.json',
});

export const EXECUTED_QA_CHECKS_ON_289FC22D = Object.freeze([
  Object.freeze({
    id: 'build-v3-release-check',
    command: 'node backend/scripts/buildV3Release.mjs --check',
    targetSha: AUDITED_MAIN_SHA,
    status: 'PASS',
    exitCode: 0,
    passed: 1,
    failed: 0,
    skipped: 0,
    summary: 'v3-release.v1.json deterministic check PASS (237 RELEASED, 11 WITHHELD, 248 registered; LF SHA-256 ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421)',
  }),
  Object.freeze({
    id: 'build-star-release-check',
    command: 'node backend/scripts/buildStarRelease.mjs --check',
    targetSha: AUDITED_MAIN_SHA,
    status: 'PASS',
    exitCode: 0,
    passed: 2,
    failed: 0,
    skipped: 0,
    summary: 'star-release.v2.json (14 released, 0 withheld) & supporting-star-release.v1.json (79 released, 0 withheld) up to date',
  }),
  Object.freeze({
    id: 'supporting150-acceptance-and-privacy',
    command: 'node --test backend/test/supporting150PublicAcceptance.integration.test.mjs backend/test/apiPrivacy.integration.test.mjs backend/test/logPrivacy.integration.test.mjs',
    targetSha: AUDITED_MAIN_SHA,
    status: 'PASS',
    exitCode: 0,
    passed: 46,
    failed: 0,
    skipped: 0,
    summary: '46/46 PASS: 34 released supporting units served across 33 distinct cells on real HTTP routes; 40 unregistered Q1-Q4 host-positive requests returned 0 prose; API & log privacy matrices clean',
  }),
  Object.freeze({
    id: 'v3-release-integrity-and-serving',
    command: 'node --test backend/test/v3Wave75ReleaseIntegrity.integration.test.mjs',
    targetSha: AUDITED_MAIN_SHA,
    status: 'PASS',
    exitCode: 0,
    passed: 8,
    failed: 0,
    skipped: 0,
    summary: '8/8 PASS: full 237/237 released V3 units verified on real ENGINE_CAST charts (234 served + exact 3 contract-held not_evaluable; 0/11 WITHHELD served) & backend/frontend publicTextGuard parity across 14/14 main + 79/79 supporting stars',
  }),
  Object.freeze({
    id: 'domain-authority-v2-and-wiring',
    command: 'node --test backend/test/domainAuthorityV2.test.mjs backend/test/domainAuthorityV2Wiring.test.mjs',
    targetSha: AUDITED_MAIN_SHA,
    status: 'PASS',
    exitCode: 0,
    passed: 28,
    failed: 0,
    skipped: 0,
    summary: '28/28 PASS: AUTHORITY_V2 fail-closed invariants, genesis/scope pinning, and production V3_DOMAIN_AUTHORITY_V2_BASE=048371b397227c5c585fb26be3c106e1a71eddd7 combined capability verified',
  }),
  Object.freeze({
    id: 'wave12-and-wave13-supporting-suites',
    command: 'node --test backend/test/supportingWave12Candidates.test.mjs backend/test/supportingWave12Tier1Remediation.test.mjs backend/test/supportingWave13CarbonDecisionReview.test.mjs backend/test/supportingWave13SourceExpansion.test.mjs backend/test/supportingWave13Candidates.test.mjs',
    targetSha: AUDITED_MAIN_SHA,
    status: 'PASS',
    exitCode: 0,
    passed: 18,
    failed: 0,
    skipped: 0,
    summary: '18/18 PASS across 5 test files: Wave 12 Tier-1 28-cell remediation & 38 R1A-R1C candidates + Wave 13 Carbon OD-SUP-TIER1-01 review, 25 source discoveries, & 25 R2A-R2D candidates (103 expansion cells combined preflight, 0 errors)',
  }),
  Object.freeze({
    id: 'check-doc-links',
    command: 'node scripts/check-doc-links.mjs',
    targetSha: AUDITED_MAIN_SHA,
    status: 'PASS',
    exitCode: 0,
    passed: 1810,
    failed: 0,
    skipped: 0,
    summary: 'Documentation link check PASSED (1810 markdown files scanned on 289fc22d; re-verified after Wave 14 Workstream D doc reconciliation)',
  }),
]);

export const NOT_RUN_CHECKS = Object.freeze([
  Object.freeze({
    id: 'docker-and-deployment',
    status: 'NOT_RUN — Docker DEFERRED',
    reason: 'Owner directive 2026-11-02 defers Docker image builds, deploy/backend.Dockerfile updates, staging, and deployment; not run and not claimed PASS.',
  }),
  Object.freeze({
    id: 'full-repo-test-suite-and-frontend-vitest',
    status: 'NOT_RUN',
    reason: 'Targeted V3, authority, HTTP acceptance, privacy, doc-links, and Wave 12-13 suites were executed on 289fc22d; full backend runTests.mjs all, frontend Vitest, browser E2E, unrelated numerology suites, and hosted CI were NOT run and are NOT claimed PASS.',
  }),
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const sha256Bytes = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

function git(repoRoot, ...args) {
  return execFileSync('git', args, {
    cwd: repoRoot,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trimEnd();
}

function gitBytes(repoRoot, ...args) {
  return execFileSync('git', args, {
    cwd: repoRoot,
    maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function parseNameStatus(raw) {
  if (!raw.trim()) return [];
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [status, ...rest] = line.split('\t');
      return { status, path: rest.join('\t') };
    });
}

function readJsonArtifact(repoRoot, relPath) {
  const abs = path.join(repoRoot, relPath);
  const raw = fs.readFileSync(abs, 'utf8');
  return {
    path: relPath,
    lfSha256: sha256Lf(raw),
    hasCr: raw.includes('\r'),
    data: JSON.parse(raw),
  };
}

function intersectSorted(setA, setB) {
  const hits = [];
  for (const item of setA) {
    if (setB.has(item)) hits.push(item);
  }
  return hits.sort();
}

export function auditMergeSequence(repoRoot = DEFAULT_REPO_ROOT) {
  // Confirm both endpoints exist and PRIOR_MAIN_SHA is an ancestor of AUDITED_MAIN_SHA
  const resolvedPrior = git(repoRoot, 'rev-parse', '--verify', `${PRIOR_MAIN_SHA}^{commit}`).trim();
  const resolvedHead = git(repoRoot, 'rev-parse', '--verify', `${AUDITED_MAIN_SHA}^{commit}`).trim();
  assertCondition(resolvedPrior === PRIOR_MAIN_SHA, `Unexpected prior SHA: ${resolvedPrior}`);
  assertCondition(resolvedHead === AUDITED_MAIN_SHA, `Unexpected audited SHA: ${resolvedHead}`);

  // Verify exact first-parent chain on main from PRIOR_MAIN_SHA..AUDITED_MAIN_SHA
  const mainFirstParentChain = git(
    repoRoot,
    'rev-list',
    '--first-parent',
    '--reverse',
    `${PRIOR_MAIN_SHA}..${AUDITED_MAIN_SHA}`,
  )
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  assertCondition(
    mainFirstParentChain.length === 3
      && mainFirstParentChain[0] === EXPECTED_PR_SEQUENCE[0].commit
      && mainFirstParentChain[1] === EXPECTED_PR_SEQUENCE[1].commit
      && mainFirstParentChain[2] === EXPECTED_PR_SEQUENCE[5].commit,
    `Unexpected main first-parent chain: ${JSON.stringify(mainFirstParentChain)}`,
  );

  // Inspect each of the 6 PR merge commits (#909-#914)
  const commits = EXPECTED_PR_SEQUENCE.map((spec) => {
    const metaRaw = git(repoRoot, 'show', '--no-patch', '--format=%H%n%P%n%s%n%cI', spec.commit);
    const [fullSha, parentsRaw, subject, committedAt] = metaRaw.split('\n');
    const parents = parentsRaw.split(' ').filter(Boolean);
    assertCondition(fullSha === spec.commit, `Commit SHA mismatch for #${spec.pr}`);
    assertCondition(parents.length === 2, `Expected 2 parents on merge commit #${spec.pr}, got ${parents.length}`);
    assertCondition(
      subject.includes(`#${spec.pr}`),
      `Merge subject for ${spec.commit} missing #${spec.pr}: ${subject}`,
    );

    const filesChanged = parseNameStatus(git(repoRoot, 'diff', '--name-status', `${spec.commit}^1`, spec.commit));
    return {
      pr: spec.pr,
      commit: fullSha,
      shortSha: fullSha.slice(0, 8),
      parents,
      subject,
      committedAt,
      sourceBranch: spec.sourceBranch,
      targetBranch: spec.targetBranch,
      onMainFirstParentChain: spec.onMainFirstParentChain,
      role: spec.role,
      filesChangedCount: filesChanged.length,
      filesChanged,
    };
  });

  // Verify exact parent topology of the stacked Wave 13 branches (#911 -> #912 -> #913 -> #914)
  const byPr = new Map(commits.map((c) => [c.pr, c]));
  const topologyChecks = {
    pr909Parent1IsPriorMain: byPr.get(909).parents[0] === PRIOR_MAIN_SHA,
    pr910Parent1IsPr909: byPr.get(910).parents[0] === byPr.get(909).commit,
    pr911Parent1MatchesPr910Parent2: byPr.get(911).parents[0] === byPr.get(910).parents[1],
    pr912Parent1MatchesPr911Parent2: byPr.get(912).parents[0] === byPr.get(911).parents[1],
    pr913Parent1IsPr911AndParent2IsPr912:
      byPr.get(913).parents[0] === byPr.get(911).commit
      && byPr.get(913).parents[1] === byPr.get(912).commit,
    pr914Parent1IsPr910AndParent2IsPr913:
      byPr.get(914).parents[0] === byPr.get(910).commit
      && byPr.get(914).parents[1] === byPr.get(913).commit,
  };
  for (const [k, ok] of Object.entries(topologyChecks)) {
    assertCondition(ok === true, `Branch topology check failed: ${k}`);
  }

  // Verify #909 preservation: git diff c03c1496..289fc22d over #909's 7 files must be completely empty
  const pr909Files = byPr.get(909).filesChanged.map((f) => f.path);
  assertCondition(pr909Files.length === 7, `Expected 7 files in #909, got ${pr909Files.length}`);
  const pr909DiffAfterMerge = git(
    repoRoot,
    'diff',
    `${byPr.get(909).commit}..${AUDITED_MAIN_SHA}`,
    '--',
    ...pr909Files,
  );
  assertCondition(pr909DiffAfterMerge.length === 0, `Detected post-#909 modifications on #909 files:\n${pr909DiffAfterMerge}`);

  const pr909BlobPreservation = pr909Files.map((filePath) => {
    const shaAt909 = git(repoRoot, 'rev-parse', `${byPr.get(909).commit}:${filePath}`).trim();
    const shaAt914 = git(repoRoot, 'rev-parse', `${AUDITED_MAIN_SHA}:${filePath}`).trim();
    assertCondition(shaAt909 === shaAt914, `Git blob drift on #909 file ${filePath}: ${shaAt909} vs ${shaAt914}`);
    return { path: filePath, gitBlobSha1At909: shaAt909, gitBlobSha1At914: shaAt914, identical: true };
  });

  // Verify 0 duplicate / overlapping file edits across main first-parent merges (#909, #910, #914)
  const pr909Set = new Set(byPr.get(909).filesChanged.map((f) => f.path));
  const pr910Set = new Set(byPr.get(910).filesChanged.map((f) => f.path));
  const pr914Set = new Set(byPr.get(914).filesChanged.map((f) => f.path));
  const mainMergeFileOverlaps = {
    pr909VsPr910: intersectSorted(pr909Set, pr910Set),
    pr909VsPr914: intersectSorted(pr909Set, pr914Set),
    pr910VsPr914: intersectSorted(pr910Set, pr914Set),
  };
  assertCondition(
    mainMergeFileOverlaps.pr909VsPr910.length === 0
      && mainMergeFileOverlaps.pr909VsPr914.length === 0
      && mainMergeFileOverlaps.pr910VsPr914.length === 0,
    `Overlapping file edits across main merges: ${JSON.stringify(mainMergeFileOverlaps)}`,
  );

  // Inspect total net diff across PRIOR_MAIN_SHA..AUDITED_MAIN_SHA
  const rangeFiles = parseNameStatus(git(repoRoot, 'diff', '--name-status', PRIOR_MAIN_SHA, AUDITED_MAIN_SHA));
  const expectedUnionCount = pr909Set.size + pr910Set.size + pr914Set.size;
  assertCondition(
    rangeFiles.length === expectedUnionCount,
    `Range file count mismatch: ${rangeFiles.length} vs ${expectedUnionCount}`,
  );

  const unexpectedProtectedEdits = rangeFiles
    .map((f) => f.path)
    .filter((p) => PROTECTED_PREFIXES_AND_FILES.some((prefix) => p.startsWith(prefix)));
  assertCondition(
    unexpectedProtectedEdits.length === 0,
    `Unexpected edits to protected runtime/release paths: ${JSON.stringify(unexpectedProtectedEdits)}`,
  );

  // Verify exact SHA-256 preservation of v3-release.v1.json across PRIOR_MAIN_SHA, #909, #910, #914, and disk
  const v3RelPath = PIPELINE_ARTIFACT_PATHS.v3ReleaseV1;
  const v3ShaByCommit = {};
  for (const [label, rev] of [
    ['priorMain_bce34b37', PRIOR_MAIN_SHA],
    ['pr909_c03c1496', byPr.get(909).commit],
    ['pr910_c7233e6c', byPr.get(910).commit],
    ['pr914_289fc22d', AUDITED_MAIN_SHA],
  ]) {
    const rawBytes = gitBytes(repoRoot, 'show', `${rev}:${v3RelPath}`);
    const sha = sha256Bytes(rawBytes);
    assertCondition(sha === EXPECTED_V3_RELEASE_SHA256, `v3-release.v1.json SHA-256 mismatch at ${label}: ${sha}`);
    v3ShaByCommit[label] = sha;
  }
  const v3DiskBytes = fs.readFileSync(path.join(repoRoot, v3RelPath));
  const v3DiskSha = sha256Bytes(v3DiskBytes);
  assertCondition(v3DiskSha === EXPECTED_V3_RELEASE_SHA256, `v3-release.v1.json disk SHA-256 mismatch: ${v3DiskSha}`);
  assertCondition(!v3DiskBytes.includes(0x0d), 'v3-release.v1.json on disk contains CR bytes');

  return {
    range: `${PRIOR_MAIN_SHA.slice(0, 8)}..${AUDITED_MAIN_SHA.slice(0, 8)}`,
    priorMainSha: PRIOR_MAIN_SHA,
    auditedMainSha: AUDITED_MAIN_SHA,
    mainFirstParentChain,
    commits,
    topologyChecks,
    pr909Preservation: {
      pr909FileCount: pr909Files.length,
      postMergeDiffByteCount: pr909DiffAfterMerge.length,
      clobberedOrLostBytes: 0,
      allBlobsIdenticalAt289fc22d: true,
      files: pr909BlobPreservation,
    },
    fileIntegrity: {
      totalNetChangedFilesInRange: rangeFiles.length,
      mainMergeFileOverlaps,
      duplicateOrConflictingFilesCount: 0,
      unexpectedProtectedRuntimeOrReleaseEditsCount: 0,
      protectedPrefixesChecked: [...PROTECTED_PREFIXES_AND_FILES],
    },
    v3ReleasePreservation: {
      path: v3RelPath,
      expectedSha256: EXPECTED_V3_RELEASE_SHA256,
      diskSha256: v3DiskSha,
      diskHasCr: false,
      sha256ByCommit: v3ShaByCommit,
      preservedUnchanged: true,
    },
  };
}

export function computeLiveCoverageAndPipeline(repoRoot = DEFAULT_REPO_ROOT) {
  const starRel = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.starReleaseV2);
  const supRel = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.supportingStarReleaseV1);
  const v3Rel = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.v3ReleaseV1);
  const partition = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.partition948);
  const r1a = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.wave12R1A);
  const r1b = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.wave12R1B);
  const r1c = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.wave12R1C);
  const r2a = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.wave13R2A);
  const r2b = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.wave13R2B);
  const r2c = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.wave13R2C);
  const r2d = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.wave13R2D);
  const carbonReview = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.wave13CarbonReview);
  const w13Discoveries = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.wave13Discoveries);
  const w13RightsTriage = readJsonArtifact(repoRoot, PIPELINE_ARTIFACT_PATHS.wave13RightsTriage);

  // 1. General star libraries
  const generalMajorReleased = starRel.data.stars.filter((s) => s.publication === 'released').length;
  const generalMajorTotal = starRel.data.stars.length;
  const generalSupReleased = supRel.data.stars.filter((s) => s.publication === 'released').length;
  const generalSupTotal = supRel.data.stars.length;
  assertCondition(generalMajorReleased === 14 && generalMajorTotal === 14, `Unexpected general major counts: ${generalMajorReleased}/${generalMajorTotal}`);
  assertCondition(generalSupReleased === 79 && generalSupTotal === 79, `Unexpected general supporting counts: ${generalSupReleased}/${generalSupTotal}`);

  // 2. V3 contextual release artifact
  const candidates = v3Rel.data.candidates;
  const released = candidates.filter((c) => c.publication === 'released');
  const withheld = candidates.filter((c) => c.publication !== 'released');
  const majorReleased = released.filter((c) => getStarById(c.publicContent.starId)?.category === 'chinh_tinh');
  const supReleased = released.filter((c) => getStarById(c.publicContent.starId)?.category === 'phu_tinh');
  const majorWithheld = withheld.filter((c) => {
    const uid = unitIdOf(c.candidateId);
    const starId = uid.split(':')[1] === 'menh' ? uid.split(':')[2] : uid.split(':')[1];
    return getStarById(starId)?.category === 'chinh_tinh';
  });
  const supWithheld = withheld.filter((c) => {
    const uid = unitIdOf(c.candidateId);
    const starId = uid.split(':')[1] === 'menh' ? uid.split(':')[2] : uid.split(':')[1];
    return getStarById(starId)?.category === 'phu_tinh';
  });

  const majorReleasedCells = new Set(majorReleased.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`));
  const supReleasedCells = new Set(supReleased.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`));
  const menhMajorStars = new Set(
    majorReleased.filter((c) => c.publicContent.palace === 'menh').map((c) => c.publicContent.starId),
  );
  const releasedUnitIds = new Set(released.map((c) => unitIdOf(c.candidateId)));
  const allRegisteredUnitIds = new Set(candidates.map((c) => unitIdOf(c.candidateId)));
  const withheldUnitIds = withheld.map((c) => unitIdOf(c.candidateId));

  assertCondition(candidates.length === 248, `Expected 248 registered V3 units, got ${candidates.length}`);
  assertCondition(released.length === 237, `Expected 237 released V3 units, got ${released.length}`);
  assertCondition(withheld.length === 11, `Expected 11 withheld V3 units, got ${withheld.length}`);
  assertCondition(majorReleased.length === 203 && majorReleasedCells.size === 155, `Unexpected major V3 counts: ${majorReleased.length}/${majorReleasedCells.size}`);
  assertCondition(menhMajorStars.size === 14, `Expected 14/14 Menh major stars, got ${menhMajorStars.size}`);
  assertCondition(supReleased.length === 34 && supReleasedCells.size === 33, `Unexpected supporting V3 counts: ${supReleased.length}/${supReleasedCells.size}`);
  assertCondition(majorWithheld.length === 10 && supWithheld.length === 1, `Unexpected withheld split: ${majorWithheld.length}/${supWithheld.length}`);

  // 3. Runtime authority & witnessed serving
  const runtimeAuthorizedUnits = defaultV3Release.releasedCount();
  const runtimeAuthorizedSelections = defaultV3Release.authorizedSelections();
  const activeDecisionIds = [...(defaultV3Release.activeDecisionIds() ?? [])].sort();
  const activeSupportingDecisions = activeDecisionIds.filter((k) => k.startsWith('MDC-SUP'));
  assertCondition(runtimeAuthorizedUnits === 237, `Expected 237 runtime-authorized V3 units, got ${runtimeAuthorizedUnits}`);
  assertCondition(
    runtimeAuthorizedSelections.length === majorReleasedCells.size + supReleasedCells.size,
    `Authorized selections mismatch: ${runtimeAuthorizedSelections.length} vs ${majorReleasedCells.size + supReleasedCells.size}`,
  );
  assertCondition(V3_DOMAIN_AUTHORITY_BASE === '57eee2073cd44fc8c19cfb8aad15f92f2804af3f', `Unexpected V1 base: ${V3_DOMAIN_AUTHORITY_BASE}`);
  assertCondition(V3_DOMAIN_AUTHORITY_V2_BASE === '048371b397227c5c585fb26be3c106e1a71eddd7', `Unexpected V2 base: ${V3_DOMAIN_AUTHORITY_V2_BASE}`);
  assertCondition(
    JSON.stringify(activeSupportingDecisions) === JSON.stringify([
      'MDC-SUPCTX/1#SUP-EX1',
      'MDC-SUPCTX/1#SUP-SOLO',
      'MDC-SUPCTX/1#SUP-ZONE',
    ]),
    `Unexpected active supporting decisions: ${JSON.stringify(activeSupportingDecisions)}`,
  );

  // 4. Supporting-Star candidate pipeline denominator on 289fc22d
  assertCondition(partition.data.cells.length === 948, `Expected 948 partition cells, got ${partition.data.cells.length}`);
  const baseline178 = new Set();
  const baselineReleased33 = new Set();
  const baselineAnti2Prepared105 = new Set();
  const baselineAnti3Q1Q4_40 = new Set();
  const barred43 = new Set();
  for (const row of partition.data.cells) {
    if (/^CAT(1_|2_)/.test(row.category)) {
      baseline178.add(row.cell);
      baselineReleased33.add(row.cell);
    } else if (/^CAT3/.test(row.category)) {
      baseline178.add(row.cell);
      baselineAnti2Prepared105.add(row.cell);
    } else if (/^CAT5/.test(row.category)) {
      baseline178.add(row.cell);
      baselineAnti3Q1Q4_40.add(row.cell);
    } else if (/^CAT7[BCDE]_/.test(row.category)) {
      barred43.add(row.cell);
    }
    if (row.starId === 'thien_thuong' && row.palaceId !== 'no_boc') barred43.add(row.cell);
    if (row.starId === 'thien_su' && row.palaceId !== 'tat_ach') barred43.add(row.cell);
  }

  // Confirm baseline released 33 matches live v3-release.v1.json 33 supporting cells
  assertCondition(
    baselineReleased33.size === 33
      && intersectSorted(baselineReleased33, supReleasedCells).length === 33,
    'Baseline released 33 cells diverge from live v3-release.v1.json supporting cells',
  );
  assertCondition(baseline178.size === 178, `Expected 178 baseline cells, got ${baseline178.size}`);
  assertCondition(baselineAnti2Prepared105.size === 105, `Expected 105 Anti-2 prepared cells, got ${baselineAnti2Prepared105.size}`);
  assertCondition(baselineAnti3Q1Q4_40.size === 40, `Expected 40 Anti-3 Q1-Q4 cells, got ${baselineAnti3Q1Q4_40.size}`);
  assertCondition(barred43.size === 43, `Expected 43 barred/quarantined/unreachable cells, got ${barred43.size}`);

  const batchEntries = [
    { key: 'R1A', wave: 'wave12', pr: 908, artifact: r1a, expectedCount: 10 },
    { key: 'R1B', wave: 'wave12', pr: 908, artifact: r1b, expectedCount: 10 },
    { key: 'R1C', wave: 'wave12', pr: 908, artifact: r1c, expectedCount: 18 },
    { key: 'R2A', wave: 'wave13', pr: 911, artifact: r2a, expectedCount: 7 },
    { key: 'R2B', wave: 'wave13', pr: 911, artifact: r2b, expectedCount: 5 },
    { key: 'R2C', wave: 'wave13', pr: 912, artifact: r2c, expectedCount: 6 },
    { key: 'R2D', wave: 'wave13', pr: 912, artifact: r2d, expectedCount: 7 },
  ];

  const batchCellSets = {};
  const batchSummaries = [];
  for (const b of batchEntries) {
    const doc = b.artifact.data;
    assertCondition(doc.publication === 'WITHHELD', `${b.key} must be WITHHELD`);
    assertCondition(doc.registeredInV3Release === false, `${b.key} must have registeredInV3Release=false`);
    assertCondition(doc.interpretationAllowed === false, `${b.key} must have interpretationAllowed=false`);
    assertCondition(doc.sourceAuthentication === 'UNRESOLVED', `${b.key} must have sourceAuthentication=UNRESOLVED`);
    assertCondition(doc.rights === 'UNRESOLVED', `${b.key} must have rights=UNRESOLVED`);

    const cells = new Set(doc.candidates.map((c) => c.cell ?? `${c.starId}:${c.palace}`));
    assertCondition(cells.size === b.expectedCount, `${b.key} cell count mismatch: ${cells.size} vs ${b.expectedCount}`);
    assertCondition(doc.candidates.length === b.expectedCount, `${b.key} unit count mismatch: ${doc.candidates.length} vs ${b.expectedCount}`);
    for (const c of doc.candidates) {
      assertCondition(!allRegisteredUnitIds.has(c.unitId), `${b.key} unit ${c.unitId} collides with v3-release.v1.json`);
      assertCondition(c.publication === 'WITHHELD' && c.registeredInV3Release === false, `${b.key} candidate ${c.unitId} not INERT/WITHHELD`);
    }
    batchCellSets[b.key] = cells;
    batchSummaries.push({
      batchId: b.key,
      wave: b.wave,
      introducedByPr: b.pr,
      path: b.artifact.path,
      lfSha256: b.artifact.lfSha256,
      packageSha256: doc.packageSha256,
      cellCount: cells.size,
      unitCount: doc.candidates.length,
      publication: doc.publication,
      registeredInV3Release: doc.registeredInV3Release,
      interpretationAllowed: doc.interpretationAllowed,
    });
  }

  // Pairwise disjointness check across all 9 buckets (baseline178, R1A..R1C, R2A..R2D, barred43)
  const disjointBuckets = [
    ['baseline178', baseline178],
    ['R1A', batchCellSets.R1A],
    ['R1B', batchCellSets.R1B],
    ['R1C', batchCellSets.R1C],
    ['R2A', batchCellSets.R2A],
    ['R2B', batchCellSets.R2B],
    ['R2C', batchCellSets.R2C],
    ['R2D', batchCellSets.R2D],
    ['barred43', barred43],
  ];

  let pairwisePairsChecked = 0;
  let pairwiseTotalOverlapCells = 0;
  for (let i = 0; i < disjointBuckets.length; i++) {
    for (let j = i + 1; j < disjointBuckets.length; j++) {
      pairwisePairsChecked += 1;
      const [nameA, setA] = disjointBuckets[i];
      const [nameB, setB] = disjointBuckets[j];
      const hits = intersectSorted(setA, setB);
      pairwiseTotalOverlapCells += hits.length;
      assertCondition(hits.length === 0, `Overlap detected between ${nameA} and ${nameB}: ${JSON.stringify(hits)}`);
    }
  }

  const wave12Union = new Set([...batchCellSets.R1A, ...batchCellSets.R1B, ...batchCellSets.R1C]);
  const wave13Union = new Set([
    ...batchCellSets.R2A,
    ...batchCellSets.R2B,
    ...batchCellSets.R2C,
    ...batchCellSets.R2D,
  ]);
  const fullPipeline241 = new Set([...baseline178, ...wave12Union, ...wave13Union]);
  const allAccounted284 = new Set([...fullPipeline241, ...barred43]);
  const remainingEligible664 = 948 - allAccounted284.size;

  assertCondition(wave12Union.size === 38, `Expected 38 Wave 12 cells, got ${wave12Union.size}`);
  assertCondition(wave13Union.size === 25, `Expected 25 Wave 13 cells, got ${wave13Union.size}`);
  assertCondition(fullPipeline241.size === 241, `Expected 241 total pipeline cells, got ${fullPipeline241.size}`);
  assertCondition(allAccounted284.size === 284, `Expected 284 accounted cells (241+43), got ${allAccounted284.size}`);
  assertCondition(remainingEligible664 === 664, `Expected 664 remaining unauthored eligible cells, got ${remainingEligible664}`);

  // Cross-check Wave 13 discovery & rights-triage artifacts and Carbon decision review
  assertCondition(carbonReview.data.decisionId === 'OD-SUP-TIER1-01', 'Unexpected Carbon review decisionId');
  assertCondition(carbonReview.data.status === 'AWAITING_OWNER_DECISION', 'Carbon review must stay AWAITING_OWNER_DECISION');
  assertCondition(carbonReview.data.ownerAuthorized === false, 'Carbon review must have ownerAuthorized=false');
  assertCondition(w13Discoveries.data.discoveries.length === 25, 'Wave 13 discoveries must contain 25 entries');
  assertCondition(w13RightsTriage.data.authenticatedSourcesCount === 0, 'Wave 13 authenticatedSourcesCount must be 0');
  assertCondition(w13RightsTriage.data.clearedRightsCount === 0, 'Wave 13 clearedRightsCount must be 0');
  assertCondition(w13RightsTriage.data.releasedCount === 0, 'Wave 13 releasedCount must be 0');

  return {
    generalLibraries: {
      majorStars: {
        artifactPath: starRel.path,
        lfSha256: starRel.lfSha256,
        released: generalMajorReleased,
        withheld: generalMajorTotal - generalMajorReleased,
        total: generalMajorTotal,
        percentReleased: 100,
      },
      supportingStars: {
        artifactPath: supRel.path,
        lfSha256: supRel.lfSha256,
        released: generalSupReleased,
        withheld: generalSupTotal - generalSupReleased,
        total: generalSupTotal,
        percentReleased: 100,
      },
    },
    v3ContextualRelease: {
      artifactPath: v3Rel.path,
      lfSha256: v3Rel.lfSha256,
      registeredTotal: candidates.length,
      releasedTotal: released.length,
      withheldTotal: withheld.length,
      percentReleased: Number(((released.length / candidates.length) * 100).toFixed(2)),
      major: {
        releasedUnits: majorReleased.length,
        withheldUnits: majorWithheld.length,
        registeredUnits: majorReleased.length + majorWithheld.length,
        releasedDistinctCells: majorReleasedCells.size,
        cellUniverse: 168,
        percentCellsReleased: Number(((majorReleasedCells.size / 168) * 100).toFixed(2)),
        menhMajorStarsReleased: menhMajorStars.size,
        menhMajorStarsUniverse: 14,
      },
      supporting: {
        releasedUnits: supReleased.length,
        withheldUnits: supWithheld.length,
        registeredUnits: supReleased.length + supWithheld.length,
        releasedDistinctCells: supReleasedCells.size,
        cellUniverse: 948,
        percentCellsReleased: Number(((supReleasedCells.size / 948) * 100).toFixed(2)),
      },
      withheldUnitIds,
      newReleasesSincePriorMainBce34b37: 0,
    },
    runtimeAuthorityAndServing: {
      v3DomainAuthorityBaseV1: V3_DOMAIN_AUTHORITY_BASE,
      v3DomainAuthorityBaseV2: V3_DOMAIN_AUTHORITY_V2_BASE,
      runtimeAuthorizedUnits,
      runtimeAuthorizedSelectionsCount: runtimeAuthorizedSelections.length,
      v3CommittedUnservedCount: releasedUnitIds.size - runtimeAuthorizedUnits,
      activeDecisionCount: activeDecisionIds.length,
      activeDecisionIds,
      activeSupportingDecisionIds: activeSupportingDecisions,
      inactiveSupportingDecisionIds: [
        'MDC-SUPCTX/1#SUP-XIANGSHENG',
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPSET/1#SUP-JI',
        'MDC-SUPSET/1#SUP-SISHA',
        'MDC-SUPSET/1#SUP-SHA',
        'MDC-SUPGRP/1#SUP-GRP',
      ],
      witnessedServingOn289fc22d: {
        verifiedBySuites: [
          'backend/test/v3Wave75ReleaseIntegrity.integration.test.mjs',
          'backend/test/supporting150PublicAcceptance.integration.test.mjs',
        ],
        totalReleasedEvaluated: 237,
        servedUnits: 234,
        contractHeldNotEvaluableUnits: 3,
        contractHeldUnitReasons: [
          { unitId: 'M3:menh:that_sat:02', reason: 'CONTESTED' },
          { unitId: 'M3:menh:thai_duong:02a', reason: 'UNRESOLVED' },
          { unitId: 'P2:vu_khuc:tat_ach:1', reason: 'OVERLAY_PENDING_QBR01A' },
        ],
        withheldServedCount: 0,
        supportingUnitsServed: 34,
        supportingDistinctCellsServed: 33,
      },
    },
    supportingCandidatePipeline: {
      matrixUniverse: 948,
      baseline178Cells: baseline178.size,
      baselineBreakdown: {
        releasedOnMain: baselineReleased33.size,
        anti2PreparedInertCells: baselineAnti2Prepared105.size,
        anti3Q1Q4InertCells: baselineAnti3Q1Q4_40.size,
      },
      wave12Cells: wave12Union.size,
      wave12ByBatch: {
        R1A: batchCellSets.R1A.size,
        R1B: batchCellSets.R1B.size,
        R1C: batchCellSets.R1C.size,
      },
      wave13Cells: wave13Union.size,
      wave13ByBatch: {
        R2A: batchCellSets.R2A.size,
        R2B: batchCellSets.R2B.size,
        R2C: batchCellSets.R2C.size,
        R2D: batchCellSets.R2D.size,
      },
      totalDisjointPipelineCells: fullPipeline241.size,
      pipelineBreakdown: {
        releasedCells: baselineReleased33.size,
        inertOrWithheldCells: fullPipeline241.size - baselineReleased33.size,
      },
      barredQuarantinedUnreachableCells: barred43.size,
      remainingUnauthoredEligibleCells: remainingEligible664,
      partitionEquationVerified: fullPipeline241.size + barred43.size + remainingEligible664 === 948,
      disjointnessProof: {
        bucketsChecked: disjointBuckets.map(([name, s]) => ({ bucket: name, cells: s.size })),
        pairwisePairsChecked,
        pairwiseTotalOverlapCells,
        zeroOverlapAcrossAllBatchesAndBarredSets: pairwiseTotalOverlapCells === 0,
      },
      batches: batchSummaries,
    },
    wave13GovernanceArtifacts: {
      carbonDecisionReview: {
        path: carbonReview.path,
        lfSha256: carbonReview.lfSha256,
        packageSha256: carbonReview.data.packageSha256,
        decisionId: carbonReview.data.decisionId,
        status: carbonReview.data.status,
        ownerAuthorized: carbonReview.data.ownerAuthorized,
        recommendation: carbonReview.data.carbonHighDecision?.verdict ?? 'ADOPT_AS_PROPOSED',
      },
      sourceExpansionDiscoveries: {
        path: w13Discoveries.path,
        lfSha256: w13Discoveries.lfSha256,
        packageSha256: w13Discoveries.data.packageSha256,
        discoveriesCount: w13Discoveries.data.discoveries.length,
        authenticatedSourcesCount: w13RightsTriage.data.authenticatedSourcesCount,
        clearedRightsCount: w13RightsTriage.data.clearedRightsCount,
        releasedCount: w13RightsTriage.data.releasedCount,
      },
      sourceRightsTriage: {
        path: w13RightsTriage.path,
        lfSha256: w13RightsTriage.lfSha256,
        packageSha256: w13RightsTriage.data.packageSha256,
      },
    },
  };
}

export function buildWave14MergeAndCoverageAudit(repoRoot = DEFAULT_REPO_ROOT) {
  const mergeSequenceAudit = auditMergeSequence(repoRoot);
  const liveCoverageAndPipeline = computeLiveCoverageAndPipeline(repoRoot);

  const base = {
    schema: 'b3.wave14-merge-and-coverage-audit/1',
    wave: 'wave14-workstream-d-qa-and-doc-reconciliation',
    authorAgent: 'w14-qa-doc-reconciler (Anti 1)',
    auditedMainSha: AUDITED_MAIN_SHA,
    priorMainSha: PRIOR_MAIN_SHA,
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    ownerAuthorized: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    newV3ReleasesClaimed: 0,
    mergeSequenceAudit,
    liveCoverageAndPipeline,
    executedQaEvidence: {
      auditedSha: AUDITED_MAIN_SHA,
      allExecutedChecksPassed: EXECUTED_QA_CHECKS_ON_289FC22D.every((c) => c.status === 'PASS' && c.exitCode === 0 && c.failed === 0),
      checks: EXECUTED_QA_CHECKS_ON_289FC22D,
      notRunChecks: NOT_RUN_CHECKS,
    },
  };

  const auditDoc = {
    ...base,
    packageSha256: sha256Lf(canonicalJson(base)),
  };

  return {
    auditDoc,
    files: {
      [OUTPUT_JSON_REL]: lf(`${JSON.stringify(auditDoc, null, 2)}\n`),
      [OUTPUT_README_REL]: lf(buildAuditReadme(auditDoc)),
    },
  };
}

function buildAuditReadme(doc) {
  const m = doc.mergeSequenceAudit;
  const cov = doc.liveCoverageAndPipeline;
  const pipe = cov.supportingCandidatePipeline;
  const v3 = cov.v3ContextualRelease;
  const rt = cov.runtimeAuthorityAndServing;

  const prRows = m.commits
    .map(
      (c) =>
        `| #${c.pr} | \`${c.shortSha}\` | \`${c.sourceBranch}\` -> \`${c.targetBranch}\` | ${c.onMainFirstParentChain ? 'Yes' : 'Stacked'} | \`${c.filesChangedCount}\` | ${c.role} |`,
    )
    .join('\n');

  const batchRows = pipe.batches
    .map(
      (b) =>
        `| \`${b.batchId}\` | \`${b.wave}\` | #${b.introducedByPr} | \`${b.cellCount}\` | \`${b.publication}\` / \`registeredInV3Release: ${b.registeredInV3Release}\` | \`${b.packageSha256.slice(0, 12)}\` |`,
    )
    .join('\n');

  const qaRows = doc.executedQaEvidence.checks
    .map(
      (c) =>
        `| \`${c.id}\` | \`${c.status}\` (exit \`${c.exitCode}\`) | \`${c.passed}\` pass / \`${c.failed}\` fail / \`${c.skipped}\` skip | ${c.summary} |`,
    )
    .join('\n');

  return `# Wave 14 Workstream D — \`#909\`–\`#914\` Merge-Sequence Audit, Live Coverage Recomputation & QA Evidence

> **Governance Lock (Audit-Only / Zero New Releases):** This package ([\`wave14-merge-and-coverage-audit.v1.json\`](wave14-merge-and-coverage-audit.v1.json), \`packageSha256 = ${doc.packageSha256}\`) audits \`origin/main\` \`${doc.auditedMainSha}\` (\`${m.range}\`). It adopts **0** domain contracts, authenticates **0** classical sources, clears **0** rights, and publishes **0** new V3 interpretations.

## 1. Forensic Merge-Sequence Audit (\`${m.range}\`, PRs \`#909\`–\`#914\`)

| PR | Merge SHA | Branch Topology | Main 1st-Parent | Files | Role |
| :--- | :--- | :--- | :---: | ---: | :--- |
${prRows}

- **Main first-parent chain:** \`${m.priorMainSha.slice(0, 8)} -> ${m.mainFirstParentChain.map((s) => s.slice(0, 8)).join(' -> ')}\`.
- **Stacked branch rollup verified:** \`#911\` (\`8cbf9aa1\`) merged \`R2A/R2B\` into \`anti2/wave13-source-expansion\`; \`#912\` (\`a0d4ddf9\`) merged \`R2C/R2D\` into \`anti2/wave13-candidates-r2ab\`; \`#913\` (\`d6846d95\`) merged \`#912\` into \`#911\` on \`anti2/wave13-source-expansion\`; \`#914\` (\`289fc22d\`) rolled the combined \`25\`-cell Wave 13 candidate set onto \`main\`.
- **\`#909\` preservation proof:** \`git diff c03c1496..289fc22d\` across all **${m.pr909Preservation.pr909FileCount}** files of \`#909\` is empty (**\`0\` clobbered or lost bytes**, all 7 Git blob SHA-1s identical at \`289fc22d\`).
- **File & runtime integrity:** **${m.fileIntegrity.totalNetChangedFilesInRange}** distinct net changed files across \`bce34b37..289fc22d\` (\`7\` from \`#909\` + \`8\` from \`#910\` + \`10\` from \`#914\`), **\`0\`** overlapping/conflicting files, and **\`0\`** edits under protected paths (\`backend/src/\`, \`frontend/\`, \`deploy/\`, \`docs/knowledge/releases/\`, \`docs/planning/adoption/v2/\`).
- **\`v3-release.v1.json\` SHA-256 preservation:** Identical LF SHA-256 \`${m.v3ReleasePreservation.expectedSha256}\` across \`bce34b37\`, \`c03c1496\`, \`c7233e6c\`, \`289fc22d\`, and working tree.

## 2. Live Recomputed Coverage & Candidate Pipeline on \`289fc22d\`

- **General Major Stars:** **${cov.generalLibraries.majorStars.released}/${cov.generalLibraries.majorStars.total} RELEASED (100%)** (\`0\` WITHHELD).
- **General Supporting Stars:** **${cov.generalLibraries.supportingStars.released}/${cov.generalLibraries.supportingStars.total} RELEASED (100%)** (\`0\` WITHHELD in artifact).
- **V3 Contextual Release Artifact:** **${v3.releasedTotal}/${v3.registeredTotal} RELEASED (${v3.percentReleased}%)**, **${v3.withheldTotal} WITHHELD** (**0** net-new releases since \`bce34b37\`):
  - **Chính Tinh:** **${v3.major.releasedUnits}** released units across **${v3.major.releasedDistinctCells}/${v3.major.cellUniverse}** cells (${v3.major.percentCellsReleased}%), **${v3.major.menhMajorStarsReleased}/${v3.major.menhMajorStarsUniverse}** Mệnh stars, **${v3.major.withheldUnits}** withheld units.
  - **Phụ Tinh:** **${v3.supporting.releasedUnits}** released units across **${v3.supporting.releasedDistinctCells}/${v3.supporting.cellUniverse}** cells (${v3.supporting.percentCellsReleased}%), **${v3.supporting.withheldUnits}** withheld unit (\`P2:loc_ton:dien_trach:1\`).
- **Runtime Authority & Witnessed Serving:**
  - \`V3_DOMAIN_AUTHORITY_BASE = ${rt.v3DomainAuthorityBaseV1}\`, \`V3_DOMAIN_AUTHORITY_V2_BASE = ${rt.v3DomainAuthorityBaseV2}\` (\`${rt.activeDecisionCount}\` active decisions; supporting active keys: \`SUP-EX1\`, \`SUP-ZONE\`, \`SUP-SOLO\`; \`6\` supporting keys strictly \`INERT\`).
  - **${rt.runtimeAuthorizedUnits}/${v3.releasedTotal}** released V3 units runtime-authorized (\`V3_COMMITTED_UNSERVED = []\`).
  - Witnessed real-chart serving on \`289fc22d\`: **${rt.witnessedServingOn289fc22d.servedUnits}** served + **${rt.witnessedServingOn289fc22d.contractHeldNotEvaluableUnits}** contract-held \`not_evaluable\` (\`M3:menh:that_sat:02\` \`CONTESTED\`, \`M3:menh:thai_duong:02a\` \`UNRESOLVED\`, \`P2:vu_khuc:tat_ach:1\` \`OVERLAY_PENDING_QBR01A\`), **0/11** \`WITHHELD\` served, and **${rt.witnessedServingOn289fc22d.supportingUnitsServed}** supporting units served across **${rt.witnessedServingOn289fc22d.supportingDistinctCellsServed}** distinct cells.
- **Supporting-Star Candidate Pipeline Denominator (\`${pipe.totalDisjointPipelineCells}/${pipe.matrixUniverse}\`):**
  - Exact disjoint union: **${pipe.baseline178Cells}** baseline (\`${pipe.baselineBreakdown.releasedOnMain}\` released + \`${pipe.baselineBreakdown.anti2PreparedInertCells}\` Anti-2 prepared + \`${pipe.baselineBreakdown.anti3Q1Q4InertCells}\` Anti-3 \`Q1–Q4\`) + **${pipe.wave12Cells}** Wave 12 (\`#908\`, \`R1A:10 + R1B:10 + R1C:18\`) + **${pipe.wave13Cells}** Wave 13 (\`#911/#912/#914\`, \`R2A:7 + R2B:5 + R2C:6 + R2D:7\`) = **${pipe.totalDisjointPipelineCells}/${pipe.matrixUniverse}** distinct cells (**${pipe.pipelineBreakdown.releasedCells}** RELEASED + **${pipe.pipelineBreakdown.inertOrWithheldCells}** INERT/WITHHELD).
  - Disjointness verified across all **${pipe.disjointnessProof.pairwisePairsChecked}** pairs of the 9 disjoint buckets (\`baseline178\`, \`R1A..R1C\`, \`R2A..R2D\`, \`barred43\`): **\`${pipe.disjointnessProof.pairwiseTotalOverlapCells}\` overlaps**.
  - Partition completeness: \`${pipe.totalDisjointPipelineCells} pipeline + ${pipe.barredQuarantinedUnreachableCells} barred/quarantined/unreachable + ${pipe.remainingUnauthoredEligibleCells} remaining unauthored eligible = ${pipe.matrixUniverse}\`.
- **Wave 13 \`OD-SUP-TIER1-01\` Governance State:** \`${cov.wave13GovernanceArtifacts.carbonDecisionReview.status}\` (\`ownerAuthorized: ${cov.wave13GovernanceArtifacts.carbonDecisionReview.ownerAuthorized}\`, Carbon High advisory verdict: \`${cov.wave13GovernanceArtifacts.carbonDecisionReview.recommendation}\`).

| Batch | Wave | PR | Cells | Governance Lock | \`packageSha256\` (12) |
| :--- | :--- | :--- | ---: | :--- | :--- |
${batchRows}

## 3. Executed QA Evidence on \`origin/main\` \`289fc22d\`

| Check ID | Result | Counts | Summary |
| :--- | :--- | :--- | :--- |
${qaRows}

### Explicit Non-Run Scope
- **Docker / Deployment:** **\`NOT_RUN — Docker DEFERRED\`** (Owner directive 2026-11-02; \`deploy/backend.Dockerfile\` remains untouched).
- **Full-Repo Suites / Frontend / E2E / Hosted CI:** **\`NOT_RUN\`** — full \`runTests.mjs all\`, frontend Vitest, browser E2E, unrelated numerology suites, and hosted CI were not executed and are **not** claimed PASS.

## 4. Deterministic Verification

\`\`\`bash
node docs/engineering/release-preparation/wave14-qa-and-merge-audit/build-and-verify.mjs --check
node --test backend/test/wave14MergeAuditAndDocs.test.mjs
node scripts/check-doc-links.mjs
\`\`\`
`;
}

function main() {
  const args = new Set(process.argv.slice(2));
  const doWrite = args.has('--write');
  const doCheck = args.has('--check');
  if (!doWrite && !doCheck) {
    console.error('Usage: node build-and-verify.mjs [--write | --check]');
    process.exit(2);
  }

  const { auditDoc, files } = buildWave14MergeAndCoverageAudit(DEFAULT_REPO_ROOT);

  if (doWrite) {
    fs.mkdirSync(path.join(DEFAULT_REPO_ROOT, AUDIT_DIR_REL), { recursive: true });
    for (const [relPath, content] of Object.entries(files)) {
      fs.writeFileSync(path.join(DEFAULT_REPO_ROOT, relPath), content, 'utf8');
    }
    const selfLf = lf(fs.readFileSync(__filename, 'utf8'));
    fs.writeFileSync(__filename, selfLf, 'utf8');
    console.log(
      `WROTE Wave 14 merge & coverage audit (sha=${AUDITED_MAIN_SHA.slice(0, 8)}, pipeline=${auditDoc.liveCoverageAndPipeline.supportingCandidatePipeline.totalDisjointPipelineCells}/948, packageSha256=${auditDoc.packageSha256})`,
    );
  }

  if (doCheck) {
    for (const [relPath, expected] of Object.entries(files)) {
      const abs = path.join(DEFAULT_REPO_ROOT, relPath);
      const raw = fs.readFileSync(abs);
      assertCondition(!raw.includes(0x0d), `CRLF found in ${relPath}`);
      assertCondition(raw.toString('utf8') === expected, `Deterministic mismatch in ${relPath}`);
    }
    const selfRaw = fs.readFileSync(__filename);
    assertCondition(!selfRaw.includes(0x0d), `CRLF found in ${path.relative(DEFAULT_REPO_ROOT, __filename)}`);
    console.log(
      `PASS Wave 14 merge & coverage audit check (sha=${AUDITED_MAIN_SHA.slice(0, 8)}, #909_lost_bytes=0, pipeline=241/948, overlaps=0, packageSha256=${auditDoc.packageSha256.slice(0, 12)})`,
    );
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
