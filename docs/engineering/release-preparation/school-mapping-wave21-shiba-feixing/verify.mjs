#!/usr/bin/env node
/**
 * Fail-closed verifier for Wave 21 Workstream C:
 * docs/engineering/release-preparation/school-mapping-wave21-shiba-feixing/
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PKG_JSON_PATH = path.join(PKG_DIR, 'wave21-shiba-feixing-25-compatibility.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

const EXPECTED_WAVE20_PKG_SHA =
  'f004efa95f523a19c67301e41d8e2919d85d65fa8e8bd64e8223098f8b6a1d93';

const VALID_DISPOSITIONS = new Set([
  'VERIFIED_EQUIVALENT',
  'CONDITIONAL_EQUIVALENCE',
  'SCHOOL_SPECIFIC',
  'NAME_COLLISION',
  'PLACEMENT_CONFLICT',
  'PALACE_SCOPE_CONFLICT',
  'INSUFFICIENT_EVIDENCE',
]);

const EXPECTED_STAR_COUNTS = {
  thien_dieu: 1,
  thien_hinh: 1,
  thien_hu: 3,
  thien_khong: 1,
  thien_phuc: 6,
  thien_quy: 4,
  thien_tho: 8,
  hong_loan: 1,
};

const REQUIRED_ABBREVIATIONS = [
  '杖', '刃', '毛', '異', '哭', '貫', '印', '薇', '庫',
  '姚', '紫', '壽', '福', '貴', '虛', '空', '刑', '紅',
];

const PROTECTED_PATH_PREFIXES = [
  'backend/src/knowledge/v3Release/',
  'backend/src/knowledge/stars/aiReleasePolicy.js',
  'docs/planning/adoption/',
  'docs/tuvi/RELEASE_GOVERNANCE_V2.md',
  'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md',
  'CURRENT_STATUS.md',
  'MASTER_ROADMAP.md',
  'autonomousAuthority/',
  'backend/private/',
  'successor.v1.json',
  'backend/src/engine/',
];

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

function assert(cond, message) {
  if (!cond) throw new Error(`verifyWave21ShibaFeixing: ${message}`);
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

function wrapBranch(n) {
  return ((n - 1 + 120) % 12) + 1;
}

function wanli1607Branch(starId, chiYearIndex, lunarMonth) {
  switch (starId) {
    case 'thien_dieu': return wrapBranch(2 + lunarMonth - 1);
    case 'thien_hinh': return wrapBranch(10 + lunarMonth - 1);
    case 'thien_hu': return wrapBranch(chiYearIndex + 6);
    case 'thien_khong': return wrapBranch(chiYearIndex + 2);
    case 'thien_phuc': return wrapBranch(chiYearIndex + 9);
    case 'thien_quy': return wrapBranch(chiYearIndex + 5);
    case 'thien_tho': return wrapBranch(chiYearIndex + 3);
    case 'hong_loan': return wrapBranch(chiYearIndex + 1);
    default: throw new Error(`Unknown starId ${starId}`);
  }
}

export function verifyWave21ShibaFeixing() {
  const jsonText = checkLfAndPathHygiene(PKG_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(__filename);

  const pkg = JSON.parse(jsonText);

  // 1. Fail-closed governance locks
  assert(pkg.schema === 'b3.school-mapping-wave21-shiba-feixing/1', 'Unexpected schema');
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

  // 2. Canonical packageSha256 & README pin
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
  assert(readmeText.includes(EXPECTED_WAVE20_PKG_SHA), 'README.md must pin Wave 20 packageSha256');

  // 3. Wave 20 pin verification
  assert(
    Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === 1,
    'Expected 1 Wave 20 inputArtifactPin',
  );
  const w20Pin = pkg.inputArtifactPins[0];
  assert(
    w20Pin.packageSha256 === EXPECTED_WAVE20_PKG_SHA,
    `Wave 20 packageSha256 pin mismatch: ${w20Pin.packageSha256}`,
  );
  const w20Abs = path.join(REPO_ROOT, w20Pin.path);
  assert(fs.existsSync(w20Abs), `Missing Wave 20 artifact: ${w20Pin.path}`);
  const w20Raw = fs.readFileSync(w20Abs, 'utf8');
  assert(sha256Lf(w20Raw) === w20Pin.lfSha256, 'Wave 20 lfSha256 mismatch');
  const wave20 = JSON.parse(w20Raw);
  assert(wave20.packageSha256 === EXPECTED_WAVE20_PKG_SHA, 'Wave 20 internal packageSha256 mismatch');
  const w20Wanli = wave20.records.filter((r) => r.sourceId === 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607');
  assert(w20Wanli.length === 25, `Expected 25 Wanli records in Wave 20, got ${w20Wanli.length}`);
  const w20ByCell = new Map(w20Wanli.map((r) => [r.cell, r]));

  // 4. Disposition taxonomy, star profiles, lexicon
  assert(
    Array.isArray(pkg.dispositionTaxonomy) &&
      pkg.dispositionTaxonomy.length === 7 &&
      pkg.dispositionTaxonomy.every((d) => VALID_DISPOSITIONS.has(d)),
    'dispositionTaxonomy must contain the exact 7 dispositions',
  );
  assert(
    Array.isArray(pkg.starProfiles) && pkg.starProfiles.length === 8,
    'Expected 8 starProfiles',
  );
  const profileStars = new Set(pkg.starProfiles.map((p) => p.starId));
  for (const starId of Object.keys(EXPECTED_STAR_COUNTS)) {
    assert(profileStars.has(starId), `Missing starProfile for ${starId}`);
  }
  const lexiconAbbrs = new Set((pkg.shibaFeixingAbbreviationLexicon || []).map((e) => e.abbr));
  for (const abbr of REQUIRED_ABBREVIATIONS) {
    assert(lexiconAbbrs.has(abbr), `Missing abbreviation ${abbr} in lexicon`);
  }

  // 5. 25/25 records, fail-closed locks, dispositions, and live witnesses
  assert(Array.isArray(pkg.records) && pkg.records.length === 25, 'Expected exactly 25 records');
  const seenCells = new Set();
  const actualCounts = Object.fromEntries([...VALID_DISPOSITIONS].map((d) => [d, 0]));
  const actualByStar = {};

  for (const rec of pkg.records) {
    assert(!seenCells.has(rec.cell), `Duplicate cell: ${rec.cell}`);
    seenCells.add(rec.cell);

    const w20Rec = w20ByCell.get(rec.cell);
    assert(w20Rec, `Cell ${rec.cell} missing from Wave 20 Wanli 1607 records`);
    assert(rec.starId === w20Rec.starId && rec.palaceId === w20Rec.palaceId, `Mismatch star/palace for ${rec.cell}`);
    assert(rec.classicalText === w20Rec.classicalText, `classicalText mismatch for ${rec.cell}`);
    assert(rec.classicalTextSha256 === w20Rec.classicalTextSha256, `classicalTextSha256 mismatch for ${rec.cell}`);

    assert(rec.status === 'INERT', `Record status not INERT: ${rec.cell}`);
    assert(rec.publication === 'WITHHELD', `Record publication not WITHHELD: ${rec.cell}`);
    assert(rec.registeredInV3Release === false, `Record registeredInV3Release not false: ${rec.cell}`);
    assert(rec.interpretationAllowed === false, `Record interpretationAllowed not false: ${rec.cell}`);
    assert(rec.ownerAuthorized === false, `Record ownerAuthorized not false: ${rec.cell}`);
    assert(rec.releaseAuthorized === false, `Record releaseAuthorized not false: ${rec.cell}`);
    assert(rec.isPermissionToPublish === false, `Record isPermissionToPublish not false: ${rec.cell}`);
    assert(rec.sourceAuthentication === 'UNRESOLVED', `Record sourceAuthentication not UNRESOLVED: ${rec.cell}`);
    assert(rec.rights === 'UNRESOLVED', `Record rights not UNRESOLVED: ${rec.cell}`);

    assert(VALID_DISPOSITIONS.has(rec.disposition), `Invalid disposition ${rec.disposition} for ${rec.cell}`);
    actualCounts[rec.disposition] += 1;
    actualByStar[rec.starId] = (actualByStar[rec.starId] || 0) + 1;

    // Live castLocalChart verification
    const pw = rec.placementWitness;
    assert(pw && pw.mode === 'ENGINE_CAST_VS_WANLI_1607_FORMULA', `Invalid witness mode for ${rec.cell}`);
    const { normalizedChart, calendar } = castLocalChart(pw.cast);
    assert(calendar.certainty === 'COMPUTED', `Calendar certainty not COMPUTED for ${rec.cell}`);
    const b3Palace = normalizedChart.palaces.find((p) => p.stars.some((s) => s.starId === rec.starId));
    assert(b3Palace, `Star ${rec.starId} not found in castLocalChart for ${rec.cell}`);
    assert(
      b3Palace.branchId === pw.b3EngineResult.starBranchId,
      `B3 witness starBranchId mismatch for ${rec.cell}`,
    );
    const expected1607Branch = wanli1607Branch(
      rec.starId,
      normalizedChart.lunar.chiIndex,
      normalizedChart.lunar.lunarMonth,
    );
    assert(
      expected1607Branch === pw.wanli1607FormulaResult.starBranchId,
      `1607 witness starBranchId mismatch for ${rec.cell}`,
    );
    assert(
      (b3Palace.branchId === expected1607Branch) === pw.starBranchCoincidesOnWitness,
      `starBranchCoincidesOnWitness mismatch for ${rec.cell}`,
    );
  }

  assert(
    Object.keys(actualCounts).length === Object.keys(pkg.accounting.dispositionCounts).length &&
      Object.entries(actualCounts).every(([k, v]) => pkg.accounting.dispositionCounts[k] === v),
    'dispositionCounts mismatch',
  );
  assert(
    Object.keys(actualByStar).length === Object.keys(EXPECTED_STAR_COUNTS).length &&
      Object.entries(EXPECTED_STAR_COUNTS).every(([k, v]) => actualByStar[k] === v),
    'byStarCounts mismatch',
  );

  // 6. Zero protected-path mutations check via git
  const statusOut = execFileSync('git', ['status', '--porcelain'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  for (const line of statusOut.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const rel = line.slice(3).trim().replaceAll('\\', '/');
    for (const prefix of PROTECTED_PATH_PREFIXES) {
      assert(!rel.startsWith(prefix), `Protected path modified: ${rel}`);
    }
  }

  return {
    ok: true,
    totalRecords: pkg.records.length,
    uniqueStarsCovered: Object.keys(actualByStar).length,
    dispositionCounts: actualCounts,
    wave20PackageSha256: EXPECTED_WAVE20_PKG_SHA,
    packageSha256: recordedSha,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const res = verifyWave21ShibaFeixing();
  console.log(JSON.stringify(res, null, 2));
}
