#!/usr/bin/env node
/**
 * Fail-closed deterministic verifier (`--check`) for Anti 2 Wave 23 Cohort C1 (Workstreams C01-C03):
 *   - `wave23-ming-quanshu-and-source-expansion.v1.json`
 *   - `README.md`
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PACKAGE_JSON_PATH = path.join(PKG_DIR, 'wave23-ming-quanshu-and-source-expansion.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const WAVE22_EXCLUDED_LEAVES = new Set([
  130, 134, 137, 138, 139, 140, 142, 145, 146, 147, 148, 153,
  157, 160, 162, 177, 186, 187, 188, 190, 192, 243, 249, 264,
]);

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assert(cond, msg) {
  if (!cond) throw new Error(`verifyWave23SourcesExpansion: ${msg}`);
}

function assertGovernanceLocks(obj, label) {
  assert(obj?.status === 'INERT', `${label} status must be INERT`);
  assert(obj?.publication === 'WITHHELD', `${label} publication must be WITHHELD`);
  assert(obj?.editorialRelease === 'WITHHELD', `${label} editorialRelease must be WITHHELD`);
  assert(obj?.registeredInV3Release === false, `${label} registeredInV3Release must be false`);
  assert(obj?.interpretationAllowed === false, `${label} interpretationAllowed must be false`);
  assert(obj?.publicExposure === false, `${label} publicExposure must be false`);
  assert(obj?.promotedToCatalog === false, `${label} promotedToCatalog must be false`);
  assert(obj?.runtimeActivated === false, `${label} runtimeActivated must be false`);
  assert(obj?.ownerAuthorized === false, `${label} ownerAuthorized must be false`);
  assert(obj?.releaseAuthorized === false, `${label} releaseAuthorized must be false`);
  assert(obj?.isPermissionToPublish === false, `${label} isPermissionToPublish must be false`);
  assert(obj?.claimedReleasedDelta === 0, `${label} claimedReleasedDelta must be 0`);
  assert(obj?.sourceAuthentication === 'UNRESOLVED', `${label} sourceAuthentication must be UNRESOLVED`);
  assert(obj?.rights === 'UNRESOLVED', `${label} rights must be UNRESOLVED`);
  assert(obj?.expertVerified === false, `${label} expertVerified must be false`);
  assert(obj?.winnerProfileId === null, `${label} winnerProfileId must be null`);
  assert(obj?.decisionOutcome === 'AI_NO_DECISION', `${label} decisionOutcome must be AI_NO_DECISION`);
  assert(obj?.definiteFutureEventPredictionsAllowed === false, `${label} definiteFutureEventPredictionsAllowed must be false`);
  assert(obj?.scoring === 'NONE', `${label} scoring must be NONE`);
  assert(obj?.netting === false, `${label} netting must be false`);
}

function scanKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    assert(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    scanKeys(v, `${prefix}.${k}`);
  }
}

function verifyProofReceipt(obj, label) {
  const clone = structuredClone(obj);
  const recorded = clone.proofReceiptSha256;
  assert(typeof recorded === 'string' && /^[0-9a-f]{64}$/.test(recorded), `${label} missing proofReceiptSha256`);
  delete clone.proofReceiptSha256;
  assert(sha256Lf(canonicalJson(clone)) === recorded, `${label} proofReceiptSha256 mismatch`);
}

const setsEqual = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));

export function verifyWave23MingQuanshuExpansion() {
  for (const fp of [__filename, PACKAGE_JSON_PATH, README_PATH]) {
    const raw = fs.readFileSync(fp);
    assert(!raw.includes(0x0d), `CRLF detected in ${path.relative(REPO_ROOT, fp)}`);
    assert(raw.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, fp)}`);
    assert(raw.at(-2) !== 0x0a, `Extra trailing blank line in ${path.relative(REPO_ROOT, fp)}`);
    const txt = raw.toString('utf8');
    if (fp !== __filename) {
      assert(!LOCAL_PATH_LEAK_RE.test(txt), `Local path leak detected in ${path.relative(REPO_ROOT, fp)}`);
    }
  }

  const broken = checkMarkdownFile(README_PATH, REPO_ROOT);
  assert(broken.length === 0, `Broken markdown links in README.md: ${JSON.stringify(broken)}`);

  const pkg = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
  const { packageSha256, ...rest } = pkg;
  assert(typeof packageSha256 === 'string' && /^[0-9a-f]{64}$/.test(packageSha256), 'Missing packageSha256');
  assert(packageSha256 === sha256Lf(canonicalJson(rest)), 'packageSha256 mismatch');

  scanKeys(pkg);
  assertGovernanceLocks(pkg, 'root');
  assertGovernanceLocks(pkg.governance, 'root.governance');
  assert(JSON.stringify(pkg.workstreams) === JSON.stringify(['C01', 'C02', 'C03']), 'Expected workstreams C01, C02, C03');

  // Verify pinned inputs
  assert(Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === 4, 'Expected 4 inputArtifactPins');
  const pinnedData = {};
  for (const pin of pkg.inputArtifactPins) {
    const abs = path.join(REPO_ROOT, pin.path);
    assert(fs.existsSync(abs), `Missing pinned input ${pin.path}`);
    const raw = fs.readFileSync(abs, 'utf8');
    assert(sha256Lf(raw) === pin.lfSha256, `Pinned input lfSha256 mismatch for ${pin.path}`);
    if (pin.packageSha256) {
      const parsed = JSON.parse(raw);
      assert(parsed.packageSha256 === pin.packageSha256, `Pinned input packageSha256 mismatch for ${pin.path}`);
      pinnedData[pin.path] = parsed;
    }
  }

  // Workstream C01 checks
  const c01 = pkg.workstreamC01;
  assertGovernanceLocks(c01.governanceLocks, 'workstreamC01.governanceLocks');
  verifyProofReceipt(c01, 'workstreamC01');
  assert(c01.readingMethod === 'AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH', 'C01 readingMethod mismatch');
  assert(c01.ocrLayerExcluded === true, 'C01 ocrLayerExcluded must be true');
  assert(
    c01.exemplarIdentityAndAntiDoubleCounting?.antiDoubleCountingStatus === 'DERIVATIVE_REUPLOAD_OF_NAJ_Z060_0001_NEVER_INDEPENDENT',
    'C01 anti-double-counting status mismatch',
  );
  assert(c01.overlapWithWave22Count === 0, 'C01 overlapWithWave22Count must be 0');
  const plates = c01.visuallyInspectedPlatesVols4To7;
  assert(Array.isArray(plates) && plates.length === 35, `Expected 35 new plates in C01, got ${plates?.length}`);
  const seenLeaves = new Set();
  for (const p of plates) {
    assert(p.readingMethod === 'AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH', `${p.transcriptionId} readingMethod mismatch`);
    assert(p.expertVerified === false, `${p.transcriptionId} expertVerified must be false`);
    assert(Number.isInteger(p.iaLeaf) && p.iaLeaf >= 131 && p.iaLeaf <= 263, `${p.transcriptionId} invalid iaLeaf`);
    assert(!WAVE22_EXCLUDED_LEAVES.has(p.iaLeaf), `${p.transcriptionId} duplicates Wave 22 leaf n${p.iaLeaf}`);
    assert(!seenLeaves.has(p.iaLeaf), `Duplicate iaLeaf n${p.iaLeaf} in C01`);
    seenLeaves.add(p.iaLeaf);
    assert(p.najV2Frame === `v2_f${String(p.iaLeaf - 128).padStart(4, '0')}`, `${p.transcriptionId} najV2Frame parity mismatch`);
    assert(p.imageUrl === `https://archive.org/download/20260506_20260506_1217/page/n${p.iaLeaf}_w1500.jpg`, `${p.transcriptionId} imageUrl mismatch`);
    assert(typeof p.originalGlyphs === 'string' && p.originalGlyphs.length > 0, `${p.transcriptionId} empty originalGlyphs`);
    assert(typeof p.normalizedTranscription === 'string' && p.normalizedTranscription.length > 0, `${p.transcriptionId} empty normalizedTranscription`);
    assert(Array.isArray(p.uncertainMarkers) && p.uncertainMarkers.length >= 1, `${p.transcriptionId} missing uncertainMarkers`);
  }

  // Verify J2/J3 comparator hashes on disk
  const j2Lines = lf(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt'), 'utf8')).split('\n');
  const j3Lines = lf(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt'), 'utf8')).split('\n');
  for (const f of c01.codicologicalAndVariantFindings) {
    if (!f.qingComparator) continue;
    const m = /^derived-juan([23])\.txt:(\d+)$/.exec(f.qingComparator.ref);
    assert(m, `Invalid comparator ref ${f.qingComparator.ref}`);
    const lineText = (m[1] === '2' ? j2Lines : j3Lines)[Number(m[2]) - 1];
    assert(lineText === f.qingComparator.text, `Comparator text mismatch at ${f.qingComparator.ref}`);
    assert(sha256Lf(lineText) === f.qingComparator.sha256Lf, `Comparator sha256Lf mismatch at ${f.qingComparator.ref}`);
  }

  // Workstreams C02 & C03 dynamic set audit against Wave 22 accounting
  const w22Acct = pinnedData['docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json'];
  const cells948 = w22Acct.accountingCorrection.mutuallyExclusivePartition948.cells948;
  const expectedLoc34 = new Set(cells948.filter((c) => c.correctedCategory === 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE').map((c) => c.cell));
  const expectedNoSrc400 = new Set(cells948.filter((c) => c.correctedCategory === 'NO_SOURCE').map((c) => c.cell));

  const c02 = pkg.workstreamC02;
  assertGovernanceLocks(c02.governanceLocks, 'workstreamC02.governanceLocks');
  verifyProofReceipt(c02, 'workstreamC02');
  assert(c02.upgradedCount === 0 && c02.upgradedRecords.length === 0, 'C02 upgradedCount must be 0');
  const actualLoc34 = new Set(c02.locatorOnlyAudit34.map((r) => r.cell));
  assert(c02.locatorOnlyAudit34.length === 34 && setsEqual(actualLoc34, expectedLoc34), 'C02 34-cell set mismatch vs Wave 22');

  const c03 = pkg.workstreamC03;
  assertGovernanceLocks(c03.governanceLocks, 'workstreamC03.governanceLocks');
  verifyProofReceipt(c03, 'workstreamC03');
  assert(c03.newEntriesCount === 0 && c03.newAcquiredRecords.length === 0, 'C03 newEntriesCount must be 0');
  const actualNoSrc400 = new Set();
  for (const s of c03.noSourceAuditByStar52) {
    assert(s.palaceCount === s.palaces.length, `Star ${s.starId} palaceCount mismatch`);
    for (const p of s.palaces) actualNoSrc400.add(`${s.starId}:${p}`);
  }
  assert(c03.noSourceAuditByStar52.length === 52 && setsEqual(actualNoSrc400, expectedNoSrc400), 'C03 400-cell NO_SOURCE set mismatch vs Wave 22');
  assert(c03.nonOverlappingAccountingSummary.overlapWithW19W20W21Count === 0, 'Overlap count must be 0');
  assert(c03.nonOverlappingAccountingSummary.overlapWithBarredQuarantinedUnreachableCount === 0, 'Barred/quarantined/unreachable overlap must be 0');

  // Live castLocalChart reachability spot-check confirming fixed-seat thien_thuong/thien_su invariant
  const { normalizedChart } = castLocalChart({ year: 1984, month: 1, day: 15, hour: 9, gender: 1 });
  const thuongSeats = normalizedChart.palaces.filter((p) => p.stars.some((s) => s.starId === 'thien_thuong')).map((p) => p.functionId);
  const suSeats = normalizedChart.palaces.filter((p) => p.stars.some((s) => s.starId === 'thien_su')).map((p) => p.functionId);
  assert(JSON.stringify(thuongSeats) === JSON.stringify(['no_boc']), 'thien_thuong must stay fixed at no_boc');
  assert(JSON.stringify(suSeats) === JSON.stringify(['tat_ach']), 'thien_su must stay fixed at tat_ach');

  const readme = fs.readFileSync(README_PATH, 'utf8');
  assert(readme.includes(packageSha256), 'README.md must pin exact packageSha256');
  for (let i = 1; i <= 5; i += 1) {
    assert(readme.includes(`Handoff Point ${i}`), `README.md missing Handoff Point ${i}`);
  }

  return {
    packageSha256,
    newPlatesInspected: plates.length,
    codicologicalAndVariantFindings: c01.codicologicalAndVariantFindings.length,
    locatorOnlyAudited: actualLoc34.size,
    noSourceAudited: actualNoSrc400.size,
    upgradedOrNewCount: 0,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave23MingQuanshuExpansion();
  console.log(
    `PASS Wave 23 C1 check: ${res.newPlatesInspected} new Vols.4-7 plates, ${res.codicologicalAndVariantFindings} findings, `
    + `${res.locatorOnlyAudited} locator-only audited (0 upgraded), ${res.noSourceAudited} NO_SOURCE audited (0 new) `
    + `(sha=${res.packageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
