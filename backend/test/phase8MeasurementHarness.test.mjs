import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  generatePhase8Corpus,
  natalFactGroupKeyOf,
  assignGroupedSplit,
  CALENDAR_UNCERTAIN_CONTROLS,
  INVALID_INPUT_CONTROLS,
  RARE_WITNESSES,
  PRIORITY_PALACES
} from '../../scripts/evaluation/phase8Corpus.mjs';
import {
  comparePhase8Runs,
  evaluateSeparateControls,
  parseHistoricalZeroHitCells,
  DEFAULT_MANIFEST_PATH,
  DEFAULT_BASELINE_PATH
} from '../../scripts/evaluation/evaluatePhase8.mjs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';

test('P8A-02/03: deterministic corpus generation, zero group overlap and complete stratification on sample', () => {
  const run1 = generatePhase8Corpus({ size: 240, seed: 'p8a-unit-seed-1', splitSeed: 'p8a-unit-split-1' });
  const run2 = generatePhase8Corpus({ size: 240, seed: 'p8a-unit-seed-1', splitSeed: 'p8a-unit-split-1' });

  assert.equal(run1.manifest.digests.manifestSha256, run2.manifest.digests.manifestSha256);
  assert.equal(run1.entries.length, 240);
  assert.equal(run1.manifest.splitIntegrity.overlappingGroupCount, 0);
  assert.equal(run1.manifest.splitIntegrity.personalBirthRecords, 0);
  assert.equal(run1.manifest.splitIntegrity.devCharts + run1.manifest.splitIntegrity.holdoutCharts, 240);

  // Verify identical normalized natal facts from two distinct birth inputs (hour 0 vs 23 -> both Ty branch) share groupKey & split
  const cast0 = normalizedChartCastOf({ name: '', year: 1988, month: 8, day: 8, hour: 0, gender: 1 });
  const cast23 = normalizedChartCastOf({ name: '', year: 1988, month: 8, day: 8, hour: 23, gender: 1 });
  const g1 = natalFactGroupKeyOf(cast0);
  const g2 = natalFactGroupKeyOf(cast23);
  assert.equal(g1, g2);
  assert.equal(assignGroupedSplit(g1), assignGroupedSplit(g2));

  // Verify separate controls are non-empty and outside headline corpus
  assert.ok(CALENDAR_UNCERTAIN_CONTROLS.length >= 10);
  assert.ok(INVALID_INPUT_CONTROLS.length >= 8);
  assert.ok(RARE_WITNESSES.length >= 8);
});

test('P8A-02: separate calendar-uncertain and invalid-input controls fail closed as expected', () => {
  const controls = evaluateSeparateControls();
  assert.equal(controls.calendarUncertain.allFailClosed, true);
  assert.equal(controls.invalidInputs.allRejectedAsExpected, true);
  assert.equal(controls.rareWitnesses.total, RARE_WITNESSES.length);
  for (const item of controls.rareWitnesses.items) {
    assert.equal(item.castOk, true);
  }
});

test('P8A-04: exact historical COVERAGE_MATRIX.md parses 168 cells with 72 zero-hit cells', () => {
  // The live matrix is regenerated as later interpretations become available.
  // Read the frozen Phase 8A baseline's own Git snapshot, never the current matrix.
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const baseline = JSON.parse(fs.readFileSync(DEFAULT_BASELINE_PATH, 'utf8'));
  const sourceSha = 'd99ebb480620d362ce9b703e4bb62217fb98fed9';
  const matrixPath = 'docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md';
  const expectedSha = '35998bddb8dfb30c6b1f14d178e007ba84643239f65f65343fe82a0043feaf85';
  assert.equal(baseline.baseline.sourceSha, sourceSha);
  assert.equal(baseline.baseline.artifactDigestsLfSha256.coverageMatrix, expectedSha);
  const git = (...args) => execFileSync('git', ['--no-replace-objects','-c','core.commitGraph=false',...args], {cwd:root,stdio:'pipe',maxBuffer:16*1024*1024});
  git('merge-base','--is-ancestor',sourceSha,'HEAD');
  const bytes = git('show',sourceSha+':'+matrixPath);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),expectedSha);
  const dir = fs.mkdtempSync(path.join(tmpdir(),'phase8-historical-matrix-'));
  try {
    const file = path.join(dir,'COVERAGE_MATRIX.md');
    fs.writeFileSync(file,bytes);
    const hist = parseHistoricalZeroHitCells(file);
    assert.equal(hist.totalCells,168);
    assert.equal(hist.zeroHitCells.length,72);
    assert.equal(hist.zeroHitCells.length,baseline.historicalZeroHitSummary.historicalZeroHitCount);
    assert.equal(new Set(hist.zeroHitCells.map(r=>r.cellKey)).size,72);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});

