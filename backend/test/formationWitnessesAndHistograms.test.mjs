import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as witnessMod from '../private/formationParity/witnessPerturbationAndHistograms.js';
import {
  CANONICAL_85_HISTOGRAMS_SHA256,
  CANONICAL_CUC_ORDER,
  CANONICAL_MENH_BRANCH_ORDER,
  DENIED_AUTHORITY_OPTION_KEYS,
  EXPECTED_C16_WS3_LOC_TON_SUB_COUNT,
  EXPECTED_C37_WS3_WITH_KHOA_TPTC_COUNT,
  EXPECTED_CHART_WITNESS_TOTAL,
  EXPECTED_CLASSICAL_AST_FIXTURES_TOTAL,
  EXPECTED_CLASSICAL_UNIQUE_CHARTS_TOTAL,
  EXPECTED_CONDITION_REMOVAL_DNA_COUNT,
  EXPECTED_HISTOGRAMS_TOTAL,
  EXPECTED_IMPOSSIBILITY_PROOF_IDS,
  EXPECTED_MINIMAL_PERTURBATION_TOTAL,
  EXPECTED_MP_SYNTHETIC_DEFINITIONS_COUNT,
  EXPECTED_PHA_CACH_BREAKER_EXCL_COUNT,
  EXPECTED_SWEEP_BINDINGS_TOTAL,
  FORBIDDEN_EVALUATIVE_TOKENS,
  SEXAGENARY_TOTAL_STATES,
  SNAPSHOT_LIMITS,
  WITNESS_PERTURBATION_HISTOGRAMS_SCHEMA,
  ZERO_COUNT_HISTOGRAM_PROOF_MAP,
  assert30ClassicalAstFixtures,
  assert85HistogramInvariantsAndWitnesses,
  assertAll44MinimalPerturbationPairs,
  verify30ClassicalAstFixtures,
  verify85HistogramInvariantsAndWitnesses,
  verifyAll44MinimalPerturbationPairs,
  verifyAllFormationWitnessesAndHistograms
} from '../private/formationParity/witnessPerturbationAndHistograms.js';

const TEST_FILE = fileURLToPath(import.meta.url);
const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const MODULE_FILE = join(BACKEND_DIR, 'private', 'formationParity', 'witnessPerturbationAndHistograms.js');

const WITNESSES_HISTOGRAMS_PATH = join(
  REPO_ROOT,
  'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/boundary-negative-witnesses-and-histograms.json'
);
const SPECS_EXT_PATH = join(
  REPO_ROOT,
  'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json'
);
const CLASSICAL_WITNESSES_PATH = join(
  REPO_ROOT,
  'docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-chart-witnesses.json'
);
const STAR_STATUS_PATH = join(BACKEND_DIR, 'src/data/starStatus.json');

const cloneWitnessesAndHistograms = () => JSON.parse(readFileSync(WITNESSES_HISTOGRAMS_PATH, 'utf8'));
const cloneSpecsExt = () => JSON.parse(readFileSync(SPECS_EXT_PATH, 'utf8'));
const cloneClassicalWitnesses = () => JSON.parse(readFileSync(CLASSICAL_WITNESSES_PATH, 'utf8'));
const cloneStarStatus = () => JSON.parse(readFileSync(STAR_STATUS_PATH, 'utf8'));

function walkFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules') return [];
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walkFiles(full) : [full];
  });
}

function isDeepFrozen(value, seen = new Set()) {
  if (value === null || typeof value !== 'object') return true;
  if (seen.has(value)) return true;
  seen.add(value);
  if (!Object.isFrozen(value)) return false;
  for (const key of Reflect.ownKeys(value)) {
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (desc && Object.hasOwn(desc, 'value') && !isDeepFrozen(desc.value, seen)) return false;
  }
  return true;
}

const STRICT_FORBIDDEN_KEY_TOKENS = new Set([
  ...FORBIDDEN_EVALUATIVE_TOKENS,
  'good',
  'bad',
  'text',
  'summary'
]);

function splitTokens(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function findForbiddenKeys(value, ptr = '$', seen = new Set()) {
  if (value === null || typeof value !== 'object') return [];
  if (seen.has(value)) return [];
  seen.add(value);
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) => findForbiddenKeys(item, `${ptr}[${idx}]`, seen));
  }
  const hits = [];
  for (const [k, v] of Object.entries(value)) {
    if (splitTokens(k).some((tok) => STRICT_FORBIDDEN_KEY_TOKENS.has(tok))) {
      hits.push(`${ptr}.${k}`);
    }
    hits.push(...findForbiddenKeys(v, `${ptr}.${k}`, seen));
  }
  return hits;
}

