import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { defaultV3Release, V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..', '..');

const P9A_DIR = path.join(REPO_ROOT, 'docs', 'engineering', 'release-preparation', 'phase9a-baseline-diagnosis');
const P9H_DIR = path.join(REPO_ROOT, 'docs', 'engineering', 'release-preparation', 'phase9h-final-evaluation');

const P9A_MANIFEST_PATH = path.join(P9A_DIR, 'phase9a-holdout-manifest.v1.json');
const P9A_BASELINE_PATH = path.join(P9A_DIR, 'phase9a-holdout-baseline.v1.json');
const P9H_EVAL_PATH = path.join(P9H_DIR, 'phase9h-holdout-and-dev-eval.v1.json');
const P9H_AB_PATH = path.join(P9H_DIR, 'phase9h-blind-ab-review.v1.json');

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function sha256FileLf(fullPath) {
  return sha256Hex(fs.readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n'));
}

function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])]));
}

test('P9H-02: frozen Phase 9A holdout artifacts remain immutable and P9H-02 replay passes coverage gate with zero holdout input exposure', () => {
  const raw = fs.readFileSync(P9H_EVAL_PATH, 'utf8');
  assert.equal(raw.includes('\r'), false, 'phase9h-holdout-and-dev-eval.v1.json must be LF-only');
  assert.equal(raw.includes('undefined /'), false, 'stretchGoalAssessment must not contain undefined counts');

  const doc = JSON.parse(raw);
  assert.equal(doc.schema, 'b3.phase9h-final-evaluation/1');

  // Re-verify frozen Phase 9A holdout manifest & baseline hashes remain untouched
  const frozenManifest = JSON.parse(fs.readFileSync(P9A_MANIFEST_PATH, 'utf8'));
  const frozenBaseline = JSON.parse(fs.readFileSync(P9A_BASELINE_PATH, 'utf8'));
  assert.equal(frozenBaseline.corpus.manifestSha256, frozenManifest.digests.manifestSha256);
  assert.equal(doc.frozenReferences.phase9aHoldoutManifestSha256, frozenManifest.digests.manifestSha256);
  assert.equal(doc.frozenReferences.phase9aHoldoutBaselineFileSha256, sha256FileLf(P9A_BASELINE_PATH));
  assert.equal(doc.frozenReferences.phase9aHoldoutBaselineSha, frozenBaseline.baseline.sourceSha);

  // Verify F1/P9H-SEC-03 provenance blocks are present & match canonical runtime state
  assert.equal(doc.inventory.registered, 1362);
  assert.equal(doc.inventory.released, 1354);
  assert.equal(doc.inventory.withheld, 8);
  assert.equal(doc.inventory.servable, 1348);
  // Frozen Phase 9H historical baseline pin (cef7ab00 / 71 active keys); live V3_DOMAIN_AUTHORITY_V2_BASE is verified separately in P9H-03
  assert.equal(doc.authorityPins.V3_DOMAIN_AUTHORITY_V2_BASE, 'cef7ab004cc4688c225f8e1d76e8c8da6d89ff17');
  assert.equal(doc.authorityPins.activeDecisionKeyCount, 71);
  assert.equal(doc.freshSealedHoldout2400.separateControlsSummary.calendarUncertainAllFailClosed, true);
  assert.equal(doc.freshSealedHoldout2400.separateControlsSummary.invalidInputsAllRejected, true);

  // Verify deterministicDigest matches canonical body (excluding volatile evaluatedAt & candidateHeadSha)
  const { elapsedMs: _e, deterministicDigest, evaluatedAt: _t, candidateHeadSha: _s, ...body } = doc;
  assert.equal(
    deterministicDigest,
    sha256Hex(JSON.stringify(canonicalSort({ ...body, evaluatedAt: undefined, candidateHeadSha: undefined }))),
    'deterministicDigest must match canonical JSON body'
  );

  // Verify zero holdout individual chart inputs leaked into committed JSON
  for (const forbiddenKey of ['"birthDate"', '"solarDate"', '"solarYear"', '"hourBranch"', '"rows"']) {
    assert.equal(raw.includes(forbiddenKey), false, `Sealed holdout chart field ${forbiddenKey} must never be committed`);
  }

  // Verify fresh sealed holdout 2,400 metrics & Phase 9 coverage gate
  const h = doc.freshSealedHoldout2400;
  assert.equal(h.corpusSize, 2400);
  assert.equal(h.layoutsCovered, 144);
  assert.equal(h.layoutGenderCovered, 288);
  assert.equal(h.zeroOverlapWithPhase8, 0);
  assert.equal(h.zeroOverlapWithCuratedWitnesses, 0);
  assert.equal(h.candMetrics.overall.error, 0);

  const paired = h.pairedClusteredComparison;
  assert.match(paired.candidateManifestSha256, /^[0-9a-f]{64}$/);
  assert.equal(paired.overall.losses, 0);
  assert.equal(paired.overall.explicitLosses, 0);
  assert.equal(paired.priority4Combined.losses, 0);
  assert.ok(paired.overall.explicitCi95LowPp > 0, 'Overall explicit lower 95% CI must exceed 0');
  assert.ok(paired.priority4Combined.ci95LowPp > 0, 'Priority-4 clean lower 95% CI must exceed 0');
  assert.deepEqual(paired.phase9CoverageGate.palacesWithAnyLoss, []);
  assert.equal(paired.phase9CoverageGate.coverageGainClaimAllowed, true);
  assert.equal(doc.phase9CoverageVerdict.coverageGainClaimAllowed, true);

  // Verify 10,000-chart fixed dev corpus deltas & stretch goals have no nulls/NaNs
  const d = doc.fixedDevCorpus10000;
  assert.equal(d.corpusSize, 10000);
  assert.equal(d.candMetrics.overall.attempted, 140000);
  assert.equal(d.candMetrics.overall.error, 0);
  assert.equal(typeof d.deltaVsPhase8E.overall.cleanDelta, 'number');
  assert.equal(Number.isFinite(d.deltaVsPhase8E.overall.cleanDelta), true);
  assert.ok(d.deltaVsPhase8E.overall.cleanDelta > 0);
  assert.ok(d.deltaVsPhase8E.overall.explicitCleanDelta > 0);
  assert.ok(d.deltaVsPhase8E.priority4Combined.cleanDelta > 0);
  assert.equal(d.candMetrics.chartsWithAtLeastOneCleanHit.all, 9144);
  assert.ok(d.candMetrics.chartsWithAtLeastOneCleanHit.allPct > 89.24);
  assert.equal(d.deltaVsPhase8E.overall.chartsWithCleanHitDelta, 220);
  assert.equal(d.deltaVsPhase8E.overall.chartsWithCleanHitDeltaPp, 2.2);

  assert.equal(doc.stretchGoalAssessment.length, 6);
  for (const row of doc.stretchGoalAssessment) {
    assert.notEqual(row.devActualPct, null);
    assert.notEqual(row.holdoutActualPct, null);
  }
});