test('P8A-06: paired comparison math computes exact gains, losses, cluster CI and success gate (positive & negative controls)', () => {
  const sample = generatePhase8Corpus({ size: 20, seed: 'p8a-pair-seed', splitSeed: 'p8a-pair-split', retainCasts: true });
  const slots = sample.entries.length * 14;
  const baseBytes = new Uint8Array(slots).fill(5); // all no_applicable
  const palaceIdxBytes = new Uint8Array(slots);
  const pMap = new Map(PALACE_FUNCTION_ORDER.map((id, idx) => [id, idx]));

  for (let i = 0; i < sample.entries.length; i += 1) {
    const pIds = [];
    for (const p of sample.entries[i].cast.chart.palaces) {
      for (const s of p.stars) {
        if (s.category === 'chinh_tinh') pIds.push(pMap.get(p.functionId));
      }
    }
    for (let s = 0; s < 14; s += 1) {
      palaceIdxBytes[i * 14 + s] = pIds[s] ?? 0;
    }
  }

  const mkDoc = (bytes) => ({
    corpus: {
      size: sample.entries.length,
      seed: 'p8a-pair-seed',
      splitSeed: 'p8a-pair-split',
      manifestSha256: sample.manifest.digests.manifestSha256
    },
    pairedOutcomeVector: {
      deflateBase64: zlib.deflateSync(Buffer.from(bytes)).toString('base64'),
      palaceIndexDeflateBase64: zlib.deflateSync(Buffer.from(palaceIdxBytes)).toString('base64')
    }
  });

  // Identity comparison -> NO_CHANGE
  const noChange = comparePhase8Runs(mkDoc(baseBytes), mkDoc(baseBytes), { entries: sample.entries });
  assert.equal(noChange.overall.gains, 0);
  assert.equal(noChange.overall.losses, 0);
  assert.equal(noChange.proposedSuccessGate.verdict, 'NO_CHANGE');

  // Positive gain on menh (priority palace) across all 20 charts -> PASS (and verify exact cluster SE = 0 when uniform + splitFilter)
  const gainBytes = new Uint8Array(baseBytes);
  const menhIdx = pMap.get('menh');
  for (let slot = 0; slot < slots; slot += 1) {
    if (palaceIdxBytes[slot] === menhIdx) gainBytes[slot] = 0; // clean_released_explicit
  }
  const positive = comparePhase8Runs(mkDoc(baseBytes), mkDoc(gainBytes), { entries: sample.entries });
  assert.ok(positive.priority4Combined.netGain > 0);
  assert.ok(positive.priority4Combined.ci95LowPp > 0);
  assert.ok(positive.priority4Combined.explicitDeltaPp > 0);
  assert.equal(positive.proposedSuccessGate.palacesWithAnyLoss.length, 0);
  assert.equal(positive.proposedSuccessGate.verdict, 'PASS');

  // Split filter check
  const devOnly = comparePhase8Runs(mkDoc(baseBytes), mkDoc(gainBytes), { entries: sample.entries, splitFilter: 'dev' });
  const holdoutOnly = comparePhase8Runs(mkDoc(baseBytes), mkDoc(gainBytes), { entries: sample.entries, splitFilter: 'holdout' });
  assert.equal(devOnly.overall.attempted + holdoutOnly.overall.attempted, positive.overall.attempted);

  // INCONCLUSIVE control: single chart gain on priority4 -> netGain=1, cluster CI crosses 0
  const oneGain = new Uint8Array(baseBytes);
  const firstMenhSlot = palaceIdxBytes.indexOf(menhIdx);
  assert.ok(firstMenhSlot >= 0);
  oneGain[firstMenhSlot] = 0;
  const inconclusive = comparePhase8Runs(mkDoc(baseBytes), mkDoc(oneGain), { entries: sample.entries });
  assert.equal(inconclusive.priority4Combined.netGain, 1);
  assert.ok(inconclusive.priority4Combined.ci95LowPp <= 0);
  assert.equal(inconclusive.proposedSuccessGate.verdict, 'INCONCLUSIVE');

  // Negative control: regression on a non-priority palace -> REGRESSION
  const baseWithHit = new Uint8Array(baseBytes);
  const tuTucIdx = pMap.get('tu_tuc');
  const tuTucSlot = palaceIdxBytes.indexOf(tuTucIdx);
  assert.ok(tuTucSlot >= 0);
  baseWithHit[tuTucSlot] = 0;
  const regressed = new Uint8Array(gainBytes);
  regressed[tuTucSlot] = 5;
  const neg = comparePhase8Runs(mkDoc(baseWithHit), mkDoc(regressed), { entries: sample.entries });
  assert.ok(neg.proposedSuccessGate.palacesWithAnyLoss.includes('tu_tuc'));
  assert.equal(neg.proposedSuccessGate.verdict, 'REGRESSION');

  // Negative control: newly introduced error -> REGRESSION
  const errBytes = new Uint8Array(gainBytes);
  errBytes[0] = 8;
  const errRun = comparePhase8Runs(mkDoc(baseBytes), mkDoc(errBytes), { entries: sample.entries });
  assert.equal(errRun.proposedSuccessGate.errorsIncreased, true);
  assert.equal(errRun.proposedSuccessGate.verdict, 'REGRESSION');
});

