import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { evaluateWholeChartPipeline } from '../private/integrationHub/wholeChartPipeline.js';
import { evaluateTemporalPilotOnChart } from '../private/integrationHub/temporalPilot.js';
import { auditM6M7ConsistencyOnChartAsync } from '../private/integrationHub/m6m7ConsistencyAuditor.js';
import { createTemporalEvalContext, evaluateTieuVanAndLuuTinhOverlay, evaluateTieuVanAndLuuTinhOverlayWithContext } from '../private/phiTinh/temporalAndThreePlate.js';

const birthA = Object.freeze({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
const birthB = Object.freeze({ day: 15, month: 6, year: 1991, hour: 8, gender: 1 });
const dateA = Object.freeze({ day: 1, month: 6, year: 2026 });
const dateB = Object.freeze({ day: 1, month: 6, year: 2027 });

// Reference used before the streaming-hash optimization in PR #961.
function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalSort(value[key])]));
}
function legacyDigest(value) {
  return createHash('sha256').update(JSON.stringify(canonicalSort(value)), 'utf8').digest('hex');
}
function run(birth, options) {
  const result = evaluateWholeChartPipeline(birth, options);
  assert.equal(result.ok, true, result.reasonCode);
  return result;
}
function digestParity(report) {
  for (const [layer, value] of Object.entries(report.layers)) {
    assert.equal(report.provenance.layerDigests[layer], legacyDigest(value), layer);
  }
  assert.equal(report.provenance.resultDigest, legacyDigest({ ...report, provenance: null }));
}

test('alternating real charts, dates and school profiles preserves each complete result and legacy digests', () => {
  const cases = [
    [birthA, { queryYear: 2026, schoolProfileId: 'trung-chau-luc-ban-trieu' }],
    [birthB, { queryYear: 2027, schoolProfileId: 'trung-chau-vuong-dinh-chi' }],
    [birthA, { queryYear: 2027, schoolProfileId: 'trung-chau-vuong-dinh-chi' }],
    [birthB, { queryYear: 2026, schoolProfileId: 'trung-chau-luc-ban-trieu' }],
    [birthA, { queryYear: 2026, schoolProfileId: 'trung-chau-vuong-dinh-chi' }],
  ];
  const first = cases.map(([birth, options]) => run(birth, options));
  first.forEach((report, i) => {
    digestParity(report);
    assert.equal(report.chartAndProfileIdentity.schoolProfileId, cases[i][1].schoolProfileId);
  });
  assert.notEqual(first[0].provenance.resultDigest, first[4].provenance.resultDigest);
  for (let i = cases.length - 1; i >= 0; i--) {
    const [birth, options] = cases[i];
    assert.deepEqual(run({ ...birth }, { ...options }), first[i]);
  }
  assert.notEqual(first[0].provenance.resultDigest, first[1].provenance.resultDigest);
});

test('mutable birth input is reevaluated and independently allocated equal inputs agree', () => {
  const birth = { ...birthA };
  const original = run(birth, { queryYear: 2026 });
  assert.deepEqual(run({ ...birthA }, { queryYear: 2026 }), original);
  birth.year = birthB.year;
  const changed = run(birth, { queryYear: 2026 });
  assert.deepEqual(changed, run(birthB, { queryYear: 2026 }));
  assert.notEqual(changed.provenance.chartDigest, original.provenance.chartDigest);
});

test('call-scoped cached overlays match uncached reference across Tet and uncertain boundaries', () => {
  const cases = [
    { date: { day: 16, month: 2, year: 2026 }, year: 2025, status: 'EVALUATED_INERT_WITHHELD', reason: null },
    { date: { day: 17, month: 2, year: 2026 }, year: 2026, status: 'EVALUATED_INERT_WITHHELD', reason: null },
    { date: { day: 1, month: 2, year: 2117 }, year: null, status: 'UNRESOLVED', reason: 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN' },
  ];
  for (const { date, year, status, reason } of cases) {
    const reference = evaluateTieuVanAndLuuTinhOverlay(birthA, date);
    assert.equal(reference.viewingLunarYear, year);
    assert.equal(reference.status, status);
    assert.equal(reference.reasonCode, reason);
    const context = createTemporalEvalContext();
    assert.deepEqual(evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, date, undefined, context), reference);
    assert.deepEqual(evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, date, undefined, context), reference);
  }
});

test('independent asynchronous audits match sequential audits and retain private locks', async () => {
  const optionsA = { viewDate: dateA };
  const optionsB = { viewDate: dateB };
  const baseline = [await auditM6M7ConsistencyOnChartAsync(birthA, optionsA), await auditM6M7ConsistencyOnChartAsync(birthB, optionsB)];
  const parallel = await Promise.all([auditM6M7ConsistencyOnChartAsync({ ...birthB }, optionsB), auditM6M7ConsistencyOnChartAsync({ ...birthA }, optionsA)]);
  for (const report of [...baseline, ...parallel]) {
    assert.equal(report.ok, true, report.reasonCode);
  }
  assert.deepEqual(parallel[0], baseline[1]);
  assert.deepEqual(parallel[1], baseline[0]);
  for (const report of [run(birthA, optionsA), evaluateTemporalPilotOnChart(birthA, { viewDate: dateA })]) {
    assert.equal(report.publication, 'WITHHELD');
    assert.equal(report.interpretationAllowed, false);
  }
});

// The following tests are executable known-defect specifications, not passing regression claims.
// Each TODO executes and shows the failing comparison. Remove the TODO marker after the owning team fixes the defect,
// so the assertion becomes a required regression gate.
test('context must not reuse a prior query year', { todo: 'Anti 1 handoff: date-dependent cached entries are not invalidated' }, () => {
  const context = createTemporalEvalContext();
  evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, dateA, undefined, context);
  const actual = evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, dateB, undefined, context);
  const expected = evaluateTieuVanAndLuuTinhOverlay(birthA, dateB);
  assert.equal(actual.viewingLunarYear, expected.viewingLunarYear);
});

test('context must not reuse a prior natal input', { todo: 'Anti 1 handoff: natal cache is not bound to the supplied input' }, () => {
  const context = createTemporalEvalContext();
  evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, dateA, undefined, context);
  const actual = evaluateTieuVanAndLuuTinhOverlayWithContext(birthB, dateA, undefined, context);
  const expected = evaluateTieuVanAndLuuTinhOverlay(birthB, dateA);
  assert.equal(actual.chartDigest, expected.chartDigest);
});

test('cached date must not bypass validation of new input', { todo: 'Anti 1 handoff: matching date fields bypass date validation' }, () => {
  const context = createTemporalEvalContext();
  evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, dateA, undefined, context);
  const invalid = { ...dateA, extra: true };
  const actual = evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, invalid, undefined, context);
  const expected = evaluateTieuVanAndLuuTinhOverlay(birthA, invalid);
  assert.equal(actual.reasonCode, expected.reasonCode);
});
