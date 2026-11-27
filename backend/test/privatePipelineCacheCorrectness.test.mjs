import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { castLocalChart, chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { evaluateWholeChartPipeline } from '../private/integrationHub/wholeChartPipeline.js';
import { evaluateTemporalPilotOnChart } from '../private/integrationHub/temporalPilot.js';
import { auditM6M7ConsistencyOnChartAsync } from '../private/integrationHub/m6m7ConsistencyAuditor.js';
import {
  createTemporalEvalContext,
  getContextTemporalEvaluation,
  evaluateDaiVanAndTrangSinhProfile,
  evaluateDaiVanAndTrangSinhProfileWithContext,
  evaluateTieuVanAndLuuTinhOverlay,
  evaluateTieuVanAndLuuTinhOverlayWithContext,
  evaluateTrungChauThreePlateOverlay,
  evaluateTrungChauThreePlateOverlayWithContext,
  validateTemporalPhiTinhAuthority,
  validateTemporalPhiTinhAuthorityWithContext,
} from '../private/phiTinh/temporalAndThreePlate.js';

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

// Context-reuse regressions fixed by PR #983 remain enforced below.
test('context must not reuse a prior query year', () => {
  const context = createTemporalEvalContext();
  evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, dateA, undefined, context);
  const actual = evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, dateB, undefined, context);
  const expected = evaluateTieuVanAndLuuTinhOverlay(birthA, dateB);
  assert.equal(actual.viewingLunarYear, expected.viewingLunarYear);
});

test('context must not reuse a prior natal input', () => {
  const context = createTemporalEvalContext();
  evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, dateA, undefined, context);
  const actual = evaluateTieuVanAndLuuTinhOverlayWithContext(birthB, dateA, undefined, context);
  const expected = evaluateTieuVanAndLuuTinhOverlay(birthB, dateA);
  assert.equal(actual.chartDigest, expected.chartDigest);
});

test('cached date must not bypass validation of new input', () => {
  const context = createTemporalEvalContext();
  evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, dateA, undefined, context);
  const invalid = { ...dateA, extra: true };
  const actual = evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, invalid, undefined, context);
  const expected = evaluateTieuVanAndLuuTinhOverlay(birthA, invalid);
  assert.equal(actual.reasonCode, expected.reasonCode);
});