test('P9H-01: blind A/B evaluation satisfies >=120 pairs, >=10/palace, 0 critical defects, and passes Phase 9 depth gate', () => {
  const raw = fs.readFileSync(P9H_AB_PATH, 'utf8');
  assert.equal(raw.includes('\r'), false, 'phase9h-blind-ab-review.v1.json must be LF-only');

  const doc = JSON.parse(raw);
  assert.equal(doc.schema, 'b3.phase9h-blind-ab-review/1');

  const { deterministicDigest, ...body } = doc;
  assert.equal(
    deterministicDigest,
    sha256Hex(JSON.stringify(canonicalSort(body))),
    'Blind A/B deterministicDigest must match canonical JSON body'
  );

  // Sample stratification & independence
  assert.ok(doc.totalPairs >= 120, 'Must evaluate at least 120 paired readings');
  assert.equal(doc.totalPairs, 128);
  assert.equal(doc.pairRecords.length, 128);
  assert.ok(doc.minPairsPerPalace >= 10, 'Must have at least 10 pairs per palace');
  assert.equal(Object.keys(doc.palaceCounts).length, 12);

  assert.equal(doc.independentReviewerSessions.length, 4);
  const sessionIds = new Set(doc.independentReviewerSessions.map((s) => s.sessionId));
  assert.equal(sessionIds.size, 4, 'All 4 blind reviewer batches must use distinct independent sessions');
  for (const s of doc.independentReviewerSessions) {
    assert.equal(s.model, 'gemini-4-carbon-high');
    assert.match(s.transcriptSha256, /^[0-9a-f]{64}$/);
    assert.equal(s.criticalDefectsCount, 0);
  }

  // Zero critical defects & strict Phase 9 depth gate verdict
  assert.equal(doc.criticalDefectsCount, 0);
  assert.deepEqual(doc.criticalDefects, []);
  assert.equal(doc.phase9DepthGateVerdict.depthGainClaimAllowed, true);

  const dims = doc.comparableNonemptyAll.dimensions;
  assert.ok(dims.chart_specificity.candidateWins > dims.chart_specificity.baselineWins);
  assert.ok(dims.explanation_of_modifiers.candidateWins > dims.explanation_of_modifiers.baselineWins);
  assert.ok(dims.source_fidelity.candidateMean >= dims.source_fidelity.baselineMean);
  assert.equal(dims.source_fidelity.baselineWins, 0);
  assert.ok(dims.uncertainty.candidateMean >= dims.uncertainty.baselineMean);
  assert.equal(dims.uncertainty.baselineWins, 0);

  // Separate reporting of newly available, held abstentions, and near-miss controls
  assert.equal(doc.newlyAvailableStandalone.totalPairs, 38);
  assert.equal(doc.newlyAvailableStandalone.candidatePreferredCount, 38);
  assert.equal(doc.heldAbstentions.totalPairs, 24);
  assert.equal(doc.heldAbstentions.criticalDefects, 0);
  assert.equal(doc.nearMissControls.totalPairs, 8);
  assert.equal(doc.nearMissControls.criticalDefects, 0);
});

