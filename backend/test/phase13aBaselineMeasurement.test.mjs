// Phase 13A Measurement Correction, 50,000-Chart Deterministic Corpus, Sealed 3,000-Chart
// 5-Way Zero-Overlap Holdout & Phase 12 (78bac5be) Baseline Verification Suite.
// Pure read-only evaluation verification: zero new releases, zero authority mutations, zero
// individual holdout input exposure.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';

import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { defaultV3Release, V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import { releasedChartReadings } from '../src/knowledge/v3Release/v3ChartReadings.js';
import {
  PALACE_TIERS,
  TIER_1_SUBTIERS,
  COVERED_PALACE_BUCKETS,
  bucketForPalaceCount,
  classifyPalaceMeaningfulCoverage,
  classifyChartMeaningfulCoverage,
  summarizeReleasedChartReadingsEnvelope
} from '../../scripts/evaluation/phase13MeaningfulCoverage.mjs';
import {
  PHASE13_CORPUS_SCHEMA,
  PHASE13_HOLDOUT_SCHEMA,
  sliceIntoShards,
  generatePhase13Corpus50k
} from '../../scripts/evaluation/phase13Corpus50k.mjs';
import {
  TET2027_EXPECTED_DATES,
  TET2027_ADJACENT_CONTROL_DATES
} from '../../scripts/evaluation/phase10Tet2027Cohort.mjs';
import {
  PHASE13A_BASELINE_SCHEMA,
  PHASE13A_TET2027_SCHEMA,
  PHASE13A_50K_MANIFEST_SCHEMA,
  DEFAULT_PHASE13A_BASELINE_PATH,
  DEFAULT_PHASE13A_TET2027_PATH,
  DEFAULT_PHASE13A_50K_MANIFEST_PATH,
  DEFAULT_PHASE13A_REPORT_PATH,
  EXECUTED_PHASE11_TO_PHASE12_GRID1728_PROOF,
  verifyCommittedPhase13ABaseline,
  comparePhase13Baselines
} from '../../scripts/evaluation/evaluatePhase13.mjs';

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])]));
}