test('in-place mutation of both birth and viewDate invalidates pipeline and temporal context caches', () => {
  const mutableBirth = { ...birthA };
  const mutableDate = { day: 16, month: 2, year: 2026 };

  const pipePreTet = run(mutableBirth, { viewDate: mutableDate });
  mutableDate.day = 17;
  const pipeOnTet = run(mutableBirth, { viewDate: mutableDate });
  assert.notEqual(pipeOnTet.provenance.resultDigest, pipePreTet.provenance.resultDigest);
  assert.deepEqual(pipeOnTet, run(birthA, { viewDate: { day: 17, month: 2, year: 2026 } }));

  const ctx = createTemporalEvalContext();
  const ctxBirth = { ...birthA };
  const ctxDate = { day: 16, month: 2, year: 2026 };
  assert.deepEqual(
    evaluateDaiVanAndTrangSinhProfileWithContext(ctxBirth, undefined, ctx),
    evaluateDaiVanAndTrangSinhProfile(birthA),
  );
  assert.deepEqual(
    evaluateTieuVanAndLuuTinhOverlayWithContext(ctxBirth, ctxDate, undefined, ctx),
    evaluateTieuVanAndLuuTinhOverlay(birthA, { day: 16, month: 2, year: 2026 }),
  );
  assert.deepEqual(
    evaluateTrungChauThreePlateOverlayWithContext(ctxBirth, ctxDate, undefined, ctx),
    evaluateTrungChauThreePlateOverlay(birthA, { day: 16, month: 2, year: 2026 }),
  );

  ctxDate.day = 17;
  assert.deepEqual(
    evaluateTieuVanAndLuuTinhOverlayWithContext(ctxBirth, ctxDate, undefined, ctx),
    evaluateTieuVanAndLuuTinhOverlay(birthA, { day: 17, month: 2, year: 2026 }),
  );
  assert.deepEqual(
    evaluateTrungChauThreePlateOverlayWithContext(ctxBirth, ctxDate, undefined, ctx),
    evaluateTrungChauThreePlateOverlay(birthA, { day: 17, month: 2, year: 2026 }),
  );

  ctxBirth.year = birthB.year;
  ctxDate.month = 6;
  ctxDate.day = 1;
  ctxDate.year = dateB.year;
  assert.deepEqual(
    evaluateDaiVanAndTrangSinhProfileWithContext(ctxBirth, undefined, ctx),
    evaluateDaiVanAndTrangSinhProfile(birthB),
  );
  assert.deepEqual(
    evaluateTieuVanAndLuuTinhOverlayWithContext(ctxBirth, ctxDate, undefined, ctx),
    evaluateTieuVanAndLuuTinhOverlay(birthB, dateB),
  );
  assert.deepEqual(
    evaluateTrungChauThreePlateOverlayWithContext(ctxBirth, ctxDate, undefined, ctx),
    evaluateTrungChauThreePlateOverlay(birthB, dateB),
  );
  assert.deepEqual(
    validateTemporalPhiTinhAuthorityWithContext({ input: ctxBirth, viewDate: ctxDate }, ctx),
    validateTemporalPhiTinhAuthority({ input: birthB, viewDate: dateB }),
  );
});

test('seeded createTemporalEvalContext validates seeds, rejects malformed seeds, and guards getContextTemporalEvaluation', () => {
  const castA = castLocalChart(birthA);
  const digestA = chartDigest(castA.normalizedChart);
  const seeded = createTemporalEvalContext({
    input: birthA,
    chart: castA.normalizedChart,
    digest: digestA,
    viewDate: dateA,
  });
  assert.deepEqual(
    evaluateTrungChauThreePlateOverlayWithContext(birthA, dateA, undefined, seeded),
    evaluateTrungChauThreePlateOverlay(birthA, dateA),
  );
  assert.deepEqual(
    evaluateTrungChauThreePlateOverlayWithContext(birthA, dateB, undefined, seeded),
    evaluateTrungChauThreePlateOverlay(birthA, dateB),
  );
  assert.deepEqual(
    evaluateTrungChauThreePlateOverlayWithContext(birthB, dateA, undefined, seeded),
    evaluateTrungChauThreePlateOverlay(birthB, dateA),
  );

  const evA = getContextTemporalEvaluation(seeded, dateA);
  const evB = getContextTemporalEvaluation(seeded, dateB);
  assert.ok(evA?.ev && evB?.ev);
  assert.notEqual(evA.ev.evaluationId, evB.ev.evaluationId);
  assert.equal(getContextTemporalEvaluation(seeded, { ...dateA, extra: true }), null);
  assert.equal(getContextTemporalEvaluation(seeded, 2026), null);
  assert.equal(getContextTemporalEvaluation(seeded, { year: 2026 }), null);

  // Malformed or mismatched seeds are ignored rather than poisoning subsequent context evaluations.
  const badSeeds = [
    { input: birthA, chart: castA.normalizedChart, digest: '0'.repeat(64) },
    { input: birthA, chart: { ok: true, palaces: [] }, digest: digestA },
    { input: { ...birthA, extra: true }, chart: castA.normalizedChart, digest: digestA },
    { input: birthA, chart: castA.normalizedChart, digest: digestA, viewDate: { ...dateA, extra: true } },
    { input: { day: 1, month: 2, year: 2117, hour: 8, gender: 1 }, chart: castA.normalizedChart, digest: digestA },
  ];
  for (const seed of badSeeds) {
    const ctx = createTemporalEvalContext(seed);
    assert.deepEqual(
      evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, dateA, undefined, ctx),
      evaluateTieuVanAndLuuTinhOverlay(birthA, dateA),
    );
  }
});

