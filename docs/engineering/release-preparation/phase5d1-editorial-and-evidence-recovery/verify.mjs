#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import { listCatalogStars } from '../../../../backend/src/engine/starCatalog.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { tokenOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { readReport, reportConsistencyProblem, BLOCKING_SEVERITIES } from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { formationChartRecord, prepareFormationChart } from '../../../../backend/src/knowledge/semantics/formationsV3/chartFacts.js';
import {
  CANONICAL_FORMATION_LIFECYCLE_STATES,
  FORMATION_DEFINITIONS_V1,
  FORMATION_DEFINITIONS_CATALOG_V1,
  FORMATION_DEFINITIONS_CATALOG_V2,
  FORMATION_DEFINITIONS_W1_PURE_7,
  FORMATION_DEFINITIONS_W1_EXT_33,
  FORMATION_DEFINITIONS_PHASE5B_MING_W1,
  evaluateFormationTree,
  evaluateDynamicFormationLifecycle,
} from '../../../../backend/src/knowledge/semantics/formationsV3/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PKG_DIR = __dirname;
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_REL = 'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery';

const LOCAL_PATH_RE = new RegExp(`(?:(?:^|[^A-Za-z0-9+.-])[A-Za-z]:[\\\\/]|${'file:'}///|/(?:Users|home)/)`, 'u');
const HEX64_RE = /^[0-9a-f]{64}$/;
const EXPECTED_CAST_KEYS = Object.freeze(['day', 'gender', 'hour', 'month', 'year']);

const EXPECTED_WS1_UNIT_IDS = Object.freeze([
  'P2:huu_bat:menh:2',
  'P2:huu_bat:menh:3',
  'P2:ta_phu:no_boc:2',
  'P2:that_sat:quan_loc:1',
  'P2:thai_am:quan_loc:1',
  'P2M3:pha_quan:menh:25',
  'P2M3:pha_quan:menh:26',
  'P2M3:pha_quan:menh:27',
  'P2M3:pha_quan:menh:28',
  'P2M3:pha_quan:menh:29',
]);

const CATALOG_STARS = new Map(listCatalogStars().map((s) => [s.starId, s]));
const VALID_PALACE_IDS = new Set(PALACE_FUNCTION_ORDER);

const DEFAULT_FORMATIONS_RUNTIME = Object.freeze({
  formationChartRecord,
  prepareFormationChart,
  evaluateFormationTree,
  evaluateDynamicFormationLifecycle,
  CANONICAL_FORMATION_LIFECYCLE_STATES,
  FORMATION_DEFINITIONS_V1,
  FORMATION_DEFINITIONS_CATALOG_V1,
  FORMATION_DEFINITIONS_CATALOG_V2,
  FORMATION_DEFINITIONS_W1_PURE_7,
  FORMATION_DEFINITIONS_W1_EXT_33,
  FORMATION_DEFINITIONS_PHASE5B_MING_W1,
});

const palaceOf = (ch, fid) => ch.palaces.find((p) => p.functionId === fid);
const thanPalaceOf = (ch) =>
  ch.palaces.find((p) => p.isThan || (ch.thanPalaceId != null && String(p.branchId) === String(ch.thanPalaceId)));
const hasStar = (p, sid) => (p?.stars || []).some((s) => s.starId === sid);

const FACT_VERIFIERS = Object.freeze({
  menhBranch: (ch, expected) => palaceOf(ch, 'menh')?.branchName === expected,
  menhId: (ch, expected) => Number(ch.menhPalaceId) === expected && palaceOf(ch, 'menh')?.branchId === expected,
  tatAchBranch: (ch, expected) => palaceOf(ch, 'tat_ach')?.branchName === expected,
  taiBachBranch: (ch, expected) => palaceOf(ch, 'tai_bach')?.branchName === expected,
  thanBranch: (ch, expected) => thanPalaceOf(ch)?.branchName === expected,
  thienMaAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_ma') === expected,
  locTonAtThienDi: (ch, expected) => hasStar(palaceOf(ch, 'thien_di'), 'loc_ton') === expected,
  locTonAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'loc_ton') === expected,
  tuViAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'tu_vi') === expected,
  cuMonAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'cu_mon') === expected,
  cuMonAtThan: (ch, expected) => hasStar(thanPalaceOf(ch), 'cu_mon') === expected,
  thienPhuAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_phu') === expected,
  vuKhucAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'vu_khuc') === expected,
  thienCoAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_co') === expected,
  phuThiMaHinhAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_hinh') === expected,
  diaKhongAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'dia_khong') === expected,
  diaKhongAtTatAch: (ch, expected) => hasStar(palaceOf(ch, 'tat_ach'), 'dia_khong') === expected,
  hasSunOrMoonAtTatAch: (ch, expected) =>
    (hasStar(palaceOf(ch, 'tat_ach'), 'thai_duong') || hasStar(palaceOf(ch, 'tat_ach'), 'thai_am')) === expected,
  hasSunOrMoonAtMenh: (ch, expected) =>
    (hasStar(palaceOf(ch, 'menh'), 'thai_duong') || hasStar(palaceOf(ch, 'menh'), 'thai_am')) === expected,
  tuMaMarkerAtMenh: (ch, expected) => {
    const m = palaceOf(ch, 'menh');
    return Boolean(m?.isTuan || m?.isTriet) === expected;
  },
  tuMaTrietAtMenh: (ch, expected) => Boolean(palaceOf(ch, 'menh')?.isTriet) === expected,
  trietAtMenh: (ch, expected) => Boolean(palaceOf(ch, 'menh')?.isTriet) === expected,
  tuanAtMenh: (ch, expected) => Boolean(palaceOf(ch, 'menh')?.isTuan) === expected,
});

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

