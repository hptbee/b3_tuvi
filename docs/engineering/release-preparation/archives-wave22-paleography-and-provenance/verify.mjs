#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 22 (Workstreams C, D, E, U):
 *   - `wave22-archives-paleography-provenance.v1.json`
 *   - `README.md`
 *
 * Verifies LF endings, path hygiene, markdown links, canonical `packageSha256`,
 * all workstream and sub-dossier `proofReceiptSha256` digests, strict INERT/WITHHELD/
 * AI_NO_DECISION locks, absence of forbidden evaluative keys, anti-double-counting
 * locks on ia:20260506_20260506_1217 vs NAJ 子060-0001, AI_ASSISTED_PRELIMINARY
 * labels, pinned repo anchor file SHA-256s, J2/J3 comparator hashes, and 5-point handoff.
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
export const PACKAGE_JSON_PATH = path.join(PKG_DIR, 'wave22-archives-paleography-provenance.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

function assertGovernanceLocks(obj, label) {
  assertCondition(obj?.status === 'INERT', `${label} status must be INERT`);
  assertCondition(obj?.publication === 'WITHHELD', `${label} publication must be WITHHELD`);
  assertCondition(obj?.editorialRelease === 'WITHHELD', `${label} editorialRelease must be WITHHELD`);
  assertCondition(obj?.registeredInV3Release === false, `${label} registeredInV3Release must be false`);
  assertCondition(obj?.interpretationAllowed === false, `${label} interpretationAllowed must be false`);
  assertCondition(obj?.publicExposure === false, `${label} publicExposure must be false`);
  assertCondition(obj?.promotedToCatalog === false, `${label} promotedToCatalog must be false`);
  assertCondition(obj?.runtimeActivated === false, `${label} runtimeActivated must be false`);
  assertCondition(obj?.ownerAuthorized === false, `${label} ownerAuthorized must be false`);
  assertCondition(obj?.releaseAuthorized === false, `${label} releaseAuthorized must be false`);
  assertCondition(obj?.isPermissionToPublish === false, `${label} isPermissionToPublish must be false`);
  assertCondition(obj?.claimedReleasedDelta === 0, `${label} claimedReleasedDelta must be 0`);
  assertCondition(obj?.sourceAuthentication === 'UNRESOLVED', `${label} sourceAuthentication must be UNRESOLVED`);
  assertCondition(obj?.rights === 'UNRESOLVED', `${label} rights must be UNRESOLVED`);
  assertCondition(obj?.expertVerified === false, `${label} expertVerified must be false`);
  assertCondition(obj?.winnerProfileId === null, `${label} winnerProfileId must be null`);
  assertCondition(obj?.decisionOutcome === 'AI_NO_DECISION', `${label} decisionOutcome must be AI_NO_DECISION`);
  assertCondition(obj?.definiteFutureEventPredictionsAllowed === false, `${label} definiteFutureEventPredictionsAllowed must be false`);
  assertCondition(obj?.scoring === 'NONE', `${label} scoring must be NONE`);
  assertCondition(obj?.netting === false, `${label} netting must be false`);
}

function scanKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    assertCondition(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    scanKeys(v, `${prefix}.${k}`);
  }
}

function verifyProofReceipt(obj, label) {
  const clone = structuredClone(obj);
  const recorded = clone.proofReceiptSha256;
  assertCondition(typeof recorded === 'string' && /^[0-9a-f]{64}$/.test(recorded), `${label} missing proofReceiptSha256`);
  delete clone.proofReceiptSha256;
  assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `${label} proofReceiptSha256 mismatch`);
}

