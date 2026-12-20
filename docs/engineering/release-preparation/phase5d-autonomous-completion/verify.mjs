#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sha256Hex } from '../../../../backend/src/knowledge/stars/starContent.js';
import { tokenOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { validateRegistry } from '../../../../backend/scripts/runTests.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const V3_RELEASE_PATH = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const AI_RELEASE_LEDGER_PATH = 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
const REVIEW_GATE = 'REVIEW_BLOCKED (awaiting genuine gemini-4-carbon-high session)';
const SHA256 = /^[0-9a-f]{64}$/u;

// This historical reconciliation covers precisely the Phase 5D ten, not every
// withheld candidate or any future additions to the cohorts.
const CANONICAL_UNIT_IDS = new Set([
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

const lfRead = (rel) => {
  const buf = fs.readFileSync(path.join(REPO_ROOT, rel));
  if (buf.includes(0x0d)) throw new Error(`CRLF_DETECTED:${rel}`);
  return buf.toString('utf8');
};

export function verifyEditorialBundles(bundles, candidates, ledgerEntries) {
  if (!Array.isArray(bundles) || bundles.length !== CANONICAL_UNIT_IDS.size) {
    throw new Error('PHASE5D_BUNDLE_COUNT');
  }

  const seen = new Set();
  for (const item of bundles) {
    const unitId = item?.unitId;
    if (!CANONICAL_UNIT_IDS.has(unitId)) throw new Error('PHASE5D_UNEXPECTED_UNIT_ID');
    if (seen.has(unitId)) throw new Error(`PHASE5D_DUPLICATE_UNIT_ID:${unitId}`);
    seen.add(unitId);

    const token = tokenOf(unitId);
    if (item.token !== token) throw new Error(`PHASE5D_TOKEN_MISMATCH:${unitId}`);
    const matches = candidates.filter((candidate) => candidate?.candidateId === token);
    if (matches.length === 0) throw new Error(`PHASE5D_MISSING_CANDIDATE:${unitId}`);
    if (matches.length > 1) throw new Error(`PHASE5D_DUPLICATE_CANDIDATE:${unitId}`);
    if (matches[0].publication !== 'withheld' || item.publication !== 'withheld') {
      throw new Error(`PHASE5D_NOT_WITHHELD:${unitId}`);
    }

    const ledgerMatches = ledgerEntries.filter((entry) => entry?.starId === token);
    if (ledgerMatches.length !== 1) throw new Error(`PHASE5D_LEDGER_CARDINALITY:${unitId}`);
    const [entry] = ledgerMatches;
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
  }
}

export function verifyPhase5d() {
  if (!process.argv.includes('--check')) {
    throw new Error('Use --check');
  }
  const reconText = lfRead('docs/engineering/release-preparation/phase5d-autonomous-completion/phase5d-reconciliation.v1.json');
  lfRead('docs/engineering/release-preparation/phase5d-autonomous-completion/README.md');
  const recon = JSON.parse(reconText);
  if (recon.schema !== 'b3.phase5d-autonomous-completion/1' || recon.status !== 'INERT' || recon.publication !== 'WITHHELD' || recon.claimedReleasedDelta !== 0) {
    throw new Error('PHASE5D_GOVERNANCE_HEADER');
  }

  if (recon.livePins?.v3ReleasePath !== V3_RELEASE_PATH || recon.livePins.aiReleaseLedgerPath !== AI_RELEASE_LEDGER_PATH) {
    throw new Error('PHASE5D_PIN_PATHS');
  }
  const v3Text = lfRead(V3_RELEASE_PATH);
  const ledText = lfRead(AI_RELEASE_LEDGER_PATH);
  if (sha256Hex(v3Text) !== recon.livePins.v3ReleaseLfSha256) throw new Error('PHASE5D_V3_RELEASE_SHA');
  if (sha256Hex(ledText) !== recon.livePins.aiReleaseLedgerLfSha256) throw new Error('PHASE5D_AI_LEDGER_SHA');

  const v3 = JSON.parse(v3Text);
  const led = JSON.parse(ledText);
  const released = v3.candidates.filter((c) => c.publication === 'released').length;
  const withheld = v3.candidates.filter((c) => c.publication === 'withheld').length;
  if (v3.candidates.length !== recon.liveMetrics.v3TotalRegistered || released !== recon.liveMetrics.v3Released || withheld !== recon.liveMetrics.v3Withheld) {
    throw new Error(`PHASE5D_V3_COUNTS:${v3.candidates.length}/${released}/${withheld}`);
  }

  const reg = validateRegistry();
  if (reg.totalRegistered !== recon.liveMetrics.backendRegisteredSuites) {
    throw new Error(`PHASE5D_BACKEND_SUITES:${reg.totalRegistered}`);
  }

  verifyEditorialBundles(recon.actionableEditorialBundles, v3.candidates, led.entries);

  console.log(JSON.stringify({
    ok: true,
    v3Total: v3.candidates.length,
    v3Released: released,
    v3Withheld: withheld,
    backendRegisteredSuites: reg.totalRegistered,
    preReviewedWithheldBundles: recon.actionableEditorialBundles.length,
  }));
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
