#!/usr/bin/env node
/**
 * Fail-closed verifier for Wave 20 Workstreams C & D:
 * docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {
  buildWave20ExternalAcquisitionPackage,
} from '../../../../scripts/build-wave20-external-classical-acquisition.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PKG_JSON_PATH = path.join(
  PKG_DIR,
  'supporting-wave20-external-classical-acquisition.v1.json',
);
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const GENERATOR_PATH = path.join(
  REPO_ROOT,
  'scripts/build-wave20-external-classical-acquisition.mjs',
);

const WAVE19_CENSUS_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/supporting-948-canonical-classification.v1.json',
);
const LEDGER_241_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json',
);

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

function assert(cond, message) {
  if (!cond) throw new Error(`verifyWave20ExternalAcquisition: ${message}`);
}

function sha256Lf(text) {
  return crypto
    .createHash('sha256')
    .update(String(text).replaceAll('\r\n', '\n'), 'utf8')
    .digest('hex');
}

function checkLfAndPathHygiene(absPath) {
  const buf = fs.readFileSync(absPath);
  assert(!buf.includes(0x0d), `CRLF detected in ${path.relative(REPO_ROOT, absPath)}`);
  assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  const text = buf.toString('utf8');
  assert(
    !LOCAL_PATH_LEAK_RE.test(text),
    `Local path leak detected in ${path.relative(REPO_ROOT, absPath)}`,
  );
  return text;
}

function verifyLiveWitness(witness, expectedMatch, cell) {
  assert(witness && witness.mode === 'ENGINE_CAST', `Invalid witness mode for ${cell}`);
  const { normalizedChart, calendar } = castLocalChart(witness.cast);
  assert(
    calendar.certainty === 'COMPUTED' && witness.calendarCertainty === 'COMPUTED',
    `Witness calendar certainty not COMPUTED for ${cell}`,
  );
  const actualPalaces = new Set();
  for (const p of normalizedChart.palaces) {
    for (const s of p.stars) {
      if (s.starId === witness.starId) actualPalaces.add(p.functionId);
    }
  }
  const actualSorted = [...actualPalaces].sort();
  assert(
    JSON.stringify(actualSorted) === JSON.stringify(witness.actualPalaces),
    `Witness actualPalaces mismatch for ${cell}`,
  );
  const matched = actualPalaces.has(witness.expectedPalace);
  assert(
    matched === expectedMatch && witness.matchedTargetPalace === expectedMatch,
    `Witness match mismatch for ${cell}: expected=${expectedMatch}, got=${matched}`,
  );
}

export function verifyWave20ExternalAcquisition() {
  const jsonText = checkLfAndPathHygiene(PKG_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(__filename);
  checkLfAndPathHygiene(GENERATOR_PATH);

  const pkg = JSON.parse(jsonText);

  // 1. Fail-closed governance locks
  assert(
    pkg.schema === 'b3.supporting-wave20-external-classical-acquisition/1',
    'Unexpected schema',
  );
  assert(pkg.status === 'INERT', 'status must be INERT');
  assert(pkg.publication === 'WITHHELD', 'publication must be WITHHELD');
  assert(pkg.registeredInV3Release === false, 'registeredInV3Release must be false');
  assert(pkg.interpretationAllowed === false, 'interpretationAllowed must be false');
  assert(pkg.ownerAuthorized === false, 'ownerAuthorized must be false');
  assert(pkg.releaseAuthorized === false, 'releaseAuthorized must be false');
  assert(pkg.isPermissionToPublish === false, 'isPermissionToPublish must be false');
  assert(pkg.claimedReleasedDelta === 0, 'claimedReleasedDelta must be 0');
  assert(pkg.sourceAuthentication === 'UNRESOLVED', 'sourceAuthentication must be UNRESOLVED');
  assert(pkg.rights === 'UNRESOLVED', 'rights must be UNRESOLVED');
  assert(
    typeof pkg.rightsProvenanceNote === 'string' &&
      pkg.rightsProvenanceNote.includes('CC-BY-SA') &&
      pkg.rightsProvenanceNote.toLowerCase().includes('public-domain'),
    'rightsProvenanceNote must document Public Domain / CC-BY-SA archive provenance',
  );

  // 2. Canonical packageSha256 & deterministic regeneration check
  const { packageSha256: recordedSha, ...pkgWithoutSha } = pkg;
  const computedSha = crypto
    .createHash('sha256')
    .update(canonicalJson(pkgWithoutSha), 'utf8')
    .digest('hex');
  assert(
    recordedSha === computedSha,
    `packageSha256 mismatch: recorded=${recordedSha}, computed=${computedSha}`,
  );
  assert(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');

  const regenerated = buildWave20ExternalAcquisitionPackage();
  assert(
    regenerated.packageSha256 === recordedSha,
    `Artifact drifted from deterministic generator: recorded=${recordedSha}, regenerated=${regenerated.packageSha256}`,
  );

  // 3. Input artifact pins
  assert(
    Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === 2,
    'Expected 2 inputArtifactPins',
  );
  for (const pin of pkg.inputArtifactPins) {
    const abs = path.join(REPO_ROOT, pin.path);
    assert(fs.existsSync(abs), `Missing pinned input: ${pin.path}`);
    assert(
      sha256Lf(fs.readFileSync(abs, 'utf8')) === pin.lfSha256,
      `Input pin SHA mismatch for ${pin.path}`,
    );
  }

  // 4. Disjointness against Wave 19 barred/quarantined/released/ledger241 sets
  const wave19 = JSON.parse(fs.readFileSync(WAVE19_CENSUS_PATH, 'utf8'));
  const ledger241 = JSON.parse(fs.readFileSync(LEDGER_241_PATH, 'utf8'));
  const wave19ByCell = new Map(wave19.cells948.map((r) => [r.cell, r]));
  const ledger241Cells = new Set(ledger241.cells241.map((r) => r.identifiers.cell));

  const seenCells = new Set();
  let newFromNoSource = 0;
  let upgradedFromLocatorOnly = 0;

  assert(
    Array.isArray(pkg.records) && pkg.records.length === 30,
    `Expected 30 acquired records, got ${pkg.records?.length}`,
  );

  for (const rec of pkg.records) {
    assert(!seenCells.has(rec.cell), `Duplicate cell: ${rec.cell}`);
    seenCells.add(rec.cell);

    const w19 = wave19ByCell.get(rec.cell);
    assert(w19, `Cell not in Wave 19 948 census: ${rec.cell}`);
    assert(
      w19.canonicalCategory === 'NO_SOURCE' ||
        w19.canonicalCategory === 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE',
      `Cell ${rec.cell} overlaps barred/quarantined/already-in-pipeline category: ${w19.canonicalCategory}`,
    );
    assert(
      rec.previousWave19Category === w19.canonicalCategory,
      `previousWave19Category mismatch for ${rec.cell}`,
    );
    assert(!ledger241Cells.has(rec.cell), `Cell ${rec.cell} overlaps 241-cell ledger`);

    if (w19.canonicalCategory === 'NO_SOURCE') newFromNoSource++;
    else upgradedFromLocatorOnly++;

    // Per-record fail-closed locks & required provenance fields
    assert(rec.publication === 'WITHHELD', `Record publication not WITHHELD: ${rec.cell}`);
    assert(rec.ownerAuthorized === false, `Record ownerAuthorized not false: ${rec.cell}`);
    assert(rec.releaseAuthorized === false, `Record releaseAuthorized not false: ${rec.cell}`);
    assert(
      rec.isPermissionToPublish === false,
      `Record isPermissionToPublish not false: ${rec.cell}`,
    );
    assert(
      rec.sourceAuthentication === 'UNRESOLVED',
      `Record sourceAuthentication not UNRESOLVED: ${rec.cell}`,
    );
    assert(rec.rights === 'UNRESOLVED', `Record rights not UNRESOLVED: ${rec.cell}`);
    assert(
      typeof rec.sourceTitle === 'string' && rec.sourceTitle.length > 0,
      `Missing sourceTitle for ${rec.cell}`,
    );
    assert(
      typeof rec.edition === 'string' && rec.edition.length > 0,
      `Missing edition for ${rec.cell}`,
    );
    assert(
      typeof rec.chapterOrSection === 'string' && rec.chapterOrSection.length > 0,
      `Missing chapterOrSection for ${rec.cell}`,
    );
    assert(
      typeof rec.sourceUrl === 'string' && rec.sourceUrl.startsWith('https://'),
      `Missing HTTPS sourceUrl for ${rec.cell}`,
    );
    assert(
      typeof rec.classicalText === 'string' && rec.classicalText.length >= 6,
      `Missing classicalText for ${rec.cell}`,
    );
    assert(
      rec.classicalTextSha256 === sha256Lf(rec.classicalText),
      `classicalTextSha256 mismatch for ${rec.cell}`,
    );
    assert(
      typeof rec.vietnameseTranslation === 'string' && rec.vietnameseTranslation.length > 0,
      `Missing vietnameseTranslation for ${rec.cell}`,
    );
    assert(
      typeof rec.schoolAttribution === 'string' && rec.schoolAttribution.length > 0,
      `Missing schoolAttribution for ${rec.cell}`,
    );
    assert(
      rec.conditions && typeof rec.conditions === 'object',
      `Missing conditions for ${rec.cell}`,
    );
    assert(
      Array.isArray(rec.semanticExclusions) && rec.semanticExclusions.length > 0,
      `Missing semanticExclusions for ${rec.cell}`,
    );

    // Live ENGINE_CAST positive & negative witnesses
    verifyLiveWitness(rec.witnesses?.positive, true, rec.cell);
    verifyLiveWitness(rec.witnesses?.negative, false, rec.cell);
  }

  assert(
    pkg.accounting.newEntriesFromNoSource === newFromNoSource && newFromNoSource === 26,
    `newEntriesFromNoSource mismatch: ${newFromNoSource}`,
  );
  assert(
    pkg.accounting.upgradesFromLocatorOnly === upgradedFromLocatorOnly &&
      upgradedFromLocatorOnly === 4,
    `upgradesFromLocatorOnly mismatch: ${upgradedFromLocatorOnly}`,
  );
  assert(
    pkg.accounting.postWave20StructuredPipelineCount === 316,
    `postWave20StructuredPipelineCount mismatch: ${pkg.accounting.postWave20StructuredPipelineCount}`,
  );
  assert(
    pkg.accounting.overlapWithLedger241Count === 0 &&
      pkg.accounting.overlapWithBarredOrQuarantinedCount === 0,
    'Overlap counts must be 0',
  );

  return {
    ok: true,
    acquiredTotalRecords: pkg.records.length,
    newEntriesFromNoSource: newFromNoSource,
    upgradesFromLocatorOnly: upgradedFromLocatorOnly,
    postWave20StructuredPipelineCount: pkg.accounting.postWave20StructuredPipelineCount,
    uniqueClassicalSourcesCount: pkg.sourcesAcquired.length,
    packageSha256: recordedSha,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const res = verifyWave20ExternalAcquisition();
  console.log(JSON.stringify(res, null, 2));
}
