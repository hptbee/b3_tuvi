import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';

import {
  DEFAULT_TET2027_BASELINE_PATH,
  TET2027_SCHEMA,
  TET2027_EXPECTED_DATES,
  TET2027_ADJACENT_CONTROL_DATES
} from '../../scripts/evaluation/phase10Tet2027Cohort.mjs';
import {
  DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH,
  DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH,
  PHASE10_HOLDOUT_MANIFEST_SCHEMA,
  PHASE10_HOLDOUT_BASELINE_SCHEMA,
  comparePhase10HoldoutRuns
} from '../../scripts/evaluation/phase10Holdout.mjs';
import {
  DEFAULT_PHASE10A_DIAGNOSIS_PATH,
  PHASE10A_DIAGNOSIS_SCHEMA
} from '../../scripts/evaluation/diagnosePhase10A.mjs';
import { convertB3 } from '../src/calendar/b3Calendar.js';

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])]));
}

test('P10A-04: sealed Phase 10 holdout verifies 2,400 charts, 144 layouts, 4-way zero overlap, manifest digest, and zero chart exposure', () => {
  const manifestRaw = fs.readFileSync(DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH, 'utf8');
  const baselineRaw = fs.readFileSync(DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH, 'utf8');
  assert.equal(manifestRaw.includes('\r'), false, 'holdout manifest must be LF-only');
  assert.equal(baselineRaw.includes('\r'), false, 'holdout baseline must be LF-only');

  for (const forbidden of ['"birthDate"', '"birthTime"', '"solarDate"', '"solarYear"', '"rows"', '"day":', '"month":', '"year":']) {
    assert.equal(manifestRaw.includes(forbidden), false, `manifest must not leak ${forbidden}`);
    assert.equal(baselineRaw.includes(forbidden), false, `baseline must not leak ${forbidden}`);
  }
  assert.equal(baselineRaw.includes('"hour":'), false, 'baseline must not leak individual hour rows');

  const manifest = JSON.parse(manifestRaw);
  const baseline = JSON.parse(baselineRaw);
  assert.equal(manifest.schema, PHASE10_HOLDOUT_MANIFEST_SCHEMA);
  assert.equal(manifest.sealedForPhase10H, true);
  assert.equal('sealedForPhase9H' in manifest, false);
  assert.match(manifest.evaluatorUsePolicy, /SEALED_FOR_PHASE_10H_ONLY/);
  assert.equal(manifest.generator.module, 'scripts/evaluation/phase10Holdout.mjs');

  assert.equal(baseline.schema, PHASE10_HOLDOUT_BASELINE_SCHEMA);
  assert.equal(baseline.sealedForPhase10H, true);
  assert.equal('sealedForPhase9H' in baseline, false);
  assert.match(baseline.evaluatorUsePolicy, /SEALED_FOR_PHASE_10H_ONLY/);

  assert.equal(manifest.size, 2400);
  assert.equal(manifest.coverage.layoutsCovered, 144);
  assert.equal(manifest.coverage.layoutGenderCovered, 288);
  assert.equal(manifest.zeroOverlapProof.overlapWithPhase8, 0);
  assert.equal(manifest.zeroOverlapProof.overlapWithPhase9Holdout, 0);
  assert.equal(manifest.zeroOverlapProof.overlapWithCuratedWitnesses, 0);
  assert.equal(manifest.zeroOverlapProof.overlapWithTet2027Cohort, 0);
  assert.equal(manifest.zeroOverlapProof.strictZeroOverlapVerified, true);

  const recomputedManifestSha = sha256Hex(JSON.stringify(canonicalSort({
    ...manifest,
    digests: { ...manifest.digests, manifestSha256: undefined }
  })));
  assert.equal(manifest.digests.manifestSha256, recomputedManifestSha);

  assert.equal(baseline.corpus.manifestSha256, manifest.digests.manifestSha256);
  assert.equal(baseline.corpus.holdoutRowsDigest, manifest.digests.holdoutRowsDigest);
  assert.equal(baseline.metrics.overall.attempted, 33600);
  assert.equal(baseline.metrics.overall.error, 0);

  const { deterministicDigest, ...bBody } = baseline;
  assert.equal(
    deterministicDigest,
    sha256Hex(JSON.stringify(canonicalSort({ ...bBody, baseline: { ...bBody.baseline, sourceSha: undefined } })))
  );
});