test('strict validation before cache hit rejects malformed, non-plain, circular, unexpected-key and Proxy inputs with zero traps', () => {
  const ctx = createTemporalEvalContext();
  assert.equal(evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, dateA, undefined, ctx).ok, true);

  let traps = 0;
  const trapProxy = (target) =>
    new Proxy(target, {
      get() {
        traps += 1;
        throw new Error('PROXY_GET_TRAP');
      },
      ownKeys() {
        traps += 1;
        throw new Error('PROXY_OWNKEYS_TRAP');
      },
      getOwnPropertyDescriptor() {
        traps += 1;
        throw new Error('PROXY_DESC_TRAP');
      },
    });

  const getterBirth = { day: 15, month: 6, year: 1990, hour: 8 };
  Object.defineProperty(getterBirth, 'gender', {
    enumerable: true,
    get() {
      traps += 1;
      throw new Error('GETTER_TRAP');
    },
  });

  const circularDate = { day: 1, month: 6, year: 2026 };
  circularDate.self = circularDate;

  const nonPlainBirth = Object.create(birthA);
  const nonPlainDate = new Date('2026-06-01T00:00:00Z');
  const protoBirth = JSON.parse('{"day":15,"month":6,"year":1990,"hour":8,"gender":1,"__proto__":{"polluted":true}}');

  const badBirths = [
    [null, 'INVALID_CHART_INPUT', true],
    [[], 'INVALID_CHART_INPUT', true],
    [{ ...birthA, extra: true }, 'INVALID_CHART_INPUT', false],
    [{ ...birthA, hour: 25 }, 'INVALID_CHART_INPUT', true],
    [getterBirth, 'INVALID_AUTHORITY_OPTIONS', true],
    [nonPlainBirth, 'INVALID_AUTHORITY_OPTIONS', true],
    [protoBirth, 'INVALID_AUTHORITY_OPTIONS', true],
    [trapProxy({ ...birthA }), 'INVALID_AUTHORITY_OPTIONS', true],
  ];
  for (const [bad, authReason, checkWholeChart] of badBirths) {
    const tieu = evaluateTieuVanAndLuuTinhOverlayWithContext(bad, dateA, undefined, ctx);
    assert.equal(tieu.ok, false);
    assert.equal(tieu.reasonCode, 'INVALID_CHART_INPUT');
    const trung = evaluateTrungChauThreePlateOverlayWithContext(bad, dateA, undefined, ctx);
    assert.equal(trung.ok, false);
    assert.equal(trung.reasonCode, 'INVALID_CHART_INPUT');
    const dai = evaluateDaiVanAndTrangSinhProfileWithContext(bad, undefined, ctx);
    assert.equal(dai.ok, false);
    assert.equal(dai.reasonCode, 'INVALID_CHART_INPUT');
    const auth = validateTemporalPhiTinhAuthorityWithContext({ input: bad, viewDate: dateA }, ctx);
    assert.equal(auth.ok, false);
    assert.equal(auth.reasonCode, authReason);
    assert.equal(evaluateTemporalPilotOnChart(bad, { viewDate: dateA }).ok, false);
    if (checkWholeChart) {
      assert.equal(evaluateWholeChartPipeline(bad, { viewDate: dateA }).ok, false);
    }
  }

  const badDates = [
    [null, 'INVALID_VIEW_DATE', 'INVALID_VIEW_DATE'],
    [[], 'INVALID_VIEW_DATE', 'INVALID_VIEW_DATE'],
    [2026, 'BARE_CIVIL_YEAR_FORBIDDEN', 'BARE_CIVIL_YEAR_FORBIDDEN'],
    [{ year: 2026 }, 'BARE_CIVIL_YEAR_FORBIDDEN', 'BARE_CIVIL_YEAR_FORBIDDEN'],
    [{ ...dateA, extra: true }, 'INVALID_VIEW_DATE', 'INVALID_VIEW_DATE'],
    [{ day: 31, month: 2, year: 2026 }, 'INVALID_VIEW_DATE', 'INVALID_VIEW_DATE'],
    [circularDate, 'INVALID_VIEW_DATE', 'INVALID_AUTHORITY_OPTIONS'],
    [nonPlainDate, 'INVALID_VIEW_DATE', 'INVALID_AUTHORITY_OPTIONS'],
    [new Map(), 'INVALID_VIEW_DATE', 'INVALID_AUTHORITY_OPTIONS'],
    [trapProxy({ ...dateA }), 'INVALID_VIEW_DATE', 'INVALID_AUTHORITY_OPTIONS'],
  ];
  for (const [badDate, expectedReason, authReason] of badDates) {
    const tieu = evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, badDate, undefined, ctx);
    assert.equal(tieu.ok, false);
    assert.equal(tieu.reasonCode, expectedReason);
    const trung = evaluateTrungChauThreePlateOverlayWithContext(birthA, badDate, undefined, ctx);
    assert.equal(trung.ok, false);
    assert.equal(trung.reasonCode, expectedReason);
    const auth = validateTemporalPhiTinhAuthorityWithContext({ input: birthA, viewDate: badDate }, ctx);
    assert.equal(auth.ok, false);
    assert.equal(auth.reasonCode, authReason);
    assert.equal(getContextTemporalEvaluation(ctx, badDate), null);
  }

  // Valid cached evaluations still succeed cleanly after invalid probes.
  assert.deepEqual(
    evaluateTieuVanAndLuuTinhOverlayWithContext(birthA, dateA, undefined, ctx),
    evaluateTieuVanAndLuuTinhOverlay(birthA, dateA),
  );
  assert.equal(traps, 0);
  assert.equal(Object.prototype.polluted, undefined);
});

