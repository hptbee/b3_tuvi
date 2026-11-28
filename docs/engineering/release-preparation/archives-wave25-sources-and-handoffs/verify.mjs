#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`, with opt-in `--strict-pr-scope`) for
 * Anti 2 Wave 25 Workstreams F (`F01–F08`) & G (`G01–G06`):
 *   - `wave25-sources-and-handoffs.v1.json`
 *   - `SELECTIVE_SOURCES_AND_PALEO_F01_F08.md`
 *   - `WAVE25_HANDOFF_AND_REGISTRY_G01_G06.md`
 *   - `README.md`
 *   - `backend/test/anti2Wave25SourcesAndHandoffs.test.mjs`
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { EXTENDED_TU_HOA_PROFILES } from '../../../../backend/private/phiTinh/index.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PACKAGE_JSON_PATH = path.join(PKG_DIR, 'wave25-sources-and-handoffs.v1.json');
export const WS_F_MD_PATH = path.join(PKG_DIR, 'SELECTIVE_SOURCES_AND_PALEO_F01_F08.md');
export const WS_G_MD_PATH = path.join(PKG_DIR, 'WAVE25_HANDOFF_AND_REGISTRY_G01_G06.md');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/anti2Wave25SourcesAndHandoffs.test.mjs');
export const MAX_JSON_LINES = 4500;

export const ALLOWED_OWNED_PATHS = new Set([
  'docs/engineering/release-preparation/archives-wave25-sources-and-handoffs/wave25-sources-and-handoffs.v1.json',
  'docs/engineering/release-preparation/archives-wave25-sources-and-handoffs/SELECTIVE_SOURCES_AND_PALEO_F01_F08.md',
  'docs/engineering/release-preparation/archives-wave25-sources-and-handoffs/WAVE25_HANDOFF_AND_REGISTRY_G01_G06.md',
  'docs/engineering/release-preparation/archives-wave25-sources-and-handoffs/README.md',
  'docs/engineering/release-preparation/archives-wave25-sources-and-handoffs/verify.mjs',
  'backend/test/anti2Wave25SourcesAndHandoffs.test.mjs',
]);

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const FORBIDDEN_EVALUATIVE = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const FORBIDDEN_INTERPRETIVE = new Set([
  'meaning', 'text', 'polarity', 'netpolarity', 'net_polarity', 'valence',
  'fortune', 'good', 'bad', 'prose', 'summary', 'advice',
]);

const FORBIDDEN_DATED = new Set([
  'datedevent', 'deathdate', 'eventdate', 'eventdates', 'eventday', 'fortunedate',
  'happenson', 'marriagedate', 'occursat', 'occurson', 'predicteddate', 'predictedevent',
  'predictiondate', 'when',
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const splitTokens = (k) => String(k).replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

function checkFileHygiene(absPath) {
  assertCondition(fs.existsSync(absPath), `Missing owned file: ${path.relative(REPO_ROOT, absPath)}`);
  const raw = fs.readFileSync(absPath);
  assertCondition(!raw.includes(0x0d), `CRLF found in ${path.relative(REPO_ROOT, absPath)}`);
  assertCondition(raw.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  assertCondition(raw.at(-2) !== 0x0a, `Extra trailing blank line in ${path.relative(REPO_ROOT, absPath)}`);
  const txt = raw.toString('utf8');
  assertCondition(!LOCAL_PATH_LEAK_RE.test(txt), `Absolute local path leaked in ${path.relative(REPO_ROOT, absPath)}`);
  return txt;
}

export function assert21GovernanceLocks(obj, label) {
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
  assertCondition(obj?.universalPrecedence === null, `${label} universalPrecedence must be null`);
}

function scanForbiddenKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanForbiddenKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    for (const tok of splitTokens(k)) {
      assertCondition(!FORBIDDEN_EVALUATIVE.has(tok), `Forbidden evaluative key token "${tok}" at ${prefix}.${k}`);
      assertCondition(!FORBIDDEN_INTERPRETIVE.has(tok), `Forbidden interpretive key token "${tok}" at ${prefix}.${k}`);
      assertCondition(!FORBIDDEN_DATED.has(tok), `Forbidden dated key token "${tok}" at ${prefix}.${k}`);
    }
    scanForbiddenKeys(v, `${prefix}.${k}`);
  }
}

function verifyProofReceipt(obj, label) {
  const clone = structuredClone(obj);
  const recorded = clone.proofReceiptSha256;
  assertCondition(typeof recorded === 'string' && /^[0-9a-f]{64}$/.test(recorded), `${label} missing proofReceiptSha256`);
  delete clone.proofReceiptSha256;
  assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `${label} proofReceiptSha256 mismatch`);
}

