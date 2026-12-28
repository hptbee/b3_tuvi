import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';

import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import {
  generatePhase8Corpus,
  natalFactGroupKeyOf,
  inputKeyOf,
  RARE_WITNESSES,
  CALENDAR_UNCERTAIN_CONTROLS
} from '../../scripts/evaluation/phase8Corpus.mjs';
import {
  generatePhase9Holdout,
  comparePhase9HoldoutRuns,
  PHASE9_HOLDOUT_MANIFEST_SCHEMA,
  PHASE9_HOLDOUT_BASELINE_SCHEMA,
  PHASE9_HOLDOUT_SEED,
  DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH,
  DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH
} from '../../scripts/evaluation/phase9Holdout.mjs';
import {
  PHASE9A_DIAGNOSIS_SCHEMA,
  PHASE8E_FINAL_EVAL_PATH,
  DEFAULT_PHASE9A_DIAGNOSIS_PATH,
  DEFAULT_PHASE9A_REPORT_PATH,
  PRIMARY_CAUSES
} from '../../scripts/evaluation/diagnosePhase9A.mjs';

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

test('P9A-02: deterministic Phase 9 holdout generation enforces zero group/input overlap and excludes reference witnesses', () => {
  // Build a small synthetic reference exclusion set + real curated rare witnesses
  const miniPhase8 = generatePhase8Corpus({ size: 60, seed: 'p9a-mini-p8', splitSeed: 'p9a-mini-split' });
  const phase8GroupKeys = new Set(miniPhase8.entries.map((e) => e.groupKey));
  const phase8InputKeys = new Set(miniPhase8.entries.map((e) => e.inputKey));
  const curatedGroupKeys = new Set();
  const curatedInputKeys = new Set();
  for (const w of RARE_WITNESSES) {
    curatedInputKeys.add(inputKeyOf(w));
    const cast = normalizedChartCastOf({ name: '', ...w });
    if (cast?.chart?.ok) curatedGroupKeys.add(natalFactGroupKeyOf(cast));
  }
  const excluded = {
    phase8ManifestSha256: miniPhase8.manifest.digests.manifestSha256,
    phase8ChartCount: miniPhase8.entries.length,
    phase8GroupKeys,
    phase8InputKeys,
    curatedGroupKeys,
    curatedInputKeys,
    curatedSourceCounts: { rareWitnesses: { rawInputs: RARE_WITNESSES.length, castableInputs: RARE_WITNESSES.length } }
  };

  const run1 = generatePhase9Holdout({ size: 80, seed: 'p9a-unit-holdout-seed', excluded });
  const run2 = generatePhase9Holdout({ size: 80, seed: 'p9a-unit-holdout-seed', excluded });

  assert.equal(run1.entries.length, 80);
  assert.equal(run1.manifest.digests.manifestSha256, run2.manifest.digests.manifestSha256);
  assert.equal(run1.manifest.sealedForPhase9H, true);
  assert.equal(run1.manifest.individualChartsExposed, false);
  assert.equal(run1.manifest.personalBirthRecords, 0);
  assert.equal(run1.manifest.zeroOverlapProof.overlapWithPhase8, 0);
  assert.equal(run1.manifest.zeroOverlapProof.overlapWithCuratedWitnesses, 0);
  assert.equal(run1.manifest.zeroOverlapProof.inputKeyOverlapWithPhase8, 0);
  assert.equal(run1.manifest.zeroOverlapProof.inputKeyOverlapWithCuratedWitnesses, 0);
  assert.equal(run1.manifest.zeroOverlapProof.strictZeroOverlapVerified, true);

  for (const e of run1.entries) {
    assert.equal(phase8GroupKeys.has(e.groupKey), false);
    assert.equal(curatedGroupKeys.has(e.groupKey), false);
    assert.equal(phase8InputKeys.has(e.inputKey), false);
    assert.equal(curatedInputKeys.has(e.inputKey), false);
  }
});