function assertValidBirthCast(cast, label) {
  if (!cast || typeof cast !== 'object' || Array.isArray(cast)) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:NOT_OBJECT`);
  }
  const keys = Object.keys(cast).sort();
  if (JSON.stringify(keys) !== JSON.stringify(EXPECTED_CAST_KEYS)) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:BAD_KEYS`);
  }
  const { year, month, day, hour, gender } = cast;
  for (const [k, v] of Object.entries(cast)) {
    if (!Number.isInteger(v)) throw new Error(`INVALID_WITNESS_CAST:${label}:NON_INT_${k}`);
  }
  if (year < 1900 || year > 2100) throw new Error(`INVALID_WITNESS_CAST:${label}:YEAR_RANGE`);
  if (month < 1 || month > 12) throw new Error(`INVALID_WITNESS_CAST:${label}:MONTH_RANGE`);
  if (day < 1 || day > 31) throw new Error(`INVALID_WITNESS_CAST:${label}:DAY_RANGE`);
  if (hour < 0 || hour > 23) throw new Error(`INVALID_WITNESS_CAST:${label}:HOUR_RANGE`);
  if (gender !== 1 && gender !== -1) throw new Error(`INVALID_WITNESS_CAST:${label}:GENDER`);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:CALENDAR_ROLLOVER`);
  }
  let res;
  try {
    res = castLocalChart({ name: '', ...cast });
  } catch (err) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:${err?.message || 'CAST_FAILED'}`);
  }
  if (res?.normalizedChart?.ok !== true) throw new Error(`INVALID_WITNESS_CAST:${label}:CHART_NOT_OK`);
  return res;
}

