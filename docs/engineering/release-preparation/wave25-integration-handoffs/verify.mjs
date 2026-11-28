#!/usr/bin/env node
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';
import {
  CANONICAL_PRIVILEGED_PROTECTED_PATHS,
  auditB3ResearchMergePolicy,
  deriveTrustedRepoState,
  getCanonicalProductionAdapters,
  matchesPathRule,
} from '../../../../backend/src/knowledge/semantics/autonomousAuthority/index.js';
import { verifyAuditReceiptBytes } from '../../../../backend/src/knowledge/semantics/autonomousAuthority/auditChain.js';
import { EXTENDED_FORMATIONS_PARTITION_INVARIANT } from '../../../../backend/private/trungChau60/extendedFormationsUnified.js';
import { evaluateRelativeOffsetBranchLeaf } from '../../../../backend/private/formationsV3Ext/operatorsBasicExt.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const AUDIT_JSON_PATH = path.join(PKG_DIR, 'wave25-integration-audit.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const AUTH_TEST_PATH = path.join(REPO_ROOT, 'backend/test/wave25AuthorityCompletion.test.mjs');
export const AUDIT_TEST_PATH = path.join(REPO_ROOT, 'backend/test/wave25Wave24IntegrationAudit.test.mjs');

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

function checkFileHygiene(absPath) {
  assert.ok(fs.existsSync(absPath), `Missing file: ${path.relative(REPO_ROOT, absPath)}`);
  const buf = fs.readFileSync(absPath);
  assert.ok(!buf.includes(0x0d), `CRLF found in ${path.relative(REPO_ROOT, absPath)}`);
  assert.equal(buf.at(-1), 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  const text = buf.toString('utf8');
  assert.ok(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak in ${path.relative(REPO_ROOT, absPath)}`);
  return text;
}

export function computeAuditPackageSha256(doc) {
  const { packageSha256: _ignored, ...rest } = doc;
  return crypto.createHash('sha256').update(canonicalJson(rest), 'utf8').digest('hex');
}

export function verifyWave25IntegrationAudit() {
  const jsonText = checkFileHygiene(AUDIT_JSON_PATH);
  checkFileHygiene(README_PATH);
  checkFileHygiene(AUTH_TEST_PATH);
  checkFileHygiene(AUDIT_TEST_PATH);

  const linkIssues = checkMarkdownFile(README_PATH, REPO_ROOT);
  assert.deepEqual(linkIssues, [], `Broken markdown links: ${JSON.stringify(linkIssues)}`);

  const doc = JSON.parse(jsonText);
  assert.equal(doc.schema, 'b3.wave25-authority-and-integration-audit/1');
  assert.equal(doc.governance.status, 'INERT');
  assert.equal(doc.governance.publication, 'WITHHELD');
  assert.equal(doc.governance.interpretationAllowed, false);
  assert.equal(doc.governance.publicExposure, false);
  assert.equal(doc.governance.liveProductionExecution, 'TEMPORARILY_UNAVAILABLE');
  assert.equal(doc.workstreamF_authTechnicalCompletion.items.length, 6);

  const expectedDigest = computeAuditPackageSha256(doc);
  assert.equal(doc.packageSha256, expectedDigest, 'packageSha256 mismatch');

  // Verify live repository state & policy audit invariants
  const liveState = deriveTrustedRepoState({ repoRoot: REPO_ROOT, baseRef: 'origin/main', stage: 'ADOPTION_PR' });
  assert.equal(liveState.remoteRepositoryVerified, false);
  assert.equal(liveState.remoteIdentityStatus, 'UNVERIFIED');
  assert.equal(liveState.delegationPinnedOnTrustedBase, false);

  const policyAudit = auditB3ResearchMergePolicy({ repoRoot: REPO_ROOT, stage: 'ADOPTION_PR', changedPaths: ['.b3/research-policy.json'] });
  assert.equal(policyAudit.ownerEscalationRequired, true);
  assert.equal(policyAudit.privilegedAutoMergePermitted, false);
  assert.equal(CANONICAL_PRIVILEGED_PROTECTED_PATHS.length, 11);
  assert.equal(matchesPathRule('./.b3//research-policy.json', '.b3/research-policy.json'), true);
  assert.equal(Object.isFrozen(getCanonicalProductionAdapters()), true);
  assert.equal(typeof verifyAuditReceiptBytes, 'function');

  // Verify Wave 24 63-catalog partition + combo_22 bypass signature remains accurately documented
  assert.equal(EXTENDED_FORMATIONS_PARTITION_INVARIANT.totalCatalogCombinations, 63);
  assert.equal(EXTENDED_FORMATIONS_PARTITION_INVARIANT.zeroOverlapVerified, true);
  assert.equal(typeof evaluateRelativeOffsetBranchLeaf, 'function');

  const g03 = doc.workstreamG_wave24AuditAndHandoffs.g03_m6m7Consistency;
  assert.equal(g03.privateGaps, 0);
  assert.equal(g03.anti1SharedRuntimeGaps, 0);
  assert.equal(g03.invariantViolations, 0);

  return {
    ok: true,
    schema: doc.schema,
    packageSha256: doc.packageSha256,
    authItemsCount: doc.workstreamF_authTechnicalCompletion.items.length,
    catalogTotal: EXTENDED_FORMATIONS_PARTITION_INVARIANT.totalCatalogCombinations,
    m6m7ReportDigest: g03.reportDigest,
  };
}

if (process.argv.includes('--check')) {
  console.log(JSON.stringify(verifyWave25IntegrationAudit(), null, 2));
}