test('P9A-02: committed sealed Phase 9 holdout manifest & baseline verify stratification, zero overlap, digest integrity, and zero chart exposure', () => {
  assert.equal(fs.existsSync(DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH), true);
  assert.equal(fs.existsSync(DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH), true);

  const manifestText = fs.readFileSync(DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH, 'utf8');
  const baselineText = fs.readFileSync(DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH, 'utf8');
  const manifest = JSON.parse(manifestText);
  const baseline = JSON.parse(baselineText);

  // Zero individual holdout chart inputs exposed in either JSON file
  assert.equal(manifest.schema, PHASE9_HOLDOUT_MANIFEST_SCHEMA);
  assert.equal(baseline.schema, PHASE9_HOLDOUT_BASELINE_SCHEMA);
  assert.equal(manifest.sealedForPhase9H, true);
  assert.equal(baseline.sealedForPhase9H, true);
  assert.equal(manifest.individualChartsExposed, false);
  assert.equal(baseline.individualChartsExposed, false);
  assert.equal(Object.hasOwn(manifest, 'entries'), false);
  assert.equal(Object.hasOwn(baseline, 'entries'), false);
  assert.equal(manifestText.includes('P9H-00001'), false, 'Holdout manifest must never expose individual chart rows');
  assert.equal(baselineText.includes('P9H-00001'), false, 'Holdout baseline must never expose individual chart rows');

  // Seed commitment, size, stratification & strict zero-overlap proof
  assert.equal(manifest.seedCommitment.seed, PHASE9_HOLDOUT_SEED);
  assert.equal(manifest.seedCommitment.distinctFromPhase8Seeds, true);
  assert.ok(manifest.size >= 2000);
  assert.equal(manifest.size, 2400);
  assert.equal(manifest.personalBirthRecords, 0);
  assert.equal(manifest.zeroOverlapProof.overlapWithPhase8, 0);
  assert.equal(manifest.zeroOverlapProof.overlapWithCuratedWitnesses, 0);
  assert.equal(manifest.zeroOverlapProof.inputKeyOverlapWithPhase8, 0);
  assert.equal(manifest.zeroOverlapProof.inputKeyOverlapWithCuratedWitnesses, 0);
  assert.equal(manifest.zeroOverlapProof.strictZeroOverlapVerified, true);

  assert.equal(manifest.coverage.gendersCovered, 2);
  assert.equal(manifest.coverage.hoursCovered, 12);
  assert.equal(manifest.coverage.stemsCovered, 10);
  assert.equal(manifest.coverage.branchesCovered, 12);
  assert.equal(manifest.coverage.cucsCovered, 5);
  assert.equal(manifest.coverage.erasCovered, 4);
  assert.equal(manifest.coverage.layoutsCovered, 144);
  assert.equal(manifest.coverage.layoutGenderCovered, 288);
  assert.equal(manifest.coverage.validJiaziCovered, 60);

  // Digest integrity on manifest & baseline
  const recomputedManifestSha = sha256Hex(JSON.stringify({
    schema: manifest.schema,
    seed: manifest.seedCommitment.seed,
    size: manifest.size,
    holdoutRowsDigest: manifest.digests.holdoutRowsDigest,
    excludedReferenceDigest: manifest.digests.excludedReferenceDigest,
    controlsDigest: manifest.digests.controlsDigest
  }));
  assert.equal(manifest.digests.manifestSha256, recomputedManifestSha);
  assert.equal(baseline.corpus.manifestSha256, manifest.digests.manifestSha256);
  assert.equal(
    sha256Hex(baseline.pairedOutcomeVector.deflateBase64),
    baseline.pairedOutcomeVector.outcomeVectorSha256
  );

  const { deterministicDigest, ...baselineWithoutDigest } = baseline;
  const recomputedBaselineDigest = sha256Hex(JSON.stringify({
    ...baselineWithoutDigest,
    baseline: { ...baselineWithoutDigest.baseline, sourceSha: undefined }
  }));
  assert.equal(deterministicDigest, recomputedBaselineDigest);

  // Denominator reconciliation on 2,400 x 14 = 33,600 placements
  const ov = baseline.metrics.overall;
  assert.equal(ov.attempted, 33600);
  assert.equal(ov.error, 0);
  assert.equal(
    ov.clean_released + ov.released_with_undetermined_peers + ov.no_applicable + ov.not_evaluable + ov.none_released + ov.error,
    ov.attempted
  );
  assert.equal(
    ov.clean_explicit + ov.clean_derived_rule + ov.clean_derived_fallback + ov.clean_formation_only,
    ov.clean_released
  );

  // Paired holdout comparator clustered by natal group (identity + synthetic gain + regression controls)
  const ident = comparePhase9HoldoutRuns(baseline, baseline);
  assert.equal(ident.overall.netGain, 0);
  assert.equal(ident.overall.natalGroupsClustered, baseline.corpus.uniqueNatalGroups);
  assert.equal(ident.phase9CoverageGate.coverageGainClaimAllowed, false);

  const baseBytes = zlib.inflateSync(Buffer.from(baseline.pairedOutcomeVector.deflateBase64, 'base64'));
  const palaceBytes = zlib.inflateSync(Buffer.from(baseline.pairedOutcomeVector.palaceIndexDeflateBase64, 'base64'));
  const improved = Buffer.from(baseBytes);
  const quanLocIdx = PALACE_FUNCTION_ORDER.indexOf('quan_loc');
  for (let slot = 0; slot < improved.length; slot += 1) {
    if (palaceBytes[slot] === quanLocIdx && improved[slot] === 5) improved[slot] = 0;
  }
  const candDoc = {
    ...baseline,
    pairedOutcomeVector: {
      ...baseline.pairedOutcomeVector,
      deflateBase64: zlib.deflateSync(improved).toString('base64')
    }
  };
  const gained = comparePhase9HoldoutRuns(baseline, candDoc);
  assert.ok(gained.overall.explicitCi95LowPp > 0);
  assert.ok(gained.priority4Combined.ci95LowPp > 0);
  assert.equal(gained.phase9CoverageGate.palacesWithAnyLoss.length, 0);
  assert.equal(gained.phase9CoverageGate.coverageGainClaimAllowed, true);
});