test('P10A-04: comparePhase10HoldoutRuns enforces cluster-robust unknown-rate CI and blocks unknown-to-unresolved-peer shifts', () => {
  const baseline = JSON.parse(fs.readFileSync(DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH, 'utf8'));
  const baseBytes = zlib.inflateSync(Buffer.from(baseline.pairedOutcomeVector.deflateBase64, 'base64'));
  const rowsDigest = baseline.corpus.holdoutRowsDigest;

  // Case 1: Genuine improvement — convert 600 not_evaluable (code 6) slots to clean_explicit (code 0), 0 unresolved-peer shift
  const improvedBytes = Buffer.from(baseBytes);
  let converted = 0;
  for (let i = 0; i < improvedBytes.length && converted < 600; i += 1) {
    if (improvedBytes[i] === 6) {
      improvedBytes[i] = 0;
      converted += 1;
    }
  }
  const improvedB64 = zlib.deflateSync(improvedBytes, { level: 9 }).toString('base64');
  const improvedDoc = structuredClone(baseline);
  improvedDoc.pairedOutcomeVector.deflateBase64 = improvedB64;
  improvedDoc.pairedOutcomeVector.outcomeVectorSha256 = sha256Hex(improvedB64);
  improvedDoc.metrics.overall.clean_released += converted;
  improvedDoc.metrics.overall.clean_explicit += converted;
  improvedDoc.metrics.overall.not_evaluable -= converted;

  const passRes = comparePhase10HoldoutRuns(baseline, improvedDoc, {
    baseHoldoutRowsDigest: rowsDigest,
    candHoldoutRowsDigest: rowsDigest
  });
  assert.equal(passRes.notEvaluableClusterDelta.netDelta, -600);
  assert.equal(passRes.notEvaluableClusterDelta.ci95HighPp < 0, true);
  assert.equal(passRes.unresolvedPeersClusterDelta.netDelta, 0);
  assert.equal(passRes.phase10JointGate.unknownRateCi95StrictlyNegative, true);
  assert.equal(passRes.phase10JointGate.unknownsNotShiftedToUnresolvedPeers, true);
  assert.equal(passRes.phase10JointGate.jointImprovementClaimAllowed, true);

  // Case 2: Disallowed shift — convert 20 not_evaluable (6) into unresolvedPeers (4) on top of improvedBytes
  const shiftedBytes = Buffer.from(improvedBytes);
  let shifted = 0;
  for (let i = 0; i < shiftedBytes.length && shifted < 20; i += 1) {
    if (shiftedBytes[i] === 6) {
      shiftedBytes[i] = 4;
      shifted += 1;
    }
  }
  const shiftedB64 = zlib.deflateSync(shiftedBytes, { level: 9 }).toString('base64');
  const shiftedDoc = structuredClone(improvedDoc);
  shiftedDoc.pairedOutcomeVector.deflateBase64 = shiftedB64;
  shiftedDoc.pairedOutcomeVector.outcomeVectorSha256 = sha256Hex(shiftedB64);
  shiftedDoc.metrics.overall.released_with_undetermined_peers += shifted;
  shiftedDoc.metrics.overall.not_evaluable -= shifted;

  const failRes = comparePhase10HoldoutRuns(baseline, shiftedDoc, {
    baseHoldoutRowsDigest: rowsDigest,
    candHoldoutRowsDigest: rowsDigest
  });
  assert.equal(failRes.unresolvedPeersClusterDelta.netDelta, 20);
  assert.equal(failRes.phase10JointGate.unknownsNotShiftedToUnresolvedPeers, false);
  assert.equal(failRes.phase10JointGate.jointImprovementClaimAllowed, false);
});