test('P9H-03: canonical V3 release inventory, 8 withheld holds, and AUTHORITY_V2 pin stay preserved', () => {
  assert.equal(defaultV3Release.releasedCount(), LIVE.released);
  assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, '74af4ae876120e995cf869c94bcddac5d2725d35');

  const ledger = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, 'docs', 'knowledge', 'releases', 'v3-interpretation-units', 'ai-release-ledger.json'),
      'utf8'
    )
  );
  assert.equal(ledger.entries.length, LIVE.registered);

  const releaseDoc = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, 'backend', 'src', 'knowledge', 'v3Release', 'v3-release.v1.json'),
      'utf8'
    )
  );
  const candidates = Array.isArray(releaseDoc.candidates)
    ? releaseDoc.candidates
    : Object.values(releaseDoc.candidates ?? {});
  assert.equal(candidates.length, LIVE.registered);
  const released = candidates.filter((u) => u.publication === 'released');
  const withheld = candidates.filter((u) => u.publication === 'withheld');
  assert.equal(released.length, LIVE.released);
  assert.equal(withheld.length, LIVE.withheld);

  const decodeId = (id) => Buffer.from(String(id || '').replace(/^v3u-/, ''), 'base64url').toString('utf8');
  assert.ok(withheld.some((u) => decodeId(u.candidateId) === 'P2:loc_ton:dien_trach:1'));
  assert.equal(
    withheld.every((u) => u.publicContent == null),
    true,
    'Every WITHHELD candidate must have zero publicContent'
  );

  const releasedFormations = released.filter((u) => decodeId(u.candidateId).startsWith('P3:formation:'));
  assert.equal(releasedFormations.length, LIVE.releasedFormations);
});