test('P8A-01..06: frozen Phase 8A manifest and baseline artifacts exist and reconcile denominators', () => {
  assert.equal(fs.existsSync(DEFAULT_MANIFEST_PATH), true, 'phase8a-corpus-manifest.v1.json must exist');
  assert.equal(fs.existsSync(DEFAULT_BASELINE_PATH), true, 'phase8a-baseline.v1.json must exist');

  const manifest = JSON.parse(fs.readFileSync(DEFAULT_MANIFEST_PATH, 'utf8'));
  const baseline = JSON.parse(fs.readFileSync(DEFAULT_BASELINE_PATH, 'utf8'));

  assert.equal(manifest.size, 10000);
  assert.equal(manifest.splitIntegrity.overlappingGroupCount, 0);
  assert.equal(manifest.coverage.layoutsCovered, 144);
  assert.equal(manifest.coverage.layoutGenderCovered, 288);
  assert.equal(manifest.coverage.validJiaziCovered, 60);
  assert.equal(manifest.coverage.jiaziCucCovered, 300);

  assert.equal(baseline.corpus.manifestSha256, manifest.digests.manifestSha256);
  assert.equal(baseline.baseline.policyVersion, 'b3-release-policy/3');
  assert.equal(baseline.baseline.inventory.servable, 1260);
  assert.equal(baseline.metrics.overall.attempted, 140000);
  assert.equal(baseline.metrics.overall.error, 0);
  const ov = baseline.metrics.overall;
  assert.equal(ov.clean_released + ov.released_with_undetermined_peers + ov.no_applicable + ov.not_evaluable + ov.none_released + ov.error, ov.attempted);
  assert.equal(ov.clean_explicit + ov.clean_derived_rule + ov.clean_derived_fallback + ov.clean_formation_only, ov.clean_released);

  // Supporting fallback full denominator reconciliation + 0 errors
  const sf = baseline.metrics.supportingDerivedFallback;
  assert.equal(sf.error, 0);
  assert.equal(
    sf.explicitClean + sf.derivedFallbackClean + sf.derivedRuleClean + sf.formationOnlyClean + sf.releasedUndetermined + sf.noApplicable + sf.notEvaluable + sf.noneReleased + sf.error,
    sf.attempts
  );

  // Journey trace readiness verification
  const jt = baseline.endToEndJourneyTrace;
  assert.equal(jt.http.generate.status, 200);
  assert.equal(jt.http.selectV3.status, 200);
  assert.equal(jt.http.chartV3.status, 200);
  assert.equal(jt.http.structuralSynthesis.status, 200);
  assert.equal(jt.http.structuralSynthesis.d4ThemeCount, 7);
  assert.equal(jt.frontendReadingLayers.menhThanCucReady, true);
  assert.equal(jt.frontendReadingLayers.temporalLayerReady, true);
  assert.equal(jt.frontendReadingLayers.controlledSummaryThemesCount, 7);

  assert.equal(baseline.historicalZeroHitSummary.historicalZeroHitCount, 72);
  assert.equal(baseline.separateControls.calendarUncertain.allFailClosed, true);
  assert.equal(baseline.separateControls.invalidInputs.allRejectedAsExpected, true);

  for (const p of PRIORITY_PALACES) {
    assert.ok(baseline.metrics.byPalace[p].attempted > 0);
    assert.ok(baseline.comparisonProtocol.preEditPerPalaceTargets[p]);
  }
  const causes = Object.keys(baseline.diagnosticsPrivate.failureTaxonomy).sort();
  assert.deepEqual(causes, [
    'calendar_hold',
    'condition_mismatch',
    'disputed_rule',
    'missing_evidence',
    'response_limit',
    'ui_omission',
    'unknown_operand'
  ]);
});
