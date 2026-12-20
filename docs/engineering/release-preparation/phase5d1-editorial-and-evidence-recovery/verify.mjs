#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { readReport, reportConsistencyProblem } from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PKG_DIR = __dirname;
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_REL = 'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery';

const LOCAL_PATH_RE = new RegExp(`(?:(?:^|[^A-Za-z0-9+.-])[A-Za-z]:[\\\\/]|${'file:'}///|/(?:Users|home)/)`, 'u');

const lf = (s) => s.replace(/\r\n/g, '\n');
export const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
export const canonicalJson = (v) =>
  Array.isArray(v)
    ? `[${v.map(canonicalJson).join(',')}]`
    : v && typeof v === 'object'
      ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(v[k])}`).join(',')}}`
      : JSON.stringify(v);
export const canonicalSha256 = (v) => sha256Lf(canonicalJson(v));

function resolveContainedFile(baseDir, relPath, label) {
  if (typeof relPath !== 'string' || relPath.length === 0 || relPath.includes('\0') || relPath.includes('\\')) {
    throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  }
  if (path.isAbsolute(relPath)) throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  const segments = relPath.split('/');
  if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
    throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  }
  const baseReal = fs.realpathSync(baseDir);
  const resolved = path.resolve(baseReal, ...segments);
  const prefix = baseReal.endsWith(path.sep) ? baseReal : `${baseReal}${path.sep}`;
  if (!resolved.startsWith(prefix)) throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  const stat = fs.lstatSync(resolved);
  if (stat.isSymbolicLink() || !stat.isFile()) throw new Error(`SYMLINK_OR_NON_FILE_FORBIDDEN:${label}`);
  const realResolved = fs.realpathSync(resolved);
  if (!realResolved.startsWith(prefix)) throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  return realResolved;
}

function stripPkgPrefix(relPath, label) {
  const expectedPrefix = `${PKG_REL}/`;
  if (typeof relPath !== 'string' || !relPath.startsWith(expectedPrefix)) {
    throw new Error(`PKG_PREFIX_MISSING:${label}`);
  }
  return relPath.slice(expectedPrefix.length);
}

function assertHygiene(absPath, relLabel) {
  const raw = fs.readFileSync(absPath);
  if (raw.includes(0x0d)) throw new Error(`CRLF_FORBIDDEN:${relLabel}`);
  if (raw.length === 0 || raw.at(-1) !== 0x0a) throw new Error(`MISSING_FINAL_LF:${relLabel}`);
  const text = raw.toString('utf8');
  if (/[ \t]+$/m.test(text)) throw new Error(`TRAILING_WHITESPACE:${relLabel}`);
  if (LOCAL_PATH_RE.test(text)) throw new Error(`LOCAL_PATH_LEAK:${relLabel}`);
  return { raw, text };
}

function assertGovernanceLocks(doc, label) {
  const expected = {
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    winner: null,
    netting: false,
    scoring: 'NONE',
  };
  for (const [k, v] of Object.entries(expected)) {
    if (doc?.[k] !== v) throw new Error(`GOVERNANCE_LOCK_BROKEN:${label}:${k}:${String(doc?.[k])}`);
  }
}

