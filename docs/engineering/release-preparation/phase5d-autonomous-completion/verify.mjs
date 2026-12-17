#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sha256Hex } from '../../../../backend/src/knowledge/stars/starContent.js';
import { validateRegistry } from '../../../../backend/scripts/runTests.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');

const lfRead = (rel) => {
  const buf = fs.readFileSync(path.join(REPO_ROOT, rel));
  if (buf.includes(0x0d)) throw new Error(`CRLF_DETECTED:${rel}`);
  return buf.toString('utf8');
};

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

  const v3Text = lfRead(recon.livePins.v3ReleasePath);
  const ledText = lfRead(recon.livePins.aiReleaseLedgerPath);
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

  if (!Array.isArray(recon.actionableEditorialBundles) || recon.actionableEditorialBundles.length !== 10) {
    throw new Error('PHASE5D_BUNDLE_COUNT');
  }
  for (const item of recon.actionableEditorialBundles) {
    const relCand = v3.candidates.find((c) => c.candidateId === item.token);
    const ledEntry = led.entries.find((e) => e.starId === item.token);
    if (!relCand || relCand.publication !== 'withheld') throw new Error(`PHASE5D_NOT_WITHHELD:${item.unitId}`);
    if (!ledEntry || ledEntry.contentDigest !== item.contentDigest || ledEntry.sourceRevision !== item.sourceRevision || ledEntry.editorialVersion !== item.editorialVersion) {
      throw new Error(`PHASE5D_DIGEST_MISMATCH:${item.unitId}`);
    }
    if ((ledEntry.aiVerification ?? []).length !== 0) {
      throw new Error(`PHASE5D_UNEXPECTED_AI_VERIFICATION:${item.unitId}`);
    }
    if (item.preReview !== 'PRE_REVIEW_PASS') throw new Error(`PHASE5D_PREREVIEW_STATE:${item.unitId}`);
  }

  console.log(JSON.stringify({
    ok: true,
    v3Total: v3.candidates.length,
    v3Released: released,
    v3Withheld: withheld,
    backendRegisteredSuites: reg.totalRegistered,
    preReviewedWithheldBundles: recon.actionableEditorialBundles.length,
  }));
}

verifyPhase5d();