export function isOwnedFilePath(rel) {
  if (typeof rel !== 'string') return false;
  const clean = rel.replace(/\\/g, '/').replace(/\/+$/, '');
  if (!clean || clean.trim() !== clean) return false;
  return ALLOWED_OWNED_PATHS.has(clean);
}

export function parsePorcelainV1ZStrict(raw) {
  assertCondition(typeof raw === 'string', 'porcelain -z output must be a string');
  const parts = raw.split('\0');
  const dirtyPaths = [];
  for (let i = 0; i < parts.length; i += 1) {
    const rec = parts[i];
    if (!rec) continue;
    assertCondition(rec.length >= 4 && rec[2] === ' ', `Malformed porcelain-z entry: ${rec}`);
    const statusCode = rec.slice(0, 2);
    const p1 = rec.slice(3);
    assertCondition(typeof p1 === 'string' && p1.length > 0, `Empty working-tree path in porcelain-z entry: ${rec}`);
    dirtyPaths.push(p1);
    if (statusCode.includes('R') || statusCode.includes('C')) {
      i += 1;
      const p2 = parts[i];
      assertCondition(typeof p2 === 'string' && p2.length > 0, `Missing strict R/C p2 path after: ${rec}`);
      dirtyPaths.push(p2);
    }
  }
  return dirtyPaths;
}

export function checkGitScopePaths({ diffPaths, dirtyPaths }) {
  assertCondition(Array.isArray(diffPaths) && Array.isArray(dirtyPaths), 'diffPaths and dirtyPaths must be arrays');
  for (const rel of diffPaths) {
    assertCondition(isOwnedFilePath(rel), `Unexpected committed path outside Wave 25 PR 4 scope: ${rel}`);
  }
  for (const rel of dirtyPaths) {
    assertCondition(isOwnedFilePath(rel), `Unexpected working-tree path outside Wave 25 PR 4 scope: ${rel}`);
  }
  return { clean: true, diffCount: diffPaths.length, dirtyCount: dirtyPaths.length };
}