test('1: TIER_1 anti-gaming invariants (derived/Level-C never Tier 1/2; peer-tainted explicit is Tier 2; Than never 13th palace)', () => {
  // Derived major (MDC-LEVELC-MAJOR/1) and derived supporting (LEVEL_C + MDC-LEVELC/2 derived_fallback) NEVER count as Tier 1 or Tier 2
  const majDerivedOnly = classifyPalaceMeaningfulCoverage([
    {
      starId: 'that_sat',
      starCategory: 'chinh_tinh',
      availability: 'released',
      undetermined: false,
      interpretations: [{ regime: 'derived_rule', leadParagraphVi: 'derived major' }]
    }
  ]);
  assert.equal(majDerivedOnly.tier, PALACE_TIERS.TIER_3_DERIVED_ONLY);
  assert.equal(majDerivedOnly.hasTier1, false);
  assert.equal(majDerivedOnly.hasTier1A, false);
  assert.equal(majDerivedOnly.counts.cleanMajorDerived, 1);

  const supDerivedFallbackOnly = classifyPalaceMeaningfulCoverage([
    {
      starId: 'van_xuong',
      starCategory: 'supporting',
      availability: 'released',
      undetermined: false,
      interpretations: [
        { regime: 'derived_rule', leadParagraphVi: 'level c' },
        { regime: 'derived_fallback', leadParagraphVi: 'level c fallback' }
      ]
    }
  ]);
  assert.equal(supDerivedFallbackOnly.tier, PALACE_TIERS.TIER_3_DERIVED_ONLY);
  assert.equal(supDerivedFallbackOnly.hasTier1, false);
  assert.equal(supDerivedFallbackOnly.hasTier1B, false);
  assert.equal(supDerivedFallbackOnly.counts.cleanSupportingDerived, 1);
  assert.equal(supDerivedFallbackOnly.counts.cleanSupportingDerivedFallback, 1);

  // Peer-tainted explicit (`undetermined: true`) NEVER counts as Tier 1; classifies as Tier 2
  const peerTainted = classifyPalaceMeaningfulCoverage([
    {
      starId: 'tu_vi',
      starCategory: 'chinh_tinh',
      availability: 'released',
      undetermined: true,
      interpretations: [{ regime: 'explicit_rule', leadParagraphVi: 'peer tainted' }]
    }
  ]);
  assert.equal(peerTainted.tier, PALACE_TIERS.TIER_2_PEER_TAINTED_EXPLICIT);
  assert.equal(peerTainted.hasTier1, false);

  // Clean explicit major (TIER_1A), clean explicit supporting (TIER_1B), clean formation_peer (TIER_1C)
  const tier1All = classifyPalaceMeaningfulCoverage([
    { starId: 'tu_vi', starCategory: 'chinh_tinh', availability: 'released', undetermined: false, interpretations: [{ regime: 'explicit_rule' }] },
    { starId: 'ta_phu', starCategory: 'supporting', availability: 'released', undetermined: false, interpretations: [{ regime: 'explicit_rule' }] },
    { starId: 'loc_ton', starCategory: 'supporting', availability: 'released', undetermined: false, interpretations: [{ regime: 'formation_peer' }] }
  ]);
  assert.equal(tier1All.tier, PALACE_TIERS.TIER_1_EXPLICIT_SUBSTANTIVE);
  assert.equal(tier1All.hasTier1A, true);
  assert.equal(tier1All.hasTier1B, true);
  assert.equal(tier1All.hasTier1C, true);
  assert.deepEqual(tier1All.tier1Subtiers, [TIER_1_SUBTIERS.TIER_1A, TIER_1_SUBTIERS.TIER_1B, TIER_1_SUBTIERS.TIER_1C]);

  // Empty palace is Tier 4
  const gap = classifyPalaceMeaningfulCoverage([
    { starId: 'vu_khuc', starCategory: 'chinh_tinh', availability: 'not_evaluable', undetermined: false, interpretations: [] }
  ]);
  assert.equal(gap.tier, PALACE_TIERS.TIER_4_UNCOVERED_GAP);

  // Than NEVER counts as a 13th palace even if caller injects a synthetic 'than' key alongside all 12 palaces
  const all12PlusThan = Object.fromEntries(
    [...PALACE_FUNCTION_ORDER, 'than'].map((p) => [
      p,
      [{ starId: 'tu_vi', starCategory: 'chinh_tinh', availability: 'released', undetermined: false, interpretations: [{ regime: 'explicit_rule' }] }]
    ])
  );
  const chartCov = classifyChartMeaningfulCoverage(all12PlusThan, { thanCuFunctionId: 'quan_loc' });
  assert.equal(chartCov.canonicalFunctionPalaceCount, 12);
  assert.equal(chartCov.tier1PalaceCount, 12);
  assert.equal(chartCov.tier1Bucket, '12');
  assert.equal(chartCov.governsIsNeverOccupies, true);
  assert.equal(chartCov.thanHostPalace.thanCuFunctionId, 'quan_loc');
  assert.equal(chartCov.thanHostPalace.coLocatedWithMenh, false);
  assert.equal(chartCov.thanHostPalace.governsIsNeverOccupies, true);
  assert.equal(chartCov.thanHostPalace.hasTier1, true);
  assert.throws(() => bucketForPalaceCount(13), RangeError);
  assert.throws(() => bucketForPalaceCount(-1), RangeError);
});