export function verifyPhase5d1({ root = REPO_ROOT, pkgDir = PKG_DIR } = {}) {
  const readPkgFile = (rel) => {
    const abs = resolveContainedFile(pkgDir, rel, rel);
    return assertHygiene(abs, rel);
  };
  const readPkgJson = (rel) => {
    const { raw, text } = readPkgFile(rel);
    return { raw, text, data: JSON.parse(text), sha256: sha256Lf(text) };
  };
  const readRootText = (rel) => {
    const abs = resolveContainedFile(root, rel, rel);
    return lf(fs.readFileSync(abs, 'utf8'));
  };

  const summaryWrap = readPkgJson('phase5d1-summary.v1.json');
  const manifestWrap = readPkgJson('evidence-manifest.v1.json');
  const ws1Wrap = readPkgJson('ws1-editorial-clearance.v1.json');
  const ws2Wrap = readPkgJson('ws2-wave2-f5-s1-review.v1.json');
  const ws3Wrap = readPkgJson('ws3-major5-classical-research.v1.json');
  const ws4Wrap = readPkgJson('ws4-supporting34-source-recovery.v1.json');
  const ws5Wrap = readPkgJson('ws5-formations-and-lifecycle-audit.v1.json');
  const readmeText = readPkgFile('README.md').text;
  readPkgFile('verify.mjs');
  readPkgFile('verify.test.mjs');

  // 1. Governance locks & canonical summary digest
  for (const [label, wrap] of [
    ['summary', summaryWrap],
    ['manifest', manifestWrap],
    ['ws1', ws1Wrap],
    ['ws2', ws2Wrap],
    ['ws3', ws3Wrap],
    ['ws4', ws4Wrap],
    ['ws5', ws5Wrap],
  ]) {
    assertGovernanceLocks(wrap.data, label);
  }
  const { packageSha256, ...summaryBody } = summaryWrap.data;
  if (canonicalSha256(summaryBody) !== packageSha256) throw new Error('SUMMARY_PACKAGE_SHA_MISMATCH');
  if (!readmeText.includes(packageSha256)) throw new Error('README_MISSING_PACKAGE_SHA');
  if (!readmeText.includes('isPermissionToPublish: false')) throw new Error('README_MISSING_PUBLISH_LOCK');

  // 2. Artifact pins & evidence manifest
  const pins = summaryWrap.data.artifactPins;
  const expectedPins = {
    'ws1-editorial-clearance.v1.json': ws1Wrap.sha256,
    'ws2-wave2-f5-s1-review.v1.json': ws2Wrap.sha256,
    'ws3-major5-classical-research.v1.json': ws3Wrap.sha256,
    'ws4-supporting34-source-recovery.v1.json': ws4Wrap.sha256,
    'ws5-formations-and-lifecycle-audit.v1.json': ws5Wrap.sha256,
    'evidence-manifest.v1.json': manifestWrap.sha256,
  };
  for (const [name, actual] of Object.entries(expectedPins)) {
    if (pins[name] !== actual) throw new Error(`ARTIFACT_PIN_MISMATCH:${name}`);
  }
  for (const input of manifestWrap.data.pinnedRepoInputs) {
    const actual = sha256Lf(readRootText(input.path));
    if (actual !== input.lfSha256) throw new Error(`REPO_INPUT_DRIFT:${input.path}`);
  }
  for (const art of manifestWrap.data.packageArtifacts) {
    const rel = stripPkgPrefix(art.rel, art.rel);
    const { raw, text } = readPkgFile(rel);
    if (raw.length !== art.bytes) throw new Error(`MANIFEST_ARTIFACT_BYTES_MISMATCH:${rel}`);
    if (sha256Lf(text) !== art.sha256) throw new Error(`MANIFEST_ARTIFACT_MISMATCH:${rel}`);
  }

  // 3. WS1: 10 valid b3.ai-review-report/1 staged reports, unique sessions, 8 approved / 2 rejected, no unlisted files
  const ws1 = ws1Wrap.data;
  const metrics = summaryWrap.data.metrics;
  if (ws1.units.length !== 10) throw new Error(`WS1_COUNT:${ws1.units.length}`);
  const ws1Sessions = new Set();
  const referencedReports = new Set();
  for (const u of ws1.units) {
    if (ws1Sessions.has(u.reviewerSessionId)) throw new Error(`WS1_DUPLICATE_SESSION:${u.unitId}`);
    ws1Sessions.add(u.reviewerSessionId);
    const reportRel = stripPkgPrefix(u.stagedReportPath, u.unitId);
    referencedReports.add(path.posix.basename(reportRel));
    const reportText = readPkgFile(reportRel).text;
    if (sha256Lf(reportText) !== u.reportSha256) throw new Error(`WS1_REPORT_SHA_MISMATCH:${u.unitId}`);
    const parsed = readReport(reportText);
    if (parsed.reason) throw new Error(`WS1_REPORT_INVALID:${u.unitId}:${parsed.reason}`);
    const expectedDecision = {
      reviewedDigest: u.contentDigest,
      profileId: u.profileId,
      model: u.model,
      rubricVersion: u.rubricVersion,
      reviewedAt: u.reviewedAt,
      decision: u.decision,
      dimensions: u.dimensionVerdicts,
    };
    const inconsistency = reportConsistencyProblem(parsed.value, expectedDecision, {
      libraryId: 'v3-interpretation-units',
      starId: u.token,
    });
    if (inconsistency) throw new Error(`WS1_REPORT_INCONSISTENT:${u.unitId}:${inconsistency}`);
    if (parsed.value.profileId !== 'carbon-high-editorial') throw new Error(`WS1_PROFILE_MISMATCH:${u.unitId}`);
    if (parsed.value.model !== 'gemini-4-carbon-high') throw new Error(`WS1_MODEL_MISMATCH:${u.unitId}`);
    if (
      typeof parsed.value.provenanceEvidence !== 'string' ||
      !parsed.value.provenanceEvidence.includes(`conversation://${u.reviewerSessionId}`)
    ) {
      throw new Error(`WS1_PROVENANCE_MISMATCH:${u.unitId}`);
    }
    if (u.ledgerAppliedOnBranch !== false) throw new Error(`WS1_LEDGER_MUTATED:${u.unitId}`);
    if (u.releaseStatusOnMain !== 'NOT_MERGED_IN_MAIN') throw new Error(`WS1_RELEASE_STATUS_DRIFT:${u.unitId}`);
  }
  const stagedDir = path.join(fs.realpathSync(pkgDir), 'staged-editorial-reviews');
  for (const entry of fs.readdirSync(stagedDir)) {
    if (!referencedReports.has(entry)) throw new Error(`WS1_UNLISTED_STAGED_REPORT:${entry}`);
  }
  const approvedCount = ws1.units.filter((u) => u.decision === 'approved').length;
  const rejectedCount = ws1.units.filter((u) => u.decision === 'rejected').length;
  if (approvedCount !== 8 || rejectedCount !== 2) throw new Error(`WS1_SPLIT:${approvedCount}/${rejectedCount}`);
  if (
    metrics.ws1.totalReviewed !== ws1.units.length ||
    metrics.ws1.approved !== approvedCount ||
    metrics.ws1.rejected !== rejectedCount ||
    metrics.ws1.isolatedReplayReleased !== ws1.summaryCounts.isolatedReplayReleased ||
    metrics.ws1.isolatedReplayWithheld !== ws1.summaryCounts.isolatedReplayWithheld
  ) {
    throw new Error('WS1_METRICS_PARITY_MISMATCH');
  }

  // 4. WS2: F5-S1 remains PROPOSED_NOT_REVIEWED on main, J2:135 hash exact, 6 live casts
  const ws2 = ws2Wrap.data;
  if (ws2.verdict !== 'VALID_PENDING_GOVERNED_ACTIVATION') throw new Error(`WS2_VERDICT:${ws2.verdict}`);
  if (ws2.blockingFindingsCount !== 0) throw new Error(`WS2_BLOCKING_FINDINGS:${ws2.blockingFindingsCount}`);
  if (metrics.ws2.verdict !== ws2.verdict || metrics.ws2.witnesses !== ws2.witnesses.length) {
    throw new Error('WS2_METRICS_PARITY_MISMATCH');
  }
  const succ = JSON.parse(readRootText('backend/src/knowledge/semantics/interpretationV3/wave2-overlay-successors.v1.json'));
  if (succ.successors[0].reviewState !== 'PROPOSED_NOT_REVIEWED') throw new Error('WS2_F5S1_ACTIVATED_UNEXPECTEDLY');
  if (succ.successors[0].successorDigest !== ws2.digestsAndPins.successorDigest) throw new Error('WS2_SUCCESSOR_DIGEST_MISMATCH');
  const j2Lines = readRootText('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').split('\n');
  if (sha256Lf(j2Lines[134]) !== ws2.sourceVerification.j2_135.lfSha256) throw new Error('WS2_J2_135_HASH_MISMATCH');
  for (const w of ws2.witnesses) {
    const res = castLocalChart({ name: '', ...w.cast });
    const menh = res.normalizedChart.palaces.find((p) => p.functionId === 'menh');
    const tuViInMenh = menh.stars.some((s) => s.starId === 'tu_vi');
    if (tuViInMenh !== w.observed.tuViInMenh) throw new Error(`WS2_WITNESS_MISMATCH:${w.id}`);
  }

  // 5. WS3: 5 cells, researcher != verifier, 18 live casts
  const ws3 = ws3Wrap.data;
  if (ws3.cells.length !== 5) throw new Error(`WS3_COUNT:${ws3.cells.length}`);
  if (ws3.researcherSessionId === ws3.independentVerifierSessionId) throw new Error('WS3_SELF_VERIFIED');
  if (ws3.independentVerifierVerdict !== 'VERIFIED') throw new Error('WS3_NOT_VERIFIED');
  let ws3WitnessCount = 0;
  for (const cell of ws3.cells) {
    for (const w of cell.witnesses) {
      ws3WitnessCount += 1;
      const res = castLocalChart({ name: '', ...w.cast });
      const p = res.normalizedChart.palaces.find((x) => x.functionId === w.targetPalace.functionId);
      const majors = p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
      if (p.branchId !== w.targetPalace.branchId || JSON.stringify(majors) !== JSON.stringify(w.targetPalace.majors)) {
        throw new Error(`WS3_WITNESS_MISMATCH:${cell.cell}:${w.role}`);
      }
    }
  }
  const ws3KeepDerived = ws3.cells.filter((c) => c.recommendation === 'KEEP_DERIVED_NO_NEW_DIRECT_SOURCE').length;
  const ws3CandidateJ1 = ws3.cells.filter((c) => c.recommendation === 'CANDIDATE_J1_CONTRACT_REQUIRED').length;
  const ws3ReadyToday = ws3.cells.filter((c) => c.readyForAuthoringToday === true).length;
  if (
    ws3WitnessCount !== ws3.summaryCounts.liveWitnessesVerified ||
    ws3.summaryCounts.totalCells !== ws3.cells.length ||
    ws3.summaryCounts.keepDerivedNoNewDirectSource !== ws3KeepDerived ||
    ws3.summaryCounts.candidateJ1ContractRequired !== ws3CandidateJ1 ||
    ws3.summaryCounts.readyForAuthoringToday !== ws3ReadyToday ||
    metrics.ws3.liveWitnessesVerified !== ws3WitnessCount
  ) {
    throw new Error('WS3_METRICS_PARITY_MISMATCH');
  }

  // 6. WS4: exact 34-cell set equivalence with Phase 4, researcher != verifier, 68 live casts
  const ws4 = ws4Wrap.data;
  if (ws4.cells.length !== 34) throw new Error(`WS4_COUNT:${ws4.cells.length}`);
  if (ws4.researcherSessionIds.cohortA_14 === ws4.independentVerifierSessionId || ws4.researcherSessionIds.cohortB_20 === ws4.independentVerifierSessionId) {
    throw new Error('WS4_SELF_VERIFIED');
  }
  if (ws4.independentVerifierVerdict !== 'VERIFIED') throw new Error('WS4_NOT_VERIFIED');
  const p4 = JSON.parse(readRootText('docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json'));
  const expected34 = p4.supportingActiveDerivedCells
    .filter((c) => c.wave19Category === 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE')
    .map((c) => c.cell)
    .sort();
  const actual34 = ws4.cells.map((c) => c.cell).sort();
  if (JSON.stringify(actual34) !== JSON.stringify(expected34)) throw new Error('WS4_SET_MISMATCH_PHASE4');
  let ws4Insufficient = 0;
  let ws4Blocked = 0;
  for (const c of ws4.cells) {
    if (c.nonBarredPalaceSpecificRecovered !== false) throw new Error(`WS4_UNEXPECTED_PROMOTION:${c.cell}`);
    if (c.classification === 'INSUFFICIENT') ws4Insufficient += 1;
    else if (c.classification === 'BLOCKED') ws4Blocked += 1;
    const posRes = castLocalChart({ name: '', ...c.witnesses.positive.cast });
    const negRes = castLocalChart({ name: '', ...c.witnesses.negative.cast });
    const posHit = posRes.normalizedChart.palaces.find((p) => p.functionId === c.palaceId).stars.some((s) => s.starId === c.starId);
    const negHit = negRes.normalizedChart.palaces.find((p) => p.functionId === c.palaceId).stars.some((s) => s.starId === c.starId);
    if (!posHit || negHit) throw new Error(`WS4_WITNESS_MISMATCH:${c.cell}`);
  }
  if (
    ws4Insufficient !== ws4.summaryCounts.insufficient ||
    ws4Blocked !== ws4.summaryCounts.blocked ||
    ws4.cells.length * 2 !== ws4.summaryCounts.witnessLiveCastsVerified ||
    metrics.ws4.insufficient !== ws4Insufficient ||
    metrics.ws4.blocked !== ws4Blocked
  ) {
    throw new Error('WS4_METRICS_PARITY_MISMATCH');
  }

  // 7. WS5: 6 contested formations, 12 lifecycle specs, 33 baseline witnesses, 14 live adversarial CEs
  const ws5 = ws5Wrap.data;
  if (ws5.contestedFormations6.length !== 6) throw new Error(`WS5_CONTESTED_COUNT:${ws5.contestedFormations6.length}`);
  if (ws5.lifecycleSpecs12Count !== 12) throw new Error(`WS5_LIFECYCLE_COUNT:${ws5.lifecycleSpecs12Count}`);
  if (ws5.baselineWitnesses33Count !== 33 || ws5.baselineWitnesses33.length !== 33) {
    throw new Error(`WS5_WITNESS33_COUNT:${ws5.baselineWitnesses33.length}`);
  }
  if (ws5.adversarialCounterexamples.length !== 14) throw new Error(`WS5_ADV_COUNT:${ws5.adversarialCounterexamples.length}`);
  if (
    metrics.ws5.bugsUncovered !== ws5.bugsUncovered.length ||
    metrics.ws5.contestedFormations !== ws5.contestedFormations6.length ||
    metrics.ws5.lifecycleSpecs !== ws5.lifecycleSpecs12Count ||
    metrics.ws5.baselineWitnesses !== ws5.baselineWitnesses33.length ||
    metrics.ws5.adversarialCounterexamples !== ws5.adversarialCounterexamples.length
  ) {
    throw new Error('WS5_METRICS_PARITY_MISMATCH');
  }
  for (const ce of ws5.adversarialCounterexamples) {
    const res = castLocalChart({ name: '', ...ce.cast });
    const menh = res.normalizedChart.palaces.find((p) => p.functionId === 'menh');
    const quan = res.normalizedChart.palaces.find((p) => p.functionId === 'quan_loc');
    if (menh.branchName !== ce.menhBranch || quan.branchName !== ce.quanLocBranch) {
      throw new Error(`WS5_ADV_CAST_MISMATCH:${ce.id}`);
    }
  }

  return {
    ok: true,
    packageSha256,
    ws1: { total: 10, approved: approvedCount, rejected: rejectedCount },
    ws2: { verdict: ws2.verdict, witnesses: ws2.witnesses.length },
    ws3: { total: 5, verifier: ws3.independentVerifierVerdict, witnesses: ws3WitnessCount },
    ws4: { total: 34, verifier: ws4.independentVerifierVerdict, insufficient: ws4Insufficient, blocked: ws4Blocked, witnesses: ws4.cells.length * 2 },
    ws5: { bugsUncovered: ws5.bugsUncovered.length, contested: 6, lifecycleSpecs: 12, baselineWitnesses: 33, advCounterexamples: 14 },
  };
}

function isMain() {
  if (!process.argv[1]) return false;
  try {
    return import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;
  } catch {
    return import.meta.url === pathToFileURL(process.argv[1]).href;
  }
}

if (isMain()) {
  if (process.argv.length !== 3 || process.argv[2] !== '--check') {
    console.error('Usage: verify.mjs --check');
    process.exit(1);
  }
  console.log(JSON.stringify(verifyPhase5d1()));
}
