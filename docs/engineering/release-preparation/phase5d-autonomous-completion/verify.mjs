#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import { canonicalJson, sha256Hex } from '../../../../backend/src/knowledge/stars/starContent.js';
import { P3_FORMATION_UNIT_IDS, V3_LIBRARY_ID, tokenOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { RETIRED_BY_SUCCESSOR } from '../../../../backend/src/knowledge/v3Release/v3Policy.js';
import { defaultV3Release } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { validateRegistry } from '../../../../backend/scripts/runTests.mjs';
import {
  isLegitimatelyPromotedLedgerEntry,
  isLegitimatelyRevisedFromHistoricalDigest,
  verifyHistoricalJsonDigest,
  verifyLiveV3ReleaseIntegrity,
} from '../../../../scripts/qa/liveReleaseInvariants.mjs';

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
const BASELINE_LEDGER_DECISION_COUNT = 1657;
const MONOTONIC_INTEGER_KEYS = new Set([
  'v3TotalRegistered',
  'v3Released',
  'publicP3FormationsReleased',
  'activeAuthorityKeysScope005',
  'backendRegisteredSuites',
  'backendUnitTests',
  'backendIntegrationTests',
  'backendSerialTests',
  'frontendTestFiles',
]);
const MONOTONIC_RATIO_DENOMINATORS = new Map([
  ['majorContextualCellsReleased', 168],
  ['supportingReachableCellsReleased', 926],
]);
const parseRatio = (value) => {
  if (typeof value !== 'string') return null;
  const match = /^(\d+)\/(\d+)$/u.exec(value);
  if (!match) return null;
  const num = Number(match[1]);
  const den = Number(match[2]);
  return Number.isSafeInteger(num) && Number.isSafeInteger(den) && den > 0 ? [num, den] : null;
};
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
    if (item.publication !== 'withheld') {
      throw new Error(`PHASE5D_NOT_WITHHELD:${unitId}`);
    }
    const matches = candidates.filter((candidate) => candidate?.candidateId === token);
    if (matches.length === 0) throw new Error(`PHASE5D_MISSING_CANDIDATE:${unitId}`);
    if (matches.length > 1) throw new Error(`PHASE5D_DUPLICATE_CANDIDATE:${unitId}`);
    let isPromoted = false;
    if (matches[0].publication !== 'withheld') {
      const candidateLedgerMatches = ledgerEntries.filter((entry) => entry?.starId === token);
      if (
        matches[0].publication === 'released'
        && candidateLedgerMatches.length === 1
        && isLegitimatelyPromotedLedgerEntry(candidateLedgerMatches[0], matches[0])
      ) {
        isPromoted = true;
      } else {
        throw new Error(`PHASE5D_NOT_WITHHELD:${unitId}`);
      }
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
    const isRevised = isLegitimatelyRevisedFromHistoricalDigest(entry, item, matches[0]);
    const successorUnitId = Object.hasOwn(RETIRED_BY_SUCCESSOR, unitId) ? RETIRED_BY_SUCCESSOR[unitId] : null;
    const isRetiredByCO1Successor = Boolean(
      successorUnitId
      && matches[0].publication === 'withheld'
      && (() => {
        const succToken = tokenOf(successorUnitId);
        const succCand = candidates.find((c) => c?.candidateId === succToken);
        const succEntry = ledgerEntries.find((e) => e?.starId === succToken);
        return succCand?.publication === 'released'
          && isLegitimatelyPromotedLedgerEntry(succEntry, succCand)
          && Array.isArray(entry.aiVerification)
          && entry.aiVerification.length > 0
          && entry.aiVerification.at(-1)?.decision === 'approved'
          && entry.aiVerification.at(-1)?.reviewedDigest === entry.contentDigest;
      })(),
    );
    if (['contentDigest', 'sourceRevision', 'editorialVersion'].some((key) =>
      typeof item[key] !== 'string' || !SHA256.test(item[key]) || (!isRevised && entry[key] !== item[key]))) {
      throw new Error(`PHASE5D_DIGEST_MISMATCH:${unitId}`);
    }
    if (!isPromoted && !isRevised && !isRetiredByCO1Successor && (!Array.isArray(entry.aiVerification) || entry.aiVerification.length !== 0)) {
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

const HISTORICAL_PHASE5D_REPORT_PINS = {
  wave12ReportDigest: '26781d74fe74601f82cb46b31b4d8a370ef79dc364f06489b396bcfa171cc5a0',
  wave24Sha256: '7f55275c90f03cfdd7471c33e395bdf38d3e0518dd4234336e4beba4d9cf9485',
  wave25Sha256: '576519aa0906925211655ee343f89dcca7c42348a92a9787e9a73034242cd276',
};

// Accepted-main intermediate documentary lineage: 0f96d3ff contains the
// exact REV87 Wave12 report (74-key report snapshot, before Scope009 live
// activation) and the release artifact it names. Phase13 private draft
// registration may advance the live artifact without rewriting that history.
// This tuple extends only the original Phase5D documentary lineage, never
// grants approval, authority or source rights, and is not a new live pin.
const PHASE5D_WAVE12_INTERMEDIATE = Object.freeze({
  phase5dReleaseSha256: 'b4faf5b7a1526a962e28d309c5f506c9c5562db6760fa92a892e602ca77a6b90',
  phase5dLedgerSha256: 'f6902ec0b3c2d029bf9e17429b12e7f04882e6cc25c8ce8839f202dd56ac0b43',
  reportDigest: '00bfc9d4906e33c87875a06e880ab0f0eae30d699d5dfefee6f9784760f9e78c',
  artifactLfSha256: '1f1dde39029863b85e0c2e52deff1a43a78d00915bd3d85cd879e8dcc2503840',
  registered: 1616,
  released: 1593,
  distinctCells: 1096,
});
function matchesAcceptedWave12Intermediate(pins, wave12, v3) {
  const known = PHASE5D_WAVE12_INTERMEDIATE;
  const summary = wave12.liveV3Artifact;
  // verifyReportPins already verified the document's own canonical digest.
  // Bind that exact body, not merely a self-rehashed artifact/path/metric claim.
  if (pins.v3ReleaseLfSha256 !== known.phase5dReleaseSha256
    || pins.aiReleaseLedgerLfSha256 !== known.phase5dLedgerSha256
    || pins.wave12ReportDigest !== HISTORICAL_PHASE5D_REPORT_PINS.wave12ReportDigest
    || sha256Hex(canonicalJson(wave12)) !== known.reportDigest
    || summary?.artifactLfSha256 !== known.artifactLfSha256) return false;
  const released = v3.candidates.filter(c => c.publication === 'released');
  const distinct = new Set(released.map(c => c.publicContent?.starId + '|' + c.publicContent?.palace));
  return v3.candidates.length >= known.registered
    && released.length >= known.released
    && distinct.size >= known.distinctCells;
}

function verifyReportPins(pins, readJson) {
  const reports = {};
  for (const [pin, rel, field] of REPORT_PINS) {
    const doc = readJson(rel);
    let check;
    try {
      check = verifyHistoricalJsonDigest(doc, field, { mode: 'canonicalJson' });
    } catch {
      throw new Error(`PHASE5D_REPORT_PIN:${pin}`);
    }
    if (!check?.ok) {
      throw new Error(`PHASE5D_REPORT_PIN:${pin}`);
    }
    const { [field]: digest, ...body } = doc;
    if (pins[pin] !== digest) {
      if (pins[pin] !== HISTORICAL_PHASE5D_REPORT_PINS[pin]) {
        throw new Error(`PHASE5D_REPORT_PIN:${pin}`);
      }
      if (pin === 'wave12ReportDigest') {
        if (doc.schema !== 'b3.wave12-m6m7-private-consistency-report/1'
          || doc.governance?.publication !== 'WITHHELD'
          || doc.governance?.interpretationAllowed !== false
          || doc.cohortSummary?.privateGapCount !== 0
          || doc.cohortSummary?.anti1SharedRuntimeGapCount !== 0
          || doc.staticIsolation?.staticIsolationPassed !== true) {
          throw new Error(`PHASE5D_REPORT_PIN:${pin}`);
        }
      } else if (doc.allChecksPassed !== true
        || doc.status !== 'INERT'
        || doc.publication !== 'WITHHELD'
        || doc.interpretationAllowed !== false) {
        throw new Error(`PHASE5D_REPORT_PIN:${pin}`);
      }
    }
    reports[pin] = body;
  }
  return reports;
}

export function verifyReconciliation(recon, readText = lfRead, options = {}) {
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
  const v3ShaChanged = sha256Hex(v3Text) !== pins.v3ReleaseLfSha256;
  const ledShaChanged = sha256Hex(ledText) !== pins.aiReleaseLedgerLfSha256;
  let v3;
  let led;
  if (v3ShaChanged || ledShaChanged) {
    let integrity;
    try {
      integrity = verifyLiveV3ReleaseIntegrity({
        root: REPO_ROOT,
        v3Text,
        ledText,
        baselineMetrics: recon.liveMetrics,
        isDefaultLiveRead: readText === lfRead,
      });
    } catch {
      throw new Error(v3ShaChanged ? 'PHASE5D_V3_RELEASE_SHA' : 'PHASE5D_AI_LEDGER_SHA');
    }
    const hasCandidateGrowth = integrity.v3.candidates.length > recon.liveMetrics.v3TotalRegistered;
    const hasReleaseGrowth = integrity.released.length > recon.liveMetrics.v3Released;
    const hasNewValidDecision = integrity.totalDecisions > BASELINE_LEDGER_DECISION_COUNT;
    if (!integrity.allLedgerDecisionsValid || (!hasCandidateGrowth && !hasReleaseGrowth && !hasNewValidDecision)) {
      throw new Error(v3ShaChanged ? 'PHASE5D_V3_RELEASE_SHA' : 'PHASE5D_AI_LEDGER_SHA');
    }
    v3 = integrity.v3;
    led = integrity.led;
  } else {
    v3 = JSON.parse(v3Text);
    led = JSON.parse(ledText);
  }

  const readJson = (rel) => JSON.parse(readText(rel));
  const { wave12ReportDigest: wave12 } = verifyReportPins(pins, readJson);
  if (!exactKeys(pins, LIVE_PIN_KEYS)) throw new Error('PHASE5D_PIN_FIELDS');
  const { baseline } = readJson(PHASE5A_PATH);
  // The Phase 5A runtime census refers to the same exact release and ledger bytes.
  // This is documentary reconciliation; the separate authority check exercises
  // live capabilities and pinned Git ancestry.
  if (baseline?.v3ReleasePath !== V3_RELEASE_PATH || baseline.v3ReleaseSha256 !== pins.v3ReleaseLfSha256
    || baseline.aiReleaseLedgerPath !== AI_RELEASE_LEDGER_PATH || baseline.aiReleaseLedgerSha256 !== pins.aiReleaseLedgerLfSha256
    || wave12.liveV3Artifact?.artifactPath !== V3_RELEASE_PATH
    || (v3ShaChanged
      ? (wave12.liveV3Artifact.artifactLfSha256 !== pins.v3ReleaseLfSha256
        && wave12.liveV3Artifact.artifactLfSha256 !== sha256Hex(v3Text)
        && (readText === lfRead || wave12.liveV3Artifact.artifactLfSha256 !== sha256Hex(lfRead(V3_RELEASE_PATH)))
        && !matchesAcceptedWave12Intermediate(pins, wave12, v3))
      : wave12.liveV3Artifact.artifactLfSha256 !== pins.v3ReleaseLfSha256)) {
    throw new Error('PHASE5D_CENSUS_LINEAGE');
  }
  const { v3RuntimeAuthorizedServable, activeAuthorityKeysReportedInCurrentStatus } = baseline;
  const wave12DecisionCount = wave12.liveV3Artifact.liveActiveDecisionCount;
  if (!Number.isSafeInteger(v3RuntimeAuthorizedServable) || v3RuntimeAuthorizedServable < 1
    || !Number.isSafeInteger(activeAuthorityKeysReportedInCurrentStatus)
    || !Number.isSafeInteger(wave12DecisionCount)
    || (v3ShaChanged
      ? wave12DecisionCount < activeAuthorityKeysReportedInCurrentStatus
      : wave12DecisionCount !== activeAuthorityKeysReportedInCurrentStatus)
    || !Array.isArray(wave12.liveV3Artifact.liveActiveDecisions)
    || wave12.liveV3Artifact.liveActiveDecisions.length !== wave12DecisionCount
    || new Set(wave12.liveV3Artifact.liveActiveDecisions).size !== wave12DecisionCount) {
    throw new Error('PHASE5D_AUTHORITY_CENSUS');
  }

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
  const registry = options.registry ?? validateRegistry();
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
    activeAuthorityKeysScope005: options.activeDecisionCount ?? defaultV3Release.activeDecisionIds().length,
    backendRegisteredSuites: registry.totalRegistered,
    backendUnitTests: registry.unitCount,
    backendIntegrationTests: registry.integrationCount,
    backendSerialTests: registry.serialCount,
    frontendTestFiles: options.frontendTestCount ?? countFrontendTests(),
  };
  for (const [key, value] of Object.entries(actual)) {
    const baselineVal = recon.liveMetrics?.[key];
    if (MONOTONIC_INTEGER_KEYS.has(key)) {
      if (!Number.isSafeInteger(baselineVal) || value < baselineVal) {
        throw new Error(`PHASE5D_CENSUS_MISMATCH:${key}:${value}`);
      }
    } else if (key === 'v3Withheld') {
      const baselineTotal = recon.liveMetrics?.v3TotalRegistered;
      if (
        !Number.isSafeInteger(baselineVal)
        || !Number.isSafeInteger(baselineTotal)
        || actual.v3Released + actual.v3Withheld !== actual.v3TotalRegistered
        || value > baselineVal + (actual.v3TotalRegistered - baselineTotal)
      ) {
        throw new Error(`PHASE5D_CENSUS_MISMATCH:${key}:${value}`);
      }
    } else if (MONOTONIC_RATIO_DENOMINATORS.has(key)) {
      const expectedDen = MONOTONIC_RATIO_DENOMINATORS.get(key);
      const actualRatio = parseRatio(value);
      const baselineRatio = parseRatio(baselineVal);
      if (
        !actualRatio
        || !baselineRatio
        || actualRatio[1] !== expectedDen
        || baselineRatio[1] !== expectedDen
        || actualRatio[0] < baselineRatio[0]
        || actualRatio[0] > actualRatio[1]
      ) {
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