test('2: committed Phase 13A baseline artifacts verify LF-only, deterministic digests, cross-pointers, and Phase 12 inventory', () => {
  const checkRes = verifyCommittedPhase13ABaseline();
  assert.equal(checkRes.ok, true);

  const baselineRaw = fs.readFileSync(DEFAULT_PHASE13A_BASELINE_PATH, 'utf8');
  const tetRaw = fs.readFileSync(DEFAULT_PHASE13A_TET2027_PATH, 'utf8');
  const m50kRaw = fs.readFileSync(DEFAULT_PHASE13A_50K_MANIFEST_PATH, 'utf8');
  const reportRaw = fs.readFileSync(DEFAULT_PHASE13A_REPORT_PATH, 'utf8');

  for (const raw of [baselineRaw, tetRaw, m50kRaw, reportRaw]) {
    assert.equal(raw.includes('\r'), false, 'All committed Phase 13A artifacts must be LF-only');
    assert.equal(raw.endsWith('\n'), true, 'All committed Phase 13A artifacts must end with LF');
  }

  const baseline = JSON.parse(baselineRaw);
  const tet = JSON.parse(tetRaw);
  const m50k = JSON.parse(m50kRaw);

  assert.equal(baseline.schema, PHASE13A_BASELINE_SCHEMA);
  assert.equal(tet.schema, PHASE13A_TET2027_SCHEMA);
  assert.equal(m50k.schema, PHASE13A_50K_MANIFEST_SCHEMA);

  // Release provenance & live runtime alignment
  assert.equal(baseline.releaseProvenance.inventory.registered, 1616);
  assert.equal(baseline.releaseProvenance.inventory.released, 1593);
  assert.equal(baseline.releaseProvenance.inventory.withheld, 23);
  assert.equal(baseline.releaseProvenance.inventory.served, 1587);
  // Frozen Phase 13A baseline provenance (a4d1dd91 / 74 active keys) vs live post-Scope-009 runtime (74af4ae8 / 86 active keys)
  assert.equal(baseline.releaseProvenance.activeAuthorityKeys, 74);
  assert.equal(baseline.releaseProvenance.authorityV2Base, 'a4d1dd919f99771bd0484d9f01517e79edc9de9e');
  assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, '74af4ae876120e995cf869c94bcddac5d2725d35');
  assert.equal(defaultV3Release.releasedCount(), 1593);
  assert.equal(defaultV3Release.activeDecisionIds().length, 86);

  // Independent canonical digest recomputation
  const { baselineHeadSha: _h, elapsedMs: _e, deterministicDigest: baseDig, ...baseBody } = baseline;
  assert.equal(baseDig, sha256Hex(JSON.stringify(canonicalSort(baseBody))));

  // Cohort 1: dev10k
  const d10 = baseline.cohorts.dev10k;
  assert.equal(d10.charts, 10000);
  assert.equal(d10.majorSlots, 140000);
  assert.equal(d10.majorOverall.error, 0);
  assert.equal(d10.meaningfulCoverage.canonicalFunctionPalaceCount, 12);
  assert.equal(d10.meaningfulCoverage.governsIsNeverOccupies, true);
  assert.equal(Object.keys(d10.meaningfulCoverage.tier1PalaceHistogram).length, 13);
  assert.deepEqual(
    Object.keys(d10.meaningfulCoverage.coveredPalaceBuckets).sort(),
    [...COVERED_PALACE_BUCKETS].sort()
  );

  // Cohort 3: legacy 168-input Tet strictly secondary
  assert.equal(baseline.cohorts.tet2027_168_legacy.secondaryComparisonOnly, true);
  assert.equal(baseline.cohorts.tet2027_168_legacy.charts, 168);
  assert.equal(baseline.cohorts.tet2027_168_legacy.majorOverall.error, 0);

  // Cohort 4: pinned 1,728-chart grid + executed Phase 11 -> Phase 12 zero-regression proof
  const g1728 = baseline.cohorts.grid1728;
  assert.equal(g1728.altYm.charts, 1728);
  assert.equal(g1728.gender1.charts, 1728);
  assert.equal(g1728.altYm.majorOverall.released_including_undetermined, 5381);
  assert.equal(g1728.gender1.majorOverall.released_including_undetermined, 5368);
  assert.equal(g1728.gender1.majorOverall.clean_released, 4889);
  assert.equal(g1728.altYm.majorChartsSummary.chartsWithAtLeastOneReleasedAny, 1681);
  assert.equal(g1728.gender1.majorChartsSummary.chartsWithAtLeastOneReleasedAny, 1685);
  assert.equal(g1728.phase11To12NonRegressionProof.zeroRegressionVerified, true);
  assert.equal(g1728.phase11To12NonRegressionProof.gender1.pairedSlotDiff.releasedLosses, 0);
  assert.equal(g1728.phase11To12NonRegressionProof.gender1.pairedSlotDiff.strictCleanLosses, 0);
  assert.equal(g1728.phase11To12NonRegressionProof.gender1.pairedSlotDiff.chartReleasedLosses, 0);
  assert.equal(g1728.phase11To12NonRegressionProof.altYm.pairedSlotDiff.releasedLosses, 0);
  assert.equal(g1728.phase11To12NonRegressionProof.altYm.pairedSlotDiff.strictCleanLosses, 0);
  assert.equal(g1728.phase11To12NonRegressionProof.altYm.pairedSlotDiff.chartReleasedLosses, 0);
  assert.deepEqual(g1728.phase11To12NonRegressionProof, EXECUTED_PHASE11_TO_PHASE12_GRID1728_PROOF);

  // Separate boundary controls & parity check
  assert.equal(baseline.separateBoundaryControlsSummary.calendarUncertainAllFailClosed, true);
  assert.equal(baseline.separateBoundaryControlsSummary.invalidInputsAllRejected, true);
  assert.equal(baseline.publicEnvelopeParityCheck.exactParityVerified, true);
  assert.equal(baseline.publicEnvelopeParityCheck.mismatches, 0);
});