test('P9A-01 & P9A-03: Phase 9A diagnosis reconciles all 140,000 placements, 116,538 non-clean, 3,005 unresolved peers, and zero drift vs Phase 8E', () => {
  assert.equal(fs.existsSync(DEFAULT_PHASE9A_DIAGNOSIS_PATH), true);
  assert.equal(fs.existsSync(DEFAULT_PHASE9A_REPORT_PATH), true);

  const doc = JSON.parse(fs.readFileSync(DEFAULT_PHASE9A_DIAGNOSIS_PATH, 'utf8'));
  const phase8e = JSON.parse(fs.readFileSync(PHASE8E_FINAL_EVAL_PATH, 'utf8'));
  assert.equal(doc.schema, PHASE9A_DIAGNOSIS_SCHEMA);
  assert.equal(doc.devCorpusOnly, true);
  assert.equal(doc.sealedHoldoutTouchedDuringDiagnosis, false);

  // Recompute diagnosis deterministicDigest
  const { deterministicDigest, ...withoutDigest } = doc;
  const recomputedDigest = sha256Hex(JSON.stringify({
    ...withoutDigest,
    p9a01BenchmarkReproduction: { ...withoutDigest.p9a01BenchmarkReproduction, currentMainSha: undefined }
  }));
  assert.equal(deterministicDigest, recomputedDigest);

  // P9A-01 zero-drift reproduction against phase8e-final-eval.v1.json
  const p1 = doc.p9a01BenchmarkReproduction;
  assert.equal(p1.zeroDriftVerified, true);
  assert.equal(p1.cellsReconciled, 168);
  assert.equal(p1.cellMismatchesCount, 0);
  assert.equal(p1.outcomeVectorSha256, phase8e.integratedCandidate.outcomeVectorSha256);
  assert.equal(p1.inventory.registered, 1288);
  assert.equal(p1.inventory.released, 1280);
  assert.equal(p1.inventory.servable, 1274);
  assert.equal(p1.inventory.withheld, 8);
  assert.equal(p1.inventory.activeAuthorityKeys, 71);

  // P9A-03 exact reconciliation of 140,000 placements and 116,538 + 3,005 attributed causes
  const p3 = doc.p9a03ExhaustiveAttribution;
  assert.equal(p3.reconciliation.totalPlacements, 140000);
  assert.equal(p3.reconciliation.cleanReleased, 20457);
  assert.equal(p3.reconciliation.releasedWithUndeterminedPeers, 3005);
  assert.equal(p3.reconciliation.noApplicable, 61505);
  assert.equal(p3.reconciliation.notEvaluable, 55033);
  assert.equal(p3.reconciliation.nonCleanTotal, 116538);
  assert.equal(p3.reconciliation.nonCleanPlusUndeterminedPeersTotal, 119543);
  assert.equal(p3.reconciliation.unexplainedTotal, 0);
  assert.equal(p3.reconciliation.exactSumReconciled, true);

  const sumObj = (obj) => Object.values(obj).reduce((s, v) => s + v, 0);
  assert.equal(sumObj(p3.byPrimaryCause.no_applicable), 61505);
  assert.equal(sumObj(p3.byPrimaryCause.not_evaluable), 55033);
  assert.equal(sumObj(p3.byPrimaryCause.combined_non_clean_116538), 116538);
  assert.equal(sumObj(p3.byPrimaryCause.released_with_undetermined_peers), 3005);
  assert.equal(sumObj(p3.byPrimaryCause.all_119543), 119543);

  // Per-palace x per-cause matrix sums reconcile to exact overall totals
  let palNoApp = 0;
  let palNotEval = 0;
  let palUndet = 0;
  let palClean = 0;
  for (const p of PALACE_FUNCTION_ORDER) {
    const row = p3.byPalaceCauseMatrix[p];
    assert.ok(row);
    assert.equal(sumObj(row.no_applicable), row.no_applicable_total);
    assert.equal(sumObj(row.not_evaluable), row.not_evaluable_total);
    assert.equal(sumObj(row.released_with_undetermined_peers), row.released_with_undetermined_peers_total);
    assert.equal(
      row.clean_released + row.no_applicable_total + row.not_evaluable_total + row.released_with_undetermined_peers_total,
      row.attempted
    );
    palClean += row.clean_released;
    palNoApp += row.no_applicable_total;
    palNotEval += row.not_evaluable_total;
    palUndet += row.released_with_undetermined_peers_total;
  }
  assert.equal(palClean, 20457);
  assert.equal(palNoApp, 61505);
  assert.equal(palNotEval, 55033);
  assert.equal(palUndet, 3005);

  // Mandatory deep-dive totals
  const tl = p3.deepDives.thienLuongTaiBach;
  assert.equal(tl.cellMetrics.not_evaluable, 817);
  assert.equal(tl.byOutcomeAndCause.reduce((s, r) => s + r.placements, 0), tl.cellMetrics.attempted);

  const tham = p3.deepDives.thamLangQuanLoc;
  assert.equal(tham.cellMetrics.no_applicable, 713);
  assert.equal(tham.byOutcomeAndCause.reduce((s, r) => s + r.placements, 0), tham.cellMetrics.attempted);

  const menhU = p3.deepDives.menhUnresolvedPeers;
  assert.equal(menhU.totalPlacements, 1967);
  assert.equal(menhU.byStar.reduce((s, r) => s + r.placements, 0), 1967);
  assert.equal(menhU.byCauseAndSubCause.reduce((s, r) => s + r.placements, 0), 1967);

  // P9A-04 feasibility ceiling & stretch goals present
  const p4 = doc.p9a04RankingAndFeasibility;
  assert.ok(p4.rankedCaseFamilies.length >= 20);
  assert.equal(p4.feasibilityAnalysis.stretchGoalFeasibility.length, 5);
  assert.equal(p4.feasibilityAnalysis.firstTwoSelectedSourcePackets.length, 2);
});