test('Phase 10 Tết 2027 priority cohort: Calendar V4, COMPUTED certainty, E-4b boundary window, and baseline digest hold', () => {
  for (const d of [...TET2027_ADJACENT_CONTROL_DATES, ...TET2027_EXPECTED_DATES]) {
    const cal = convertB3({ year: d.year, month: d.month, day: d.day });
    assert.equal(cal.ok, true);
    assert.equal(cal.calendar.certainty, 'COMPUTED');
    assert.equal(cal.lunar.lunarYear, d.lunarYear);
    assert.equal(cal.lunar.lunarMonth, d.lunarMonth);
    assert.equal(cal.lunar.lunarDay, d.lunarDay);
    assert.equal(cal.lunar.isLeapMonth, false);
  }

  const raw = fs.readFileSync(DEFAULT_TET2027_BASELINE_PATH, 'utf8');
  assert.equal(raw.includes('\r'), false, 'tet2027 baseline must be LF-only');
  const doc = JSON.parse(raw);
  assert.equal(doc.schema, TET2027_SCHEMA);
  assert.equal(doc.dateMatrix.length, 15);

  const e4bDates = new Set(['2027-02-03', '2027-02-04', '2027-02-05']);
  for (const dm of doc.dateMatrix) {
    assert.equal(dm.certainty, 'COMPUTED', `dateMatrix ${dm.iso} must be COMPUTED`);
    if (e4bDates.has(dm.iso)) {
      assert.equal(dm.e4bStatus, 'APPROXIMATE_SOLAR_TERM_WINDOW', `${dm.iso} must flag E-4b window`);
      assert.equal(typeof dm.e4bNote, 'string');
    } else {
      assert.equal(dm.e4bStatus, 'NO_TET_LAP_XUAN_DIVERGENCE', `${dm.iso} must be outside E-4b window`);
      assert.equal(dm.e4bNote, null);
    }
  }

  assert.equal(doc.totals624.inputs, 624);
  assert.equal(doc.totals624.attemptedMajorPlacements, 8736);
  assert.equal(doc.totals624.errors, 0);
  assert.equal(doc.distinctNatalGroups.totalDistinctGroups, 338);
  assert.equal(doc.distinctNatalGroups.target30PctMinGroups, 102);
  assert.equal(doc.distinctNatalGroups.stretch50PctMinGroups, 169);
  assert.equal(doc.adjacentControlsSummary.inputs, 96);
  assert.equal(doc.adjacentControlsSummary.errors, 0);
  assert.equal(doc.giaoThuaAudit.length, 8);
  for (const row of doc.giaoThuaAudit) {
    assert.equal(row.calendarCertainty, 'COMPUTED');
    assert.equal(
      row.e4bStatus,
      row.iso === '2027-02-05' ? 'APPROXIMATE_SOLAR_TERM_WINDOW' : 'NO_TET_LAP_XUAN_DIVERGENCE'
    );
  }

  const { deterministicDigest, ...body } = doc;
  assert.equal(
    deterministicDigest,
    sha256Hex(JSON.stringify(canonicalSort({ ...body, sourceSha: undefined })))
  );
});

test('P10A-01..03 & P10A-05: Phase 10A diagnosis achieves exact Phase 9H parity, valid vector digest, and zero unexplained unknowns', () => {
  const raw = fs.readFileSync(DEFAULT_PHASE10A_DIAGNOSIS_PATH, 'utf8');
  assert.equal(raw.includes('\r'), false, 'phase10a-diagnosis.v1.json must be LF-only');
  const doc = JSON.parse(raw);
  assert.equal(doc.schema, PHASE10A_DIAGNOSIS_SCHEMA);
  assert.equal(doc.devCorpusOnly, true);
  assert.equal(doc.sealedHoldoutTouchedDuringDiagnosis, false);
  assert.equal(doc.p10a01Reproduction.exactPhase9HParity, true);
  assert.equal(doc.p10a01Reproduction.matchesPhase9HOutcomeVector, true);
  assert.equal(doc.p10a01Reproduction.chartsWithAtLeastOneCleanHit, 9144);
  assert.equal(doc.p10a01Reproduction.chartsWithoutAnyCleanHit, 856);
  assert.equal(
    doc.pairedOutcomeVector.outcomeVectorSha256,
    sha256Hex(doc.pairedOutcomeVector.deflateBase64)
  );
  assert.equal(doc.p10a01Reproduction.outcomeVectorSha256, doc.pairedOutcomeVector.outcomeVectorSha256);

  const causes = doc.p10a03UnknownAndEmptyCharts.notEvaluableByCause;
  const totalAttr = Object.values(causes).reduce((a, b) => a + b, 0);
  assert.equal(totalAttr, 58682);
  assert.equal(causes.UNEXPLAINED ?? 0, 0);

  const { deterministicDigest, ...body } = doc;
  assert.equal(
    deterministicDigest,
    sha256Hex(JSON.stringify(canonicalSort({ ...body, sourceSha: undefined })))
  );
});
