#!/usr/bin/env node
/**
 * Fail-closed verifier for Wave 19 Workstreams D1 & D2:
 * docs/engineering/release-preparation/supporting-wave19-canonical-948-census/
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  CANONICAL_CATEGORIES,
  buildWave19Canonical948CensusPackage,
} from '../../../../scripts/build-wave19-canonical-948-census.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PKG_JSON_PATH = path.join(PKG_DIR, 'supporting-948-canonical-classification.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const GENERATOR_PATH = path.join(REPO_ROOT, 'scripts/build-wave19-canonical-948-census.mjs');

const V3_RELEASE_PATH = path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json');
const LEDGER_241_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json',
);
const WAVE18_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave18-wave3-expansion/supporting-wave18-wave3-expansion.v1.json',
);
const CENSUS14_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json',
);

const LOCAL_PATH_LEAK_RE = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

function assert(cond, message) {
  if (!cond) throw new Error(`verifyWave19Canonical948Census: ${message}`);
}

function sha256Lf(text) {
  return crypto.createHash('sha256').update(String(text).replaceAll('\r\n', '\n'), 'utf8').digest('hex');
}

function checkLfAndPathHygiene(absPath) {
  const buf = fs.readFileSync(absPath);
  assert(!buf.includes(0x0d), `CRLF detected in ${path.relative(REPO_ROOT, absPath)}`);
  assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  const text = buf.toString('utf8');
  assert(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak detected in ${path.relative(REPO_ROOT, absPath)}`);
  return text;
}

function parseLocatorRange(locator) {
  const m = /^L(\d+)(?:-L(\d+))?$/.exec(locator);
  assert(m, `Invalid line locator format: ${locator}`);
  const start = Number(m[1]);
  const end = m[2] ? Number(m[2]) : start;
  assert(start >= 1 && end >= start, `Invalid line range: ${locator}`);
  return [start, end];
}

export function verifyWave19Canonical948Census() {
  const jsonText = checkLfAndPathHygiene(PKG_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(__filename);
  checkLfAndPathHygiene(GENERATOR_PATH);

  const pkg = JSON.parse(jsonText);

  // 1. Fail-closed governance locks
  assert(pkg.schema === 'b3.supporting-wave19-canonical-948-census/1', 'Unexpected schema');
  assert(pkg.publication === 'WITHHELD', 'publication must be WITHHELD');
  assert(pkg.registeredInV3Release === false, 'registeredInV3Release must be false');
  assert(pkg.interpretationAllowed === false, 'interpretationAllowed must be false');
  assert(pkg.ownerAuthorized === false, 'ownerAuthorized must be false');
  assert(pkg.releaseAuthorized === false, 'releaseAuthorized must be false');
  assert(pkg.isPermissionToPublish === false, 'isPermissionToPublish must be false');
  assert(pkg.claimedReleasedDelta === 0, 'claimedReleasedDelta must be 0');
  assert(pkg.sourceAuthentication === 'UNRESOLVED', 'sourceAuthentication must be UNRESOLVED');
  assert(pkg.rights === 'UNRESOLVED', 'rights must be UNRESOLVED');

  // 2. Canonical packageSha256 & deterministic regeneration check
  const { packageSha256: recordedSha, ...pkgWithoutSha } = pkg;
  const computedSha = crypto.createHash('sha256').update(canonicalJson(pkgWithoutSha), 'utf8').digest('hex');
  assert(recordedSha === computedSha, `packageSha256 mismatch: recorded=${recordedSha}, computed=${computedSha}`);
  assert(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');

  const regenerated = buildWave19Canonical948CensusPackage();
  assert(
    regenerated.packageSha256 === recordedSha,
    `Artifact drifted from deterministic generator: recorded=${recordedSha}, regenerated=${regenerated.packageSha256}`,
  );

  // 3. Input artifact pins
  assert(Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === 7, 'Expected 7 inputArtifactPins');
  for (const pin of pkg.inputArtifactPins) {
    const abs = path.join(REPO_ROOT, pin.path);
    assert(fs.existsSync(abs), `Missing pinned input: ${pin.path}`);
    assert(sha256Lf(fs.readFileSync(abs, 'utf8')) === pin.lfSha256, `Input pin SHA mismatch for ${pin.path}`);
  }

  // 4. Exact 948/948 mutually exclusive accounting
  const census14 = JSON.parse(fs.readFileSync(CENSUS14_PATH, 'utf8'));
  const v3 = JSON.parse(fs.readFileSync(V3_RELEASE_PATH, 'utf8'));
  const ledger241 = JSON.parse(fs.readFileSync(LEDGER_241_PATH, 'utf8'));
  const wave18 = JSON.parse(fs.readFileSync(WAVE18_PATH, 'utf8'));

  const expectedUniverse = new Set(census14.cells.map((c) => c.cell));
  assert(expectedUniverse.size === 948, `Expected 948 cells in census14, got ${expectedUniverse.size}`);

  const supportingStars = new Set(census14.cells.map((c) => c.starId));
  const v3ReleasedCells = new Set(
    v3.candidates
      .filter((c) => c.publication === 'released' && c.publicContent && supportingStars.has(c.publicContent.starId))
      .map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`),
  );
  assert(v3ReleasedCells.size === 33, `Expected 33 live released supporting cells, got ${v3ReleasedCells.size}`);

  const in241 = new Set(ledger241.cells241.map((c) => c.identifiers.cell));
  const in49 = new Set(wave18.candidates49.map((c) => c.cell));
  assert(in241.size === 241, `Expected 241 ledger cells, got ${in241.size}`);
  assert(in49.size === 49, `Expected 49 wave18 cells, got ${in49.size}`);

  assert(Array.isArray(pkg.cells948) && pkg.cells948.length === 948, 'Expected 948 entries in cells948');
  const seen = new Set();
  const recomputedCounts = Object.fromEntries(CANONICAL_CATEGORIES.map((k) => [k, 0]));
  const allowedCategories = new Set(CANONICAL_CATEGORIES);

  for (const rec of pkg.cells948) {
    assert(!seen.has(rec.cell), `Duplicate cell in cells948: ${rec.cell}`);
    seen.add(rec.cell);
    assert(expectedUniverse.has(rec.cell), `Unknown cell outside 948 universe: ${rec.cell}`);
    assert(rec.cell === `${rec.starId}:${rec.palaceId}`, `Cell key mismatch: ${rec.cell}`);
    assert(allowedCategories.has(rec.canonicalCategory), `Invalid category ${rec.canonicalCategory} for ${rec.cell}`);
    assert(rec.inV3Released === v3ReleasedCells.has(rec.cell), `inV3Released mismatch for ${rec.cell}`);
    assert(rec.inLedger241 === in241.has(rec.cell), `inLedger241 mismatch for ${rec.cell}`);
    assert(rec.inWave18Candidates49 === in49.has(rec.cell), `inWave18Candidates49 mismatch for ${rec.cell}`);
    recomputedCounts[rec.canonicalCategory] += 1;
  }

  assert(seen.size === 948, `Expected 948 unique cells, got ${seen.size}`);
  assert(
    JSON.stringify(recomputedCounts) === JSON.stringify(pkg.accounting.categoryCounts),
    'Recorded categoryCounts drift from cells948',
  );
  assert(pkg.accounting.overlapCount === 0, 'overlapCount must be 0');
  assert(pkg.accounting.omissionCount === 0, 'omissionCount must be 0');
  assert(pkg.accounting.sumExactEquals948 === true, 'sumExactEquals948 must be true');

  // 5. Reconciliation identities (473 vs 290 vs 646)
  assert(pkg.reconciliation.structuredPipeline290Breakdown.total === 290, 'structuredPipeline290 must be 290');
  assert(pkg.reconciliation.censusWave14Reconciliation.exactMatch473 === true, 'census14 473 reconciliation failed');
  assert(pkg.reconciliation.censusWave14Reconciliation.exactMatch475 === true, 'census14 475 reconciliation failed');
  assert(pkg.reconciliation.wave18Reconciliation.exactMatch646 === true, 'wave18 646 reconciliation failed');

  // 6. D2 passage audit pins & disproved near-miss span hashes
  const d2 = pkg.d2PassageAudit;
  assert(d2.auditedLimitedCellsCount === 43, 'Expected 43 audited W3_SOURCE_LIMITED cells');
  assert(Array.isArray(d2.records43) && d2.records43.length === 43, 'Expected 43 D2 records');
  assert(
    d2.upgradedToSourceReadyCount + d2.remainingLocatorOnlyCount === 43,
    'D2 upgraded + remaining must equal 43',
  );
  assert(d2.auditedClassicalTextFiles26.length === 26, 'Expected 26 audited classical text files');

  for (const tf of d2.auditedClassicalTextFiles26) {
    const abs = path.join(REPO_ROOT, tf.filePath);
    assert(fs.existsSync(abs), `Missing audited classical text file: ${tf.filePath}`);
    assert(sha256Lf(fs.readFileSync(abs, 'utf8')) === tf.fileLfSha256, `Audited file SHA mismatch: ${tf.filePath}`);
  }

  for (const nm of d2.disprovedNearMisses) {
    const abs = path.join(REPO_ROOT, nm.filePath);
    assert(fs.existsSync(abs), `Missing near-miss file: ${nm.filePath}`);
    const [start, end] = parseLocatorRange(nm.locator);
    const lines = fs.readFileSync(abs, 'utf8').replaceAll('\r\n', '\n').split('\n');
    const spanText = lines.slice(start - 1, end).join('\n');
    assert(sha256Lf(spanText) === nm.spanLfSha256, `Near-miss spanLfSha256 mismatch for ${nm.id}`);
  }

  return {
    ok: true,
    packageSha256: recordedSha,
    totalClassifiedCells: seen.size,
    categoryCounts: recomputedCounts,
    d2AuditedCount: d2.records43.length,
    d2UpgradedCount: d2.upgradedToSourceReadyCount,
    d2RemainingLocatorOnlyCount: d2.remainingLocatorOnlyCount,
    d2ClassicalFilesPinned: d2.auditedClassicalTextFiles26.length,
    d2DisprovedNearMissesVerified: d2.disprovedNearMisses.length,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const result = verifyWave19Canonical948Census();
  console.log(JSON.stringify(result, null, 2));
}