test('3: Tet Dinh Mui 2027 624-input / 338-group / 96-control baseline verifies 15/15 lunar-Gregorian mapping & gender spotlight', () => {
  // Independently verify all 15 Calendar V4 dates (13 priority + 2 adjacent controls)
  for (const d of [...TET2027_ADJACENT_CONTROL_DATES, ...TET2027_EXPECTED_DATES]) {
    const cal = convertB3({ year: d.year, month: d.month, day: d.day });
    assert.equal(cal.ok, true);
    assert.equal(cal.calendar.certainty, 'COMPUTED');
    assert.equal(cal.lunar.lunarYear, d.lunarYear);
    assert.equal(cal.lunar.lunarMonth, d.lunarMonth);
    assert.equal(cal.lunar.lunarDay, d.lunarDay);
    assert.equal(cal.lunar.isLeapMonth, false);
  }

  const tet = JSON.parse(fs.readFileSync(DEFAULT_PHASE13A_TET2027_PATH, 'utf8'));
  assert.equal(tet.dateMatrix.length, 15);
  assert.equal(tet.window.totalInputs, 624);
  assert.equal(tet.window.distinctNormalizedGroups, 338);
  assert.equal(tet.window.adjacentControlInputs, 96);
  assert.equal(tet.totals624.attempted, 8736);
  assert.equal(tet.totals624.error, 0);
  assert.equal(tet.distinctNatalGroups338.totalDistinctGroups, 338);
  assert.equal(tet.all338NormalizedGroupSummaries.length, 338);
  assert.equal(Object.keys(tet.byDate).length, 13);
  assert.equal(Object.keys(tet.byHour).length, 24);
  assert.equal(tet.giaoThuaAudit.length, 8);
  assert.equal(tet.adjacentControls96.charts, 96);
  assert.equal(tet.adjacentControls96.majorOverall.error, 0);

  // Male + Female partition exact reconciliation
  assert.equal(tet.byGender.inputs624.male.charts, 312);
  assert.equal(tet.byGender.inputs624.female.charts, 312);
  assert.equal(tet.byGender.distinctGroups338.male.charts, 169);
  assert.equal(tet.byGender.distinctGroups338.female.charts, 169);
  assert.equal(
    tet.byGender.inputs624.male.major.clean_released + tet.byGender.inputs624.female.major.clean_released,
    tet.totals624.clean_released
  );
});

