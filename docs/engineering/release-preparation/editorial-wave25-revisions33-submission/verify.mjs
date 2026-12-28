#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 1 Wave 25 (Workstreams A01-A10):
 *   - `revisions33-submission-manifest.v1.json`
 *   - `README.md`
 *
 * Verifies LF endings, zero local path leaks, markdown links, canonical `packageSha256`,
 * strict INERT/WITHHELD/AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW locks, exact parity
 * with Wave 23 (#991, `d20a3a46...`), `REVISIONS-32` non-collision (`M3:menh:that_sat:19`),
 * zero committed candidate reviews or V3-QA-11..26 reports, zero released mutations (`237/248`),
 * and exact reproduction of main (41) vs PR #968 (16) trine-disclosure lint counts.
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { canonicalJson, RELEASE_POLICY } from '../../../../backend/src/knowledge/stars/starContent.js';
import { readV3Inputs, readV3Text, V3_LIBRARY } from '../../../../backend/scripts/buildV3Release.mjs';
import {
  digestOf,
  recordOf,
  rightsWordingIn,
  validPublicContent,
  validPublicEditorial,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { trineDisclosureOf } from '../../../../backend/test/v3TrineDisclosure.test.mjs';
import { qaFindingReportPath, RECORDED_V3_QA_FINDINGS } from '../../../../backend/src/knowledge/v3Release/v3Revisions.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';
import {
  PACKAGE_JSON_PATH as WAVE23_PACKAGE_PATH,
  mainTrineDisclosureOf,
  pr968TrineDisclosureOf,
  trineFindingsWith,
} from '../editorial-wave23-trine-disclosure-remediation/verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const MANIFEST_PATH = path.join(PKG_DIR, 'revisions33-submission-manifest.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/anti1Wave25Revisions33Submission.test.mjs');
export const WAVE23_EXPECTED_SHA256 = 'd20a3a4677023bcb9187ca34de88b5554174685982102b73ae73de8114c376f7';

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

function assertLfAndPathHygiene(filePath, { checkPaths = true } = {}) {
  const raw = fs.readFileSync(filePath);
  const rel = path.relative(REPO_ROOT, filePath).replaceAll('\\', '/');
  assertCondition(!raw.includes(0x0d), `CRLF found in ${rel}`);
  assertCondition(raw.at(-1) === 0x0a, `Missing trailing LF in ${rel}`);
  assertCondition(raw.at(-2) !== 0x0a, `Extra trailing blank line in ${rel}`);
  if (checkPaths) {
    const txt = raw.toString('utf8');
    assertCondition(
      !/(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/]Users[\\/]/.test(txt),
      `Local path leak detected in ${rel}`,
    );
  }
}

function scanKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    assertCondition(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    scanKeys(v, `${prefix}.${k}`);
  }
}

export function verifyWave25Revisions33Submission() {
  assertLfAndPathHygiene(__filename);
  assertLfAndPathHygiene(MANIFEST_PATH);
  assertLfAndPathHygiene(README_PATH);
  if (fs.existsSync(TEST_PATH)) {
    assertLfAndPathHygiene(TEST_PATH);
  }

  const broken = checkMarkdownFile(README_PATH, REPO_ROOT);
  assertCondition(broken.length === 0, `Broken markdown links in README.md: ${JSON.stringify(broken)}`);

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const { packageSha256, ...rest } = manifest;
  assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, 'Missing manifest packageSha256');
  assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), 'Manifest packageSha256 mismatch');
  scanKeys(manifest);

  // Strict governance locks
  assertCondition(manifest.status === 'INERT', 'manifest.status must be INERT');
  assertCondition(manifest.publication === 'WITHHELD', 'manifest.publication must be WITHHELD');
  assertCondition(manifest.editorialRelease === 'WITHHELD', 'manifest.editorialRelease must be WITHHELD');
  assertCondition(manifest.registeredInV3Release === false, 'manifest.registeredInV3Release must be false');
  assertCondition(manifest.interpretationAllowed === false, 'manifest.interpretationAllowed must be false');
  assertCondition(manifest.publicExposure === false, 'manifest.publicExposure must be false');
  assertCondition(manifest.promotedToCatalog === false, 'manifest.promotedToCatalog must be false');
  assertCondition(manifest.runtimeActivated === false, 'manifest.runtimeActivated must be false');
  assertCondition(manifest.ownerAuthorized === false, 'manifest.ownerAuthorized must be false');
  assertCondition(manifest.releaseAuthorized === false, 'manifest.releaseAuthorized must be false');
  assertCondition(manifest.isPermissionToPublish === false, 'manifest.isPermissionToPublish must be false');
  assertCondition(manifest.claimedReleasedDelta === 0, 'manifest.claimedReleasedDelta must be 0');
  assertCondition(manifest.sourceAuthentication === 'UNRESOLVED', 'manifest.sourceAuthentication must be UNRESOLVED');
  assertCondition(manifest.rights === 'UNRESOLVED', 'manifest.rights must be UNRESOLVED');
  assertCondition(manifest.expertVerified === false, 'manifest.expertVerified must be false');
  assertCondition(manifest.winnerProfileId === null, 'manifest.winnerProfileId must be null');
  assertCondition(manifest.decisionOutcome === 'AI_NO_DECISION', 'manifest.decisionOutcome must be AI_NO_DECISION');
  assertCondition(
    manifest.editorialReviewStatus === 'AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW',
    'manifest.editorialReviewStatus mismatch',
  );

  const readme = fs.readFileSync(README_PATH, 'utf8');
  assertCondition(readme.includes(packageSha256), 'README.md must pin manifest packageSha256');
  assertCondition(readme.includes(WAVE23_EXPECTED_SHA256), 'README.md must pin Wave 23 #991 packageSha256');

  // Verify exact parity with #991
  const w23 = JSON.parse(fs.readFileSync(WAVE23_PACKAGE_PATH, 'utf8'));
  assertCondition(w23.packageSha256 === WAVE23_EXPECTED_SHA256, 'Wave 23 packageSha256 mismatch');
  assertCondition(manifest.upstreamWave23Package.packageSha256 === WAVE23_EXPECTED_SHA256, 'Upstream Wave 23 pin mismatch');
  const payloadSha = sha256Lf(canonicalJson(w23.workstreamA07StagedRemediations.stagedRevisions33Payload));
  assertCondition(manifest.upstreamWave23Package.stagedRevisions33PayloadSha256 === payloadSha, 'stagedRevisions33PayloadSha256 mismatch');

  // Verify historical pre-submission snapshot (e02ca454) AND live post-REVISIONS-32..33 closure
  const HIST_BASE = 'e02ca4543637cc57758122b29a256523baffa1df';
  const gitShow = (rel) =>
    lf(
      execFileSync('git', ['show', `${HIST_BASE}:${rel}`], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
      }),
    );
  const gitListTree = (relDir) =>
    execFileSync('git', ['ls-tree', '--name-only', `${HIST_BASE}:${relDir}`], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    })
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .sort();

  const histRevFiles = gitListTree('docs/knowledge/releases/v3-interpretation-units/revisions');
  assertCondition(histRevFiles.length === 31, `Expected 31 historical revisions at ${HIST_BASE}, got ${histRevFiles.length}`);
  assertCondition(
    !histRevFiles.includes('REVISIONS-32.json') && !histRevFiles.includes('REVISIONS-33.json'),
    'Neither REVISIONS-32 nor REVISIONS-33 existed on pre-submission baseline',
  );
  const liveRevisionsDir = path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions');
  const liveRevFiles = fs.readdirSync(liveRevisionsDir).sort();
  assertCondition(
    liveRevFiles.length >= 42 && liveRevFiles.includes('REVISIONS-32.json') && liveRevFiles.includes('REVISIONS-33.json') && liveRevFiles.includes('REVISIONS-34.json') && liveRevFiles.includes('REVISIONS-35.json') && liveRevFiles.includes('REVISIONS-42.json'),
    `Expected >= 42 committed revisions on live HEAD, got ${liveRevFiles.length}`,
  );
  assertCondition(manifest.revisionReservation.reservedForThatSat19 === 'REVISIONS-32', 'REVISIONS-32 reservation missing');
  assertCondition(manifest.revisionReservation.reservedUnitId === 'M3:menh:that_sat:19', 'REVISIONS-32 unit mismatch');
  const r32Cand = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, manifest.revisionReservation.reservedPackageRef), 'utf8'));
  assertCondition(
    r32Cand.revisions32FilePayload?.revisions?.[0]?.starId === manifest.revisionReservation.reservedStarId,
    'REVISIONS-32 candidate starId mismatch',
  );
  for (const f of liveRevFiles.filter((name) => /^REVISIONS-(3[2-9]|[4-9]\d+)\.json$/.test(name))) {
    const revTxt = fs.readFileSync(path.join(liveRevisionsDir, f), 'utf8');
    assertCondition(!revTxt.includes(manifest.revisionReservation.reservedStarId), `M3:menh:that_sat:19 must remain unstaged in ${f}`);
  }

  // Verify historical baseline v3-release & inputs (for exact manifest lint/approval provenance) AND live v3-release closure
  const artifact = JSON.parse(gitShow('backend/src/knowledge/v3Release/v3-release.v1.json'));
  const releasedCount = artifact.candidates.filter((c) => c.publication === 'released').length;
  const withheldCount = artifact.candidates.filter((c) => c.publication !== 'released').length;
  assertCondition(artifact.candidates.length === 248 && releasedCount === 237 && withheldCount === 11, 'v3-release 237/248 baseline changed');

  const histRevisionsObj = Object.fromEntries(
    histRevFiles.map((f) => [f, gitShow(`docs/knowledge/releases/v3-interpretation-units/revisions/${f}`)]),
  );
  const histReports = {};
  for (const dirRel of [
    'docs/knowledge/releases/v3-interpretation-units/ai-reviews',
    'docs/knowledge/releases/v3-interpretation-units/qa-findings',
  ]) {
    for (const f of gitListTree(dirRel)) {
      if (f.endsWith('.json')) histReports[`${dirRel}/${f}`] = gitShow(`${dirRel}/${f}`);
    }
  }
  const histQaReportPaths = new Set(Object.keys(histReports));
  const histV3RevisionsSrc = gitShow('backend/src/knowledge/v3Release/v3Revisions.js');
  const histAiLedger = gitShow('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
  const inputs = readV3Inputs(V3_LIBRARY, REPO_ROOT + path.sep, {
    read: (p) => (p === V3_LIBRARY.paths.aiLedger ? histAiLedger : readV3Text(REPO_ROOT, p)),
    revisions: histRevisionsObj,
    reports: histReports,
  });
  assertCondition(!inputs.revisionProblem, `historical readV3Inputs revisionProblem: ${inputs.revisionProblem}`);
  const packet = JSON.parse(inputs.packet);
  const byStar = new Map(packet.records.map((r) => [r.starId, r]));

  // Live HEAD closure verification (0 hard failures, 0 new offenders under PR #968 lint)
  const liveArtifact = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));
  const liveBaseline = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'backend/test/fixtures/v3TrineDisclosureBaseline.json'), 'utf8'));
  const liveReleasedIds = new Set(
    liveArtifact.candidates.filter((c) => c.publication === 'released').map((c) => c.candidateId),
  );
  const liveCandidateIds = new Set(liveArtifact.candidates.map((c) => c.candidateId));
  const liveBaselineWithheldIds = new Set(
    liveBaseline.unitIds.map((uid) => `v3u-${Buffer.from(uid, 'utf8').toString('base64url')}`),
  );
  assertCondition(
    Array.isArray(liveArtifact.candidates)
      && liveArtifact.candidates.length >= 1162
      && liveReleasedIds.size >= 1151
      && artifact.candidates.every((c) => liveCandidateIds.has(c.candidateId))
      && artifact.candidates
        .filter((c) => c.publication === 'released' && !liveBaselineWithheldIds.has(c.candidateId))
        .every((c) => liveReleasedIds.has(c.candidateId)),
    'Live v3-release must monotonically preserve >= 1151/1162 released baseline',
  );
  const liveInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT + path.sep);
  assertCondition(!liveInputs.revisionProblem, `live readV3Inputs revisionProblem: ${liveInputs.revisionProblem}`);
  const liveByStar = new Map(JSON.parse(liveInputs.packet).records.map((r) => [r.starId, r]));
  const liveCandidates = liveArtifact.candidates.map((c) => liveByStar.get(c.candidateId));
  const livePrF = trineFindingsWith(liveCandidates, liveBaseline.unitIds, trineDisclosureOf);
  assertCondition(livePrF.hard.length === 0 && livePrF.newOffenders.length === 0, 'Live PR #968 trine lint must yield 0 hard + 0 new');
  const candidates = artifact.candidates.map((c) => byStar.get(c.candidateId));
  const baseline = JSON.parse(gitShow('backend/test/fixtures/v3TrineDisclosureBaseline.json'));
  assertCondition(baseline.unitIds.length === 75, 'historical v3TrineDisclosureBaseline.json at HIST_BASE must have 75 entries');

  const mainF = trineFindingsWith(candidates, baseline.unitIds, mainTrineDisclosureOf);
  const prF = trineFindingsWith(candidates, baseline.unitIds, pr968TrineDisclosureOf);
  assertCondition(mainF.hard.length === 14 && mainF.newOffenders.length === 27, 'Origin/main lint must yield 14 hard + 27 new = 41');
  assertCondition(prF.hard.length === 12 && prF.newOffenders.length === 4, 'PR #968 lint must yield 12 hard + 4 new = 16');
  const clearedFalsePositivesCount = (mainF.hard.length - prF.hard.length) + (mainF.newOffenders.length - prF.newOffenders.length);
  assertCondition(clearedFalsePositivesCount === 25, `Expected 25 cleared false positives, got ${clearedFalsePositivesCount}`);

  const lc = manifest.pr968Forensics?.lintCounts;
  assertCondition(
    lc
    && lc.originMainHardFailures === mainF.hard.length
    && lc.originMainNewOffenders === mainF.newOffenders.length
    && lc.originMainRawNonBaselineFailures === mainF.hard.length + mainF.newOffenders.length
    && lc.clearedFalsePositivesCount === clearedFalsePositivesCount
    && lc.genuineHardFailuresCount === prF.hard.length
    && lc.genuineNewOffendersCount === prF.newOffenders.length
    && lc.genuineDefectsCount === prF.hard.length + prF.newOffenders.length
    && lc.grandfatheredBaselineCount === baseline.unitIds.length,
    'manifest.pr968Forensics.lintCounts mismatch against live lint evaluation',
  );
  const v3Base = manifest.editorialGovernance?.v3ReleaseBaseline;
  assertCondition(
    v3Base
    && v3Base.totalCandidates === artifact.candidates.length
    && v3Base.releasedCount === releasedCount
    && v3Base.withheldCount === withheldCount,
    'manifest.editorialGovernance.v3ReleaseBaseline mismatch against live v3-release.v1.json',
  );

  const ledger = JSON.parse(inputs.aiLedger);
  const ledgerByStar = new Map(ledger.entries.map((e) => [e.starId, e]));
  const aiReviewers = JSON.parse(inputs.aiReviewers);
  const carbonHigh = aiReviewers.profiles.find((p) => p.profileId === 'carbon-high-editorial');
  assertCondition(
    carbonHigh && carbonHigh.model === 'gemini-4-carbon-high' && carbonHigh.provider === 'google' && carbonHigh.tier === 'default',
    'carbon-high-editorial profile must be registered in ai-reviewers.json',
  );

  const w23Records = w23.workstreamA07StagedRemediations.records;
  assertCondition(manifest.units.length === 16 && w23Records.length === 16, 'Expected 16 units');
  let hardCount = 0;
  let newCount = 0;
  let existingCandidateReviewsOnMain = 0;
  let existingV3Qa11To26ReportsOnMain = 0;

  for (let i = 0; i < 16; i += 1) {
    const unit = manifest.units[i];
    const w23Rec = w23Records[i];
    const rev = w23Rec.stagedRevisionCandidate;
    assertCondition(unit.stagedId === w23Rec.stagedId, `stagedId mismatch at ${i}`);
    assertCondition(unit.qaFindingId === `V3-QA-${11 + i}` && unit.qaFindingId === w23Rec.stagedQaFindingId, `qaFindingId mismatch at ${i}`);
    assertCondition(!histV3RevisionsSrc.includes(`'${unit.qaFindingId}'`), `${unit.qaFindingId} unexpectedly committed in historical v3Revisions.js`);
    assertCondition(Object.hasOwn(RECORDED_V3_QA_FINDINGS, unit.qaFindingId), `${unit.qaFindingId} must be registered in live v3Revisions.js`);
    const qaRel = qaFindingReportPath(unit.starId, unit.predecessorDigest);
    if (histQaReportPaths.has(qaRel)) existingV3Qa11To26ReportsOnMain += 1;
    assertCondition(!histQaReportPaths.has(qaRel) && unit.qaFindingReportExistsOnMain === false, `${unit.unitId} QA finding file unexpectedly existed on baseline`);
    assertCondition(fs.existsSync(path.join(REPO_ROOT, qaRel)), `${unit.unitId} QA finding file must exist on live HEAD`);
    assertCondition(unit.targetRevisionFile === 'REVISIONS-33.json', `${unit.unitId} targetRevisionFile must be REVISIONS-33.json`);
    assertCondition(unit.unitId === w23Rec.unitId && unit.starId === w23Rec.candidateId, `${unit.unitId} identity mismatch`);
    assertCondition(unit.starId !== manifest.revisionReservation.reservedStarId, `${unit.unitId} collides with REVISIONS-32`);
    assertCondition(unit.status === 'INERT' && unit.publication === 'WITHHELD', `${unit.unitId} must be INERT/WITHHELD`);
    assertCondition(unit.editorialReviewStatus === 'AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW', `${unit.unitId} review status mismatch`);
    assertCondition(unit.predecessorDigest === w23Rec.currentContentDigest, `${unit.unitId} predecessorDigest mismatch`);
    assertCondition(unit.candidateContentDigest === w23Rec.candidateVerification.candidateContentDigest, `${unit.unitId} candidateContentDigest mismatch`);
    assertCondition(unit.candidateEditorialVersion === w23Rec.candidateVerification.candidateEditorialVersion, `${unit.unitId} candidateEditorialVersion mismatch`);
    assertCondition(unit.sourceRevision === w23Rec.candidateVerification.candidateSourceRevision, `${unit.unitId} sourceRevision mismatch`);
    assertCondition(JSON.stringify(unit.sentenceMap) === JSON.stringify(rev.sentenceMap), `${unit.unitId} sentenceMap mismatch`);

    const expectedSourceIds = [...new Set(rev.sentenceMap.flatMap((m) => m.sourceIds))].sort();
    assertCondition(JSON.stringify(unit.sourceIds) === JSON.stringify(expectedSourceIds), `${unit.unitId} sourceIds mismatch`);
    for (const m of unit.sentenceMap) {
      assertCondition(m.sha256 === digestOf(rev.editorial[m.field]), `${unit.unitId} sentenceMap sha mismatch on ${m.field}`);
    }

    if (unit.defectClass === 'HARD_FAILURE') hardCount += 1;
    else if (unit.defectClass === 'NEW_OFFENDER') newCount += 1;
    else throw new Error(`Unexpected defectClass ${unit.defectClass}`);

    const le = ledgerByStar.get(unit.starId);
    assertCondition(le && le.contentDigest === unit.predecessorDigest, `${unit.unitId} ledger base digest mismatch`);
    const latest = le.aiVerification.at(-1);
    assertCondition(latest.decision === 'approved' && latest.model === 'gemini-4-carbon-high', `${unit.unitId} predecessor approval mismatch`);
    const pa = unit.predecessorApproval;
    assertCondition(
      pa
      && pa.decision === latest.decision
      && pa.profileId === latest.profileId
      && pa.model === latest.model
      && pa.rubricVersion === latest.rubricVersion
      && pa.reviewedAt === latest.reviewedAt
      && pa.reviewedDigest === latest.reviewedDigest
      && pa.reportPath === latest.reportPath
      && pa.reportSha256 === latest.reportSha256,
      `${unit.unitId} predecessorApproval mismatch against ledger`,
    );
    assertCondition(
      !le.aiVerification.some((d) => d.reviewedDigest === unit.candidateContentDigest),
      `${unit.unitId} candidate digest unexpectedly decided in ledger`,
    );
    const candReviewRel = `docs/knowledge/releases/v3-interpretation-units/ai-reviews/${unit.starId}-${unit.candidateContentDigest.slice(0, 12)}.json`;
    if (histQaReportPaths.has(candReviewRel)) existingCandidateReviewsOnMain += 1;
    assertCondition(!histQaReportPaths.has(candReviewRel) && unit.candidateReviewReportExistsOnMain === false, `${unit.unitId} candidate review file unexpectedly existed on baseline`);

    const baseRec = byStar.get(unit.starId);
    const candRec = recordOf(baseRec.definition, {
      candidateVersion: `${baseRec.editorialDefinition.candidateVersion}+r${rev.revision}`,
      editorial: rev.editorial,
      sentenceMap: rev.sentenceMap,
      revision: { revision: rev.revision, baseDigest: rev.baseDigest, motivatedBy: rev.motivatedBy, rationale: rev.rationale },
      ...(baseRec.editorialDefinition.servedUnder ? { servedUnder: baseRec.editorialDefinition.servedUnder } : {}),
    });
    assertCondition(candRec.contentDigest === unit.candidateContentDigest, `${unit.unitId} re-derived digest mismatch`);
    assertCondition(candRec.sourceRevision === baseRec.sourceRevision, `${unit.unitId} sourceRevision mutated`);
    assertCondition(validPublicEditorial(rev.editorial) && validPublicContent(candRec.publicContent, unit.unitId) && !rightsWordingIn(candRec.publicContent), `${unit.unitId} content check failed`);
    const prUnit = trineFindingsWith([candRec], [], pr968TrineDisclosureOf);
    assertCondition(prUnit.hard.length === 0 && prUnit.newOffenders.length === 0, `${unit.unitId} failed PR #968 trine lint`);
  }

  assertCondition(hardCount === 12 && newCount === 4, `Expected 12 hard + 4 new, got ${hardCount} + ${newCount}`);
  assertCondition(manifest.editorialGovernance.policyId === RELEASE_POLICY, 'Policy mismatch');

  return {
    ok: true,
    packageSha256,
    wave23PackageSha256: WAVE23_EXPECTED_SHA256,
    stagedRevisions33PayloadSha256: payloadSha,
    unitsCount: manifest.units.length,
    hardFailuresCount: hardCount,
    newOffendersCount: newCount,
    clearedFalsePositivesCount,
    committedBaselineCount: baseline.unitIds.length,
    v3ReleasedCount: releasedCount,
    v3TotalCount: artifact.candidates.length,
    existingCandidateReviewsOnMain,
    existingV3Qa11To26ReportsOnMain,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (!args.includes('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const summary = verifyWave25Revisions33Submission();
  console.log(JSON.stringify(summary, null, 2));
}
