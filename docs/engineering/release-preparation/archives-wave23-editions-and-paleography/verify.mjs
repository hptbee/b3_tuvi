#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 23 Cohort C2 (Workstreams C04-C05):
 *   - `wave23-editions-and-paleography.v1.json`
 *   - `README.md`
 *
 * Verifies LF endings, path hygiene, markdown links, canonical `packageSha256`,
 * all workstream and sub-dossier `proofReceiptSha256` digests, strict INERT/WITHHELD/
 * AI_NO_DECISION locks, absence of forbidden evaluative keys, independent-vs-derivative
 * catalog registry separation, all 14 pinned upstream anchor LF SHA-256s, J2/J3
 * comparator hashes, all 10 required C05 paleographic dossiers & 5 legal/provenance
 * escalation packets, and the 5-point Anti 1 handoff.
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
export const PACKAGE_JSON_PATH = path.join(PKG_DIR, 'wave23-editions-and-paleography.v1.json');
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

function assertDossierContract(d, label) {
  assertCondition(typeof d.observedGlyphs === 'object' || typeof d.observedEvidence === 'string', `${label} missing observed glyphs/evidence`);
  assertCondition(typeof d.bibliographicId === 'string' && d.bibliographicId.length > 0, `${label} missing bibliographicId`);
  assertCondition(d.sourceAuthentication === 'UNRESOLVED', `${label} sourceAuthentication must be UNRESOLVED`);
  assertCondition(typeof d.publicAccessibility === 'string' && d.publicAccessibility.length > 0, `${label} missing publicAccessibility`);
  assertCondition(d.rights === 'UNRESOLVED', `${label} rights must be UNRESOLVED`);
  assertCondition(d.expertVerified === false, `${label} expertVerified must be false`);
  assertCondition(Array.isArray(d.alternativeReadings) && d.alternativeReadings.length >= 2, `${label} missing alternativeReadings`);
  assertCondition(Array.isArray(d.affectedSemanticRules) && d.affectedSemanticRules.length >= 1, `${label} missing affectedSemanticRules`);
  assertCondition(Array.isArray(d.affectedCanonicalCellIds) && d.affectedCanonicalCellIds.length >= 1, `${label} missing affectedCanonicalCellIds`);
  assertCondition(d.requiredHumanVerificationMethod && typeof d.requiredHumanVerificationMethod === 'object', `${label} missing requiredHumanVerificationMethod`);
  assertCondition(Array.isArray(d.unresolvedGaps) && d.unresolvedGaps.length >= 1, `${label} missing unresolvedGaps`);
}

