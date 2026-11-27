#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 24 Workstreams E & F:
 *   - `wave24-archives-and-reconciliation.v1.json`
 *   - `EDITION_LINEAGE_AND_PALEOGRAPHY_AUDIT.md`
 *   - `WAVE24_FINAL_RECONCILIATION.md`
 *   - `README.md`
 *   - `backend/test/anti2Wave24ArchivesAndReconciliation.test.mjs`
 *   - `docs/engineering/TEST_FIXTURES.md` (5 Wave 24 test classifications)
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PACKAGE_JSON_PATH = path.join(PKG_DIR, 'wave24-archives-and-reconciliation.v1.json');
export const AUDIT_MD_PATH = path.join(PKG_DIR, 'EDITION_LINEAGE_AND_PALEOGRAPHY_AUDIT.md');
export const RECON_MD_PATH = path.join(PKG_DIR, 'WAVE24_FINAL_RECONCILIATION.md');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/anti2Wave24ArchivesAndReconciliation.test.mjs');
export const TEST_FIXTURES_PATH = path.join(REPO_ROOT, 'docs/engineering/TEST_FIXTURES.md');

export const ALLOWED_OWNED_PATHS = new Set([
  'docs/engineering/release-preparation/archives-wave24-editions-and-reconciliation/wave24-archives-and-reconciliation.v1.json',
  'docs/engineering/release-preparation/archives-wave24-editions-and-reconciliation/EDITION_LINEAGE_AND_PALEOGRAPHY_AUDIT.md',
  'docs/engineering/release-preparation/archives-wave24-editions-and-reconciliation/WAVE24_FINAL_RECONCILIATION.md',
  'docs/engineering/release-preparation/archives-wave24-editions-and-reconciliation/README.md',
  'docs/engineering/release-preparation/archives-wave24-editions-and-reconciliation/verify.mjs',
  'backend/test/anti2Wave24ArchivesAndReconciliation.test.mjs',
  'docs/engineering/TEST_FIXTURES.md',
]);

const WAVE24_TEST_FILENAMES = [
  'anti2Wave24AdvancedEvidence.test.mjs',
  'anti2Wave24ArchivesAndReconciliation.test.mjs',
  'anti2Wave24Editorial75Remediation.test.mjs',
  'anti2Wave24SupportingQuality.test.mjs',
  'anti2Wave24Tier1AndDecisions.test.mjs',
];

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

function assertGovernanceLocks(obj, label) {
  assertCondition(obj?.status === 'INERT', `${label} status must be INERT`);
  assertCondition(obj?.publication === 'WITHHELD', `${label} publication must be WITHHELD`);
  assertCondition(obj?.editorialRelease === 'WITHHELD', `${label} editorialRelease must be WITHHELD`);
  assertCondition(obj?.registeredInV3Release === false, `${label} registeredInV3Release must be false`);
  assertCondition(obj?.interpretationAllowed === false, `${label} interpretationAllowed must be false`);
  assertCondition(obj?.publicExposure === false, `${label} publicExposure must be false`);
  assertCondition(obj?.promotedToCatalog === false, `${label} promotedToCatalog must be false`);
  assertCondition(obj?.runtimeActivated === false, `${label} runtimeActivated must be false`);
  assertCondition(obj?.ownerAuthorized === false, `${label} ownerAuthorized must be false`);
  assertCondition(obj?.releaseAuthorized === false, `${label} releaseAuthorized must be false`);
  assertCondition(obj?.isPermissionToPublish === false, `${label} isPermissionToPublish must be false`);
  assertCondition(obj?.claimedReleasedDelta === 0, `${label} claimedReleasedDelta must be 0`);
  assertCondition(obj?.sourceAuthentication === 'UNRESOLVED', `${label} sourceAuthentication must be UNRESOLVED`);
  assertCondition(obj?.rights === 'UNRESOLVED', `${label} rights must be UNRESOLVED`);
  assertCondition(obj?.expertVerified === false, `${label} expertVerified must be false`);
  assertCondition(obj?.winnerProfileId === null, `${label} winnerProfileId must be null`);
  assertCondition(obj?.decisionOutcome === 'AI_NO_DECISION', `${label} decisionOutcome must be AI_NO_DECISION`);
  assertCondition(obj?.definiteFutureEventPredictionsAllowed === false, `${label} definiteFutureEventPredictionsAllowed must be false`);
  assertCondition(obj?.scoring === 'NONE', `${label} scoring must be NONE`);
  assertCondition(obj?.netting === false, `${label} netting must be false`);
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

function verifyProofReceipt(obj, label) {
  const clone = structuredClone(obj);
  const recorded = clone.proofReceiptSha256;
  assertCondition(typeof recorded === 'string' && /^[0-9a-f]{64}$/.test(recorded), `${label} missing proofReceiptSha256`);
  delete clone.proofReceiptSha256;
  assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `${label} proofReceiptSha256 mismatch`);
}