export function checkOwnedGitScopeNulDelimited({ baseRef = 'origin/main', repoRoot = REPO_ROOT } = {}) {
  const baseCommit = execFileSync('git', ['rev-parse', '--verify', `${baseRef}^{commit}`], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
  assertCondition(/^[0-9a-f]{40}$/.test(baseCommit), `Invalid base commit SHA for ${baseRef}: ${baseCommit}`);

  const diffBuf = execFileSync('git', ['diff', '-z', '--no-renames', '--name-only', `${baseRef}...HEAD`], {
    cwd: repoRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const diffPaths = diffBuf.toString('utf8').split('\0').filter((s) => s.length > 0);

  const statusBuf = execFileSync('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all'], {
    cwd: repoRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const dirtyPaths = parsePorcelainV1ZStrict(statusBuf.toString('utf8'));
  const scope = checkGitScopePaths({ diffPaths, dirtyPaths });
  return { ...scope, baseCommit };
}

export function verifyWorkstreamF(doc) {
  const wsF = doc.workstreamFSelectiveSources;
  assertCondition(wsF && typeof wsF === 'object', 'Missing workstreamFSelectiveSources');
  assert21GovernanceLocks(wsF.governanceLocks, 'workstreamFSelectiveSources.governanceLocks');
  verifyProofReceipt(wsF, 'workstreamFSelectiveSources');

  const f01 = wsF.f01ToF02LawfulRouteAndJuan4Reprobe;
  assert21GovernanceLocks(f01, 'f01ToF02LawfulRouteAndJuan4Reprobe');
  verifyProofReceipt(f01, 'f01ToF02LawfulRouteAndJuan4Reprobe');
  assertCondition(f01.consumedPr1002Baseline.independentWitnessEntries === 13, 'Expected 13 independent witnesses');
  assertCondition(f01.consumedPr1002Baseline.derivativeReproductionEntries === 8, 'Expected 8 derivative reproductions');
  assertCondition(f01.consumedPr1002Baseline.accessBlockedEntries === 14, 'Expected 14 blocked editions');
  assertCondition(f01.antiRescanAndZeroBypassPolicy.wave22AndWave23PlatesNotRescanned === 54, 'Expected 54 non-rescanned plates');
  assertCondition(f01.antiRescanAndZeroBypassPolicy.didRerunPr993Full400Plus34Scan === false, 'Must not rerun PR #993 400+34 scan');
  assertCondition(f01.antiRescanAndZeroBypassPolicy.zeroPaywallOrCaptchaBypassAttempted === true, 'Zero bypass required');
  assertCondition(Array.isArray(f01.blockedEditions14Audit) && f01.blockedEditions14Audit.length === 14, 'Expected 14 blocked edition receipts');
  for (const row of f01.blockedEditions14Audit) {
    assertCondition(row.disposition === 'ACCESS_BLOCKED' && row.newLawfulRouteFound === false, `${row.bibliographicId} must remain ACCESS_BLOCKED`);
  }
  assertCondition(f01.juan4Folios1To3Hunt20261128.juan4Folios1To3Recovered === false, 'Juan 4 ff. 1-3 must remain unrecovered');
  assertCondition(f01.juan4Folios1To3Hunt20261128.outcomeStatus === 'ACCESS_BLOCKED_UNRECOVERED', 'Juan 4 ff. 1-3 must be ACCESS_BLOCKED_UNRECOVERED');

  const f03 = wsF.f03HumanPaleographicEscalationPackets;
  assert21GovernanceLocks(f03, 'f03HumanPaleographicEscalationPackets');
  verifyProofReceipt(f03, 'f03HumanPaleographicEscalationPackets');
  assertCondition(f03.constitutionalGuard.aiVisualReadingIsNotHumanPaleographerAuthentication === true, 'Expected AI != human guard');
  assertCondition(f03.constitutionalGuard.expertVerified === false, 'F03 expertVerified must be false');
  assertCondition(f03.coveredPaleoW23DossiersCount === 10 && f03.paleoW23CoverageIndex.length === 10, 'Expected 10 PALEO-W23 dossiers');
  assertCondition(f03.coveredPr993FindingsCount === 13 && f03.pr993FindingCoverageIndex.length === 13, 'Expected 13 #993 findings');
  const packetIds = new Set(f03.actionableEscalationPackets.map((p) => p.packetId));
  for (const pkt of f03.actionableEscalationPackets) {
    assert21GovernanceLocks(pkt, pkt.packetId);
  }
  for (const idxRow of f03.paleoW23CoverageIndex) {
    assertCondition(packetIds.has(idxRow.packetId), `Unknown packetId for ${idxRow.dossierId}`);
  }
  for (const idxRow of f03.pr993FindingCoverageIndex) {
    assertCondition(packetIds.has(idxRow.packetId), `Unknown packetId for ${idxRow.findingId}`);
  }

  const f04 = wsF.f04WikisourceRevisionDriftAudit;
  assert21GovernanceLocks(f04, 'f04WikisourceRevisionDriftAudit');
  verifyProofReceipt(f04, 'f04WikisourceRevisionDriftAudit');
  assertCondition(f04.pinnedBaseline.revid === 7913704, 'Pinned Wikisource revid must be 7913704');
  assertCondition(f04.pinnedBaseline.wikitextLfSha256 === '9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a', 'Pinned rev 7913704 SHA mismatch');
  assertCondition(f04.liveApiObservation20261128.revid === 13706661, 'Live Wikisource revid must be 13706661');
  assertCondition(f04.liveApiObservation20261128.wikitextLfSha256 === '619818cc77128ed58e44e4a73d638cdaea59be6b5aa1b0a6ab7fc8192f50520e', 'Live rev 13706661 SHA mismatch');
  assertCondition(f04.isolationGuards.pinnedBaselineFilesMutated === false, 'Baseline files must not be mutated');
  assertCondition(f04.isolationGuards.wikisourceConflatedWithMingEditions === false, 'Wikisource must never be conflated with Ming editions');

  const f05 = wsF.f05ToF06TrungChauAndBacPhaiEvidence;
  assert21GovernanceLocks(f05, 'f05ToF06TrungChauAndBacPhaiEvidence');
  verifyProofReceipt(f05, 'f05ToF06TrungChauAndBacPhaiEvidence');
  assertCondition(f05.copyrightAndCitationBoundary.verbatimCopyrightedExcerptCount === 0, '0 copyrighted excerpts allowed');
  assertCondition(f05.copyrightAndCitationBoundary.zeroFabricatedCitations === true, 'Zero fabricated citations required');
  const bp = f05.bacPhaiKhamThien19UnresolvedSlotsAudit;
  assertCondition(bp.attestedCellCount === 21 && bp.unresolvedCellCount === 19 && bp.totalCellCount === 40, 'Kham Thien 21/19/40 mismatch');
  assertCondition(bp.promotedToPrimaryAttestation === false, 'Kham Thien cannot be promoted to primary');
  assertCondition(bp.unresolvedSlots19.length === 19, 'Expected 19 enumerated unresolved slots');
  const slotNames = ['Lộc', 'Quyền', 'Khoa', 'Kỵ'];
  const ktProfile = EXTENDED_TU_HOA_PROFILES['bac-phai-kham-thien-attested-partial'];
  const expectedPairs = new Set();
  for (const [stem, arr] of Object.entries(ktProfile.rows)) {
    arr.forEach((val, idx) => {
      if (val === 'UNRESOLVED_OR_GATED') expectedPairs.add(`${stem}:${slotNames[idx]}`);
    });
  }
  const actualPairs = new Set(bp.unresolvedSlots19.map((s) => `${s.stem}:${s.tuHoaSlot}`));
  assertCondition(expectedPairs.size === 19 && actualPairs.size === 19, 'Expected 19 unique unresolved Bac Phai pairs');
  for (const k of expectedPairs) {
    assertCondition(actualPairs.has(k), `Missing unresolved Bac Phai pair ${k}`);
  }

  const f07 = wsF.f07ToF08SelectiveCellReopenAndRights;
  assert21GovernanceLocks(f07, 'f07ToF08SelectiveCellReopenAndRights');
  verifyProofReceipt(f07, 'f07ToF08SelectiveCellReopenAndRights');
  const reopen = f07.selectiveCellReopenAudit;
  assertCondition(reopen.didAcquireNewCompatiblePrimaryPassage === false, 'No new primary passage acquired');
  assertCondition(reopen.didRerunPr993Full400Plus34Scan === false, 'Must not rerun PR #993 full scan');
  assertCondition(reopen.reopenedLocatorOnlyCount === 0 && reopen.reopenedNoSourceCount === 0, 'Expected 0 reopened cells');
  assertCondition(reopen.preservedAccounting.historicalCumulativeDistinctResearchScope === 335, 'Expected 335 historical cumulative');
  assertCondition(reopen.preservedAccounting.activeEligibleResearchScope === 334, 'Expected 334 active eligible');
  assertCondition(reopen.preservedAccounting.zeroReintroductionOf339Confirmed === true, '339 must remain excluded');
  assertCondition(reopen.preservedAccounting.claimedReleasedDelta === 0, 'claimedReleasedDelta must be 0');
  const ext = f07.selectiveRightsAndProvenanceExtensions;
  assertCondition(ext.changedGatePackets.length === 4, 'Expected 4 selectively extended gate packets');
  for (const g of ext.changedGatePackets) {
    assertCondition(g.evidenceChangedInWave25 === true && g.rights === 'UNRESOLVED' && g.sourceAuthentication === 'UNRESOLVED', `${g.gateId} must remain UNRESOLVED`);
  }

  return {
    blockedEditionsCount: f01.blockedEditions14Audit.length,
    paleoPacketsCount: f03.actionableEscalationPackets.length,
    unresolvedBacPhaiSlotsCount: bp.unresolvedSlots19.length,
    reopenedTotal: reopen.reopenedLocatorOnlyCount + reopen.reopenedNoSourceCount,
    changedGatesCount: ext.changedGatePackets.length,
  };
}

export function verifyWorkstreamG(doc) {
  const wsG = doc.workstreamGHandoffsReconciliation;
  assertCondition(wsG && typeof wsG === 'object', 'Missing workstreamGHandoffsReconciliation');
  assert21GovernanceLocks(wsG.governanceLocks, 'workstreamGHandoffsReconciliation.governanceLocks');
  verifyProofReceipt(wsG, 'workstreamGHandoffsReconciliation');

  const g01 = wsG.g01CrossPrRegistryAndPins;
  assert21GovernanceLocks(g01, 'g01CrossPrRegistryAndPins');
  verifyProofReceipt(g01, 'g01CrossPrRegistryAndPins');
  assertCondition(g01.initialWave25BaseSha === 'ef398e6382d982b92acfb20c4f3b52db01718263', 'initialWave25BaseSha mismatch');
  assertCondition(g01.latestMainShaBeforePr4 === 'ad32ee8f09efb03559c95f232fd834e31240b69c', 'latestMainShaBeforePr4 mismatch');
  assertCondition(g01.zeroFileOverlapConfirmed === true && g01.allFourJsonsUnder4500Lines === true, 'Overlap/line-cap lock mismatch');
  const prMap = Object.fromEntries(g01.wave25Anti2PrRegistry.map((r) => [r.role, r]));
  assertCondition(prMap.PR_1_WS_A_B?.prNumber === 1011 && prMap.PR_1_WS_A_B?.packageSha256 === '4b7cf46e1502b3fa01874312622dde19b8b3575898901d5297fb1d0283419e02', 'PR #1011 pin mismatch');
  assertCondition(prMap.PR_2_WS_C_D?.prNumber === 1012 && prMap.PR_2_WS_C_D?.packageSha256 === 'f177b21d1628333df45ee431dbe77e694e49a37a6a55bf0e87332f9798108584', 'PR #1012 pin mismatch');
  assertCondition(prMap.PR_3_WS_E?.prNumber === 1014 && prMap.PR_3_WS_E?.packageSha256 === 'ec57484d6d50297ed74cd6f23a9bc9af29b44de48250fc950282f4ab1270165e', 'PR #1014 pin mismatch');
  assertCondition(prMap.PR_4_WS_F_G?.ownedFilesCount === 6, 'PR 4 ownedFilesCount must be 6');

  const g02 = wsG.g02Anti1ReleaseCommanderHandoff;
  assert21GovernanceLocks(g02, 'g02Anti1ReleaseCommanderHandoff');
  verifyProofReceipt(g02, 'g02Anti1ReleaseCommanderHandoff');
  assertCondition(Array.isArray(g02.handoffItems5) && g02.handoffItems5.length === 5, 'Expected 5 Anti 1 handoff items');

  const g03 = wsG.g03Anti3AdvancedEngineeringHandoff;
  assert21GovernanceLocks(g03, 'g03Anti3AdvancedEngineeringHandoff');
  verifyProofReceipt(g03, 'g03Anti3AdvancedEngineeringHandoff');
  assertCondition(Array.isArray(g03.handoffItems5) && g03.handoffItems5.length === 5, 'Expected 5 Anti 3 handoff items');

  const g04 = wsG.g04TestFixturesAndVerificationHandoff;
  assert21GovernanceLocks(g04, 'g04TestFixturesAndVerificationHandoff');
  verifyProofReceipt(g04, 'g04TestFixturesAndVerificationHandoff');
  assertCondition(g04.testFixturesModifiedInWave25Anti2 === false, 'TEST_FIXTURES.md must not be modified in Wave 25 Anti 2');
  assertCondition(Array.isArray(g04.anti2Wave25TestSuites4) && g04.anti2Wave25TestSuites4.length === 4, 'Expected 4 Wave 25 Anti 2 test suites in G04');

  const g05 = wsG.g05ToG06FinalAccountingAndSevenLayerGuard;
  assert21GovernanceLocks(g05, 'g05ToG06FinalAccountingAndSevenLayerGuard');
  verifyProofReceipt(g05, 'g05ToG06FinalAccountingAndSevenLayerGuard');
  const acct = g05.finalAccountingOnAd32ee8f;
  assertCondition(acct.v3ReleaseReleasedUnits === 237 && acct.v3ReleaseTotalCandidates === 248, 'V3 237/248 mismatch');
  assertCondition(acct.supportingReleasedCells === 33 && acct.supportingTotalCells === 948 && acct.supportingPipelineDistinctCells === 241, 'Supporting 33/948/241 mismatch');
  assertCondition(acct.historicalCumulativeDistinctResearchScope === 335 && acct.activeEligibleResearchScope === 334, '335/334 mismatch');
  assertCondition(acct.zeroReintroductionOf339Confirmed === true, '339 must remain excluded');
  assertCondition(acct.gated184Cohort.totalCells === 184 && acct.editorialAudit.beyond91PublishedP2 === 116, '184/116 mismatch');
  assertCondition(acct.anti3Evidence.tuHoaSlotsTotal === 400 && acct.anti3Evidence.goldenCommitted === 106 && acct.anti3Evidence.wave25NonDuplicateGoldenAdditions === 10, 'Anti 3 metrics mismatch');
  assertCondition(g05.sevenLayerDistinctionGuard.runtimeServed === 'NOT_VERIFIED' && g05.sevenLayerDistinctionGuard.deployed === 'NOT_VERIFIED', 'Runtime/deploy guard mismatch');
  assertCondition(g05.sevenLayerDistinctionGuard.claimedReleasedDelta === 0, 'claimedReleasedDelta must be 0');

  return {
    reconciledAnti2PrsCount: g01.wave25Anti2PrRegistry.length,
    anti1HandoffsCount: g02.handoffItems5.length,
    anti3HandoffsCount: g03.handoffItems5.length,
    testSuitesHandedOffCount: g04.anti2Wave25TestSuites4.length,
  };
}

export function verifyWave25SourcesAndHandoffs({ strictPrScope = process.argv.includes('--strict-pr-scope') } = {}) {
  const gitScope = strictPrScope ? checkOwnedGitScopeNulDelimited() : null;

  const jsonRaw = checkFileHygiene(PACKAGE_JSON_PATH);
  const wsFMdRaw = checkFileHygiene(WS_F_MD_PATH);
  const wsGMdRaw = checkFileHygiene(WS_G_MD_PATH);
  const readmeRaw = checkFileHygiene(README_PATH);
  checkFileHygiene(__filename);
  checkFileHygiene(TEST_PATH);

  for (const mdPath of [WS_F_MD_PATH, WS_G_MD_PATH, README_PATH]) {
    const broken = checkMarkdownFile(mdPath, REPO_ROOT);
    assertCondition(broken.length === 0, `Broken markdown links in ${path.basename(mdPath)}: ${JSON.stringify(broken)}`);
  }

  const lineCount = jsonRaw.split('\n').length - 1;
  assertCondition(lineCount < MAX_JSON_LINES, `wave25-sources-and-handoffs.v1.json must stay < ${MAX_JSON_LINES} lines (got ${lineCount})`);

  const doc = JSON.parse(jsonRaw);
  const { packageSha256, ...rest } = doc;
  assertCondition(typeof packageSha256 === 'string' && /^[0-9a-f]{64}$/.test(packageSha256), 'Missing packageSha256');
  assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), 'packageSha256 mismatch');

  scanForbiddenKeys(doc);
  assert21GovernanceLocks(doc, 'root');
  assert21GovernanceLocks(doc.governance, 'root.governance');

  assertCondition(JSON.stringify(doc.workstreamsCompleted) === JSON.stringify(['F', 'G']), 'Expected workstreamsCompleted ["F", "G"]');
  assertCondition(JSON.stringify(doc.workstreamsPending) === JSON.stringify([]), 'Expected workstreamsPending []');
  assertCondition(doc.baselineCommitSha === 'ad32ee8f09efb03559c95f232fd834e31240b69c', 'Expected baselineCommitSha ad32ee8f...');

  assertCondition(Array.isArray(doc.pinnedUpstreamAnchors) && doc.pinnedUpstreamAnchors.length === 23, 'Expected 23 pinnedUpstreamAnchors');
  for (const anchor of doc.pinnedUpstreamAnchors) {
    const abs = path.join(REPO_ROOT, anchor.path);
    assertCondition(fs.existsSync(abs), `Missing pinned anchor ${anchor.path}`);
    const raw = lf(fs.readFileSync(abs, 'utf8'));
    assertCondition(sha256Lf(raw) === anchor.lfSha256, `Pinned anchor SHA mismatch for ${anchor.path}`);
  }

  const wsFStats = verifyWorkstreamF(doc);
  const wsGStats = verifyWorkstreamG(doc);

  assertCondition(wsFMdRaw.includes(packageSha256), 'SELECTIVE_SOURCES_AND_PALEO_F01_F08.md must pin exact packageSha256');
  assertCondition(wsGMdRaw.includes(packageSha256), 'WAVE25_HANDOFF_AND_REGISTRY_G01_G06.md must pin exact packageSha256');
  assertCondition(readmeRaw.includes(packageSha256), 'README.md must pin exact packageSha256');

  return {
    ok: true,
    strictPrScope,
    gitScopeGuardPassed: gitScope ? gitScope.clean : null,
    packageSha256,
    lineCount,
    pinnedAnchorsCount: doc.pinnedUpstreamAnchors.length,
    ...wsFStats,
    ...wsGStats,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check [--strict-pr-scope]');
    process.exit(2);
  }
  const res = verifyWave25SourcesAndHandoffs({ strictPrScope: args.has('--strict-pr-scope') });
  console.log(
    `PASS Wave 25 WS-F+G check: ${res.lineCount}L (<${MAX_JSON_LINES}), ${res.pinnedAnchorsCount} anchors, `
    + `${res.blockedEditionsCount} blocked, ${res.paleoPacketsCount} paleo pkts, `
    + `${res.unresolvedBacPhaiSlotsCount} BacPhai unresolved, ${res.reopenedTotal} reopened, `
    + `${res.reconciledAnti2PrsCount} Anti2 PRs, ${res.testSuitesHandedOffCount} test suites, `
    + `strictPrScope=${res.strictPrScope} (sha=${res.packageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