test('concurrent cross-request invocations remain isolated across pipeline, pilot, and three-plate contexts', async () => {
  const [pA, pB, tA, tB, tpA, tpB] = await Promise.all([
    Promise.resolve().then(() => run({ ...birthA }, { viewDate: { ...dateA }, schoolProfileId: 'trung-chau-luc-ban-trieu' })),
    Promise.resolve().then(() => run({ ...birthB }, { viewDate: { ...dateB }, schoolProfileId: 'trung-chau-vuong-dinh-chi' })),
    Promise.resolve().then(() => evaluateTemporalPilotOnChart({ ...birthA }, { viewDate: { ...dateA } })),
    Promise.resolve().then(() => evaluateTemporalPilotOnChart({ ...birthB }, { viewDate: { ...dateB } })),
    Promise.resolve().then(() => evaluateTrungChauThreePlateOverlayWithContext({ ...birthA }, { ...dateA }, undefined, createTemporalEvalContext())),
    Promise.resolve().then(() => evaluateTrungChauThreePlateOverlayWithContext({ ...birthB }, { ...dateB }, undefined, createTemporalEvalContext())),
  ]);
  assert.deepEqual(pA, run(birthA, { viewDate: dateA, schoolProfileId: 'trung-chau-luc-ban-trieu' }));
  assert.deepEqual(pB, run(birthB, { viewDate: dateB, schoolProfileId: 'trung-chau-vuong-dinh-chi' }));
  assert.deepEqual(tA, evaluateTemporalPilotOnChart(birthA, { viewDate: dateA }));
  assert.deepEqual(tB, evaluateTemporalPilotOnChart(birthB, { viewDate: dateB }));
  assert.deepEqual(tpA, evaluateTrungChauThreePlateOverlay(birthA, dateA));
  assert.deepEqual(tpB, evaluateTrungChauThreePlateOverlay(birthB, dateB));
});
