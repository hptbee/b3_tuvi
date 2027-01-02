import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { assertPhase15WorkerReady, reduceTetMajorCoverage } from '../../scripts/evaluation/phase15TetCoverageReducer.mjs';
import { MAJOR_STAR_ORDER, CANONICAL_FUNCTION_PALACES, PALACE_INDEX_MAP } from '../../scripts/evaluation/phase13MeaningfulCoverage.mjs';

const keys = [
  { canonicalKey: 'private-A', reportingKey: 'private-A|lateTy:0', sex: 'female' },
  { canonicalKey: 'private-A', reportingKey: 'private-A|lateTy:0', sex: 'female' },
  { canonicalKey: 'private-A', reportingKey: 'private-A|lateTy:1', sex: 'female' },
  { canonicalKey: 'private-B', reportingKey: 'private-B|lateTy:0', sex: 'male' },
];
const cell = s => `${MAJOR_STAR_ORDER[s]}|${CANONICAL_FUNCTION_PALACES[s % 12]}`;
const fixture = () => {
  const outcomes = [
    [6, 6, ...Array(12).fill(5)],
    [5, 6, ...Array(12).fill(5)],
    [6, 6, 0, ...Array(11).fill(5)],
    [5, 5, 0, ...Array(11).fill(5)],
  ];
  const masks = [0, 0, 1 << PALACE_INDEX_MAP.menh, 1 << PALACE_INDEX_MAP.menh];
  const row = (o, i) => ({ index: i, majorCleanCount: o.filter(c => c <= 3).length,
    tier1Bitmask: masks[i], tier1ABitmask: masks[i], tier1PalaceCount: +Boolean(masks[i]), tier1APalaceCount: +Boolean(masks[i]),
    allFourPriorityTier1: false, allFourPriorityTier1A: false, thanCuFunctionId: 'menh',
  });
  return { label: 'priority', memberKeys: keys.map(x => ({ ...x })),
    priorCells: new Set([cell(0)]), historicalEmptyKeys: new Set(['private-A|lateTy:0']),
    workerResult: { count: 4, outcomeBytes: Uint8Array.from(outcomes.flat()),
      palaceIndexBytes: Uint8Array.from(outcomes.flatMap(o => o.map((_, i) => i % 12))),
      tier1Bitmasks: Uint16Array.from(masks), tier1ABitmasks: Uint16Array.from(masks),
      perChartRows: outcomes.map(row), traceStatusCounts: { COMPLETE: 56 },
      notEvaluableByCell: { [cell(0)]: 2, [cell(1)]: 3 },
      notEvaluableByUnitId: { 'P2:proof:menh:1': 3, 'P2:proof:menh:2': 2 } } };
};

test('strict aggregate separates raw inputs, reporting and canonical groups, partial disagreement and current residual', () => {
  const r = reduceTetMajorCoverage(fixture());
  assert.equal(r.inputs, 4); assert.equal(r.groups.reporting, 3); assert.equal(r.groups.canonical, 2);
  assert.equal(r.groups.femaleReporting, 2); assert.equal(r.groups.maleReporting, 1);
  assert.equal(r.groups.memberMajorVectorDisagreement, 1);
  assert.equal(r.groups.emptyMajorAll, 1); assert.equal(r.groups.emptyMajorAny, 1);
  assert.equal(r.groups.hist15Seen, 1); assert.equal(r.groups.hist15EmptyFemaleInputs, 2);
  assert.equal(r.groups.hist15StillEmptyAll, 1);
  assert.equal(r.host.menh.inputs, 4); assert.equal(r.host.menh.tier1A, 2);
  assert.equal(r.host.menh.reportingGroups, 3); assert.equal(r.host.menh.femaleReportingGroups, 2);
  assert.equal(r.host.menh.tier1AGroupsAll, 2); assert.equal(r.host.menh.femaleTier1AGroupsAll, 1);
  assert.equal(r.groups.femaleEmptyMajorAll, 1); assert.equal(r.groups.maleEmptyMajorAll, 0);
  assert.equal(r.rankedNeSum, 5); assert.equal(r.top50.length, 2);
  assert.equal(r.top50[0].cell, cell(1)); assert.equal(r.top50[0].ne, 3);
  const c = r.top50.find(x => x.cell === cell(0));
  assert.equal(c.neGroupsAny, 2); assert.equal(c.neGroupsAllMembers, 1);
  assert.equal(c.currentResidualNeGroups, 1); assert.equal(c.currentResidualNeInputs, 1);
  assert.equal(c.firstNeOrdinal, 1); assert.equal(c.prior23, true);
  assert.ok(!JSON.stringify(r).includes('private-A')); assert.ok(!JSON.stringify(r).includes('private-B'));
});

test('fail closed for worker unfilled palace slot rather than counting initialized clean code', () => {
  const x = fixture(); x.workerResult.palaceIndexBytes[0] = 255;
  assert.throws(() => reduceTetMajorCoverage(x), /invalid\/unfilled palace index/);
});

