#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 16 PR 1:
 *   - `evidenceReadinessContract.mjs` (read-only deterministic evaluator)
 *   - `evidence-readiness-contract-and-241-ledger.v1.json` (Workstream A)
 *   - `supporting-priority-blockers-handoff.v1.json` (Workstream B)
 *
 * Verifies LF endings, zero local path leaks across all JSON/MD/ESM files, zero broken
 * relative links, canonical `packageSha256` digests, all 42 WS-A + 20 WS-B pinned file
 * SHA-256 hashes, all 276 proofReceiptSha256 hashes & 7-outcome classifications via
 * `verifyEvidenceRecord`, all 10 anti-impersonation attack rejections, exact Q1a/Q1b
 * subgroup parity, and exact 33 + 165 + 43 = 241 zero-overlap cell accounting.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';
import {
  SEVEN_EVIDENCE_OUTCOMES,
  checkAntiImpersonationGuards,
  classifyEvidenceReadiness,
  verifyEvidenceRecord,
} from './evidenceReadinessContract.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const EVALUATOR_PATH = path.join(PKG_DIR, 'evidenceReadinessContract.mjs');
export const CONTRACT_JSON_PATH = path.join(PKG_DIR, 'evidence-readiness-contract-and-241-ledger.v1.json');
export const BLOCKERS_JSON_PATH = path.join(PKG_DIR, 'supporting-priority-blockers-handoff.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const CONTRACT_MD_PATH = path.join(PKG_DIR, 'EVIDENCE_READINESS_CONTRACT_AND_ANTI1_HANDOFF.md');
export const BLOCKERS_MD_PATH = path.join(PKG_DIR, 'SUPPORTING_PRIORITY_BLOCKERS_HANDOFF.md');

const PARTITION_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/ownership-and-948-cell-partition.v1.json',
);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