test('4: 50,000-chart stratification floors, parameterized sharding, and sealed 3,000-chart 5-way zero-overlap + zero-leak proof', () => {
  const m50k = JSON.parse(fs.readFileSync(DEFAULT_PHASE13A_50K_MANIFEST_PATH, 'utf8'));
  const baseline = JSON.parse(fs.readFileSync(DEFAULT_PHASE13A_BASELINE_PATH, 'utf8'));

  // 50,000-chart dev corpus stratification floors
  const devM = m50k.dev50kManifest;
  assert.equal(devM.schema, PHASE13_CORPUS_SCHEMA);
  assert.equal(devM.size, 50000);
  assert.equal(devM.shardCount, 20);
  assert.equal(devM.personalBirthRecords, 0);
  assert.equal(devM.coverage.erasCovered, 4);
  assert.equal(devM.coverage.lunarMonthsCovered, 12);
  assert.equal(devM.coverage.leapDayLe15Covered, true);
  assert.equal(devM.coverage.leapDayGt15Covered, true);
  assert.ok(devM.strata.leapMonth.leapDayLe15 >= 400, 'Must have substantial leap-month day <= 15 coverage');
  assert.ok(devM.strata.leapMonth.leapDayGt15 >= 400, 'Must have substantial leap-month day > 15 coverage');
  assert.equal(devM.coverage.hoursCovered, 12);
  assert.equal(devM.coverage.gendersCovered, 2);
  assert.equal(devM.coverage.stemsCovered, 10);
  assert.equal(devM.coverage.branchesCovered, 12);
  assert.equal(devM.coverage.cucsCovered, 5);
  assert.equal(devM.coverage.layoutsCovered, 144);
  assert.equal(devM.coverage.layoutGenderCovered, 288);
  assert.equal(devM.coverage.validJiaziCovered, 60);
  assert.equal(devM.coverage.jiaziCucCovered, 300);
  assert.equal(m50k.dev50kPhase12Baseline.charts, 50000);
  assert.equal(m50k.dev50kPhase12Baseline.majorSlots, 700000);
  assert.equal(m50k.dev50kPhase12Baseline.majorOverall.error, 0);

  // Parameterized corpus generator determinism & sharding for custom sizes (e.g. 200 -> 100k scaling)
  const smallA = generatePhase13Corpus50k({ size: 120, shardCount: 6 });
  const smallB = generatePhase13Corpus50k({ size: 120, shardCount: 6 });
  assert.equal(smallA.manifest.digests.manifestSha256, smallB.manifest.digests.manifestSha256);
  const sh = sliceIntoShards(smallA.entries, 6);
  assert.equal(sh.length, 6);
  assert.equal(sh.reduce((s, x) => s + x.count, 0), 120);

  // Sealed 3,000-chart Phase 13 holdout: 5-way zero overlap on BOTH inputKey & groupKey
  const hM = m50k.sealedHoldout3kManifest;
  assert.equal(hM.schema, PHASE13_HOLDOUT_SCHEMA);
  assert.equal(hM.sealedForPhase13Final, true);
  assert.equal(hM.individualChartsExposed, false);
  assert.equal(hM.size, 3000);
  assert.equal(hM.coverage.layoutsCovered, 144);
  assert.equal(hM.coverage.layoutGenderCovered, 288);
  assert.equal(hM.zeroOverlapProof.strictFiveWayZeroOverlapVerified, true);
  for (const [k, v] of Object.entries(hM.zeroOverlapProof.overlapBySource)) {
    assert.equal(v, 0, `Sealed Phase 13 holdout overlap ${k} must be 0`);
  }
  assert.equal(m50k.sealedHoldout3kPhase12Baseline.charts, 3000);
  assert.equal(m50k.sealedHoldout3kPhase12Baseline.majorSlots, 42000);
  assert.equal(m50k.sealedHoldout3kPhase12Baseline.majorOverall.error, 0);

  // Strict zero-leak scan across ALL sealed holdout objects (Phase 10 2.4k AND Phase 13 3k)
  for (const [label, obj, allowStrataHour] of [
    ['sealedHoldout3kManifest', m50k.sealedHoldout3kManifest, true],
    ['sealedHoldout3kPhase12Baseline', m50k.sealedHoldout3kPhase12Baseline, false],
    ['sealedPhase10Holdout2400', baseline.cohorts.sealedPhase10Holdout2400, false],
    ['sealedHoldout3kSummary', baseline.cohorts.phase13Dev50kAndHoldout3k.sealedHoldout3kSummary, false]
  ]) {
    const serialized = JSON.stringify(obj);
    const forbiddenList = ['"birthDate"', '"solarDate"', '"solarYear"', '"entries"', '"rows"', '"day":', '"month":', '"year":', '"inputKey":', '"groupKey":'];
    if (!allowStrataHour) forbiddenList.push('"hour":');
    for (const forbidden of forbiddenList) {
      assert.equal(serialized.includes(forbidden), false, `${label} must never leak ${forbidden}`);
    }
    assert.equal(/\d{4}-\d{2}-\d{2}/.test(serialized), false, `${label} must never leak ISO birth dates`);
  }
});