function checkOwnedGitScopeNulDelimited() {
  const isPathAllowed = (rel) => {
    const clean = rel.replace(/\\/g, '/').replace(/\/+$/, '');
    if (!clean) return true;
    return ALLOWED_OWNED_PATHS.has(clean);
  };

  try {
    execFileSync('git', ['rev-parse', '--verify', 'origin/main'], { cwd: REPO_ROOT, stdio: 'ignore' });
    const diffBuf = execFileSync('git', ['diff', '-z', '--name-only', 'origin/main...HEAD'], { cwd: REPO_ROOT });
    for (const entry of diffBuf.toString('utf8').split('\0')) {
      if (!entry) continue;
      assertCondition(isPathAllowed(entry), `Unexpected committed path outside Wave 24 WS-E/F scope: ${entry}`);
    }
  } catch (err) {
    if (String(err.message || '').startsWith('Unexpected committed path')) throw err;
  }

  const statusBuf = execFileSync('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all'], { cwd: REPO_ROOT });
  const parts = statusBuf.toString('utf8').split('\0');
  for (let i = 0; i < parts.length; i += 1) {
    const rec = parts[i];
    if (!rec) continue;
    const statusCode = rec.slice(0, 2);
    const filePath = rec.slice(3);
    assertCondition(isPathAllowed(filePath), `Unexpected working-tree path outside Wave 24 WS-E/F scope: ${filePath}`);
    if (statusCode.includes('R') || statusCode.includes('C')) {
      i += 1;
      if (parts[i]) {
        assertCondition(isPathAllowed(parts[i]), `Unexpected rename/copy path outside Wave 24 WS-E/F scope: ${parts[i]}`);
      }
    }
  }
}