export function verifyPhase5d1({ root = REPO_ROOT, pkgDir = PKG_DIR, formationsRuntime = DEFAULT_FORMATIONS_RUNTIME } = {}) {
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

  // 2. Artifact pins & evidence manifest (F10: supports exact pre-#1108 and post-#1108 Phase 4 metadata hashes with immutable 810-cell canonical slice)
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
    const rawInputText = readRootText(input.path);
    const actual = sha256Lf(rawInputText);
    const matchesPrimary = actual === input.lfSha256;
    const matchesPostPr1108 = typeof input.postPr1108LfSha256 === 'string' && actual === input.postPr1108LfSha256;
    if (!matchesPrimary && !matchesPostPr1108) throw new Error(`REPO_INPUT_DRIFT:${input.path}`);
    if (typeof input.derivedCellsSliceCanonicalSha256 === 'string') {
      const parsedInput = JSON.parse(rawInputText);
      const sliceSha = canonicalSha256({
        majorDerivedCells: parsedInput.majorDerivedCells,
        supportingActiveDerivedCells: parsedInput.supportingActiveDerivedCells,
      });
      if (sliceSha !== input.derivedCellsSliceCanonicalSha256) {
        throw new Error(`REPO_INPUT_SEMANTIC_SLICE_DRIFT:${input.path}`);
      }
    }
  }
  for (const art of manifestWrap.data.packageArtifacts) {
    const rel = stripPkgPrefix(art.rel, art.rel);
    const { raw, text } = readPkgFile(rel);
    if (raw.length !== art.bytes) throw new Error(`MANIFEST_ARTIFACT_BYTES_MISMATCH:${rel}`);
    if (sha256Lf(text) !== art.sha256) throw new Error(`MANIFEST_ARTIFACT_MISMATCH:${rel}`);
  }

  // 3. WS1: 10 exact unique units, unique identities, valid b3.ai-review-report/1 reports, host transcript provenance (F11 & F12)
  const ws1 = ws1Wrap.data;
  const metrics = summaryWrap.data.metrics;
  if (ws1.units.length !== 10) throw new Error(`WS1_COUNT:${ws1.units.length}`);
  if (ws1.preLedgerProvenanceGate?.status !== 'OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING') {
    throw new Error('WS1_PROVENANCE_GATE_MISSING');
  }
  const manifestSessionByUnit = new Map(
    (manifestWrap.data.independentSessionLog?.ws1_editorialReviewers10 || []).map((s) => [s.unitId, s]),
  );
  const ws1UnitIds = new Set();
  const ws1Tokens = new Set();
  const ws1Digests = new Set();
  const ws1Bundles = new Set();
  const ws1StagedPaths = new Set();
  const ws1LedgerPaths = new Set();
  const ws1ReportShas = new Set();
  const ws1Sessions = new Set();
  const referencedReports = new Set();

  for (const u of ws1.units) {
    if (ws1UnitIds.has(u.unitId)) throw new Error(`WS1_DUPLICATE_UNIT_ID:${u.unitId}`);
    ws1UnitIds.add(u.unitId);
    if (u.token !== tokenOf(u.unitId)) throw new Error(`WS1_TOKEN_MISMATCH:${u.unitId}`);
    if (ws1Tokens.has(u.token)) throw new Error(`WS1_DUPLICATE_TOKEN:${u.unitId}`);
    ws1Tokens.add(u.token);
    if (ws1Digests.has(u.contentDigest)) throw new Error(`WS1_DUPLICATE_DIGEST:${u.unitId}`);
    ws1Digests.add(u.contentDigest);
    if (ws1Bundles.has(u.bundleSha256)) throw new Error(`WS1_DUPLICATE_BUNDLE:${u.unitId}`);
    ws1Bundles.add(u.bundleSha256);
    if (ws1StagedPaths.has(u.stagedReportPath)) throw new Error(`WS1_DUPLICATE_STAGED_PATH:${u.unitId}`);
    ws1StagedPaths.add(u.stagedReportPath);
    if (ws1LedgerPaths.has(u.canonicalLedgerTargetPath)) throw new Error(`WS1_DUPLICATE_LEDGER_PATH:${u.unitId}`);
    ws1LedgerPaths.add(u.canonicalLedgerTargetPath);
    if (ws1ReportShas.has(u.reportSha256)) throw new Error(`WS1_DUPLICATE_REPORT_SHA:${u.unitId}`);
    ws1ReportShas.add(u.reportSha256);
    if (ws1Sessions.has(u.reviewerSessionId)) throw new Error(`WS1_DUPLICATE_SESSION:${u.unitId}`);
    ws1Sessions.add(u.reviewerSessionId);

    const expectedFile = `${u.token}-${u.contentDigest.slice(0, 12)}.json`;
    const reportRel = stripPkgPrefix(u.stagedReportPath, u.unitId);
    if (path.posix.basename(reportRel) !== expectedFile || path.posix.basename(u.canonicalLedgerTargetPath) !== expectedFile) {
      throw new Error(`WS1_REPORT_FILENAME_MISMATCH:${u.unitId}`);
    }
    referencedReports.add(expectedFile);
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

    const allFindings = Object.values(parsed.value.dimensions).flatMap((d) => d.findings || []);
    const blockingCount = allFindings.filter((f) => BLOCKING_SEVERITIES.includes(f.severity)).length;
    if (u.totalFindingsCount !== allFindings.length || u.blockingFindingsCount !== blockingCount) {
      throw new Error(`WS1_FINDINGS_COUNT_MISMATCH:${u.unitId}`);
    }

    const hp = u.hostTranscriptProvenance;
    if (
      !hp ||
      typeof hp.parentConversationId !== 'string' ||
      !Number.isInteger(hp.parentInvokeStepIndex) ||
      !Number.isInteger(hp.parentDeliveryStepIndex) ||
      !(hp.parentInvokeStepIndex < hp.parentDeliveryStepIndex) ||
      JSON.stringify(hp.hostVerifiedModels) !== JSON.stringify(['gemini-4-carbon-high']) ||
      !HEX64_RE.test(hp.transcriptJsonlSha256 || '') ||
      !HEX64_RE.test(hp.transcriptFullSha256 || '') ||
      !(hp.transcriptJsonlBytes > 0) ||
      !(hp.transcriptFullBytes > 0) ||
      !(hp.totalSteps > 0) ||
      !(hp.totalInputTokens > 0) ||
      !(hp.totalOutputTokens > 0) ||
      hp.apiRequestId !== null ||
      hp.apiRequestIdStatus !== 'NOT_EXPOSED_BY_ANTIGRAVITY_HOST_RUNTIME'
    ) {
      throw new Error(`WS1_PROVENANCE_INVALID:${u.unitId}`);
    }
    const pe = parsed.value.provenanceEvidence;
    if (
      typeof pe !== 'string' ||
      !pe.includes(`conversation://${u.reviewerSessionId}`) ||
      !pe.includes(`bundleSha256=${u.bundleSha256}`) ||
      !pe.includes(`transcriptJsonlSha256=${hp.transcriptJsonlSha256}`) ||
      !pe.includes(`transcriptFullSha256=${hp.transcriptFullSha256}`) ||
      !pe.includes('apiRequestId=NOT_EXPOSED_BY_ANTIGRAVITY_HOST_RUNTIME')
    ) {
      throw new Error(`WS1_PROVENANCE_MISMATCH:${u.unitId}`);
    }
    const mSess = manifestSessionByUnit.get(u.unitId);
    if (
      !mSess ||
      mSess.conversationId !== u.reviewerSessionId ||
      mSess.parentInvokeStepIndex !== hp.parentInvokeStepIndex ||
      mSess.parentDeliveryStepIndex !== hp.parentDeliveryStepIndex ||
      mSess.transcriptJsonlSha256 !== hp.transcriptJsonlSha256 ||
      mSess.transcriptFullSha256 !== hp.transcriptFullSha256
    ) {
      throw new Error(`WS1_MANIFEST_SESSION_MISMATCH:${u.unitId}`);
    }

    if (u.ledgerAppliedOnBranch !== false) throw new Error(`WS1_LEDGER_MUTATED:${u.unitId}`);
    if (u.releaseStatusOnMain !== 'NOT_MERGED_IN_MAIN') throw new Error(`WS1_RELEASE_STATUS_DRIFT:${u.unitId}`);
  }
  if (JSON.stringify([...ws1UnitIds].sort()) !== JSON.stringify([...EXPECTED_WS1_UNIT_IDS].sort())) {
    throw new Error('WS1_UNIT_SET_MISMATCH');
  }
  const stagedDir = path.join(fs.realpathSync(pkgDir), 'staged-editorial-reviews');
  for (const entry of fs.readdirSync(stagedDir)) {
    if (!referencedReports.has(entry)) throw new Error(`WS1_UNLISTED_STAGED_REPORT:${entry}`);
  }
  const approvedCount = ws1.units.filter((u) => u.decision === 'approved').length;
  const rejectedUnits = ws1.units.filter((u) => u.decision === 'rejected');
  const rejectedCount = rejectedUnits.length;
  if (approvedCount !== 8 || rejectedCount !== 2) throw new Error(`WS1_SPLIT:${approvedCount}/${rejectedCount}`);
  const rejSpecIds = (ws1.rejectedRemediationSpecs || []).map((r) => `${r.unitId}:${r.token}:${r.rejectedDigest}`).sort();
  const rejUnitIds = rejectedUnits.map((u) => `${u.unitId}:${u.token}:${u.contentDigest}`).sort();
  if (JSON.stringify(rejSpecIds) !== JSON.stringify(rejUnitIds)) {
    throw new Error('WS1_REJECTED_SPECS_MISMATCH');
  }
  if (
    metrics.ws1.totalReviewed !== ws1.units.length ||
    metrics.ws1.approved !== approvedCount ||
    metrics.ws1.rejected !== rejectedCount ||
    metrics.ws1.isolatedReplayReleased !== ws1.summaryCounts.isolatedReplayReleased ||
    metrics.ws1.isolatedReplayWithheld !== ws1.summaryCounts.isolatedReplayWithheld
  ) {
    throw new Error('WS1_METRICS_PARITY_MISMATCH');
  }

  // 4. WS2: F5-S1 remains PROPOSED_NOT_REVIEWED on main, J2:135 hash exact, 6 valid live casts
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
  const ws2Ids = new Set();
  for (const w of ws2.witnesses) {
    if (ws2Ids.has(w.id)) throw new Error(`WS2_DUPLICATE_WITNESS_ID:${w.id}`);
    ws2Ids.add(w.id);
    const res = assertValidBirthCast(w.cast, `ws2:${w.id}`);
    const menh = res.normalizedChart.palaces.find((p) => p.functionId === 'menh');
    const tuViInMenh = menh.stars.some((s) => s.starId === 'tu_vi');
    if (tuViInMenh !== w.observed.tuViInMenh) throw new Error(`WS2_WITNESS_MISMATCH:${w.id}`);
  }

  // 5. WS3: exact 5 major derived cells vs Phase 4, researcher != verifier, catalog-valid stars/palaces, 18 valid live casts
  const p4 = JSON.parse(readRootText('docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json'));
  const ws3 = ws3Wrap.data;
  if (ws3.cells.length !== 5) throw new Error(`WS3_COUNT:${ws3.cells.length}`);
  if (ws3.researcherSessionId === ws3.independentVerifierSessionId) throw new Error('WS3_SELF_VERIFIED');
  if (ws3.independentVerifierVerdict !== 'VERIFIED') throw new Error('WS3_NOT_VERIFIED');
  const expectedMajor5 = p4.majorDerivedCells
    .filter((c) => c.disposition === 'RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE' || c.recommendation === 'RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE')
    .map((c) => c.cell)
    .sort();
  if (expectedMajor5.length === 5 && JSON.stringify(ws3.cells.map((c) => c.cell).sort()) !== JSON.stringify(expectedMajor5)) {
    throw new Error('WS3_SET_MISMATCH_PHASE4');
  }
  const ws3Cells = new Set();
  const ws3Units = new Set();
  let ws3WitnessCount = 0;
  for (const cell of ws3.cells) {
    if (ws3Cells.has(cell.cell)) throw new Error(`WS3_DUPLICATE_CELL:${cell.cell}`);
    ws3Cells.add(cell.cell);
    if (ws3Units.has(cell.unitId)) throw new Error(`WS3_DUPLICATE_UNIT_ID:${cell.unitId}`);
    ws3Units.add(cell.unitId);
    const [starId, palaceId] = cell.cell.split(':');
    if (CATALOG_STARS.get(starId)?.category !== 'chinh_tinh' || !VALID_PALACE_IDS.has(palaceId)) {
      throw new Error(`WS3_INVALID_CELL_IDENTITY:${cell.cell}`);
    }
    const roles = new Set();
    for (const w of cell.witnesses) {
      if (roles.has(w.role)) throw new Error(`WS3_DUPLICATE_WITNESS_ROLE:${cell.cell}:${w.role}`);
      roles.add(w.role);
      ws3WitnessCount += 1;
      const res = assertValidBirthCast(w.cast, `ws3:${cell.cell}:${w.role}`);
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

  // 6. WS4: exact 34-cell set equivalence with Phase 4, researcher != verifier, catalog-valid identities, 68 valid live casts
  const ws4 = ws4Wrap.data;
  if (ws4.cells.length !== 34) throw new Error(`WS4_COUNT:${ws4.cells.length}`);
  if (ws4.researcherSessionIds.cohortA_14 === ws4.independentVerifierSessionId || ws4.researcherSessionIds.cohortB_20 === ws4.independentVerifierSessionId) {
    throw new Error('WS4_SELF_VERIFIED');
  }
  if (ws4.independentVerifierVerdict !== 'VERIFIED') throw new Error('WS4_NOT_VERIFIED');
  const expected34 = p4.supportingActiveDerivedCells
    .filter((c) => c.wave19Category === 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE')
    .map((c) => c.cell)
    .sort();
  const actual34 = ws4.cells.map((c) => c.cell).sort();
  if (JSON.stringify(actual34) !== JSON.stringify(expected34)) throw new Error('WS4_SET_MISMATCH_PHASE4');
  const ws4Cells = new Set();
  const ws4Units = new Set();
  let ws4Insufficient = 0;
  let ws4Blocked = 0;
  let ws4CohortA = 0;
  let ws4CohortB = 0;
  for (const c of ws4.cells) {
    if (ws4Cells.has(c.cell)) throw new Error(`WS4_DUPLICATE_CELL:${c.cell}`);
    ws4Cells.add(c.cell);
    if (ws4Units.has(c.unitId)) throw new Error(`WS4_DUPLICATE_UNIT_ID:${c.unitId}`);
    ws4Units.add(c.unitId);
    if (c.cell !== `${c.starId}:${c.palaceId}` || !CATALOG_STARS.has(c.starId) || !VALID_PALACE_IDS.has(c.palaceId)) {
      throw new Error(`WS4_INVALID_CELL_IDENTITY:${c.cell}`);
    }
    if (c.cohort === 'WS4-A') ws4CohortA += 1;
    else if (c.cohort === 'WS4-B') ws4CohortB += 1;
    if (c.nonBarredPalaceSpecificRecovered !== false) throw new Error(`WS4_UNEXPECTED_PROMOTION:${c.cell}`);
    if (c.classification === 'INSUFFICIENT') ws4Insufficient += 1;
    else if (c.classification === 'BLOCKED') ws4Blocked += 1;
    const posRes = assertValidBirthCast(c.witnesses.positive.cast, `ws4:${c.cell}:positive`);
    const negRes = assertValidBirthCast(c.witnesses.negative.cast, `ws4:${c.cell}:negative`);
    const posHit = posRes.normalizedChart.palaces.find((p) => p.functionId === c.palaceId).stars.some((s) => s.starId === c.starId);
    const negHit = negRes.normalizedChart.palaces.find((p) => p.functionId === c.palaceId).stars.some((s) => s.starId === c.starId);
    if (!posHit || negHit) throw new Error(`WS4_WITNESS_MISMATCH:${c.cell}`);
  }
  if (ws4CohortA !== 14 || ws4CohortB !== 20) throw new Error(`WS4_COHORT_SPLIT:${ws4CohortA}/${ws4CohortB}`);
  if (
    ws4Insufficient !== ws4.summaryCounts.insufficient ||
    ws4Blocked !== ws4.summaryCounts.blocked ||
    ws4.cells.length * 2 !== ws4.summaryCounts.witnessLiveCastsVerified ||
    metrics.ws4.insufficient !== ws4Insufficient ||
    metrics.ws4.blocked !== ws4Blocked
  ) {
    throw new Error('WS4_METRICS_PARITY_MISMATCH');
  }

  // 7. WS5: deep catalog, 12 lifecycle specs, 33 baseline witnesses (casts + 76 facts + baseEval + lifecycleState), 14 adversarial CEs
  const {
    formationChartRecord: fChartRec,
    prepareFormationChart: prepFChart,
    evaluateFormationTree: evalFTree,
    evaluateDynamicFormationLifecycle: evalDynLC,
    CANONICAL_FORMATION_LIFECYCLE_STATES: lcStates,
    FORMATION_DEFINITIONS_V1: defsV1,
    FORMATION_DEFINITIONS_CATALOG_V1: defsCatV1,
    FORMATION_DEFINITIONS_CATALOG_V2: defsCatV2,
    FORMATION_DEFINITIONS_W1_PURE_7: defsW1Pure,
    FORMATION_DEFINITIONS_W1_EXT_33: defsW1Ext,
    FORMATION_DEFINITIONS_PHASE5B_MING_W1: defsMingW1,
  } = formationsRuntime;

  const allFormationDefs = new Map([
    ...defsV1.map((d) => [d.definitionId, d]),
    ...defsCatV1.map((d) => [d.definitionId, d]),
    ...defsCatV2.map((d) => [d.definitionId, d]),
    ...defsW1Pure.map((d) => [d.definitionId, d]),
    ...defsW1Ext.map((d) => [d.definitionId, d]),
    ...defsMingW1.map((d) => [d.definitionId, d]),
  ]);
  const allFormationIds = new Set([...allFormationDefs.values()].map((d) => d.formationId));
  const validLcStates = new Set(lcStates);

  const ws5 = ws5Wrap.data;
  if (ws5.contestedFormations6.length !== 6) throw new Error(`WS5_CONTESTED_COUNT:${ws5.contestedFormations6.length}`);
  const contestedIds = new Set();
  for (const cf of ws5.contestedFormations6) {
    if (contestedIds.has(cf.formationId)) throw new Error(`WS5_DUPLICATE_CONTESTED:${cf.formationId}`);
    contestedIds.add(cf.formationId);
    if (!allFormationIds.has(cf.formationId)) throw new Error(`WS5_UNKNOWN_FORMATION_ID:contested:${cf.formationId}`);
    if (allFormationDefs.get(cf.definitionId)?.formationId !== cf.formationId) {
      throw new Error(`WS5_DEF_FORMATION_MISMATCH:contested:${cf.formationId}:${cf.definitionId}`);
    }
  }

  const lcDeep = JSON.parse(readRootText('docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json'));
  const expectedSpecs12 = lcDeep.entries.map((e) => `${e.formationId}:${e.definitionId}`);
  const actualSpecs12 = (ws5.lifecycleSpecs12 || []).map((e) => `${e.formationId}:${e.definitionId}`);
  if (ws5.lifecycleSpecs12Count !== 12 || actualSpecs12.length !== 12 || JSON.stringify(actualSpecs12) !== JSON.stringify(expectedSpecs12)) {
    throw new Error('WS5_LIFECYCLE_SPECS_MISMATCH');
  }

  const p5cWitnessMap = new Map();
  for (const e of lcDeep.entries) {
    for (const w of e.witnesses || []) p5cWitnessMap.set(w.id, { entry: e, w });
    for (const w of e.additiveSourceBoundWitnesses || []) p5cWitnessMap.set(w.id, { entry: e, w });
  }

  if (ws5.baselineWitnesses33Count !== 33 || ws5.baselineWitnesses33.length !== 33) {
    throw new Error(`WS5_WITNESS33_COUNT:${ws5.baselineWitnesses33.length}`);
  }
  const bwIds = new Set();
  let baselineFactsVerified = 0;
  let baselineLifecycleVerified = 0;
  for (const bw of ws5.baselineWitnesses33) {
    if (bwIds.has(bw.id)) throw new Error(`WS5_DUPLICATE_WITNESS_ID:${bw.id}`);
    bwIds.add(bw.id);
    if (!allFormationIds.has(bw.formationId)) throw new Error(`WS5_UNKNOWN_FORMATION_ID:bw:${bw.id}:${bw.formationId}`);
    const def = allFormationDefs.get(bw.definitionId);
    if (!def || def.formationId !== bw.formationId) {
      throw new Error(`WS5_DEF_FORMATION_MISMATCH:bw:${bw.id}:${bw.definitionId}`);
    }
    if (!validLcStates.has(bw.expectedLifecycleState)) {
      throw new Error(`WS5_INVALID_EXPECTED_LIFECYCLE_STATE:bw:${bw.id}:${String(bw.expectedLifecycleState)}`);
    }
    const p5cRec = p5cWitnessMap.get(bw.id);
    if (!p5cRec) throw new Error(`WS5_BASELINE_WITNESS_UNMATCHED:${bw.id}`);
    const p5cW = p5cRec.w;
    if (
      p5cRec.entry.formationId !== bw.formationId ||
      (p5cW.definitionId || p5cRec.entry.definitionId) !== bw.definitionId ||
      canonicalJson(p5cW.birthInput) !== canonicalJson(bw.cast) ||
      p5cW.baseEvalStatusUnderClosedScope005 !== bw.expectedBaseEvalStatus
    ) {
      throw new Error(`WS5_BASELINE_WITNESS_DRIFT:${bw.id}`);
    }

    const res = assertValidBirthCast(bw.cast, `ws5:bw:${bw.id}`);
    const prep = prepFChart({ chart: res.normalizedChart, provenance: { kind: 'ENGINE_CAST' } });
    if (!prep.valid) throw new Error(`WS5_INVALID_ENGINE_CAST:${bw.id}`);
    const rec = fChartRec(prep.handle);

    for (const [key, expected] of Object.entries(p5cW.observedChartFacts || {})) {
      const verifier = FACT_VERIFIERS[key];
      if (!verifier || !verifier(rec.chart, expected)) {
        throw new Error(`WS5_FACT_MISMATCH:${bw.id}:${key}`);
      }
      baselineFactsVerified += 1;
    }

    const tree = def?.readings?.[0]?.condition || def?.condition || def?.schoolProfiles?.W1_QUANSHU?.condition || def?.schoolProfiles?.T1_TAN_BIEN?.condition;
    const ev = evalFTree(tree, { chart: rec.chart, known: rec.known, markersKnown: rec.markersKnown === true }, {});
    if (ev.status !== bw.expectedBaseEvalStatus) {
      throw new Error(`WS5_BASE_EVAL_MISMATCH:${bw.id}:${ev.status}!=${bw.expectedBaseEvalStatus}`);
    }

    let dyn = evalDynLC(bw.definitionId, res.normalizedChart);
    if (!dyn?.found && bw.definitionId === 'W3-W1-COMBO_58') {
      dyn = evalDynLC(bw.formationId, res.normalizedChart);
    }
    if (!dyn?.found || dyn.formationId !== bw.formationId) {
      throw new Error(`WS5_LIFECYCLE_NOT_FOUND:${bw.id}:${bw.definitionId}`);
    }
    const usesPr1108Breaker =
      typeof bw.expectedLifecycleStatePostPr1108 === 'string' &&
      typeof bw.postPr1108BreakerPredicate === 'string' &&
      (dyn.explainability?.missingPredicates || []).some((p) => p.startsWith(bw.postPr1108BreakerPredicate));
    const expectedLcState = usesPr1108Breaker ? bw.expectedLifecycleStatePostPr1108 : bw.expectedLifecycleState;
    const actualLcState = dyn.canonicalLifecycle?.primaryLifecycleState;
    if (actualLcState !== expectedLcState) {
      throw new Error(`WS5_LIFECYCLE_STATE_MISMATCH:${bw.id}:${actualLcState}!=${expectedLcState}`);
    }
    baselineLifecycleVerified += 1;
  }

  if (ws5.adversarialCounterexamples.length !== 14) throw new Error(`WS5_ADV_COUNT:${ws5.adversarialCounterexamples.length}`);
  const ceIds = new Set();
  let advLifecycleVerified = 0;
  for (const ce of ws5.adversarialCounterexamples) {
    if (ceIds.has(ce.id)) throw new Error(`WS5_DUPLICATE_CE_ID:${ce.id}`);
    ceIds.add(ce.id);
    if (!allFormationIds.has(ce.formationId)) throw new Error(`WS5_UNKNOWN_FORMATION_ID:ce:${ce.id}:${ce.formationId}`);
    if (allFormationDefs.get(ce.expectedDefinitionId)?.formationId !== ce.formationId) {
      throw new Error(`WS5_DEF_FORMATION_MISMATCH:ce:${ce.id}:${ce.expectedDefinitionId}`);
    }
    if (!validLcStates.has(ce.expectedLifecycleState)) {
      throw new Error(`WS5_INVALID_EXPECTED_LIFECYCLE_STATE:ce:${ce.id}:${String(ce.expectedLifecycleState)}`);
    }
    if (ce.mode !== 'ENGINE_CAST' || typeof ce.bugRef !== 'string' || ce.bugRef.length === 0) {
      throw new Error(`WS5_CE_METADATA_INVALID:${ce.id}`);
    }
    const res = assertValidBirthCast(ce.cast, `ws5:ce:${ce.id}`);
    if (res.calendar.certainty !== ce.calendarCertainty) throw new Error(`WS5_ADV_CERTAINTY_MISMATCH:${ce.id}`);
    const canChi = `${res.lunarInfo.canName} ${res.lunarInfo.chiName}`;
    if (canChi !== ce.canChiYear) throw new Error(`WS5_ADV_CANCHI_MISMATCH:${ce.id}:${canChi}!=${ce.canChiYear}`);
    const menh = res.normalizedChart.palaces.find((p) => p.functionId === 'menh');
    const quan = res.normalizedChart.palaces.find((p) => p.functionId === 'quan_loc');
    if (menh.branchName !== ce.menhBranch || quan.branchName !== ce.quanLocBranch) {
      throw new Error(`WS5_ADV_CAST_MISMATCH:${ce.id}`);
    }
    const dyn = evalDynLC(ce.formationId, res.normalizedChart);
    if (!dyn?.found || dyn.definitionId !== ce.expectedDefinitionId) {
      throw new Error(`WS5_ADV_LIFECYCLE_DEF_MISMATCH:${ce.id}`);
    }
    const usesPr1108Breaker =
      typeof ce.expectedLifecycleStatePostPr1108 === 'string' &&
      typeof ce.postPr1108BreakerPredicate === 'string' &&
      (dyn.explainability?.missingPredicates || []).some((p) => p.startsWith(ce.postPr1108BreakerPredicate));
    const expectedCeLcState = usesPr1108Breaker ? ce.expectedLifecycleStatePostPr1108 : ce.expectedLifecycleState;
    const actualLcState = dyn.canonicalLifecycle?.primaryLifecycleState;
    if (actualLcState !== expectedCeLcState) {
      throw new Error(`WS5_ADV_LIFECYCLE_STATE_MISMATCH:${ce.id}:${actualLcState}!=${expectedCeLcState}`);
    }
    advLifecycleVerified += 1;
  }

  if (
    metrics.ws5.bugsUncovered !== ws5.bugsUncovered.length ||
    metrics.ws5.contestedFormations !== ws5.contestedFormations6.length ||
    metrics.ws5.lifecycleSpecs !== ws5.lifecycleSpecs12Count ||
    metrics.ws5.baselineWitnesses !== ws5.baselineWitnesses33.length ||
    metrics.ws5.adversarialCounterexamples !== ws5.adversarialCounterexamples.length
  ) {
    throw new Error('WS5_METRICS_PARITY_MISMATCH');
  }

  return {
    ok: true,
    packageSha256,
    ws1: { total: 10, approved: approvedCount, rejected: rejectedCount },
    ws2: { verdict: ws2.verdict, witnesses: ws2.witnesses.length },
    ws3: { total: 5, verifier: ws3.independentVerifierVerdict, witnesses: ws3WitnessCount },
    ws4: { total: 34, verifier: ws4.independentVerifierVerdict, insufficient: ws4Insufficient, blocked: ws4Blocked, witnesses: ws4.cells.length * 2 },
    ws5: {
      bugsUncovered: ws5.bugsUncovered.length,
      contested: 6,
      lifecycleSpecs: 12,
      baselineWitnesses: 33,
      baselineFactsVerified,
      baselineLifecycleVerified,
      advCounterexamples: 14,
      advLifecycleVerified,
    },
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