test('5: live public-envelope parity against releasedChartReadings on deterministic subsample + comparePhase13Baselines checks', () => {
  assert.equal(defaultV3Release.warm(), true);
  const subsample = [
    { year: 1988, month: 8, day: 8, hour: 8, gender: 1 },
    { year: 1990, month: 2, day: 14, hour: 6, gender: -1 },
    { year: 2027, month: 2, day: 4, hour: 21, gender: 1 },
    { year: 2027, month: 2, day: 6, hour: 0, gender: -1 },
    { year: 2027, month: 2, day: 8, hour: 12, gender: -1 },
    { year: 1995, month: 11, day: 15, hour: 18, gender: -1 },
    { year: 1984, month: 3, day: 15, hour: 4, gender: 1 },
    { year: 2023, month: 4, day: 6, hour: 14, gender: 1 }
  ];

  const authByPalace = new Map();
  for (const sel of defaultV3Release.authorizedSelections()) {
    if (!authByPalace.has(sel.palaceId)) authByPalace.set(sel.palaceId, new Set());
    authByPalace.get(sel.palaceId).add(sel.starId);
  }

  for (const input of subsample) {
    const cast = normalizedChartCastOf({ name: '', ...input });
    const prepared = defaultV3Release.prepareCast(cast);
    const thanPalace = cast.chart.palaces.find((p) => p.id === cast.chart.thanPalaceId);
    const envelope = releasedChartReadings(input);
    const envSummary = summarizeReleasedChartReadingsEnvelope(envelope, thanPalace?.functionId ?? null);

    assert.equal(envSummary.canonicalFunctionPalaceCount, 12);
    assert.equal(envSummary.readingsCoverage.governsIsNeverOccupies, true);

    for (const p of cast.chart.palaces) {
      const palaceId = p.functionId;
      const authStars = authByPalace.get(palaceId);
      let directSupExplicit = 0;
      let directSupDerived = 0;
      const seenSup = new Set();
      for (const star of p.stars) {
        if (star.category === 'chinh_tinh' || seenSup.has(star.starId) || !authStars?.has(star.starId)) continue;
        seenSup.add(star.starId);
        const res = defaultV3Release.interpretCast(cast, 'COMPUTED', { starId: star.starId, palaceId }, prepared);
        if (res.availability !== 'released') continue;
        for (const it of res.interpretations ?? []) {
          if (it.regime === 'formation_peer') continue;
          if (it.regime === 'derived_rule' || it.regime === 'derived_fallback') directSupDerived += 1;
          else directSupExplicit += 1;
        }
      }
      assert.equal(envSummary.supportingEnvelopeByPalace[palaceId].explicitCount, directSupExplicit);
      assert.equal(envSummary.supportingEnvelopeByPalace[palaceId].derivedCount, directSupDerived);
    }
  }

  // Comparator self-check & regression-detection check
  const baseline = JSON.parse(fs.readFileSync(DEFAULT_PHASE13A_BASELINE_PATH, 'utf8'));
  const selfCmp = comparePhase13Baselines(baseline, baseline);
  for (const row of selfCmp.comparisons) {
    assert.equal(row.majorCleanDelta, 0);
    assert.equal(row.tier1MeanPalacesDelta, 0);
    assert.deepEqual(row.palacesWithTier1Loss, []);
  }
  const mutated = structuredClone(baseline);
  mutated.cohorts.dev10k.meaningfulCoverage.byPalace.menh.tier1 -= 5;
  const regCmp = comparePhase13Baselines(baseline, mutated);
  assert.deepEqual(regCmp.comparisons[0].palacesWithTier1Loss, ['menh']);
});
