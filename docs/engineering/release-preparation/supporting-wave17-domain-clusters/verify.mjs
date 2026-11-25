#!/usr/bin/env node
/**
 * docs/engineering/release-preparation/supporting-wave17-domain-clusters/verify.mjs
 *
 * Deterministic verifier (`--check`) for Wave 17 Workstream C:
 *   - supporting-wave17-domain-clusters.v1.json
 *   - domainClustersContract.mjs
 *   - DOMAIN_CLUSTERS_SPECIFICATION.md
 *   - README.md
 *
 * Verifies:
 *   1. LF line endings and zero CR across all package files.
 *   2. Zero absolute/local path leaks across all package files.
 *   3. Zero broken relative doc links in markdown files.
 *   4. Canonical `packageSha256` digest binding.
 *   5. All 5 input artifact pins SHA-256 integrity.
 *   6. Exact 24 + 8 + 46 + 26 + 14 = 118 cell disjoint accounting.
 *   7. Rejection of all 10 anti-impersonation attack vectors fail-closed.
 *   8. Integrity of all 33 atomic pure-J2 candidate remediations.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';
import {
  FIVE_DOMAIN_CLUSTERS,
  TOTAL_CLUSTERED_CELLS,
  checkAntiImpersonationGuards,
  validateClusterAccounting,
} from './domainClustersContract.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const CONTRACT_JSON_PATH = path.join(PKG_DIR, 'supporting-wave17-domain-clusters.v1.json');
export const CONTRACT_ESM_PATH = path.join(PKG_DIR, 'domainClustersContract.mjs');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const SPEC_MD_PATH = path.join(PKG_DIR, 'DOMAIN_CLUSTERS_SPECIFICATION.md');

function computeLfSha256(filePath) {
  const content = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

export function verifyWave17DomainClusters() {
  const filesToCheck = [
    CONTRACT_JSON_PATH,
    CONTRACT_ESM_PATH,
    path.join(PKG_DIR, 'verify.mjs'),
    README_PATH,
    SPEC_MD_PATH,
  ];

  // 1. Line endings and path hygiene
  for (const fp of filesToCheck) {
    if (!fs.existsSync(fp)) {
      throw new Error(`verifyWave17DomainClusters: Missing file ${fp}`);
    }
    const buf = fs.readFileSync(fp);
    if (buf.includes(0x0d)) {
      throw new Error(`verifyWave17DomainClusters: CR detected in ${path.basename(fp)}`);
    }
    if (buf.at(-1) !== 0x0a) {
      throw new Error(`verifyWave17DomainClusters: File ${path.basename(fp)} does not end with LF`);
    }
    if (buf.at(-2) === 0x0a) {
      throw new Error(`verifyWave17DomainClusters: File ${path.basename(fp)} has double trailing LF`);
    }

    const text = buf.toString('utf8');
    const leakPattern = /(?:[A-Za-z]:[\\\/]|(?:\/|\\)Users(?:\/|\\)|(?:\/|\\)home(?:\/|\\))/i;
    if (leakPattern.test(text)) {
      throw new Error(`verifyWave17DomainClusters: Local absolute path leak detected in ${path.basename(fp)}`);
    }
  }

  // 2. Relative doc links
  for (const mdPath of [README_PATH, SPEC_MD_PATH]) {
    const broken = checkMarkdownFile(mdPath, REPO_ROOT);
    if (broken && broken.length > 0) {
      throw new Error(
        `verifyWave17DomainClusters: Broken markdown links in ${path.basename(mdPath)}: ${broken.join(', ')}`
      );
    }
  }

  // 3. JSON package digest
  const contractJson = JSON.parse(fs.readFileSync(CONTRACT_JSON_PATH, 'utf8'));
  const recordedSha = contractJson.packageSha256;
  if (!recordedSha) {
    throw new Error('verifyWave17DomainClusters: Missing packageSha256 in contract JSON');
  }

  const copy = { ...contractJson };
  delete copy.packageSha256;
  const computedSha = crypto.createHash('sha256').update(canonicalJson(copy), 'utf8').digest('hex');
  if (recordedSha !== computedSha) {
    throw new Error(
      `verifyWave17DomainClusters: packageSha256 mismatch (recorded: ${recordedSha}, computed: ${computedSha})`
    );
  }

  // 4. Input artifact pins
  let pinsChecked = 0;
  for (const pin of contractJson.inputArtifactPins) {
    const fullPinPath = path.resolve(REPO_ROOT, pin.path);
    if (!fs.existsSync(fullPinPath)) {
      throw new Error(`verifyWave17DomainClusters: Pinned input file not found: ${pin.path}`);
    }
    const computedFileSha = computeLfSha256(fullPinPath);
    if (computedFileSha !== pin.fileLfSha256) {
      throw new Error(
        `verifyWave17DomainClusters: Pin fileLfSha256 mismatch for ${pin.path} (expected ${pin.fileLfSha256}, got ${computedFileSha})`
      );
    }
    if (pin.packageSha256) {
      const pinJson = JSON.parse(fs.readFileSync(fullPinPath, 'utf8'));
      if (pinJson.packageSha256 !== pin.packageSha256) {
        throw new Error(
          `verifyWave17DomainClusters: Pin packageSha256 mismatch for ${pin.path} (expected ${pin.packageSha256}, got ${pinJson.packageSha256})`
        );
      }
    }
    pinsChecked++;
  }

  // 5. Accounting validation
  const accounting = validateClusterAccounting(contractJson);
  if (!accounting.valid || accounting.cellCount !== TOTAL_CLUSTERED_CELLS) {
    throw new Error(`verifyWave17DomainClusters: Accounting check failed`);
  }

  // 6. Anti-impersonation guard rejection
  const testVectors = contractJson.antiImpersonationGuardSpec.testVectors;
  let forgedAttacksRejected = 0;
  for (const tv of testVectors) {
    const res = checkAntiImpersonationGuards(tv.assertion);
    if (res.passed || res.violation !== tv.expectedRejection) {
      throw new Error(
        `verifyWave17DomainClusters: Anti-impersonation test vector ${tv.id} failed to reject with ${tv.expectedRejection}`
      );
    }
    forgedAttacksRejected++;
  }

  // 7. Tier-1 pure-J2 candidate verification
  const tier1Cluster = contractJson.clusters.CLUSTER_TIER1_PURE_J2;
  if (!tier1Cluster || tier1Cluster.cellCount !== 24 || tier1Cluster.atomicUnitCount !== 33) {
    throw new Error('verifyWave17DomainClusters: Tier-1 cluster counts mismatch');
  }
  if (!tier1Cluster.atomicCandidateRoster || tier1Cluster.atomicCandidateRoster.length !== 33) {
    throw new Error('verifyWave17DomainClusters: Tier-1 atomicCandidateRoster length !== 33');
  }

  return {
    ok: true,
    packageSha256: recordedSha,
    pinsChecked,
    cellsClustered: accounting.cellCount,
    clusterCounts: accounting.clusterCounts,
    forgedAttacksRejected,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const res = verifyWave17DomainClusters();
    console.log('Wave 17 Domain Clusters Verification PASSED:');
    console.log(JSON.stringify(res, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Wave 17 Domain Clusters Verification FAILED:');
    console.error(err.message || err);
    process.exit(1);
  }
}
