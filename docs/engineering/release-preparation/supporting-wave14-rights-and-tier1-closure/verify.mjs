#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 14 PR 1:
 *   - `source-rights-authentication-closure.v1.json` (Workstream A)
 *   - `tier1-28-independent-evidence-closure.v1.json` (Workstream B)
 *
 * Verifies LF-only endings, canonical `packageSha256` self-digests, exact on-disk SHA-256 bindings
 * for pinned baseline files, strict WITHHELD/UNRESOLVED governance locks, zero local absolute paths,
 * and zero broken markdown links.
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
export const RIGHTS_JSON_PATH = path.join(PKG_DIR, 'source-rights-authentication-closure.v1.json');
export const TIER1_JSON_PATH = path.join(PKG_DIR, 'tier1-28-independent-evidence-closure.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const RIGHTS_MD_PATH = path.join(PKG_DIR, 'SOURCE_RIGHTS_AND_AUTHENTICATION_CLOSURE.md');
export const TIER1_MD_PATH = path.join(PKG_DIR, 'TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md');

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

export function verifyWave14RightsAndTier1Closure() {
  const trackedFiles = [
    __filename,
    RIGHTS_JSON_PATH,
    TIER1_JSON_PATH,
    README_PATH,
    RIGHTS_MD_PATH,
    TIER1_MD_PATH,
  ];
  for (const fp of trackedFiles) {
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

  for (const md of [README_PATH, RIGHTS_MD_PATH, TIER1_MD_PATH]) {
    const broken = checkMarkdownFile(md, REPO_ROOT);
    assertCondition(broken.length === 0, `Broken markdown links in ${path.basename(md)}: ${JSON.stringify(broken)}`);
  }

  const rightsRaw = fs.readFileSync(RIGHTS_JSON_PATH, 'utf8');
  const tier1Raw = fs.readFileSync(TIER1_JSON_PATH, 'utf8');

  const rightsDoc = JSON.parse(rightsRaw);
  const tier1Doc = JSON.parse(tier1Raw);

  for (const [label, doc] of [
    ['rightsDoc', rightsDoc],
    ['tier1Doc', tier1Doc],
  ]) {
    const { packageSha256, ...rest } = doc;
    assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, `${label} missing packageSha256`);
    assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), `${label} packageSha256 mismatch`);
    assertCondition(doc.publication === 'WITHHELD', `${label} publication must stay WITHHELD`);
    assertCondition(doc.registeredInV3Release === false, `${label} registeredInV3Release must stay false`);
    assertCondition(doc.interpretationAllowed === false, `${label} interpretationAllowed must stay false`);
    assertCondition(doc.sourceAuthentication === 'UNRESOLVED', `${label} sourceAuthentication must stay UNRESOLVED`);
    assertCondition(doc.rights === 'UNRESOLVED', `${label} rights must stay UNRESOLVED`);
  }

  // Verify Workstream A pinned on-disk evidence hashes + verifiedRepoBaseline v3-release hash
  const v3Art = rightsDoc.verifiedRepoBaseline.v3ReleaseArtifact;
  const v3ReleaseFull = path.join(REPO_ROOT, v3Art.path);
  assertCondition(fs.existsSync(v3ReleaseFull), `Missing v3ReleaseArtifact path: ${v3Art.path}`);
  assertCondition(
    sha256Lf(fs.readFileSync(v3ReleaseFull, 'utf8')) === v3Art.lfSha256,
    'WS-A verifiedRepoBaseline.v3ReleaseArtifact.lfSha256 mismatch',
  );
  assertCondition(Array.isArray(rightsDoc.pinnedEvidenceCatalog) && rightsDoc.pinnedEvidenceCatalog.length >= 15, 'Expected >=15 pinned evidence items in WS-A');
  for (const item of rightsDoc.pinnedEvidenceCatalog) {
    const full = path.join(REPO_ROOT, item.path);
    assertCondition(fs.existsSync(full), `Missing WS-A pinned file: ${item.path}`);
    const actual = sha256Lf(fs.readFileSync(full, 'utf8'));
    assertCondition(actual === item.lfSha256, `WS-A SHA-256 mismatch on ${item.path}: expected ${item.lfSha256}, got ${actual}`);
  }
  assertCondition(rightsDoc.governanceLock.releaseAuthorized === false, 'WS-A releaseAuthorized must be false');
  assertCondition(rightsDoc.governanceLock.authenticatedSourcesCount === 0, 'WS-A authenticatedSourcesCount must be 0');
  assertCondition(rightsDoc.governanceLock.clearedRightsCount === 0, 'WS-A clearedRightsCount must be 0');

  // Verify Workstream B pinned input hashes & 24+4=28 unit counts + exact line-span hashes
  for (const [k, info] of Object.entries(tier1Doc.verifiedInputs)) {
    if (info?.scratchPath) continue;
    assertCondition(Boolean(info?.path && info?.lfSha256), `Malformed WS-B verifiedInputs entry ${k}`);
    const full = path.join(REPO_ROOT, info.path);
    assertCondition(fs.existsSync(full), `Missing WS-B verified input ${k}: ${info.path}`);
    const actual = sha256Lf(fs.readFileSync(full, 'utf8'));
    assertCondition(actual === info.lfSha256, `WS-B SHA-256 mismatch on ${info.path}`);
  }

  const p1Units = tier1Doc.part1PureJ2Closure_33to57.units;
  const p2Units = tier1Doc.part2BatchK1WikisourceClosure_57to61.units;
  assertCondition(Array.isArray(p1Units) && p1Units.length === 24, `Expected 24 pure-J2 units, got ${p1Units?.length}`);
  assertCondition(Array.isArray(p2Units) && p2Units.length === 4, `Expected 4 Batch K1 units, got ${p2Units?.length}`);
  const cellSet = new Set([...p1Units, ...p2Units].map((u) => u.cell));
  assertCondition(cellSet.size === 28, `Expected 28 distinct Tier-1 cells, got ${cellSet.size}`);

  const fileLineCache = new Map();
  const getLines = (relPath) => {
    if (!fileLineCache.has(relPath)) {
      const full = path.join(REPO_ROOT, relPath);
      assertCondition(fs.existsSync(full), `Missing source file: ${relPath}`);
      fileLineCache.set(relPath, lf(fs.readFileSync(full, 'utf8')).split('\n'));
    }
    return fileLineCache.get(relPath);
  };
  for (const u of p1Units) {
    const v = u.derivedJuan2Verification;
    const lines = getLines(v.path);
    const span = lines.slice(v.line - 1, v.endLine).join('\n');
    assertCondition(sha256Lf(span) === v.lfSpanSha256, `J2 span hash mismatch for ${u.unitId} (${v.path}:${v.line}-${v.endLine})`);
  }
  for (const u of p2Units) {
    const v = u.qingKuXuVerification;
    const lines = getLines(v.path);
    const lineText = lines[v.lineNumber - 1];
    assertCondition(sha256Lf(lineText) === v.lineSha256, `qing-ku-xu line hash mismatch for ${u.unitId}`);
    assertCondition(lineText.includes(v.clause), `qing-ku-xu clause missing on line ${v.lineNumber} for ${u.unitId}`);
    assertCondition(sha256Lf(v.clause) === v.clauseSha256, `qing-ku-xu clause hash mismatch for ${u.unitId}`);
  }

  return {
    rightsPackageSha256: rightsDoc.packageSha256,
    tier1PackageSha256: tier1Doc.packageSha256,
    pinnedEvidenceVerified: rightsDoc.pinnedEvidenceCatalog.length,
    tier1PureJ2Count: p1Units.length,
    tier1BatchK1Count: p2Units.length,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave14RightsAndTier1Closure();
  console.log(
    `PASS Wave 14 Rights & Tier-1 Closure check: ${res.pinnedEvidenceVerified} pinned files verified, `
    + `${res.tier1PureJ2Count} pure-J2 + ${res.tier1BatchK1Count} Batch K1 = 28 Tier-1 cells `
    + `(rightsSha=${res.rightsPackageSha256.slice(0, 12)}, tier1Sha=${res.tier1PackageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