export function verifyWave22ArchivesPaleography() {
  const trackedFiles = [__filename, PACKAGE_JSON_PATH, README_PATH];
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

  const broken = checkMarkdownFile(README_PATH, REPO_ROOT);
  assertCondition(broken.length === 0, `Broken markdown links in README.md: ${JSON.stringify(broken)}`);

  const doc = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
  const { packageSha256, ...rest } = doc;
  assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, 'Missing packageSha256');
  assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), 'packageSha256 mismatch');

  scanKeys(doc);
  assertGovernanceLocks(doc, 'root');
  assertGovernanceLocks(doc.governance, 'root.governance');
  assertCondition(JSON.stringify(doc.workstreams) === JSON.stringify(['C', 'D', 'E', 'U']), 'Expected workstreams C, D, E, U');

  // Workstream C checks
  const wc = doc.workstreamC;
  assertGovernanceLocks(wc.governanceLocks, 'workstreamC.governanceLocks');
  verifyProofReceipt(wc, 'workstreamC');
  assertCondition(wc.readingMethod === 'AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH', 'workstreamC readingMethod mismatch');
  assertCondition(wc.ocrLayerExcluded === true, 'workstreamC must exclude OCR layer');
  assertCondition(wc.exemplarIdentityProof?.antiDoubleCountingStatus === 'DERIVATIVE_REUPLOAD_OF_NAJ_Z060_0001_NEVER_INDEPENDENT', 'workstreamC anti-double-counting status mismatch');
  assertCondition(wc.fascicleAndVolumeLeafMap?.volumes?.length === 8, 'Expected TOC + 7 volumes in leaf map');
  assertCondition(wc.targetedTranscriptionsVols4To7?.length >= 16, 'Expected >=16 Vols. 4-7 visual transcriptions');
  for (const t of wc.targetedTranscriptionsVols4To7) {
    assertCondition(t.readingMethod === 'AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH', `${t.transcriptionId} readingMethod mismatch`);
    assertCondition(Number.isInteger(t.iaLeaf) && t.iaLeaf >= 130 && t.iaLeaf <= 265, `${t.transcriptionId} invalid Vols. 4-7 iaLeaf`);
    assertCondition(typeof t.originalGlyphs === 'string' && t.originalGlyphs.length > 0, `${t.transcriptionId} empty originalGlyphs`);
    assertCondition(typeof t.normalizedTranscription === 'string' && t.normalizedTranscription.length > 0, `${t.transcriptionId} empty normalizedTranscription`);
    assertCondition(Array.isArray(t.uncertainMarkers) && t.uncertainMarkers.length >= 1, `${t.transcriptionId} missing uncertainMarkers`);
    assertCondition(typeof t.imageUrl === 'string' && t.imageUrl.startsWith('https://archive.org/download/20260506_20260506_1217/page/n'), `${t.transcriptionId} invalid imageUrl`);
  }

  // Workstream D checks
  const wd = doc.workstreamD;
  assertGovernanceLocks(wd.governanceLocks, 'workstreamD.governanceLocks');
  verifyProofReceipt(wd, 'workstreamD');
  assertCondition(Array.isArray(wd.textualRelationshipAndLineageMap) && wd.textualRelationshipAndLineageMap.length === 6, 'Expected 6 lineages in Workstream D');

  // Workstream E checks
  const we = doc.workstreamE;
  assertGovernanceLocks(we.governanceLocks, 'workstreamE.governanceLocks');
  verifyProofReceipt(we, 'workstreamE');
  assertCondition(we.readingMethod === 'AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH', 'workstreamE readingMethod mismatch');
  assertCondition(Array.isArray(we.dossiers) && we.dossiers.length === 5, 'Expected 5 paleographic dossiers in Workstream E');
  for (const d of we.dossiers) {
    verifyProofReceipt(d, d.dossierId);
    assertCondition(d.expertVerified === false, `${d.dossierId} expertVerified must be false`);
  }

  // Workstream U checks
  const wu = doc.workstreamU;
  assertGovernanceLocks(wu.governanceLocks, 'workstreamU.governanceLocks');
  verifyProofReceipt(wu, 'workstreamU');
  assertCondition(Array.isArray(wu.pinnedRepoAnchors) && wu.pinnedRepoAnchors.length === 6, 'Expected 6 pinnedRepoAnchors');
  for (const anchor of wu.pinnedRepoAnchors) {
    const abs = path.join(REPO_ROOT, anchor.path);
    assertCondition(fs.existsSync(abs), `Missing pinned anchor ${anchor.path}`);
    const actualSha = sha256Lf(fs.readFileSync(abs, 'utf8'));
    assertCondition(actualSha === anchor.lfSha256, `Pinned anchor SHA mismatch for ${anchor.path}`);
  }
  const expectedGates = ['GATE-RIGHTS-WIKISOURCE-02', 'GATE-RIGHTS-IZTRO-01', 'GATE-PLATE-NAJ-03', 'OD-SRC-TB-01', 'OD-SUP-KV-01'];
  assertCondition(JSON.stringify(wu.dossiers.map((d) => d.gateId)) === JSON.stringify(expectedGates), 'Workstream U gateId list mismatch');
  for (const d of wu.dossiers) {
    verifyProofReceipt(d, d.gateId);
    assertCondition(d.evidenceOutcome === 'NEEDS_RIGHTS_CLEARANCE' || d.evidenceOutcome === 'NEEDS_SOURCE_AUTHENTICATION', `${d.gateId} invalid evidenceOutcome`);
  }

  // Cross-check J2/J3 comparator line hashes against disk
  const j2Lines = lf(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt'), 'utf8')).split('\n');
  const j3Lines = lf(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt'), 'utf8')).split('\n');
  const verifyComp = (ref, sha) => {
    const m = /^derived-juan([23])\.txt:(\d+)$/.exec(ref);
    assertCondition(m, `Invalid comparator ref ${ref}`);
    const lines = m[1] === '2' ? j2Lines : j3Lines;
    const lineText = lines[Number(m[2]) - 1];
    assertCondition(sha256Lf(lineText) === sha, `Comparator hash mismatch at ${ref}`);
  };
  for (const item of we.dossiers[0].visuallyInspectedPlates) {
    verifyComp(item.qingComparator.ref, item.qingComparator.sha256Lf);
  }
  verifyComp(we.dossiers[1].visuallyInspectedPlates[0].qingComparator.j2BirthYearTriadRef, we.dossiers[1].visuallyInspectedPlates[0].qingComparator.j2BirthYearTriadSha256Lf);
  verifyComp(we.dossiers[3].visuallyInspectedPlates[0].qingComparator.ref, we.dossiers[3].visuallyInspectedPlates[0].qingComparator.sha256Lf);
  for (const item of we.dossiers[4].items) {
    if (Array.isArray(item.j2Comparators)) {
      for (const c of item.j2Comparators) verifyComp(c.ref, c.sha256Lf);
    }
  }

  const readme = fs.readFileSync(README_PATH, 'utf8');
  assertCondition(readme.includes(packageSha256), 'README.md must pin exact packageSha256');
  for (let i = 1; i <= 5; i += 1) {
    assertCondition(readme.includes(`Handoff Point ${i}`), `README.md missing Handoff Point ${i}`);
  }

  return {
    packageSha256,
    volumesMapped: wc.fascicleAndVolumeLeafMap.volumes.length,
    transcriptionsCount: wc.targetedTranscriptionsVols4To7.length,
    lineagesCount: wd.textualRelationshipAndLineageMap.length,
    paleoDossiersCount: we.dossiers.length,
    rightsDossiersCount: wu.dossiers.length,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave22ArchivesPaleography();
  console.log(
    `PASS Wave 22 M2 check: ${res.volumesMapped} TOC/vol sections, ${res.transcriptionsCount} Vols.4-7 plates, `
    + `${res.lineagesCount} edition lineages, ${res.paleoDossiersCount} paleographic dossiers, `
    + `${res.rightsDossiersCount} provenance/rights dossiers (sha=${res.packageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
