#!/usr/bin/env node
/**
 * docs/planning/adoption/pending/verify-owner-decision-queue.mjs
 *
 * Deterministic verifier (`--check`) for the Owner Decision Queue:
 *   - owner-decision-queue.v1.json
 *   - OWNER_DECISION_QUEUE.md
 *
 * Verifies:
 *   1. LF line endings and zero CR across package files.
 *   2. Zero absolute/local path leaks across package files.
 *   3. Zero broken relative doc links in OWNER_DECISION_QUEUE.md.
 *   4. Canonical `packageSha256` digest binding.
 *   5. All 7 input artifact pins SHA-256 integrity.
 *   6. All 4 queue items point to existing specs and memos on disk.
 *   7. Strict fail-closed governance invariants (ownerAuthorized: false).
 */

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
export const QUEUE_JSON_PATH = path.join(PKG_DIR, 'owner-decision-queue.v1.json');
export const QUEUE_MD_PATH = path.join(PKG_DIR, 'OWNER_DECISION_QUEUE.md');

function computeLfSha256(filePath) {
  const content = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

export function verifyOwnerDecisionQueue() {
  const filesToCheck = [
    QUEUE_JSON_PATH,
    QUEUE_MD_PATH,
    path.join(PKG_DIR, 'verify-owner-decision-queue.mjs'),
  ];

  // 1. Line endings and path hygiene
  for (const fp of filesToCheck) {
    if (!fs.existsSync(fp)) {
      throw new Error(`verifyOwnerDecisionQueue: Missing file ${fp}`);
    }
    const buf = fs.readFileSync(fp);
    if (buf.includes(0x0d)) {
      throw new Error(`verifyOwnerDecisionQueue: CR detected in ${path.basename(fp)}`);
    }
    if (buf.at(-1) !== 0x0a) {
      throw new Error(`verifyOwnerDecisionQueue: File ${path.basename(fp)} does not end with LF`);
    }
    if (buf.at(-2) === 0x0a) {
      throw new Error(`verifyOwnerDecisionQueue: File ${path.basename(fp)} has double trailing LF`);
    }

    const text = buf.toString('utf8');
    const leakPattern = /(?:[A-Za-z]:[\\\/]|(?:\/|\\)Users(?:\/|\\)|(?:\/|\\)home(?:\/|\\))/i;
    if (leakPattern.test(text)) {
      throw new Error(`verifyOwnerDecisionQueue: Local path leak detected in ${path.basename(fp)}`);
    }
  }

  // 2. Relative doc links
  const brokenLinks = checkMarkdownFile(QUEUE_MD_PATH, REPO_ROOT);
  if (brokenLinks && brokenLinks.length > 0) {
    throw new Error(
      `verifyOwnerDecisionQueue: Broken markdown links in OWNER_DECISION_QUEUE.md: ${brokenLinks.map((b) => b.raw || b.file).join(', ')}`
    );
  }

  // 3. JSON package digest
  const queueJson = JSON.parse(fs.readFileSync(QUEUE_JSON_PATH, 'utf8'));
  const recordedSha = queueJson.packageSha256;
  if (!recordedSha) {
    throw new Error('verifyOwnerDecisionQueue: Missing packageSha256 in queue JSON');
  }

  const copy = { ...queueJson };
  delete copy.packageSha256;
  const computedSha = crypto.createHash('sha256').update(canonicalJson(copy), 'utf8').digest('hex');
  if (recordedSha !== computedSha) {
    throw new Error(
      `verifyOwnerDecisionQueue: packageSha256 mismatch (recorded: ${recordedSha}, computed: ${computedSha})`
    );
  }

  // 4. Input artifact pins
  let pinsChecked = 0;
  for (const pin of queueJson.inputArtifactPins) {
    const fullPinPath = path.resolve(REPO_ROOT, pin.path);
    if (!fs.existsSync(fullPinPath)) {
      throw new Error(`verifyOwnerDecisionQueue: Pinned file not found: ${pin.path}`);
    }
    const computedFileSha = computeLfSha256(fullPinPath);
    if (computedFileSha !== pin.fileLfSha256) {
      throw new Error(
        `verifyOwnerDecisionQueue: Pin fileLfSha256 mismatch for ${pin.path} (expected ${pin.fileLfSha256}, got ${computedFileSha})`
      );
    }
    pinsChecked++;
  }

  // 5. Queue item targets verification
  let queueItemsChecked = 0;
  for (const item of queueJson.queue) {
    const specPath = path.resolve(REPO_ROOT, item.specPath);
    const memoPath = path.resolve(REPO_ROOT, item.memoPath);
    if (!fs.existsSync(specPath)) {
      throw new Error(`verifyOwnerDecisionQueue: Spec path not found: ${item.specPath}`);
    }
    if (!fs.existsSync(memoPath)) {
      throw new Error(`verifyOwnerDecisionQueue: Memo path not found: ${item.memoPath}`);
    }
    if (item.status !== 'AWAITING_OWNER_DECISION') {
      throw new Error(`verifyOwnerDecisionQueue: Queue item ${item.queueId} has invalid status "${item.status}"`);
    }
    queueItemsChecked++;
  }

  // 6. Strict fail-closed governance & zero double-counting invariants
  if (queueJson.ownerAuthorized !== false) {
    throw new Error('verifyOwnerDecisionQueue: ownerAuthorized must be false');
  }
  if (queueJson.releaseAuthorized !== false) {
    throw new Error('verifyOwnerDecisionQueue: releaseAuthorized must be false');
  }
  if (queueJson.isPermissionToPublish !== false) {
    throw new Error('verifyOwnerDecisionQueue: isPermissionToPublish must be false');
  }
  if (queueJson.claimedReleasedDelta !== 0) {
    throw new Error('verifyOwnerDecisionQueue: claimedReleasedDelta must be 0');
  }

  // Zero double-counting and live baseline invariants
  const sumUnique = queueJson.queue.reduce((acc, item) => acc + item.uniqueCellCount, 0);
  if (sumUnique !== 131 || queueJson.summary.totalUniqueCellsCovered !== 131 || queueJson.summary.doubleCountedCells !== 0) {
    throw new Error(`verifyOwnerDecisionQueue: Unique cell accounting mismatch (sum=${sumUnique})`);
  }
  const q3 = queueJson.queue.find((q) => q.queueId === 'QUEUE_3_DOMAIN_CLUSTERS');
  const q3SubSum = q3.impact.subClusters.reduce((acc, sc) => acc + sc.cells, 0);
  if (q3.uniqueCellCount !== 94 || q3SubSum !== 94) {
    throw new Error(`verifyOwnerDecisionQueue: Queue 3 must be 94 cells (got ${q3.uniqueCellCount}, subSum=${q3SubSum})`);
  }
  const mdText = fs.readFileSync(QUEUE_MD_PATH, 'utf8');
  if (/Zero-Risk/i.test(mdText) || /"riskProfile":\s*"Zero/i.test(JSON.stringify(queueJson))) {
    throw new Error('verifyOwnerDecisionQueue: Unsupported Zero-Risk claim detected');
  }

  return {
    ok: true,
    packageSha256: recordedSha,
    pinsChecked,
    queueItemsChecked,
    uniqueCellsCovered: sumUnique,
    governanceFailClosed: true,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const res = verifyOwnerDecisionQueue();
    console.log('Owner Decision Queue Verification PASSED:');
    console.log(JSON.stringify(res, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Owner Decision Queue Verification FAILED:');
    console.error(err.message || err);
    process.exit(1);
  }
}