test('fail closed for incomplete traces and mismatched exact histogram', () => {
  const a = fixture(); a.workerResult.traceStatusCounts = { COMPLETE: 55, RESPONSE_BUDGET_EXCEEDED: 1 };
  assert.throws(() => reduceTetMajorCoverage(a), /incomplete major trace/);
  const b = fixture(); b.workerResult.notEvaluableByCell[cell(0)] = 1;
  assert.throws(() => reduceTetMajorCoverage(b), /worker cell histogram mismatch/);
  const c = fixture(); c.workerResult.notEvaluableByCell['unexpected|menh'] = 1;
  assert.throws(() => reduceTetMajorCoverage(c), /worker supplied unknown cell count/);
});

test('fail closed for group placement/host drift and control overlap', () => {
  const a = fixture(); a.workerResult.palaceIndexBytes[14] = 2;
  assert.throws(() => reduceTetMajorCoverage(a), /group placement disagreement/);
  const b = fixture(); b.workerResult.perChartRows[1].thanCuFunctionId = 'tai_bach';
  assert.throws(() => reduceTetMajorCoverage(b), /group Thân host disagreement/);
  const c = fixture(); c.label = 'controls';
  assert.throws(() => reduceTetMajorCoverage(c), /control overlaps priority history/);
});

test('fail closed for inaccurate tier flags and major counts', () => {
  const a = fixture(); a.workerResult.perChartRows[2].tier1ABitmask = 1 << PALACE_INDEX_MAP.thien_di;
  a.workerResult.tier1ABitmasks[2] = a.workerResult.perChartRows[2].tier1ABitmask;
  assert.throws(() => reduceTetMajorCoverage(a), /tier1A must be subset/);
  const b = fixture(); b.workerResult.perChartRows[1].majorCleanCount = 1;
  assert.throws(() => reduceTetMajorCoverage(b), /major clean count mismatch/);
  const c = fixture(); c.workerResult.perChartRows[0].allFourPriorityTier1 = true;
  assert.throws(() => reduceTetMajorCoverage(c), /four-palace tier1 mismatch/);
});

test('positive-only ranking ties by exact cell and enforces reporting key shape', () => {
  const a = fixture(); a.workerResult.outcomeBytes[1] = 5;
  a.workerResult.notEvaluableByCell[cell(1)] = 2;
  const ranked = reduceTetMajorCoverage(a).top50;
  assert.equal(ranked.length, 2);
  assert.deepEqual(ranked.map(x => x.cell), [cell(0), cell(1)].sort((x, y) => x.localeCompare(y)));
  const b = fixture(); b.memberKeys[0].reportingKey = 'wrong';
  assert.throws(() => reduceTetMajorCoverage(b), /reporting key must preserve late-Tý/);
});

test('identical release and authority counts do not mask executor boot failure or missing readiness metadata', () => {
  const expectations = { expectedReleased: 1655, expectedKeys: 86 };
  const ready = { type: 'ready', releasedCount: 1655, activeDecisions: 86, warmSucceeded: true,
    readinessStatus: 'ready', bootDiagnostics: [] };
  assert.doesNotThrow(() => assertPhase15WorkerReady(ready, expectations));
  assert.throws(() => assertPhase15WorkerReady({ ...ready, warmSucceeded: false }, expectations), /worker executor warm/);
  assert.throws(() => assertPhase15WorkerReady({ ...ready, readinessStatus: 'degraded' }, expectations), /worker readiness/);
  assert.throws(() => assertPhase15WorkerReady({ ...ready, readinessStatus: 'unavailable',
    bootDiagnostics: ['V3_BOOT_ERROR:EXECUTOR_UNAVAILABLE'] }, expectations), /worker readiness/);
  assert.throws(() => assertPhase15WorkerReady({ ...ready,
    bootDiagnostics: ['V3_BOOT_ERROR:EXECUTOR_UNAVAILABLE'] }, expectations), /boot diagnostics/);
  assert.throws(() => assertPhase15WorkerReady({ type: 'ready', releasedCount: 1655, activeDecisions: 86 }, expectations),
    /worker executor warm/);
});

test('ordered vector hashes distinguish equal aggregate counts and use explicit tier byte order', () => {
  const a = fixture(), b = fixture();
  const xa = reduceTetMajorCoverage(a), h = xa.vectorDigests;
  const digest = v => createHash('sha256').update(v).digest('hex');
  assert.equal(h.outcomeSha256, digest(Buffer.from(a.workerResult.outcomeBytes)));
  assert.equal(h.palaceIndexSha256, digest(Buffer.from(a.workerResult.palaceIndexBytes)));
  const bm = Buffer.alloc(8);
  a.workerResult.tier1Bitmasks.forEach((v,i) => bm.writeUInt16LE(v,i*2));
  assert.equal(h.tier1BitmaskSha256, digest(bm));
  // Swap code6 and code5 for two members of one reporting group; aggregate
  // counts and group incidence stay equal, exact byte-vector parity breaks.
  [b.workerResult.outcomeBytes[0], b.workerResult.outcomeBytes[14]] =
    [b.workerResult.outcomeBytes[14], b.workerResult.outcomeBytes[0]];
  const xb = reduceTetMajorCoverage(b);
  assert.deepEqual(xb.codes, xa.codes);
  assert.notEqual(xb.vectorDigests.outcomeSha256, h.outcomeSha256);
  assert.equal(xb.vectorDigests.palaceIndexSha256, h.palaceIndexSha256);
  const c = fixture();c.workerResult.tier1Bitmasks[2] = 0;
  assert.throws(() => reduceTetMajorCoverage(c), /tier1 vector row mismatch/);
});