test('P9A-03: reproducible ENGINE_CAST witness for every observed primary cause replays identically on live V3 runtime', () => {
  defaultV3Release.warm();
  const doc = JSON.parse(fs.readFileSync(DEFAULT_PHASE9A_DIAGNOSIS_PATH, 'utf8'));
  const p3 = doc.p9a03ExhaustiveAttribution;

  const observedCauses = PRIMARY_CAUSES.filter((c) => p3.byPrimaryCause.all_119543[c] > 0);
  assert.ok(observedCauses.length >= 5, 'Expected at least 5 observed primary causes across 119,543 placements');

  for (const cause of observedCauses) {
    const w = p3.reproducibleWitnessesByObservedCause[cause];
    assert.ok(w, `Missing reproducible witness for observed primary cause: ${cause}`);
    assert.equal(w.primaryCause, cause);
    const resp = defaultV3Release.interpret(w.input, w.selection);
    if (w.outcome === 'released_with_undetermined_peers') {
      assert.equal(resp.availability, 'released');
      assert.equal(resp.undetermined, true);
    } else {
      assert.equal(resp.availability, w.outcome);
    }
  }

  // Non-corpus CALENDAR_HOLD witness fails closed
  const calW = p3.nonCorpusControlWitnesses.CALENDAR_HOLD;
  const conv = convertB3({ year: calW.input.year, month: calW.input.month, day: calW.input.day });
  assert.equal(conv.calendar.certainty, 'BOUNDARY_UNCERTAIN');
  const calResp = defaultV3Release.interpret(calW.input, calW.selection);
  assert.equal(calResp.availability, 'not_evaluable');
  assert.equal(CALENDAR_UNCERTAIN_CONTROLS[0].id, calW.controlId);
});