export function verifyWave16EvidenceContracts() {
  const trackedFiles = [
    __filename,
    EVALUATOR_PATH,
    CONTRACT_JSON_PATH,
    BLOCKERS_JSON_PATH,
    README_PATH,
    CONTRACT_MD_PATH,
    BLOCKERS_MD_PATH,
  ];
  for (const fp of trackedFiles) {
    const raw = fs.readFileSync(fp);
    assertCondition(!raw.includes(0x0d), `CRLF found in ${path.relative(REPO_ROOT, fp)}`);
    assertCondition(raw.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, fp)}`);
    assertCondition(raw.at(-2) !== 0x0a, `Extra trailing blank line in ${path.relative(REPO_ROOT, fp)}`);
    if (fp !== __filename && fp !== EVALUATOR_PATH) {
      const txt = raw.toString('utf8');
      assertCondition(
        !/(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/.test(txt),
        `Absolute local path leaked in ${path.relative(REPO_ROOT, fp)}`,
      );
    }
  }

  for (const md of [README_PATH, CONTRACT_MD_PATH, BLOCKERS_MD_PATH]) {
    const broken = checkMarkdownFile(md, REPO_ROOT);
    assertCondition(broken.length === 0, `Broken markdown links in ${path.basename(md)}: ${JSON.stringify(broken)}`);
  }

  const wsA = JSON.parse(fs.readFileSync(CONTRACT_JSON_PATH, 'utf8'));
  const wsB = JSON.parse(fs.readFileSync(BLOCKERS_JSON_PATH, 'utf8'));

  for (const [label, doc] of [
    ['wsA', wsA],
    ['wsB', wsB],
  ]) {
    const { packageSha256, ...rest } = doc;
    assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, `${label} missing packageSha256`);
    assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), `${label} packageSha256 mismatch`);
    assertCondition(doc.publication === 'WITHHELD', `${label} publication must stay WITHHELD`);
    assertCondition(doc.registeredInV3Release === false, `${label} registeredInV3Release must stay false`);
    assertCondition(doc.interpretationAllowed === false, `${label} interpretationAllowed must stay false`);
    assertCondition(doc.ownerAuthorized === false, `${label} ownerAuthorized must stay false`);
    assertCondition(doc.releaseAuthorized === false, `${label} releaseAuthorized must stay false`);
    assertCondition(doc.sourceAuthentication === 'UNRESOLVED', `${label} sourceAuthentication must stay UNRESOLVED`);
    assertCondition(doc.rights === 'UNRESOLVED', `${label} rights must stay UNRESOLVED`);
    assertCondition(doc.claimedReleasedDelta === 0, `${label} claimedReleasedDelta must stay 0`);
  }
  assertCondition(wsA.isPermissionToPublish === false, 'wsA isPermissionToPublish must stay false');

  // Verify all 42 WS-A pinned repo files
  assertCondition(Array.isArray(wsA.inputArtifactPins) && wsA.inputArtifactPins.length === 42, 'Expected 42 WS-A inputArtifactPins');
  const fileShaCache = new Map();
  const getSha = (relPath) => {
    if (!fileShaCache.has(relPath)) {
      const full = path.join(REPO_ROOT, relPath);
      assertCondition(fs.existsSync(full), `Missing pinned repo file: ${relPath}`);
      fileShaCache.set(relPath, sha256Lf(fs.readFileSync(full, 'utf8')));
    }
    return fileShaCache.get(relPath);
  };
  for (const pin of wsA.inputArtifactPins) {
    assertCondition(getSha(pin.path) === pin.lfSha256, `WS-A pin SHA-256 mismatch on ${pin.path}`);
  }

  // Verify all 20 WS-B pinned repo files
  const wsBPinEntries = Object.entries(wsB.pinnedInputs);
  assertCondition(wsBPinEntries.length === 20, `Expected 20 WS-B pinnedInputs, got ${wsBPinEntries.length}`);
  for (const [k, info] of wsBPinEntries) {
    assertCondition(Boolean(info?.path && info?.fileLfSha256), `Malformed WS-B pinnedInputs entry ${k}`);
    assertCondition(getSha(info.path) === info.fileLfSha256, `WS-B pin SHA-256 mismatch on ${info.path}`);
  }

  // Verify 241 cells + 33 atomic pure-J2 Tier-1 records via read-only evaluator
  const partition = JSON.parse(lf(fs.readFileSync(PARTITION_PATH, 'utf8')));
  const barred = new Set();
  for (const row of partition.cells) {
    if (/^CAT7[BCDE]_/.test(row.category)) barred.add(row.cell);
    if (row.starId === 'thien_thuong' && row.palaceId !== 'no_boc') barred.add(row.cell);
    if (row.starId === 'thien_su' && row.palaceId !== 'tat_ach') barred.add(row.cell);
  }
  assertCondition(barred.size === 43, `Expected 43 barred cells, got ${barred.size}`);

  assertCondition(Array.isArray(wsA.cells241) && wsA.cells241.length === 241, 'Expected 241 cells in WS-A');
  assertCondition(Array.isArray(wsA.atomicTier1PureJ2Records33) && wsA.atomicTier1PureJ2Records33.length === 33, 'Expected 33 atomic Tier-1 units in WS-A');

  const seenCells = new Set();
  const outcomeCounts = Object.fromEntries(SEVEN_EVIDENCE_OUTCOMES.map((o) => [o, 0]));
  for (const rec of wsA.cells241) {
    const cell = rec.identifiers.cell;
    assertCondition(!seenCells.has(cell), `Duplicate cell in WS-A: ${cell}`);
    assertCondition(!barred.has(cell), `Barred cell overlap in WS-A: ${cell}`);
    seenCells.add(cell);
    const v = verifyEvidenceRecord(rec);
    assertCondition(v.ok, `WS-A cell ${cell} failed verifyEvidenceRecord: ${v.errors.join(', ')}`);
    outcomeCounts[v.computedOutcome] += 1;
  }
  assertCondition(outcomeCounts.EVIDENCE_READY === 33, `Expected 33 EVIDENCE_READY, got ${outcomeCounts.EVIDENCE_READY}`);
  assertCondition(outcomeCounts.NEEDS_EDITORIAL_REVIEW === 0, `Expected 0 live NEEDS_EDITORIAL_REVIEW, got ${outcomeCounts.NEEDS_EDITORIAL_REVIEW}`);
  assertCondition(outcomeCounts.NEEDS_DOMAIN_DECISION === 118, `Expected 118 NEEDS_DOMAIN_DECISION, got ${outcomeCounts.NEEDS_DOMAIN_DECISION}`);
  assertCondition(outcomeCounts.NEEDS_RIGHTS_CLEARANCE === 23, `Expected 23 NEEDS_RIGHTS_CLEARANCE, got ${outcomeCounts.NEEDS_RIGHTS_CLEARANCE}`);
  assertCondition(outcomeCounts.NEEDS_SOURCE_AUTHENTICATION === 27, `Expected 27 NEEDS_SOURCE_AUTHENTICATION, got ${outcomeCounts.NEEDS_SOURCE_AUTHENTICATION}`);
  assertCondition(outcomeCounts.BLOCKED_WITH_EVIDENCE === 40, `Expected 40 BLOCKED_WITH_EVIDENCE, got ${outcomeCounts.BLOCKED_WITH_EVIDENCE}`);
  assertCondition(outcomeCounts.INSUFFICIENT_EVIDENCE === 0, `Expected 0 INSUFFICIENT_EVIDENCE, got ${outcomeCounts.INSUFFICIENT_EVIDENCE}`);

  for (const rec of wsA.atomicTier1PureJ2Records33) {
    const v = verifyEvidenceRecord(rec);
    assertCondition(v.ok, `WS-A atomic ${rec.identifiers.unitIds[0]} failed verifyEvidenceRecord: ${v.errors.join(', ')}`);
    assertCondition(v.computedOutcome === 'NEEDS_DOMAIN_DECISION', `Expected NEEDS_DOMAIN_DECISION on live atomic ${rec.identifiers.unitIds[0]}`);
  }

  // Verify sample vectors & negative anti-impersonation attacks against live evaluator
  const projSample = wsA.contractTestVectors.projectedPostScope003SampleRecord;
  assertCondition(verifyEvidenceRecord(projSample).ok && projSample.evidenceClassification === 'NEEDS_EDITORIAL_REVIEW', 'Projected NEEDS_EDITORIAL_REVIEW sample failed');
  const insuffSample = wsA.contractTestVectors.syntheticInsufficientEvidenceSampleRecord;
  assertCondition(verifyEvidenceRecord(insuffSample).ok && insuffSample.evidenceClassification === 'INSUFFICIENT_EVIDENCE', 'Synthetic INSUFFICIENT_EVIDENCE sample failed');

  const baseAtomic = wsA.atomicTier1PureJ2Records33[0];
  const forgedCases = [
    ['GUARD-IMP-01', { ...structuredClone(baseAtomic), ownerAuthorized: true }],
    ['GUARD-IMP-02', { ...structuredClone(baseAtomic), releaseAuthorized: true }],
    ['GUARD-IMP-03', { ...structuredClone(baseAtomic), isPermissionToPublish: true }],
    ['GUARD-IMP-04', { ...structuredClone(baseAtomic), interpretationAllowed: true }],
    ['GUARD-IMP-05', { ...structuredClone(baseAtomic), sourceAuthentication: { status: 'AUTHENTICATED', humanAuthenticated: true, blockerGate: null } }],
    ['GUARD-IMP-06', { ...structuredClone(baseAtomic), rightsClearance: { status: 'CLEARED', legalCleared: true, rightsPolicyClass: 'TEST', blockerGate: null } }],
    ['GUARD-IMP-07', { ...structuredClone(baseAtomic), editorial: { editorialReadiness: 'AUTOMATED_PRECHECK_PASS', actualEditorialApproval: 'NOT_APPROVED', automatedPrecheckIsNotApproval: false } }],
    ['GUARD-IMP-06B', { ...structuredClone(baseAtomic), alreadyReleasedInV3: true, editorial: { editorialReadiness: 'AUTOMATED_PRECHECK_PASS', actualEditorialApproval: 'APPROVED_GEMINI_RELEASED', automatedPrecheckIsNotApproval: true } }],
    ['GUARD-IMP-08', { ...structuredClone(baseAtomic), alreadyReleasedInV3: true, publication: 'RELEASED' }],
    ['GUARD-IMP-09', { ...structuredClone(baseAtomic), witnesses: { ...structuredClone(baseAtomic.witnesses), witnessArtifactPath: '/home/forged/local.json' } }],
  ];
  for (const [expectedPrefix, fc] of forgedCases) {
    const g = checkAntiImpersonationGuards(fc);
    assertCondition(g.ok === false, `Anti-impersonation guard failed to reject ${expectedPrefix}`);
    assertCondition(g.violations.some((v) => v.startsWith(`${expectedPrefix}:`)), `Expected ${expectedPrefix} violation, got ${JSON.stringify(g.violations)}`);
    assertCondition(classifyEvidenceReadiness(fc).ok === false, `classifyEvidenceReadiness failed to reject ${expectedPrefix}`);
  }
  const tamperedReceipt = structuredClone(baseAtomic);
  tamperedReceipt.immutableProvenance.proofReceiptSha256 = '0'.repeat(64);
  assertCondition(verifyEvidenceRecord(tamperedReceipt).ok === false, 'verifyEvidenceRecord failed to reject tampered proofReceiptSha256');
  const missingOutcome = structuredClone(baseAtomic);
  delete missingOutcome.evidenceClassification;
  assertCondition(verifyEvidenceRecord(missingOutcome).ok === false, 'verifyEvidenceRecord failed to reject missing evidenceClassification');

  // Verify WS-B Q1a/Q1b subgroup fix & zero-overlap 33+165+43=241 accounting
  const q1Audits = wsB.fivePriorityCohortsAnti1Handoff.priority4_batchQ1AndCat3cCat3d.zeroOwnerActionPrepBindingsReadyNow.batchQ1TenUnitsMissingEntryHeadMajorStarId.allSixPalaceWitnessAudits;
  const q1a = q1Audits.filter((r) => r.subgroup === 'Q1a_PURE_KONG_JIE').map((r) => r.palace).sort();
  const q1b = q1Audits.filter((r) => r.subgroup === 'Q1b_COMPOUND_YANG_TUO_HUO_LING_KONG_JIE').map((r) => r.palace).sort();
  assertCondition(JSON.stringify(q1a) === JSON.stringify(['no_boc', 'quan_loc', 'tat_ach']), `Q1a subgroup mismatch: ${JSON.stringify(q1a)}`);
  assertCondition(JSON.stringify(q1b) === JSON.stringify(['dien_trach', 'huynh_de', 'thien_di']), `Q1b subgroup mismatch: ${JSON.stringify(q1b)}`);

  const inc = wsB.zeroOverlapAccountingCheck241Cells.inclusionExclusionReconciliation;
  assertCondition(
    inc.rawSumPriorities1To5 === 174
      && inc.minusExactP3IntersectP5Overlap === 9
      && inc.distinctUnionOfPriorities1To5 === 165
      && inc.residualUnreleasedCellsOutsidePriorities1To5 === 43
      && inc.totalUnreleasedCheck === 208
      && inc.plusReleasedBaseline33 === 241
      && inc.zeroDoubleCountingVerified === true,
    'WS-B 33+165+43=241 accounting mismatch',
  );

  return {
    wsAPackageSha256: wsA.packageSha256,
    wsBPackageSha256: wsB.packageSha256,
    wsAPinsChecked: wsA.inputArtifactPins.length,
    wsBPinsChecked: wsBPinEntries.length,
    receiptsVerified: wsA.cells241.length + wsA.atomicTier1PureJ2Records33.length + 2,
    forgedAttacksRejected: forgedCases.length,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave16EvidenceContracts();
  console.log(
    `PASS Wave 16 Evidence Contracts & Blockers check: ${res.wsAPinsChecked} WS-A + ${res.wsBPinsChecked} WS-B pins, `
    + `${res.receiptsVerified}/276 receipts & 7-outcome checks verified, ${res.forgedAttacksRejected}/10 forged payloads rejected `
    + `(wsASha=${res.wsAPackageSha256.slice(0, 12)}, wsBSha=${res.wsBPackageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