export function verifyWave23EditionsAndPaleography() {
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
  assertCondition(JSON.stringify(doc.workstreams) === JSON.stringify(['C04', 'C05']), 'Expected workstreams C04, C05');

  // Verify pinned upstream anchors
  assertCondition(Array.isArray(doc.pinnedUpstreamAnchors) && doc.pinnedUpstreamAnchors.length === 14, 'Expected 14 pinnedUpstreamAnchors');
  for (const anchor of doc.pinnedUpstreamAnchors) {
    const abs = path.join(REPO_ROOT, anchor.path);
    assertCondition(fs.existsSync(abs), `Missing pinned anchor ${anchor.path}`);
    const actualSha = sha256Lf(fs.readFileSync(abs, 'utf8'));
    assertCondition(actualSha === anchor.lfSha256, `Pinned anchor SHA mismatch for ${anchor.path}`);
  }

  // Workstream C04 checks
  const c04 = doc.workstreamC04;
  assertGovernanceLocks(c04.governanceLocks, 'workstreamC04.governanceLocks');
  verifyProofReceipt(c04, 'workstreamC04');
  assertCondition(Array.isArray(c04.liveCatalogAndApiSearches20261127) && c04.liveCatalogAndApiSearches20261127.length >= 5, 'Expected >=5 live search blocks in C04');
  const ind = c04.catalogRegistry?.independentPhysicalOrDigitalWitnesses || [];
  const der = c04.catalogRegistry?.derivativeReproductionsAndModernCompilations || [];
  assertCondition(ind.length >= 10, 'Expected >=10 independent witness entries');
  assertCondition(der.length >= 6, 'Expected >=6 derivative reproduction entries');
  for (const w of [...ind, ...der]) {
    for (const reqField of [
      'bibliographicId', 'archiveOrCallNumberId', 'estimatedPeriod', 'physicalOrDigitalFormat',
      'volumeCount', 'completeness', 'publicAccessibility', 'lineageRelationship', 'witnessCategory',
    ]) {
      assertCondition(typeof w[reqField] === 'string' && w[reqField].length > 0, `Catalog entry ${w.bibliographicId || '?'} missing ${reqField}`);
    }
    assertCondition(w.sourceAuthentication === 'UNRESOLVED', `${w.bibliographicId} sourceAuthentication must be UNRESOLVED`);
    assertCondition(w.rights === 'UNRESOLVED', `${w.bibliographicId} rights must be UNRESOLVED`);
  }
  for (const w of ind) assertCondition(w.witnessCategory === 'INDEPENDENT_PHYSICAL_OR_DIGITAL_WITNESS', `${w.bibliographicId} category mismatch`);
  for (const w of der) assertCondition(w.witnessCategory === 'DERIVATIVE_REPRODUCTION', `${w.bibliographicId} category mismatch`);

  // Workstream C05 checks
  const c05 = doc.workstreamC05;
  assertGovernanceLocks(c05.governanceLocks, 'workstreamC05.governanceLocks');
  verifyProofReceipt(c05, 'workstreamC05');
  assertCondition(c05.readingMethod === 'AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH', 'workstreamC05 readingMethod mismatch');
  assertCondition(Array.isArray(c05.paleographicEscalationDossiers) && c05.paleographicEscalationDossiers.length === 10, 'Expected 10 paleographic dossiers in C05');
  assertCondition(Array.isArray(c05.legalAndProvenanceEscalationPackets) && c05.legalAndProvenanceEscalationPackets.length === 5, 'Expected 5 legal/provenance escalation packets in C05');

  for (const d of c05.paleographicEscalationDossiers) {
    verifyProofReceipt(d, d.dossierId);
    assertDossierContract(d, d.dossierId);
    assertCondition(d.readingMethod === 'AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH', `${d.dossierId} readingMethod mismatch`);
  }
  for (const p of c05.legalAndProvenanceEscalationPackets) {
    verifyProofReceipt(p, p.escalationId);
    assertDossierContract(p, p.escalationId);
  }

  // Verify all J2/J3 comparator hashes embedded in C05 dossiers against disk
  const j2Lines = lf(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt'), 'utf8')).split('\n');
  const j3Lines = lf(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt'), 'utf8')).split('\n');
  const verifyComp = (comp) => {
    if (!comp || !comp.sha256Lf) return;
    const m = /^derived-juan([23])\.txt:(\d+)$/.exec(comp.ref);
    assertCondition(m, `Invalid comparator ref ${comp.ref}`);
    const lines = m[1] === '2' ? j2Lines : j3Lines;
    const lineText = lines[Number(m[2]) - 1];
    assertCondition(sha256Lf(lineText) === comp.sha256Lf, `Comparator hash mismatch at ${comp.ref}`);
  };
  for (const d of c05.paleographicEscalationDossiers) {
    const og = d.observedGlyphs;
    if (og.qingComparator) verifyComp(og.qingComparator);
    if (Array.isArray(og.qingComparators)) og.qingComparators.forEach(verifyComp);
  }

  const readme = fs.readFileSync(README_PATH, 'utf8');
  assertCondition(readme.includes(packageSha256), 'README.md must pin exact packageSha256');
  for (let i = 1; i <= 5; i += 1) {
    assertCondition(readme.includes(`Handoff Point ${i}`), `README.md missing Handoff Point ${i}`);
  }

  return {
    packageSha256,
    pinnedAnchorsCount: doc.pinnedUpstreamAnchors.length,
    independentWitnessesCount: ind.length,
    derivativeReproductionsCount: der.length,
    paleoDossiersCount: c05.paleographicEscalationDossiers.length,
    legalEscalationsCount: c05.legalAndProvenanceEscalationPackets.length,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave23EditionsAndPaleography();
  console.log(
    `PASS Wave 23 C2 check: ${res.pinnedAnchorsCount} pinned anchors, ${res.independentWitnessesCount} independent witnesses, `
    + `${res.derivativeReproductionsCount} derivative reproductions, ${res.paleoDossiersCount} paleographic dossiers, `
    + `${res.legalEscalationsCount} legal/provenance escalations (sha=${res.packageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