function assertGovernanceLocked(envelope) {
  assert.equal(envelope.schema, WITNESS_PERTURBATION_HISTOGRAMS_SCHEMA);
  assert.equal(envelope.publication, 'WITHHELD');
  assert.equal(envelope.editorialRelease, 'WITHHELD');
  assert.equal(envelope.sourceAuthentication, 'UNRESOLVED');
  assert.equal(envelope.rights, 'UNRESOLVED');
  assert.equal(envelope.promotedToCatalog, false);
  assert.equal(envelope.expertVerified, false);
  assert.equal(envelope.interpretationAllowed, false);
  assert.equal(isDeepFrozen(envelope), true);
  assert.deepEqual(findForbiddenKeys(envelope), []);
}

test('module isolation, pure ESM surface, LF hygiene, and zero quarantined/timing literals', () => {
  const srcFiles = [
    ...walkFiles(join(BACKEND_DIR, 'src')),
    ...walkFiles(join(REPO_ROOT, 'frontend', 'src'))
  ];
  assert.ok(srcFiles.length > 100);
  const leakyImports = srcFiles.filter((fp) => {
    const content = readFileSync(fp, 'utf8');
    return content.includes('witnessPerturbationAndHistograms') || content.includes('private/formationParity');
  });
  assert.deepEqual(leakyImports, []);

  for (const fp of [MODULE_FILE, TEST_FILE]) {
    const raw = readFileSync(fp, 'utf8');
    assert.equal(raw.includes('\r'), false, `${fp} must use LF line endings only`);
    assert.equal(raw.endsWith('\n'), true, `${fp} must end with trailing LF`);
    assert.equal(raw.endsWith('\n\n'), false, `${fp} must not end with extra blank line`);
    const lines = raw.split('\n');
    for (let i = 0; i < lines.length; i += 1) {
      assert.equal(/[ \t]+$/.test(lines[i]), false, `${fp}:${i + 1} has trailing whitespace`);
    }
    const quarantinedChecks = [
      new RegExp(['lib', 'nihai'].join('/'), 'i'),
      new RegExp(['docs', 'tianji-ziwei'].join('/'), 'i'),
      new RegExp(['lib', 'classics', 'data'].join('/'), 'i'),
      new RegExp(['ni', 'quote'].join('_'), 'i'),
      new RegExp(['978988', '8317127'].join(''))
    ];
    for (const rx of quarantinedChecks) {
      assert.equal(rx.test(raw), false, `${fp} matched quarantined pattern ${rx}`);
    }
  }

  const moduleSource = readFileSync(MODULE_FILE, 'utf8');
  const strippedComments = moduleSource.replace(/\/\/.*$/gm, '');
  const bannedPatterns = [
    /\bexpress\b/,
    /\bfetch\s*\(/,
    /process\.env/,
    /console\./,
    /localStorage/,
    /sessionStorage/,
    /from\s+['"](node:)?(fs|http|https|net|child_process)['"]/,
    /\brequire\s*\(/,
    /\bimport\s*\(/,
    /\bcreateRequire\b/,
    /\beval\s*\(/,
    /\bnew\s+Function\b/
  ];
  for (const pat of bannedPatterns) {
    assert.equal(pat.test(strippedComments), false, `module source matched banned pattern ${pat}`);
  }

  // Verify all exported constants are deep-frozen and free of evaluative keys.
  for (const [expName, expVal] of Object.entries(witnessMod)) {
    if (typeof expVal === 'object' && expVal !== null) {
      assert.equal(isDeepFrozen(expVal), true, `Export ${expName} must be deep-frozen`);
      assert.deepEqual(findForbiddenKeys(expVal), [], `Export ${expName} must have zero forbidden keys`);
    }
  }
  assert.equal(SNAPSHOT_LIMITS.allowUndefined, false);
  assert.equal(CANONICAL_85_HISTOGRAMS_SHA256.length, 64);
});

test('1. verifyAll44MinimalPerturbationPairs passes all 44 real-chart pairs (28 DNA + 16 EXCL)', () => {
  const res = assertAll44MinimalPerturbationPairs();
  assertGovernanceLocked(res);
  assert.equal(res.ok, true);
  assert.equal(res.valid, true);
  assert.equal(res.status, 'VERIFIED');
  assert.deepEqual(res.reasonCodes, []);
  assert.deepEqual(res.problems, []);
  assert.equal(res.totalPairs, EXPECTED_MINIMAL_PERTURBATION_TOTAL);
  assert.equal(res.verifiedPairsCount, 44);
  assert.equal(res.conditionRemovalDnaCount, EXPECTED_CONDITION_REMOVAL_DNA_COUNT);
  assert.equal(res.phaCachBreakerExclCount, EXPECTED_PHA_CACH_BREAKER_EXCL_COUNT);
  assert.equal(res.syntheticDefinitionsCount, EXPECTED_MP_SYNTHETIC_DEFINITIONS_COUNT);
  assert.equal(res.pairs.length, 44);

  let singleFieldCount = 0;
  let coupledCount = 0;
  for (const p of res.pairs) {
    assert.equal(p.verified, true, p.pairId);
    assert.equal(p.posStatusWithoutSource, 'UNRESOLVED', p.pairId);
    assert.equal(p.posStatusWithCompleteSource, 'APPLIES', p.pairId);
    assert.equal(p.interpretationAllowed, false, p.pairId);
    assert.equal(p.posProvenance.solarToLunarParity, true, p.pairId);
    assert.equal(p.negProvenance.solarToLunarParity, true, p.pairId);
    assert.equal(p.perturbationDiff.isMinimalPerturbation, true, p.pairId);
    assert.equal(p.perturbationDiff.computedInputDelta, p.minimalInputDelta, p.pairId);

    if (p.perturbationDiff.isSingleFieldPerturbation) singleFieldCount += 1;
    if (p.perturbationDiff.isCoupledMenhPreservingPerturbation) coupledCount += 1;

    if (p.perturbationType === 'CONDITION_REMOVAL_DNA') {
      assert.equal(p.negStatusWithCompleteSource, 'DOES_NOT_APPLY', p.pairId);
      assert.equal(p.negStatusWithoutSource, 'DOES_NOT_APPLY', p.pairId);
      assert.equal(p.negConditionStatus, 'NO_MATCH', p.pairId);
    } else {
      assert.equal(p.perturbationType, 'PHA_CACH_BREAKER_EXCL', p.pairId);
      assert.equal(p.negStatusWithCompleteSource, 'EXCLUDED', p.pairId);
      assert.equal(p.negStatusWithoutSource, 'EXCLUDED', p.pairId);
      assert.equal(p.negConditionStatus, 'MATCH', p.pairId);
      assert.equal(p.negExclusionStatus, 'MATCH', p.pairId);
    }
  }
  assert.equal(singleFieldCount, 43);
  assert.equal(coupledCount, 1);
  const mpC17Excl = res.pairs.find((p) => p.pairId === 'MP-C17-EXCL');
  assert.equal(mpC17Excl.minimalInputDelta, 'month:-1m_hour:-2h');
  assert.equal(mpC17Excl.perturbationDiff.menhBranchChanged, false);

  assert.throws(() => {
    res.pairs[0].posStatusWithCompleteSource = 'DOES_NOT_APPLY';
  }, TypeError);
});

test('2. verify30ClassicalAstFixtures passes all 30 formationsV3 AST fixtures across APPLIES, DOES_NOT_APPLY, EXCLUDED, UNRESOLVED', () => {
  const res = assert30ClassicalAstFixtures();
  assertGovernanceLocked(res);
  assert.equal(res.ok, true);
  assert.equal(res.valid, true);
  assert.equal(res.status, 'VERIFIED');
  assert.deepEqual(res.reasonCodes, []);
  assert.deepEqual(res.problems, []);
  assert.equal(res.totalFixtures, EXPECTED_CLASSICAL_AST_FIXTURES_TOTAL);
  assert.equal(res.verifiedFixturesCount, 30);
  assert.equal(res.uniqueRealChartsVerifiedCount, EXPECTED_CLASSICAL_UNIQUE_CHARTS_TOTAL);
  assert.deepEqual(res.positiveWithCompleteSourceCounts, { APPLIES: 27, UNRESOLVED: 3 });
  assert.deepEqual(res.negativeCounts, { DOES_NOT_APPLY: 26, EXCLUDED: 1, UNRESOLVED: 3 });

  for (const fx of res.fixtures) {
    assert.equal(fx.verified, true, fx.evaluationKey);
    assert.equal(fx.positiveTopStatusWithoutSource, 'UNRESOLVED', fx.evaluationKey);
    assert.equal(fx.interpretationAllowed, false, fx.evaluationKey);
  }

  const byKey = new Map(res.fixtures.map((f) => [f.evaluationKey, f]));
  assert.equal(byKey.get('combo_13_alt_a').positiveTopStatusWithCompleteSource, 'APPLIES');
  assert.equal(byKey.get('combo_13_alt_a').negativeTopStatus, 'EXCLUDED');
  assert.deepEqual(byKey.get('dingpin-06_gated_brightness').blockedOperands, ['BLOCKED_OPERAND:brightness']);
  assert.equal(byKey.get('dingpin-06_gated_brightness').positiveTopStatusWithCompleteSource, 'UNRESOLVED');
  assert.deepEqual(byKey.get('combo_44_gated_tuhoa').blockedOperands, ['BLOCKED_OPERAND:tu_hoa']);
  assert.equal(byKey.get('combo_44_gated_tuhoa').positiveTopStatusWithCompleteSource, 'UNRESOLVED');
  assert.deepEqual(byKey.get('V26_gated_marker').blockedOperands, ['BLOCKED_OPERAND:marker']);
  assert.equal(byKey.get('V26_gated_marker').positiveTopStatusWithCompleteSource, 'UNRESOLVED');
});

test('3. verify85HistogramInvariantsAndWitnesses passes fast default mode and optional 518,400 exhaustive sweep', () => {
  const fast = assert85HistogramInvariantsAndWitnesses();
  assertGovernanceLocked(fast);
  assert.equal(fast.ok, true);
  assert.equal(fast.valid, true);
  assert.equal(fast.status, 'VERIFIED');
  assert.equal(fast.runExhaustiveSweep, false);
  assert.equal(fast.exhaustiveSweepVerifiedCount, null);
  assert.equal(fast.sexagenaryTotalStates, SEXAGENARY_TOTAL_STATES);
  assert.equal(fast.totalHistograms, EXPECTED_HISTOGRAMS_TOTAL);
  assert.equal(fast.verifiedHistogramsCount, 85);
  assert.equal(fast.zeroCountHistogramsCount, Object.keys(ZERO_COUNT_HISTOGRAM_PROOF_MAP).length);
  assert.equal(fast.impossibilityProofsVerifiedCount, EXPECTED_IMPOSSIBILITY_PROOF_IDS.length);
  assert.equal(fast.chartWitnessesVerifiedCount, EXPECTED_CHART_WITNESS_TOTAL);
  assert.equal(fast.sweepBindingsVerifiedCount, EXPECTED_SWEEP_BINDINGS_TOTAL);
  assert.deepEqual(fast.keySpotChecks, {
    c16Ws3LocTonSub: EXPECTED_C16_WS3_LOC_TON_SUB_COUNT,
    c37Ws3WithKhoaTptc: EXPECTED_C37_WS3_WITH_KHOA_TPTC_COUNT,
    cw85MauHuuBatHoaKhoaApplies: true,
    cw86MauLocTonSubApplies: true
  });

  for (const h of fast.histograms) {
    assert.equal(h.verified, true, h.histogramKey);
    assert.equal(h.totalStates, 518400, h.histogramKey);
    assert.equal(h.menhBranchSum, h.matchCount, h.histogramKey);
    assert.equal(h.cucCountSum, h.matchCount, h.histogramKey);
    if (h.matchCount === 0) {
      assert.equal(h.impossibilityProofId, ZERO_COUNT_HISTOGRAM_PROOF_MAP[h.histogramKey]);
    } else {
      assert.equal(h.impossibilityProofId, null);
    }
  }

  assert.equal(CANONICAL_MENH_BRANCH_ORDER.length, 12);
  assert.equal(CANONICAL_CUC_ORDER.length, 5);
  assert.equal(fast.chartWitnesses[84].chartWitnessId, 'CW-85');
  assert.equal(fast.chartWitnesses[84].provenance.canYear, 'Mậu');
  assert.equal(fast.chartWitnesses[85].chartWitnessId, 'CW-86');
  assert.equal(fast.chartWitnesses[85].provenance.canYear, 'Mậu');

  // Explicit opt-in 518,400-state exhaustive Sexagenary recomputation + combined aggregator.
  const full = assert85HistogramInvariantsAndWitnesses({ runExhaustiveSweep: true });
  assertGovernanceLocked(full);
  assert.equal(full.ok, true);
  assert.equal(full.runExhaustiveSweep, true);
  assert.equal(full.exhaustiveSweepVerifiedCount, 85);

  const all = verifyAllFormationWitnessesAndHistograms();
  assertGovernanceLocked(all);
  assert.equal(all.ok, true);
  assert.equal(all.minimalPerturbation.verifiedPairsCount, 44);
  assert.equal(all.classicalAstFixtures.verifiedFixturesCount, 30);
  assert.equal(all.histogramsAndWitnesses.verifiedHistogramsCount, 85);
});

test('negative tamper: catches swapped posChart/negChart, missing perturbations, and flipped outcomes in 44 MP pairs', () => {
  // 1. Swap posChart+posCastMeta and negChart+negCastMeta on MP-V05-DNA.
  const swappedDna = cloneWitnessesAndHistograms();
  const p0 = swappedDna.minimalPerturbationWitnesses.pairs[0];
  const origPosChart = p0.posChart;
  const origPosMeta = p0.posCastMeta;
  p0.posChart = p0.negChart;
  p0.posCastMeta = p0.negCastMeta;
  p0.negChart = origPosChart;
  p0.negCastMeta = origPosMeta;

  const r1 = verifyAll44MinimalPerturbationPairs({ witnessesArtifact: swappedDna });
  assertGovernanceLocked(r1);
  assert.equal(r1.ok, false);
  assert.equal(r1.status, 'TAMPER_DETECTED');
  assert.ok(r1.reasonCodes.includes('MP_POSITIVE_OUTCOME_MISMATCH'));
  assert.ok(r1.reasonCodes.includes('MP_NEGATIVE_OUTCOME_MISMATCH'));
  assert.ok(r1.reasonCodes.includes('MP_PERTURBATION_DELTA_MISMATCH'));
  assert.throws(() => assertAll44MinimalPerturbationPairs({ witnessesArtifact: swappedDna }), /Minimal perturbation verification failed/);

  // 2. Swap posChart and negChart on PHA_CACH_BREAKER_EXCL pair (MP-C13-EXCL).
  const swappedExcl = cloneWitnessesAndHistograms();
  const exclPair = swappedExcl.minimalPerturbationWitnesses.pairs.find((p) => p.pairId === 'MP-C13-EXCL');
  const tmpChart = exclPair.posChart;
  const tmpMeta = exclPair.posCastMeta;
  exclPair.posChart = exclPair.negChart;
  exclPair.posCastMeta = exclPair.negCastMeta;
  exclPair.negChart = tmpChart;
  exclPair.negCastMeta = tmpMeta;

  const r2 = verifyAll44MinimalPerturbationPairs({ witnessesArtifact: swappedExcl });
  assertGovernanceLocked(r2);
  assert.equal(r2.ok, false);
  assert.ok(r2.reasonCodes.includes('MP_POSITIVE_OUTCOME_MISMATCH'));
  assert.ok(r2.reasonCodes.includes('MP_NEGATIVE_OUTCOME_MISMATCH'));

  // 3. Remove perturbation (negChart === posChart) or make non-minimal +4h jump.
  const unperturbed = cloneWitnessesAndHistograms();
  unperturbed.minimalPerturbationWitnesses.pairs[0].negChart = { ...unperturbed.minimalPerturbationWitnesses.pairs[0].posChart };
  unperturbed.minimalPerturbationWitnesses.pairs[0].negCastMeta = { ...unperturbed.minimalPerturbationWitnesses.pairs[0].posCastMeta };
  const r3 = verifyAll44MinimalPerturbationPairs({ witnessesArtifact: unperturbed });
  assertGovernanceLocked(r3);
  assert.equal(r3.ok, false);
  assert.ok(r3.reasonCodes.includes('MP_PERTURBATION_DELTA_MISMATCH'));
  assert.ok(r3.reasonCodes.includes('MP_NEGATIVE_OUTCOME_MISMATCH'));

  // 4. Flip negativeStatusWithCompleteSource from DOES_NOT_APPLY -> EXCLUDED.
  const wrongNegStatus = cloneWitnessesAndHistograms();
  wrongNegStatus.minimalPerturbationWitnesses.pairs[0].negativeStatusWithCompleteSource = 'EXCLUDED';
  const r4 = verifyAll44MinimalPerturbationPairs({ witnessesArtifact: wrongNegStatus });
  assertGovernanceLocked(r4);
  assert.equal(r4.ok, false);
  assert.ok(r4.reasonCodes.includes('MP_NEGATIVE_OUTCOME_MISMATCH'));

  // 5. Collide MP synthetic definitionId with live formationsV3 catalog.
  const collidingMp = cloneWitnessesAndHistograms();
  collidingMp.minimalPerturbationWitnesses.mpSyntheticDefinitions[0].definition.formationId = 'combo_01';
  const r5 = verifyAll44MinimalPerturbationPairs({ witnessesArtifact: collidingMp });
  assertGovernanceLocked(r5);
  assert.equal(r5.ok, false);
  assert.ok(r5.reasonCodes.includes('MP_SYNTHETIC_DEFINITION_INVALID') || r5.reasonCodes.includes('DEFINITION_ID_COLLISION'));
});

test('negative tamper: catches swapped witnesses, identical witness IDs, and gated-operand spoofing in 30 AST fixtures', () => {
  // 1. Swap positiveChartWitnessId and negativeChartWitnessId on combo_04.
  const swapped = cloneClassicalWitnesses();
  const fx0 = swapped.astEvaluationFixtures[0];
  const origPos = fx0.positiveChartWitnessId;
  fx0.positiveChartWitnessId = fx0.negativeChartWitnessId;
  fx0.negativeChartWitnessId = origPos;

  const r1 = verify30ClassicalAstFixtures({ classicalWitnessesArtifact: swapped });
  assertGovernanceLocked(r1);
  assert.equal(r1.ok, false);
  assert.equal(r1.status, 'TAMPER_DETECTED');
  assert.ok(r1.reasonCodes.includes('AST_FIXTURE_POSITIVE_OUTCOME_MISMATCH'));
  assert.ok(r1.reasonCodes.includes('AST_FIXTURE_NEGATIVE_OUTCOME_MISMATCH'));
  assert.throws(() => assert30ClassicalAstFixtures({ classicalWitnessesArtifact: swapped }), /30 classical AST fixtures verification failed/);

  // 2. Identical positive and negative witness IDs.
  const identical = cloneClassicalWitnesses();
  identical.astEvaluationFixtures[0].negativeChartWitnessId = identical.astEvaluationFixtures[0].positiveChartWitnessId;
  const r2 = verify30ClassicalAstFixtures({ classicalWitnessesArtifact: identical });
  assertGovernanceLocked(r2);
  assert.equal(r2.ok, false);
  assert.ok(r2.reasonCodes.includes('AST_FIXTURE_IDENTICAL_WITNESS_IDS'));

  // 3. Spoof blocked D-3 Tứ Hóa fixture as APPLIES / clear expectedBlockedOperands.
  const spoofedD3 = cloneClassicalWitnesses();
  const d3Fx = spoofedD3.astEvaluationFixtures.find((f) => f.evaluationKey === 'combo_44_gated_tuhoa');
  d3Fx.expectedPositiveTopStatusWithCompleteSource = 'APPLIES';
  d3Fx.expectedBlockedOperands = [];
  const r3 = verify30ClassicalAstFixtures({ classicalWitnessesArtifact: spoofedD3 });
  assertGovernanceLocked(r3);
  assert.equal(r3.ok, false);
  assert.ok(r3.reasonCodes.includes('AST_FIXTURE_POSITIVE_OUTCOME_MISMATCH'));
  assert.ok(r3.reasonCodes.includes('AST_FIXTURE_BLOCKED_OPERANDS_MISMATCH'));

  // 4. Tamper expectedMenhBranch on CW-01.
  const badCw = cloneClassicalWitnesses();
  badCw.uniqueRealCharts[0].expectedMenhBranch = 'Hợi';
  const r4 = verify30ClassicalAstFixtures({ classicalWitnessesArtifact: badCw });
  assertGovernanceLocked(r4);
  assert.equal(r4.ok, false);
  assert.ok(r4.reasonCodes.includes('WITNESS_METADATA_MISMATCH'));
});

test('negative tamper: catches altered histogram counts, coordinated branch swaps, swapped sweep witnesses, and falsified impossibility proofs', () => {
  // 1. Alter matchCount by +1 on V05_w1_ps03_suu_ty_dau.
  const badCount = cloneWitnessesAndHistograms();
  const h1 = badCount.sexagenaryHistograms.find((h) => h.histogramKey === 'V05_w1_ps03_suu_ty_dau');
  h1.matchCount += 1;
  const r1 = verify85HistogramInvariantsAndWitnesses({ witnessesArtifact: badCount });
  assertGovernanceLocked(r1);
  assert.equal(r1.ok, false);
  assert.ok(r1.reasonCodes.includes('HISTOGRAM_BRANCH_SUM_MISMATCH'));
  assert.ok(r1.reasonCodes.includes('HISTOGRAM_CUC_SUM_MISMATCH'));
  assert.ok(r1.reasonCodes.includes('HISTOGRAM_CROSS_SPEC_COUNT_MISMATCH'));
  assert.ok(r1.reasonCodes.includes('HISTOGRAM_CANONICAL_DIGEST_MISMATCH'));
  assert.throws(() => assert85HistogramInvariantsAndWitnesses({ witnessesArtifact: badCount }), /85 histogram invariants & witnesses verification failed/);

  // 2. Coordinated tamper on C16_ws3_loc_ton_sub (matchCount + branch + Cục + shareFormatted simultaneously).
  const coordCount = cloneWitnessesAndHistograms();
  const c16 = coordCount.sexagenaryHistograms.find((h) => h.histogramKey === 'C16_ws3_loc_ton_sub');
  c16.matchCount += 1;
  c16.menhBranches['Ngọ'] += 1;
  c16.cucCounts['Mộc tam cục'] += 1;
  c16.shareFormatted = `${((c16.matchCount / 518400) * 100).toFixed(2)}%`;
  const r2Fast = verify85HistogramInvariantsAndWitnesses({ witnessesArtifact: coordCount });
  assertGovernanceLocked(r2Fast);
  assert.equal(r2Fast.ok, false);
  assert.ok(r2Fast.reasonCodes.includes('HISTOGRAM_KEY_SPOT_CHECK_MISMATCH'));
  assert.ok(r2Fast.reasonCodes.includes('HISTOGRAM_CROSS_SPEC_COUNT_MISMATCH'));
  assert.ok(r2Fast.reasonCodes.includes('HISTOGRAM_CANONICAL_DIGEST_MISMATCH'));

  // 3. Coordinated zero-sum branch transfer (+1 / -1 keeping matchCount, sums, shareFormatted, and cross-spec counts unchanged!).
  const zeroSumBranchSwap = cloneWitnessesAndHistograms();
  const c35 = zeroSumBranchSwap.sexagenaryHistograms.find((h) => h.histogramKey === 'C35_ps27_opp_menh');
  c35.menhBranches['Sửu'] -= 1;
  c35.menhBranches['Mùi'] += 1;
  const r3Fast = verify85HistogramInvariantsAndWitnesses({ witnessesArtifact: zeroSumBranchSwap });
  assertGovernanceLocked(r3Fast);
  assert.equal(r3Fast.ok, false);
  assert.ok(r3Fast.reasonCodes.includes('HISTOGRAM_CANONICAL_DIGEST_MISMATCH'));

  const r3Full = verify85HistogramInvariantsAndWitnesses({ witnessesArtifact: zeroSumBranchSwap, runExhaustiveSweep: true });
  assertGovernanceLocked(r3Full);
  assert.equal(r3Full.ok, false);
  assert.ok(r3Full.reasonCodes.includes('HISTOGRAM_EXHAUSTIVE_BRANCH_MISMATCH'));

  // 4. Tamper a 0-count unreachable histogram (C04_all_miao_impossible) to matchCount = 1, plus live starStatus falsification.
  const badZero = cloneWitnessesAndHistograms();
  const c04Zero = badZero.sexagenaryHistograms.find((h) => h.histogramKey === 'C04_all_miao_impossible');
  c04Zero.matchCount = 1;
  c04Zero.menhBranches['Dần'] = 1;
  c04Zero.cucCounts['Thủy nhị cục'] = 1;
  const r4 = verify85HistogramInvariantsAndWitnesses({ witnessesArtifact: badZero });
  assertGovernanceLocked(r4);
  assert.equal(r4.ok, false);
  assert.ok(r4.reasonCodes.includes('ZERO_COUNT_IMPOSSIBILITY_PROOF_MISMATCH'));

  const badStarStatus = cloneStarStatus();
  badStarStatus['Thất Sát']['6'] = 'M';
  badStarStatus['Phá Quân']['10'] = 'M';
  const r4LiveProof = verify85HistogramInvariantsAndWitnesses({
    starTablesOverride: { starStatus: badStarStatus }
  });
  assertGovernanceLocked(r4LiveProof);
  assert.equal(r4LiveProof.ok, false);
  assert.ok(r4LiveProof.reasonCodes.includes('IMPOSSIBILITY_PROOF_FAILED'));

  // 5. Swap positiveWitness and negativeCounterexample on V55_ngo in sweepWitnessBindings.
  const swappedSweep = cloneClassicalWitnesses();
  const v55 = swappedSweep.sweepWitnessBindings.find((s) => s.sweepKey === 'V55_ngo');
  const tmpPos = v55.positiveWitness;
  v55.positiveWitness = v55.negativeCounterexample;
  v55.negativeCounterexample = tmpPos;
  const r5 = verify85HistogramInvariantsAndWitnesses({ classicalWitnessesArtifact: swappedSweep });
  assertGovernanceLocked(r5);
  assert.equal(r5.ok, false);
  assert.ok(r5.reasonCodes.includes('SWEEP_BINDING_LIVE_OUTCOME_MISMATCH'));

  // 6. Tamper CW-85 Mậu 1988 witness birth year to 1989 (Kỷ) and cross-spec count in specsArtifact.
  const badCw85 = cloneWitnessesAndHistograms();
  badCw85.chartRegistry[84].birthInput.year = 1989;
  const r6 = verify85HistogramInvariantsAndWitnesses({ witnessesArtifact: badCw85 });
  assertGovernanceLocked(r6);
  assert.equal(r6.ok, false);
  assert.ok(r6.reasonCodes.includes('WITNESS_METADATA_MISMATCH'));
  assert.ok(r6.reasonCodes.includes('MAU_1988_HUU_BAT_HOA_KHOA_MISMATCH'));

  const badSpecs = cloneSpecsExt();
  const activeProfile = Object.values(badSpecs.disputedDualProfileSpecs24[0].schoolProfiles).find(
    (p) => p && p.present === true && typeof p.exactMatchCount === 'number'
  );
  activeProfile.exactMatchCount += 5;
  const r7 = verify85HistogramInvariantsAndWitnesses({ specsArtifact: badSpecs });
  assertGovernanceLocked(r7);
  assert.equal(r7.ok, false);
  assert.ok(r7.reasonCodes.includes('HISTOGRAM_CROSS_SPEC_COUNT_MISMATCH'));
});

test('defensive input & governance locks: rejects Proxy traps, getters, cycles, prototype pollution, and authority spoofing', () => {
  let trapTriggered = false;
  const hostileProxy = new Proxy(
    {},
    {
      get() { trapTriggered = true; throw new Error('Proxy get trap must never run'); },
      ownKeys() { trapTriggered = true; throw new Error('Proxy ownKeys trap must never run'); },
      getOwnPropertyDescriptor() { trapTriggered = true; throw new Error('Proxy descriptor trap must never run'); }
    }
  );

  let getterTriggered = false;
  const getterOpts = {};
  Object.defineProperty(getterOpts, 'runExhaustiveSweep', {
    enumerable: true,
    get() { getterTriggered = true; return false; }
  });

  const cyclicOpts = {};
  cyclicOpts.witnessesArtifact = cyclicOpts;

  const protoPolluted = {};
  Object.defineProperty(protoPolluted, '__proto__', { value: { polluted: true }, enumerable: true });
  const ctorPolluted = { constructor: { prototype: {} } };

  for (const fn of [
    verifyAll44MinimalPerturbationPairs,
    verify30ClassicalAstFixtures,
    verify85HistogramInvariantsAndWitnesses,
    verifyAllFormationWitnessesAndHistograms
  ]) {
    for (const hostile of [hostileProxy, getterOpts, cyclicOpts, protoPolluted, ctorPolluted, null, 'bad', 123, []]) {
      const res = fn(hostile);
      assertGovernanceLocked(res);
      assert.equal(res.ok, false);
      assert.equal(res.status, 'NOT_EVALUABLE');
      assert.deepEqual(res.reasonCodes, ['INVALID_CALLER_OPTIONS']);
    }

    // Extra positional argument rejected fail-closed.
    const extraArgRes = fn({}, {});
    assertGovernanceLocked(extraArgRes);
    assert.equal(extraArgRes.ok, false);
    assert.equal(extraArgRes.status, 'NOT_EVALUABLE');
    assert.deepEqual(extraArgRes.reasonCodes, ['INVALID_CALLER_OPTIONS']);

    // Authority-spoofing flags rejected with status === 'BLOCKED'.
    for (const spoofKey of DENIED_AUTHORITY_OPTION_KEYS) {
      const spoofRes = fn({ [spoofKey]: true });
      assertGovernanceLocked(spoofRes);
      assert.equal(spoofRes.ok, false);
      assert.equal(spoofRes.status, 'BLOCKED');
      assert.deepEqual(spoofRes.reasonCodes, ['AUTHORITY_SPOOF_REJECTED']);
    }
  }

  assert.equal(trapTriggered, false);
  assert.equal(getterTriggered, false);
  assert.equal(({}).polluted, undefined);

  // Non-boolean runExhaustiveSweep rejected cleanly.
  for (const badSweepFlag of ['true', 1, 0, null, {}]) {
    const r = verify85HistogramInvariantsAndWitnesses({ runExhaustiveSweep: badSweepFlag });
    assertGovernanceLocked(r);
    assert.equal(r.ok, false);
    assert.equal(r.status, 'NOT_EVALUABLE');
    assert.deepEqual(r.reasonCodes, ['INVALID_CALLER_OPTIONS']);
  }

  // Artifact-level governance lock & forbidden evaluative key & quarantined string rejection.
  const releasedWit = cloneWitnessesAndHistograms();
  releasedWit.editorialRelease = 'RELEASED';
  releasedWit.promotedToCatalog = true;
  const gRes = verifyAll44MinimalPerturbationPairs({ witnessesArtifact: releasedWit });
  assertGovernanceLocked(gRes);
  assert.equal(gRes.ok, false);
  assert.ok(gRes.reasonCodes.includes('GOVERNANCE_LOCK_VIOLATION'));

  const scoredWit = cloneWitnessesAndHistograms();
  scoredWit.minimalPerturbationWitnesses.pairs[0][['sc', 'ore'].join('')] = 1;
  const sRes = verifyAll44MinimalPerturbationPairs({ witnessesArtifact: scoredWit });
  assertGovernanceLocked(sRes);
  assert.equal(sRes.ok, false);
  assert.ok(sRes.reasonCodes.includes('FORBIDDEN_EVALUATIVE_KEY'));

  const quarantinedWit = cloneWitnessesAndHistograms();
  quarantinedWit.minimalPerturbationWitnesses.pairs[0].note = ['lib', 'nihai', 'x.ts'].join('/');
  const qRes = verifyAll44MinimalPerturbationPairs({ witnessesArtifact: quarantinedWit });
  assertGovernanceLocked(qRes);
  assert.equal(qRes.ok, false);
  assert.ok(qRes.reasonCodes.includes('QUARANTINED_REFERENCE_DETECTED'));
});
