#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import { canonicalJson, sha256Hex } from '../../../../backend/src/knowledge/stars/starContent.js';
import { P3_FORMATION_UNIT_IDS, V3_LIBRARY_ID, tokenOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { validateRegistry } from '../../../../backend/scripts/runTests.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const V3_RELEASE_PATH = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const AI_RELEASE_LEDGER_PATH = 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
const REPORT_PINS = [
  ['wave12ReportDigest', 'docs/engineering/research-wave12/m6m7-private-consistency/m6m7-consistency-report.v1.json', 'reportDigest'],
  ['wave24Sha256', 'docs/engineering/research-wave24/integration-and-verification/wave24-integration-and-verification.v1.json', 'artifactSha256'],
  ['wave25Sha256', 'docs/engineering/research-wave25/integration-and-readiness/wave25-integration-and-readiness.v1.json', 'artifactSha256'],
];
const PHASE5A_PATH = 'docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/phase5a-decision-and-handoff.v1.json';
const SUPPORTING_REACHABILITY_PATH = 'docs/engineering/release-preparation/supporting-948-reachability-verification/supporting-948-reachability-verification.v1.json';
const REVIEW_GATE = 'REVIEW_BLOCKED (awaiting genuine gemini-4-carbon-high session)';
const SHA256 = /^[0-9a-f]{64}$/u;
const RECONCILIATION_KEYS = [
  'schema', 'baselineOriginMain', 'branch', 'status', 'publication', 'claimedReleasedDelta',
  'liveMetrics', 'livePins', 'actionableEditorialBundles', 'remainingExternalAndOwnerGates',
];
const LIVE_PIN_KEYS = [
  'v3ReleasePath', 'v3ReleaseLfSha256', 'aiReleaseLedgerPath', 'aiReleaseLedgerLfSha256',
  ...REPORT_PINS.map(([key]) => key),
];
const BUNDLE_KEYS = [
  'unitId', 'token', 'cohort', 'contentDigest', 'sourceRevision', 'editorialVersion',
  'publication', 'preReview', 'releaseGate',
];
const exactKeys = (value, expected) => value !== null && typeof value === 'object' && !Array.isArray(value)
  && Object.keys(value).length === expected.length && expected.every((key) => Object.hasOwn(value, key));

const EXTERNAL_AND_OWNER_GATES = [
  'Official gemini-4-carbon-high (carbon-high-editorial) b3-release-policy/3 editorial reviews for the 10 pre-reviewed V3 units above',
  'Explicit Owner Adoption PR A -> Base-Move PR B for MDC-SCOPE006-FORM/2, D4-SUMMARY-V1, D5-MENH-STRUCT-V1, D7-ASSESS-V1, OD-P2-LIEM-THAM-QUAN-LOC-01, and tai_loc_giap_ma:1',
  'GATE-PLATE-NAJ-03, OD-RIGHTS-WIKISOURCE-02, OD-SRC-TB-01, sourceAuthentication=UNRESOLVED, rights=UNRESOLVED',
  'Docker / deploy packaging and M0/M1 infrastructure (DEFERRED)',
];

// This historical reconciliation covers precisely the Phase 5D ten, not every
// withheld candidate or any future additions to the cohorts.
const EXP4_COHORT = 'supporting-toan-thu-explicit-exp4-context-1';
const PHA_QUAN_COHORT = 'menh-pha-quan-r2-1';
const CANONICAL_BUNDLES = new Map([
  ['P2:huu_bat:menh:2', { cohort: EXP4_COHORT }],
  ['P2:huu_bat:menh:3', { cohort: EXP4_COHORT }],
  ['P2:ta_phu:no_boc:2', { cohort: EXP4_COHORT }],
  ['P2:that_sat:quan_loc:1', { cohort: 'quan-loc-that-sat-1-r2-cohort' }],
  ['P2:thai_am:quan_loc:1', { cohort: 'quan-loc-thai-am-1-r2-cohort' }],
  ...[['25', '04a'], ['26', '05'], ['27', '07'], ['28', '12'], ['29', '14']].map(([successor, predecessor]) =>
    [`P2M3:pha_quan:menh:${successor}`, { cohort: PHA_QUAN_COHORT, predecessor: `P2M3:pha_quan:menh:${predecessor}` }]),
]);

const lfRead = (rel) => {
  const buf = fs.readFileSync(path.join(REPO_ROOT, rel));
  if (buf.includes(0x0d)) throw new Error(`CRLF_DETECTED:${rel}`);
  return buf.toString('utf8');
};

export function verifyEditorialBundles(bundles, candidates, ledgerEntries) {
  if (!Array.isArray(bundles) || bundles.length !== CANONICAL_BUNDLES.size) {
    throw new Error('PHASE5D_BUNDLE_COUNT');
  }

  const seen = new Set();
  for (const item of bundles) {
    const unitId = item?.unitId;
    const canonical = CANONICAL_BUNDLES.get(unitId);
    if (!canonical) throw new Error('PHASE5D_UNEXPECTED_UNIT_ID');
    if (seen.has(unitId)) throw new Error(`PHASE5D_DUPLICATE_UNIT_ID:${unitId}`);
    seen.add(unitId);

    const token = tokenOf(unitId);
    if (item.token !== token) throw new Error(`PHASE5D_TOKEN_MISMATCH:${unitId}`);
    if (item.cohort !== canonical.cohort) throw new Error(`PHASE5D_COHORT_MISMATCH:${unitId}`);
    const supersedes = 'supersedesHistoricalRejectedUnitId';
    if (canonical.predecessor ? item[supersedes] !== canonical.predecessor : Object.hasOwn(item, supersedes)) {
      throw new Error(`PHASE5D_SUPERSESSION_MISMATCH:${unitId}`);
    }
    const matches = candidates.filter((candidate) => candidate?.candidateId === token);
    if (matches.length === 0) throw new Error(`PHASE5D_MISSING_CANDIDATE:${unitId}`);
    if (matches.length > 1) throw new Error(`PHASE5D_DUPLICATE_CANDIDATE:${unitId}`);
    if (matches[0].publication !== 'withheld' || item.publication !== 'withheld') {
      throw new Error(`PHASE5D_NOT_WITHHELD:${unitId}`);
    }

    const ledgerMatches = ledgerEntries.filter((entry) => entry?.starId === token);
    if (ledgerMatches.length !== 1) throw new Error(`PHASE5D_LEDGER_CARDINALITY:${unitId}`);
    const [entry] = ledgerMatches;
    if (entry.recordId !== `${V3_LIBRARY_ID}.${token}`) throw new Error(`PHASE5D_LEDGER_RECORD_ID:${unitId}`);
    if (canonical.predecessor) {
      const oldToken = tokenOf(canonical.predecessor);
      const priorCandidates = candidates.filter((candidate) => candidate?.candidateId === oldToken);
      const priorEntries = ledgerEntries.filter((entry) => entry?.starId === oldToken);
      if (priorCandidates.length !== 1 || priorCandidates[0].publication !== 'withheld'
        || priorEntries.length !== 1 || priorEntries[0].recordId !== `${V3_LIBRARY_ID}.${oldToken}`
        || !Array.isArray(priorEntries[0].aiVerification) || !priorEntries[0].aiVerification.some((decision) => decision?.decision === 'rejected')) {
        throw new Error(`PHASE5D_PREDECESSOR_EVIDENCE:${unitId}`);
      }
    }
    if (['contentDigest', 'sourceRevision', 'editorialVersion'].some((key) =>
      typeof item[key] !== 'string' || !SHA256.test(item[key]) || entry[key] !== item[key])) {
      throw new Error(`PHASE5D_DIGEST_MISMATCH:${unitId}`);
    }
    if (!Array.isArray(entry.aiVerification) || entry.aiVerification.length !== 0) {
      throw new Error(`PHASE5D_UNEXPECTED_AI_VERIFICATION:${unitId}`);
    }
    if (entry.sourceAuthentication?.status !== 'UNRESOLVED' || entry.rights?.status !== 'UNRESOLVED') {
      throw new Error(`PHASE5D_SOURCE_RIGHTS_GATE:${unitId}`);
    }
    if (item.preReview !== 'PRE_REVIEW_PASS') throw new Error(`PHASE5D_PREREVIEW_STATE:${unitId}`);
    if (item.releaseGate !== REVIEW_GATE) throw new Error(`PHASE5D_RELEASE_GATE:${unitId}`);
    if (!exactKeys(item, canonical.predecessor ? [...BUNDLE_KEYS, supersedes] : BUNDLE_KEYS)) {
      throw new Error(`PHASE5D_BUNDLE_FIELDS:${unitId}`);
    }
  }
}

export function countFrontendTests(root = path.join(REPO_ROOT, 'frontend')) {
  const visit = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((count, item) => {
    // Count ordinary test files (including dotfiles) using Vitest's
    // case-sensitive suffix match and this frontend's directory exclusions.
    if (item.isDirectory()) {
      if (item.name === 'node_modules' || item.name === 'dist' || (dir === root && item.name === 'e2e')) return count;
      return count + visit(path.join(dir, item.name));
    }
    return count + Number(item.isFile() && /\.(?:test|spec)\.(?:[cm])?[jt]sx?$/u.test(item.name));
  }, 0);
  return visit(root);
}

function verifyReportPins(pins, readJson) {
  const reports = {};
  for (const [pin, rel, field] of REPORT_PINS) {
    const { [field]: digest, ...body } = readJson(rel);
    if (typeof digest !== 'string' || !SHA256.test(digest) || pins[pin] !== digest
      || sha256Hex(canonicalJson(body)) !== digest) {
      throw new Error(`PHASE5D_REPORT_PIN:${pin}`);
    }
    reports[pin] = body;
  }
  return reports;
}

export function verifyReconciliation(recon, readText = lfRead) {
  if (recon?.schema !== 'b3.phase5d-autonomous-completion/1' || recon.status !== 'INERT' || recon.publication !== 'WITHHELD' || recon.claimedReleasedDelta !== 0
    || recon.baselineOriginMain !== 'accfd1ea9277b1d3468ea37e31a0bfce2ebe940c'
    || recon.branch !== 'anti1/phase5d-autonomous-completion') {
    throw new Error('PHASE5D_GOVERNANCE_HEADER');
  }
  if (!Array.isArray(recon.remainingExternalAndOwnerGates)
    || recon.remainingExternalAndOwnerGates.length !== EXTERNAL_AND_OWNER_GATES.length
    || !EXTERNAL_AND_OWNER_GATES.every((gate) => recon.remainingExternalAndOwnerGates.includes(gate))) {
    throw new Error('PHASE5D_EXTERNAL_OWNER_GATES');
  }

  const pins = recon.livePins;
  if (pins?.v3ReleasePath !== V3_RELEASE_PATH || pins.aiReleaseLedgerPath !== AI_RELEASE_LEDGER_PATH) {
    throw new Error('PHASE5D_PIN_PATHS');
  }
  const v3Text = readText(V3_RELEASE_PATH);
  const ledText = readText(AI_RELEASE_LEDGER_PATH);
  if (sha256Hex(v3Text) !== pins.v3ReleaseLfSha256) throw new Error('PHASE5D_V3_RELEASE_SHA');
  if (sha256Hex(ledText) !== pins.aiReleaseLedgerLfSha256) throw new Error('PHASE5D_AI_LEDGER_SHA');

  const readJson = (rel) => JSON.parse(readText(rel));
  const { wave12ReportDigest: wave12 } = verifyReportPins(pins, readJson);
  if (!exactKeys(pins, LIVE_PIN_KEYS)) throw new Error('PHASE5D_PIN_FIELDS');
  const { baseline } = readJson(PHASE5A_PATH);
  // The Phase 5A runtime census refers to the same exact release and ledger bytes.
  // This is documentary reconciliation; the separate authority check exercises
  // live capabilities and pinned Git ancestry.
  if (baseline?.v3ReleasePath !== V3_RELEASE_PATH || baseline.v3ReleaseSha256 !== pins.v3ReleaseLfSha256
    || baseline.aiReleaseLedgerPath !== AI_RELEASE_LEDGER_PATH || baseline.aiReleaseLedgerSha256 !== pins.aiReleaseLedgerLfSha256
    || wave12.liveV3Artifact?.artifactPath !== V3_RELEASE_PATH || wave12.liveV3Artifact.artifactLfSha256 !== pins.v3ReleaseLfSha256) {
    throw new Error('PHASE5D_CENSUS_LINEAGE');
  }
  const { v3RuntimeAuthorizedServable, activeAuthorityKeysReportedInCurrentStatus } = baseline;
  if (!Number.isSafeInteger(v3RuntimeAuthorizedServable) || v3RuntimeAuthorizedServable < 1
    || !Number.isSafeInteger(activeAuthorityKeysReportedInCurrentStatus)
    || wave12.liveV3Artifact.liveActiveDecisionCount !== activeAuthorityKeysReportedInCurrentStatus
    || !Array.isArray(wave12.liveV3Artifact.liveActiveDecisions)
    || wave12.liveV3Artifact.liveActiveDecisions.length !== activeAuthorityKeysReportedInCurrentStatus
    || new Set(wave12.liveV3Artifact.liveActiveDecisions).size !== activeAuthorityKeysReportedInCurrentStatus) {
    throw new Error('PHASE5D_AUTHORITY_CENSUS');
  }

  const v3 = JSON.parse(v3Text);
  const led = JSON.parse(ledText);
  const released = v3.candidates.filter((c) => c.publication === 'released');
  const withheld = v3.candidates.filter((c) => c.publication === 'withheld');
  if (released.length + withheld.length !== v3.candidates.length) throw new Error('PHASE5D_CANDIDATE_PUBLICATION');
  verifyEditorialBundles(recon.actionableEditorialBundles, v3.candidates, led.entries);

  const major = readJson('backend/src/knowledge/stars/star-release.v2.json').stars;
  const supporting = readJson('backend/src/knowledge/stars/supporting-star-release.v1.json').stars;
  const countGeneral = (rows) => `${rows.filter((row) => row.publication === 'released').length}/${rows.length}`;
  const countCells = (rows) => {
    const ids = new Set(rows.map((row) => row.starId));
    return new Set(released.filter((row) => ids.has(row.publicContent.starId))
      .map((row) => `${row.publicContent.starId}:${row.publicContent.palace}`)).size;
  };
  const formations = new Set(P3_FORMATION_UNIT_IDS.map(tokenOf));
  const registry = validateRegistry();
  const actual = {
    v3TotalRegistered: v3.candidates.length,
    v3Released: released.length,
    v3Withheld: withheld.length,
    v3RuntimeAuthorized: v3RuntimeAuthorizedServable,
    generalMajorReleased: countGeneral(major),
    generalSupportingReleased: countGeneral(supporting),
    majorContextualCellsReleased: `${countCells(major)}/${major.length * PALACE_FUNCTION_ORDER.length}`,
    supportingReachableCellsReleased: `${countCells(supporting)}/${readJson(SUPPORTING_REACHABILITY_PATH).summary.reachableCellsCount}`,
    publicP3FormationsReleased: released.filter((row) => formations.has(row.candidateId)).length,
    activeAuthorityKeysScope005: activeAuthorityKeysReportedInCurrentStatus,
    backendRegisteredSuites: registry.totalRegistered,
    backendUnitTests: registry.unitCount,
    backendIntegrationTests: registry.integrationCount,
    backendSerialTests: registry.serialCount,
    frontendTestFiles: countFrontendTests(),
  };
  const MONOTONIC_BACKEND_SUITE_KEYS = new Set([
    'backendRegisteredSuites',
    'backendUnitTests',
    'backendIntegrationTests',
  ]);
  for (const [key, value] of Object.entries(actual)) {
    const baselineVal = recon.liveMetrics?.[key];
    if (MONOTONIC_BACKEND_SUITE_KEYS.has(key)) {
      if (!Number.isSafeInteger(baselineVal) || value < baselineVal) {
        throw new Error(`PHASE5D_CENSUS_MISMATCH:${key}:${value}`);
      }
    } else if (baselineVal !== value) {
      throw new Error(`PHASE5D_CENSUS_MISMATCH:${key}:${value}`);
    }
  }
  if (
    recon.liveMetrics.backendUnitTests + recon.liveMetrics.backendIntegrationTests !== recon.liveMetrics.backendRegisteredSuites
    || actual.backendUnitTests + actual.backendIntegrationTests !== actual.backendRegisteredSuites
  ) {
    throw new Error(`PHASE5D_CENSUS_MISMATCH:backendSuiteSum:${actual.backendRegisteredSuites}`);
  }

  if (!exactKeys(recon.liveMetrics, Object.keys(actual))) throw new Error('PHASE5D_CENSUS_FIELDS');
  if (!exactKeys(recon, RECONCILIATION_KEYS)) throw new Error('PHASE5D_RECONCILIATION_FIELDS');

  return {
    ok: true,
    v3Total: actual.v3TotalRegistered,
    v3Released: actual.v3Released,
    v3Withheld: actual.v3Withheld,
    backendRegisteredSuites: actual.backendRegisteredSuites,
    preReviewedWithheldBundles: recon.actionableEditorialBundles.length,
  };
}

export function verifyPhase5d() {
  if (process.argv.length !== 3 || process.argv[2] !== '--check') throw new Error('Use --check');
  const recon = JSON.parse(lfRead('docs/engineering/release-preparation/phase5d-autonomous-completion/phase5d-reconciliation.v1.json'));
  lfRead('docs/engineering/release-preparation/phase5d-autonomous-completion/README.md');
  console.log(JSON.stringify(verifyReconciliation(recon)));
}

function isMainScript(invokedPath) {
  if (!invokedPath) return false;
  if (import.meta.url === pathToFileURL(invokedPath).href) return true;
  // Node resolves module URLs through symlinks, but retains argv[1] as invoked.
  try {
    return import.meta.url === pathToFileURL(fs.realpathSync(invokedPath)).href;
  } catch (error) {
    if (error?.code === 'ENOENT' || error?.code === 'ENOTDIR') return false;
    throw error;
  }
}

if (isMainScript(process.argv[1])) verifyPhase5d();