export function verifyWave24ArchivesAndReconciliation() {
  checkOwnedGitScopeNulDelimited();

  const ownedFiles = [__filename, PACKAGE_JSON_PATH, AUDIT_MD_PATH, RECON_MD_PATH, README_PATH, TEST_PATH];
  for (const fp of ownedFiles) {
    const raw = fs.readFileSync(fp);
    assertCondition(!raw.includes(0x0d), `CRLF found in ${path.relative(REPO_ROOT, fp)}`);
    assertCondition(raw.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, fp)}`);
    assertCondition(raw.at(-2) !== 0x0a, `Extra trailing blank line in ${path.relative(REPO_ROOT, fp)}`);
    if (fp !== __filename) {
      const txt = raw.toString('utf8');
      assertCondition(
        !/(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/]Users[\\/]/.test(txt),
        `Absolute local path leaked in ${path.relative(REPO_ROOT, fp)}`,
      );
    }
  }

  for (const mdPath of [AUDIT_MD_PATH, RECON_MD_PATH, README_PATH]) {
    const broken = checkMarkdownFile(mdPath, REPO_ROOT);
    assertCondition(broken.length === 0, `Broken markdown links in ${path.basename(mdPath)}: ${JSON.stringify(broken)}`);
  }

  const jsonRaw = fs.readFileSync(PACKAGE_JSON_PATH, 'utf8');
  assertCondition(jsonRaw.split('\n').length - 1 < 5000, 'wave24-archives-and-reconciliation.v1.json must stay under 5000 lines');
  const doc = JSON.parse(jsonRaw);
  const { packageSha256, ...rest } = doc;
  assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, 'Missing packageSha256');
  assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), 'packageSha256 mismatch');

  scanKeys(doc);
  assertGovernanceLocks(doc, 'root');
  assertGovernanceLocks(doc.governance, 'root.governance');
  assertCondition(JSON.stringify(doc.workstreamsCompleted) === JSON.stringify(['E', 'F']), 'Expected workstreamsCompleted ["E", "F"]');
  assertCondition(JSON.stringify(doc.workstreamsPending) === JSON.stringify([]), 'Expected workstreamsPending []');
  assertCondition(doc.workstreamFReconciliation !== null, 'workstreamFReconciliation must be attached');

  // Verify pinned upstream anchors
  assertCondition(Array.isArray(doc.pinnedUpstreamAnchors) && doc.pinnedUpstreamAnchors.length === 17, 'Expected 17 pinnedUpstreamAnchors');
  for (const anchor of doc.pinnedUpstreamAnchors) {
    const abs = path.join(REPO_ROOT, anchor.path);
    assertCondition(fs.existsSync(abs), `Missing pinned anchor ${anchor.path}`);
    const actualSha = sha256Lf(fs.readFileSync(abs, 'utf8'));
    assertCondition(actualSha === anchor.lfSha256, `Pinned anchor SHA mismatch for ${anchor.path}`);
  }

  // Workstream E checks (E01-E10)
  const wsE = doc.workstreamE;
  assertGovernanceLocks(wsE.governanceLocks, 'workstreamE.governanceLocks');
  verifyProofReceipt(wsE, 'workstreamE');

  const e01 = wsE.e01EditionAccessTriage;
  verifyProofReceipt(e01, 'e01EditionAccessTriage');
  assertCondition(e01.counts.independentWitnessEntries === 13, 'Expected 13 independent witnesses in E01');
  assertCondition(e01.counts.derivativeReproductionEntries === 8, 'Expected 8 derivative reproductions in E01');
  assertCondition(e01.rankedWitnessRegistry.length === 21, 'Expected 21 triaged entries in E01');
  for (const row of e01.rankedWitnessRegistry) {
    assertCondition(row.catalogDiscoveryStatus === 'CATALOG_DISCOVERED', `${row.bibliographicId} must be CATALOG_DISCOVERED`);
    assertCondition(row.sourceAuthentication === 'UNRESOLVED' && row.rights === 'UNRESOLVED', `${row.bibliographicId} auth/rights must be UNRESOLVED`);
  }

  const e02 = wsE.e02ToE04IndependentEditionsProbing;
  verifyProofReceipt(e02, 'e02ToE04IndependentEditionsProbing');
  assertCondition(e02.antiRescanAndAntiDoubleCountingPolicy.wave22AndWave23PlatesNotRescanned === 54, 'Expected 54 non-rescanned plates lock');
  assertCondition(e02.antiRescanAndAntiDoubleCountingPolicy.zeroPaywallOrCaptchaBypassAttempted === true, 'Expected zero bypass lock');
  assertCondition(e02.juan4Folios1To3HuntOutcome.recoveredInWave24 === false, 'Juan 4 ff. 1-3 must be unrecovered');

  const e05 = wsE.e05PaleographicEscalation;
  verifyProofReceipt(e05, 'e05PaleographicEscalation');
  assertCondition(e05.constitutionalGuard.aiVisualReadingIsNotHumanPaleographerAuthentication === true, 'Expected AI != human guard');
  assertCondition(e05.constitutionalGuard.expertVerified === false, 'E05 expertVerified must be false');
  assertCondition(e05.consumedDossiersCount === 10 && e05.dossierEscalationMatrix.length === 10, 'Expected all 10 PALEO-W23 dossiers in E05');

  const e06 = wsE.e06TrungChauLineage;
  verifyProofReceipt(e06, 'e06TrungChauLineage');
  assertCondition(e06.copyrightAndCitationBoundary.verbatimCopyrightedProseCount === 0, 'E06 must contain 0 verbatim copyrighted prose');
  assertCondition(e06.copyrightAndCitationBoundary.winnerProfileId === null, 'E06 winnerProfileId must be null');

  const e07 = wsE.e07ToE08BacPhaiAndKhamThienLineage;
  verifyProofReceipt(e07, 'e07ToE08BacPhaiAndKhamThienLineage');
  assertCondition(e07.mandatoryHistoricalNegativeGuard.attestedVsUnresolvedTuHoaPreserved.attestedCells === 21, 'Expected 21 attested Bac Phai cells');
  assertCondition(e07.mandatoryHistoricalNegativeGuard.attestedVsUnresolvedTuHoaPreserved.unresolvedOrGatedCells === 19, 'Expected 19 unresolved Bac Phai cells');
  assertCondition(e07.epistemicThreeWayClassification.length === 5, 'Expected 5 Bac Phai doctrine 3-way classifications');

  const e09 = wsE.e09ToE10RightsAndSelectiveClosure;
  verifyProofReceipt(e09, 'e09ToE10RightsAndSelectiveClosure');
  assertCondition(e09.barredAndQuarantinedPreservation.barredTanBienCount === 171, 'Expected 171 barred Tan Bien count');
  assertCondition(e09.barredAndQuarantinedPreservation.barredKvPoint2Count === 12, 'Expected 12 barred KV Pt 2 count');
  assertCondition(e09.barredAndQuarantinedPreservation.barredKvPoint4Count === 1, 'Expected 1 barred KV Pt 4 count');
  assertCondition(e09.barredAndQuarantinedPreservation.quarantinedCount === 8, 'Expected 8 quarantined count');
  assertCondition(e09.selectiveClosureAuditOfNoSourceAndLocatorOnly.didRerunPr993Full400Plus34Scan === false, 'Must not rerun PR #993 400+34 scan');
  assertCondition(e09.selectiveClosureAuditOfNoSourceAndLocatorOnly.reopenedLocatorOnlyCount === 0, 'Expected 0 reopened locator-only cells');
  assertCondition(e09.selectiveClosureAuditOfNoSourceAndLocatorOnly.reopenedNoSourceCount === 0, 'Expected 0 reopened NO_SOURCE cells');

  // Workstream F checks (F01-F06)
  const wsF = doc.workstreamFReconciliation;
  assertGovernanceLocks(wsF.governanceLocks, 'workstreamFReconciliation.governanceLocks');
  verifyProofReceipt(wsF, 'workstreamFReconciliation');
  for (const subKey of [
    'f01SourceAndDigestIntegrity',
    'f02CohortReviewAndPeerPrLedger',
    'f03Canonical948And168Accounting',
    'f04ShippingAndTestRegistryStatus',
    'f05Anti1AndAnti3HandoffIndex',
    'f06OwnerAndExternalBlockersAndNextTasks',
  ]) {
    verifyProofReceipt(wsF[subKey], `workstreamFReconciliation.${subKey}`);
  }

  // Verify exact peer PR metadata (#998, #997, #999, #1001)
  const prs = wsF.f02CohortReviewAndPeerPrLedger.peerPrs;
  assertCondition(Array.isArray(prs) && prs.length === 4, 'Expected 4 peer open PRs in F02');
  const prMap = Object.fromEntries(prs.map((p) => [p.prNumber, p]));
  assertCondition(prMap[998]?.packageSha256 === 'befa50a7c000d1bace487838874439dc6e76a2444604b78fdcf0bbff36eed2a7', 'PR #998 packageSha256 mismatch');
  assertCondition(prMap[998]?.headCommitSha === 'f05b5201248dae2d7917ac19a43c7d83aebe4899', 'PR #998 headCommitSha mismatch');
  assertCondition(prMap[997]?.packageSha256 === '0b50abb95717421488a0376f84a64bfe486e9ebe41b585f422dcd5a5537171e9', 'PR #997 packageSha256 mismatch');
  assertCondition(prMap[997]?.headCommitSha === 'c90bdc12852743171a4b696e52c77a1aa026e108', 'PR #997 headCommitSha mismatch');
  assertCondition(prMap[999]?.packageSha256 === '13f276f9f8cd5bc10d5dbb87c4d1f879f36ccb7d61f81c97d4678ce49ce0e47b', 'PR #999 packageSha256 mismatch');
  assertCondition(prMap[999]?.headCommitSha === '1b348174f763ea22cb63e65df191d2983303c182', 'PR #999 headCommitSha mismatch');
  assertCondition(prMap[1001]?.packageSha256 === 'd00c9191e8dd5ebb64a5e903f8b4f00790377d795bf5f09e6954d6f88a6bb17b', 'PR #1001 packageSha256 mismatch');
  assertCondition(prMap[1001]?.headCommitSha === '41d018dcacf4a23a27295bf0109b6f347d164b81', 'PR #1001 headCommitSha mismatch');
  for (const pr of prs) {
    assertCondition(!('phaseECommitSha' in pr) && !('b3ReviewerIter2CommitSha' in pr), `PR #${pr.prNumber} must use sessionId fields, not CommitSha`);
    assertCondition(typeof pr.phaseEVerifierSessionId === 'string' && /^[0-9a-f]{8}$/.test(pr.phaseEVerifierSessionId), `PR #${pr.prNumber} missing valid phaseEVerifierSessionId`);
    assertCondition(typeof pr.b3ReviewerIter2SessionId === 'string' && /^[0-9a-f]{8}$/.test(pr.b3ReviewerIter2SessionId), `PR #${pr.prNumber} missing valid b3ReviewerIter2SessionId`);
  }

  // Verify live 28f083d3 parity for F03
  const v3Raw = lf(fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));
  const v3 = JSON.parse(v3Raw);
  const released = v3.candidates.filter((c) => c.publication === 'released');
  const f03Live = wsF.f03Canonical948And168Accounting.liveReleasedTruthOn28f083d3;
  assertCondition(sha256Lf(v3Raw) === wsF.f01SourceAndDigestIntegrity.localAnchorChecks.v3ReleaseLfSha256, 'v3-release.v1.json SHA mismatch');
  assertCondition(released.length === f03Live.v3ReleasedUnits && released.length === 237, 'Expected 237 V3 released units');
  assertCondition(v3.candidates.length === f03Live.v3TotalRegistered && v3.candidates.length === 248, 'Expected 248 V3 registered units');
  const s948 = wsF.f03Canonical948And168Accounting.supporting948Partition;
  assertCondition(s948.historicalCumulativeDistinctResearchScope === 335, 'Expected 335 historical cumulative');
  assertCondition(s948.activeEligibleResearchScope === 334, 'Expected 334 active eligible');
  assertCondition(s948.zeroReintroductionOf339Confirmed === true, '339 must never be reintroduced');

  // Verify TEST_FIXTURES.md classifies all 5 Wave 24 test suites once (and not in Expert-verified golden case)
  const tfDoc = fs.readFileSync(TEST_FIXTURES_PATH, 'utf8');
  const goldenSection = tfDoc.split('## Expert-verified golden case')[1].split('## ')[0];
  assertCondition(!goldenSection.includes('.mjs'), 'Expert-verified golden case must contain no .mjs files');
  for (const name of WAVE24_TEST_FILENAMES) {
    assertCondition(tfDoc.split(name).length - 1 === 1, `TEST_FIXTURES.md must classify ${name} exactly once`);
  }

  for (const mdPath of [AUDIT_MD_PATH, RECON_MD_PATH, README_PATH]) {
    const mdTxt = fs.readFileSync(mdPath, 'utf8');
    assertCondition(mdTxt.includes(packageSha256), `${path.basename(mdPath)} must pin exact packageSha256`);
  }
  const readmeTxt = fs.readFileSync(README_PATH, 'utf8');
  for (let i = 1; i <= 5; i += 1) {
    assertCondition(readmeTxt.includes(`Handoff Point ${i}`), `README.md missing Handoff Point ${i}`);
  }

  return {
    packageSha256,
    pinnedAnchorsCount: doc.pinnedUpstreamAnchors.length,
    triagedCatalogEntriesCount: e01.rankedWitnessRegistry.length,
    paleoDossiersCount: e05.consumedDossiersCount,
    gateUpdatesCount: e09.gateDispositionUpdates.length,
    peerPrsReconciledCount: prs.length,
    classifiedWave24TestsCount: WAVE24_TEST_FILENAMES.length,
    wsF_pending: doc.workstreamFReconciliation === null,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave24ArchivesAndReconciliation();
  console.log(
    `PASS Wave 24 WS-E+F check: ${res.pinnedAnchorsCount} anchors, ${res.triagedCatalogEntriesCount} triaged, `
    + `${res.paleoDossiersCount} paleo, ${res.gateUpdatesCount} gates, ${res.peerPrsReconciledCount} peer PRs, `
    + `${res.classifiedWave24TestsCount} W24 tests classified, wsF_pending=${res.wsF_pending} (sha=${res.packageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
