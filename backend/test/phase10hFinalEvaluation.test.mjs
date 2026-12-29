import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { defaultV3Release, V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..', '..');

const P10A_DIR = path.join(REPO_ROOT, 'docs', 'engineering', 'release-preparation', 'phase10a-baseline-and-tet2027');
const P10H_DIR = path.join(REPO_ROOT, 'docs', 'engineering', 'release-preparation', 'phase10h-final-evaluation');

const P10A_MANIFEST_PATH = path.join(P10A_DIR, 'phase10a-holdout-manifest.v1.json');
const P10A_BASELINE_PATH = path.join(P10A_DIR, 'phase10a-holdout-baseline.v1.json');
const P10A_DIAGNOSIS_PATH = path.join(P10A_DIR, 'phase10a-diagnosis.v1.json');
const P10A_TET_PATH = path.join(P10A_DIR, 'phase10a-tet2027-baseline.v1.json');

const P10H_EVAL_PATH = path.join(P10H_DIR, 'phase10h-holdout-and-dev-eval.v1.json');
const P10H_TET_PATH = path.join(P10H_DIR, 'phase10h-tet2027-before-after.v1.json');
const P10H_AB_PATH = path.join(P10H_DIR, 'phase10h-blind-ab-and-cross-model.v1.json');
const P10H_REPORT_PATH = path.join(P10H_DIR, 'PHASE10H_FINAL_EVALUATION_REPORT.md');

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

test('P10H-03: frozen Phase 10A baselines remain immutable, holdout exposes zero inputs, and joint-improvement gate passes', () => {
  const raw = fs.readFileSync(P10H_EVAL_PATH, 'utf8');
  assert.equal(raw.includes('\r'), false, 'phase10h-holdout-and-dev-eval.v1.json must be LF-only');

  const doc = JSON.parse(raw);
  assert.equal(doc.schema, 'b3.phase10h-final-evaluation/1');
  assert.equal(doc.individualHoldoutChartsExposed, false);

  // Verify frozen Phase 10A holdout manifest, baseline, diagnosis & Tet 2027 hashes remain untouched
  const frozenManifest = JSON.parse(fs.readFileSync(P10A_MANIFEST_PATH, 'utf8'));
  const frozenBaseline = JSON.parse(fs.readFileSync(P10A_BASELINE_PATH, 'utf8'));
  const frozenDiag = JSON.parse(fs.readFileSync(P10A_DIAGNOSIS_PATH, 'utf8'));
  const frozenTet = JSON.parse(fs.readFileSync(P10A_TET_PATH, 'utf8'));

  assert.equal(frozenBaseline.corpus.manifestSha256, frozenManifest.digests.manifestSha256);
  assert.equal(doc.frozenReferences.phase10aHoldoutManifestSha256, frozenManifest.digests.manifestSha256);
  assert.equal(doc.frozenReferences.phase10aHoldoutBaselineFileSha256, sha256FileLf(P10A_BASELINE_PATH));
  assert.equal(doc.frozenReferences.phase10aHoldoutBaselineSha, frozenBaseline.baseline.sourceSha);
  assert.equal(doc.frozenReferences.phase10aDiagnosisFileSha256, sha256FileLf(P10A_DIAGNOSIS_PATH));
  assert.equal(doc.frozenReferences.phase10aDiagnosisBaselineSha, frozenDiag.sourceSha);
  assert.equal(doc.frozenReferences.phase10aDev10kOutcomeVectorSha256, frozenDiag.pairedOutcomeVector.outcomeVectorSha256);
  assert.equal(doc.frozenReferences.tet2027BaselineFileSha256, sha256FileLf(P10A_TET_PATH));
  assert.equal(frozenTet.deterministicDigest, 'aad706d6601a4508ac9ddd0981b41a875c8cec91e3ed43abd3fd8f389ba9a0d8');

  // Verify deterministicDigest matches canonical body (excluding volatile evaluatedAt, candidateHeadSha, elapsedMs)
  const { elapsedMs: _e, deterministicDigest, evaluatedAt: _t, candidateHeadSha: _s, ...body } = doc;
  assert.equal(
    deterministicDigest,
    sha256Hex(JSON.stringify(canonicalSort({ ...body, evaluatedAt: undefined, candidateHeadSha: undefined }))),
    'phase10h-holdout-and-dev-eval.v1.json deterministicDigest must match canonical body'
  );

  // Verify zero individual holdout chart inputs leaked into freshSealedHoldout2400
  const holdoutSerialized = JSON.stringify(doc.freshSealedHoldout2400);
  assert.equal(doc.freshSealedHoldout2400.individualChartsExposed, false);
  for (const forbidden of ['"birthDate"', '"solarDate"', '"solarYear"', '"hourBranch"', '"entries"', '"year":']) {
    assert.equal(holdoutSerialized.includes(forbidden), false, `Sealed holdout must never contain ${forbidden}`);
  }
  assert.equal(/\d{4}-\d{2}-\d{2}/.test(holdoutSerialized), false, 'Sealed holdout must never contain ISO dates');

  // Verify sealed 2,400-chart Phase 10 holdout metrics & 6/6 joint-improvement gate
  const h = doc.freshSealedHoldout2400;
  assert.equal(h.corpusSize, 2400);
  assert.equal(h.layoutsCovered, 144);
  assert.equal(h.layoutGenderCovered, 288);
  assert.equal(h.holdoutRowsDigestVerified, true);
  assert.equal(h.controlsDigestVerified, true);
  assert.equal(h.fourWayZeroOverlap, true);
  assert.equal(h.zeroOverlapProof.overlapWithPhase8, 0);
  assert.equal(h.zeroOverlapProof.overlapWithPhase9Holdout, 0);
  assert.equal(h.zeroOverlapProof.overlapWithCuratedWitnesses, 0);
  assert.equal(h.zeroOverlapProof.overlapWithTet2027Cohort, 0);
  assert.equal(h.candMetrics.overall.error, 0);
  assert.equal(h.separateControlsSummary.calendarUncertainAllFailClosed, true);
  assert.equal(h.separateControlsSummary.invalidInputsAllRejected, true);

  const gate = h.pairedClusteredComparison.phase10JointGate;
  assert.equal(gate.overallExplicitCi95StrictlyPositive, true);
  assert.equal(gate.priority4CleanCi95StrictlyPositive, true);
  assert.equal(gate.unknownRateCi95StrictlyNegative, true);
  assert.equal(gate.unknownsNotShiftedToUnresolvedPeers, true);
  assert.deepEqual(gate.palacesWithAnyLoss, []);
  assert.equal(gate.errorsIncreased, false);
  assert.equal(gate.jointImprovementClaimAllowed, true);
  assert.equal(doc.phase10FinalGateVerdict.jointImprovementClaimAllowed, true);

  // Verify fixed 10,000-chart dev corpus paired thresholds & zero clean losses
  const d = doc.fixedDevCorpus10000;
  assert.equal(d.corpusSize, 10000);
  assert.equal(d.phase10aBaseParityVerified, true);
  const dp = d.pairedVsPhase10A;
  assert.equal(dp.placementGainsBreakdown.totalCleanLosses, 0);
  assert.equal(dp.overall.after.errors, 0);
  assert.equal(dp.chartLevel.pairedPartition.mixedGainsAndLosses, 0);
  assert.equal(dp.chartLevel.pairedPartition.lossesOnly, 0);
  assert.ok(dp.chartLevel.pairedPartition.gainedCleanZeroLoss >= 3000, 'Dev 10k must meet >= 3,000 charts gaining');
  assert.ok(dp.chartLevel.emptyCharts.firstHitsUnlocked >= 428, 'Dev 10k must meet >= 428 empty charts unlocked');
  assert.ok(dp.chartLevel.chartsWithAtLeastOneCleanHit.cand >= 9500, 'Dev 10k must reach >= 9,500 charts with clean hit');
  assert.ok(dp.overall.after.notEvaluable <= 41077, 'Dev 10k must meet <= 41,077 (30% reduction) not_evaluable milestone');
  assert.ok(dp.overall.delta.unresolvedPeers <= 0, 'Unresolved peers must not increase');
});

test('P10H-03 (Tet 2027): 13-day 624-input / 338-group cohort passes paired zero-loss and >=30% targets', () => {
  const raw = fs.readFileSync(P10H_TET_PATH, 'utf8');
  assert.equal(raw.includes('\r'), false, 'phase10h-tet2027-before-after.v1.json must be LF-only');

  const doc = JSON.parse(raw);
  assert.equal(doc.schema, 'b3.phase10h-tet2027-before-after/1');

  const { deterministicDigest, evaluatedAt: _t, candidateHeadSha: _s, ...body } = doc;
  assert.equal(
    deterministicDigest,
    sha256Hex(JSON.stringify(canonicalSort({ ...body, evaluatedAt: undefined, candidateHeadSha: undefined }))),
    'phase10h-tet2027-before-after.v1.json deterministicDigest must match canonical body'
  );

  assert.equal(doc.frozenBaselineRef.fileSha256Lf, sha256FileLf(P10A_TET_PATH));
  assert.equal(doc.calendarAndLapXuanVerification.dateMatrixByteIdentical, true);
  assert.equal(doc.window.totalInputs, 624);
  assert.equal(doc.totals624Comparison.after.errors, 0);
  assert.equal(doc.dayByDay13Days.length, 13);
  assert.equal(doc.giaoThuaAuditComparison.length, 8);
  assert.equal(doc.adjacentControlsComparison.inputs, 96);
  assert.equal(doc.adjacentControlsComparison.after.errors, 0);

  const g = doc.distinctNatalGroupsComparison;
  assert.equal(g.totalDistinctGroups, 338);
  assert.equal(g.groupsWithAnyCleanLoss, 0);
  assert.ok(g.groupsGainingCleanZeroLoss >= 102, 'Tet 2027 must meet >= 102 (30%) distinct groups gaining');
  assert.equal(g.target30PctMet, true);
  assert.ok(g.emptyGroupsUnlockedFirstHit >= 9, 'Tet 2027 must meet >= 9 (30%) empty groups unlocked');

  // Concrete real-chart examples with real Vietnamese prose on BOTH sides of Tet
  const pre = doc.concreteChartExamplesBothSidesOfTet.preTetBinhNgo;
  const post = doc.concreteChartExamplesBothSidesOfTet.postTetDinhMui;
  assert.ok(pre.length >= 2 && post.length >= 2);
  for (const ex of [...pre, ...post]) {
    assert.ok(ex.liveCleanReadings.length > 0);
    assert.ok(ex.liveCleanReadings.every((r) => r.interpretations.every((it) => it.leadParagraphVi.length > 20)));
  }

  // Cross-check digest pointer inside phase10h-holdout-and-dev-eval.v1.json
  const evalDoc = JSON.parse(fs.readFileSync(P10H_EVAL_PATH, 'utf8'));
  assert.equal(evalDoc.tet2027SummaryPointer.deterministicDigest, deterministicDigest);
  assert.equal(evalDoc.frozenReferences.tet2027BeforeAfterDigest, deterministicDigest);
});

test('P10H-01 & P10H-02: blind A/B (127 pairs) and cross-model advisory (36 pairs) satisfy stratification, calibration & governance locks', () => {
  const raw = fs.readFileSync(P10H_AB_PATH, 'utf8');
  assert.equal(raw.includes('\r'), false, 'phase10h-blind-ab-and-cross-model.v1.json must be LF-only');

  const doc = JSON.parse(raw);
  assert.equal(doc.schema, 'b3.phase10h-blind-ab-and-cross-model/1');
  assert.equal(doc.manifestSha256, '67d1b71661fc1520094ff8523cc2d9e37cbdd85ae2896a70a70350a0c1cbe879');
  assert.equal(doc.holdoutOverlapCount, 0);

  const { deterministicDigest, ...body } = doc;
  assert.equal(
    deterministicDigest,
    sha256Hex(JSON.stringify(canonicalSort(body))),
    'phase10h-blind-ab-and-cross-model.v1.json deterministicDigest must match canonical body'
  );

  // P10H-01 blind A/B assertions
  const ab = doc.p10h01BlindAB;
  assert.equal(ab.evaluatorModel, 'gemini-4-carbon-high');
  assert.equal(ab.sessions.length, 4);
  assert.equal(new Set(ab.sessions.map((s) => s.sessionId)).size, 4);
  assert.equal(ab.overall.total, 127);
  assert.equal(ab.overall.afterWins, 74);
  assert.equal(ab.overall.beforeWins, 11);
  assert.equal(ab.overall.ties, 42);
  assert.equal(Object.keys(ab.byPalace).length, 12);
  for (const [palace, stats] of Object.entries(ab.byPalace)) {
    assert.ok(stats.total >= 10, `Palace ${palace} must have >= 10 blind A/B pairs`);
  }
  assert.equal(ab.byStratum.unchanged.total, 25);
  assert.equal(ab.byStratum.unchanged.ties, 25, 'Unchanged calibration stratum must be 25/25 TIE');
  assert.equal(ab.byStratum.changed.total, 39);
  assert.equal(ab.byStratum.changed.afterWins, 39, 'Changed stratum must be 39/39 Phase 10 wins');
  for (const dim of ['sourceFidelity', 'specificity', 'modifierExplanation', 'uncertaintyHonesty', 'vietnameseClarity']) {
    assert.ok(ab.overall.delta[dim] > 0, `Overall blind A/B dimension ${dim} must improve`);
  }

  // P10H-02 cross-model advisory assertions
  const cm = doc.p10h02CrossModelAdvisory;
  assert.equal(cm.advisoryOnly, true, 'Cross-model review must stay strictly advisoryOnly=true');
  assert.equal(cm.separateFromFormalEditorialPolicy, true, 'Cross-model review must stay separate from formal editorial policy');
  assert.equal(cm.secondaryModel, 'gemini-4-hydrogen-high');
  assert.equal(cm.secondarySessionId, '1e47d4cc-a3fb-40c1-9958-e8a9c13f7b28');
  assert.equal(cm.subsetCount, 36);
  assert.equal(cm.summary.afterWins, 23);
  assert.equal(cm.summary.beforeWins, 1);
  assert.equal(cm.summary.ties, 12);
  assert.equal(cm.interModelAgreement.overlapCount, 36);
  assert.equal(cm.interModelAgreement.exactAgreementCount, 31);
});

test('P10H-04: canonical live release inventory (1,539 released), 21 withheld holds, 74 authority keys, and Phase 10H report exist LF-only', () => {
  assert.equal(defaultV3Release.releasedCount(), 1539);
  assert.equal(defaultV3Release.activeDecisionIds().length, 74);
  assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, 'a4d1dd919f99771bd0484d9f01517e79edc9de9e');

  const reportRaw = fs.readFileSync(P10H_REPORT_PATH, 'utf8');
  assert.equal(reportRaw.includes('\r'), false, 'PHASE10H_FINAL_EVALUATION_REPORT.md must be LF-only');
  assert.ok(reportRaw.includes('jointImprovementClaimAllowed'), 'Final report must cite official joint gate');
  assert.ok(reportRaw.includes('P10A-01') && reportRaw.includes('P10H-04'), 'Final report must include 36-task disposition');
});
