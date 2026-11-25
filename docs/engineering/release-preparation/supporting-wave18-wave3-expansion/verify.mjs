#!/usr/bin/env node
/**
 * Fail-closed verifier for Wave 18 Workstream E2:
 * docs/engineering/release-preparation/supporting-wave18-wave3-expansion/
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {
  verifyEvidenceRecord,
} from '../supporting-wave16-evidence-contracts/evidenceReadinessContract.mjs';
import {
  buildWave18SupportingExpansionPackage,
} from '../../../../scripts/build-wave18-supporting-expansion.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const EXPANSION_JSON_PATH = path.join(PKG_DIR, 'supporting-wave18-wave3-expansion.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const GENERATOR_PATH = path.join(REPO_ROOT, 'scripts/build-wave18-supporting-expansion.mjs');

const LEDGER_241_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json',
);

const LOCAL_PATH_LEAK_RE = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

function assert(cond, message) {
  if (!cond) throw new Error(`verifyWave18SupportingExpansion: ${message}`);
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

function verifyLiveWitness(witness, expectedMatch, cellKey) {
  assert(witness && typeof witness === 'object', `Missing witness for ${cellKey}`);
  const { normalizedChart, calendar } = castLocalChart(witness.cast);
  assert(calendar.certainty === 'COMPUTED', `Non-COMPUTED witness calendar certainty for ${cellKey}`);
  const actualPalaces = normalizedChart.palaces
    .filter((p) => p.stars.some((s) => s.starId === witness.starId))
    .map((p) => p.functionId)
    .sort();
  assert(actualPalaces.length > 0, `Star ${witness.starId} missing in cast chart for ${cellKey}`);
  const matched = actualPalaces.includes(witness.expectedPalace);
  assert(
    matched === expectedMatch,
    `Witness match mismatch for ${cellKey}: expected=${expectedMatch}, got=${matched} (actual=${actualPalaces.join(',')})`,
  );
  assert(
    JSON.stringify(actualPalaces) === JSON.stringify(witness.actualPalaces),
    `Witness actualPalaces drift for ${cellKey}`,
  );
}

export function verifyWave18SupportingExpansion() {
  const jsonText = checkLfAndPathHygiene(EXPANSION_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(__filename);
  checkLfAndPathHygiene(GENERATOR_PATH);

  const pkg = JSON.parse(jsonText);

  // 1. Fail-closed governance locks
  assert(pkg.schema === 'b3.supporting-wave18-wave3-expansion/1', 'Unexpected schema');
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

  const regenerated = buildWave18SupportingExpansionPackage();
  assert(
    regenerated.packageSha256 === recordedSha,
    `Artifact drifted from deterministic generator: recorded=${recordedSha}, regenerated=${regenerated.packageSha256}`,
  );

  // 3. Input artifact pins
  assert(Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === 6, 'Expected 6 inputArtifactPins');
  for (const pin of pkg.inputArtifactPins) {
    const abs = path.join(REPO_ROOT, pin.path);
    assert(fs.existsSync(abs), `Missing pinned input: ${pin.path}`);
    const actualSha = sha256Lf(fs.readFileSync(abs, 'utf8'));
    assert(actualSha === pin.lfSha256, `Input pin SHA mismatch for ${pin.path}`);
  }

  // 4. Exact 49-cell count, zero overlap with 241-cell ledger, and 241 + 49 = 290 / 948 accounting
  const ledger241 = JSON.parse(fs.readFileSync(LEDGER_241_PATH, 'utf8'));
  const in241 = new Set(ledger241.cells241.map((c) => c.identifiers.cell));
  assert(in241.size === 241, `Expected 241 cells in ledger, got ${in241.size}`);

  assert(Array.isArray(pkg.candidates49) && pkg.candidates49.length === 49, 'Expected 49 candidates');
  const seenCells = new Set();
  let readyCount = 0;
  let limitedCount = 0;
  let witnessesVerified = 0;

  for (const rec of pkg.candidates49) {
    assert(!seenCells.has(rec.cell), `Duplicate cell in candidates49: ${rec.cell}`);
    seenCells.add(rec.cell);
    assert(!in241.has(rec.cell), `Overlap detected with 241-cell ledger: ${rec.cell}`);
    assert(rec.cell === `${rec.starId}:${rec.palace}`, `Cell key mismatch: ${rec.cell}`);
    if (rec.w3Status === 'W3_SOURCE_READY') readyCount += 1;
    else if (rec.w3Status === 'W3_SOURCE_LIMITED') limitedCount += 1;
    else throw new Error(`Invalid w3Status for ${rec.cell}: ${rec.w3Status}`);

    // Verify all referenced source files exist and match pinned LF SHA-256
    assert(Array.isArray(rec.sources) && rec.sources.length > 0, `Missing sources for ${rec.cell}`);
    for (const s of rec.sources) {
      const abs = path.join(REPO_ROOT, s.filePath);
      assert(fs.existsSync(abs), `Missing source file ${s.filePath} for ${rec.cell}`);
      assert(sha256Lf(fs.readFileSync(abs, 'utf8')) === s.fileLfSha256, `Source fileLfSha256 mismatch for ${rec.cell}`);
    }

    // Verify evidenceReadinessContract.mjs compliance & proofReceiptSha256
    const evCheck = verifyEvidenceRecord(rec);
    assert(evCheck.ok, `verifyEvidenceRecord failed for ${rec.cell}: ${evCheck.errors.join(', ')}`);

    // Re-verify live ENGINE_CAST positive & negative witnesses
    verifyLiveWitness(rec.witnesses.positiveWitness, true, rec.cell);
    verifyLiveWitness(rec.witnesses.negativeWitness, false, rec.cell);
    witnessesVerified += 2;
  }

  assert(readyCount === 6 && limitedCount === 43, `Expected 6 W3_SOURCE_READY + 43 W3_SOURCE_LIMITED, got ${readyCount} + ${limitedCount}`);
  assert(pkg.accounting.priorWave16PipelineCells === 241, 'priorWave16PipelineCells must be 241');
  assert(pkg.accounting.wave18AddedCells === 49, 'wave18AddedCells must be 49');
  assert(pkg.accounting.overlapWithPrior241 === 0, 'overlapWithPrior241 must be 0');
  assert(pkg.accounting.newStructuredPipelineCells === 290, 'newStructuredPipelineCells must be 290');
  assert(
    pkg.accounting.newStructuredPipelineCells + pkg.accounting.remainingOutsidePipelineTotal === 948,
    '290 + remainingOutsidePipelineTotal must equal 948',
  );

  return {
    ok: true,
    packageSha256: recordedSha,
    candidatesVerified: pkg.candidates49.length,
    w3SourceReady: readyCount,
    w3SourceLimited: limitedCount,
    witnessesVerified,
    newStructuredPipelineCells: pkg.accounting.newStructuredPipelineCells,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
    throw new Error('Usage: node verify.mjs [--check]');
  }
  const res = verifyWave18SupportingExpansion();
  console.log(
    `Wave 18 supporting expansion verify PASSED (${res.candidatesVerified} cells: ${res.w3SourceReady} W3_SOURCE_READY + ${res.w3SourceLimited} W3_SOURCE_LIMITED; ${res.witnessesVerified} live ENGINE_CAST witnesses; 241 -> ${res.newStructuredPipelineCells}/948; sha256=${res.packageSha256}).`,
  );
}
