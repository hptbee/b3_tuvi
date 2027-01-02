import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { verifyTetArchiveAndPrepare, summarizeTetReportingGroups, TET_ARCHIVE_SHA256, sha256 } from './phase13TetProtocol.mjs';
import { parseTetArgs, main } from './evaluateTet2027Phase13.mjs';

test('actual frozen Tet archive permits exact 624/338 + separate 96/52 input preparation', () => {
  const a = verifyTetArchiveAndPrepare();
  assert.equal(a.historicalArchiveSha256, TET_ARCHIVE_SHA256);
  assert.equal(a.inputManifestDigest, 'a75be6499057e8ca27550bdda495ab0b35f12220ae0b446c10c4f7ff439ed582');
  for (const gender of [1, -1]) {
    const rows = a.priority.filter(r => r.input.gender === gender);
    assert.equal(rows.length, 312);
    assert.equal(new Set(rows.map(r => r.expectedReportingKey)).size, 169);
  }
  assert.equal(a.priority.filter(r => r.input.hour === 0 || r.input.hour === 23).length, 52);
  assert.ok(a.priority.every(r => !r.isControl));
  assert.ok(a.controls.every(r => r.isControl));
  assert.deepEqual(a.dateMatrix.filter(r => r.e4bStatus === 'APPROXIMATE_SOLAR_TERM_WINDOW').map(r => r.iso),
    ['2027-02-03', '2027-02-04', '2027-02-05']);
  assert.equal(a.baselineEmptyMajorGroups, 15);
  assert.equal(a.baselineEmptyTier1Groups, 2);
  assert.equal(a.stage, 'ARCHIVE_AND_INPUT_PARTITION_PREPARED_NOT_POST13C_EVALUATED');
});
test('mutated archived group/date/digest bytes fail closed', () => {
  const raw = fs.readFileSync(new URL('../../docs/engineering/release-preparation/phase13a-baseline-and-measurement/phase13a-tet2027-624-baseline.v1.json', import.meta.url));
  for (const mutated of [
    raw.toString().replace('2027-01-29', '2027-01-28'),
    raw.toString().replace('|lateTy:0', '|lateTy:1'),
    raw.toString().replace(/\n/g, '\r\n')
  ]) assert.throws(() => verifyTetArchiveAndPrepare(mutated), /archive bytes changed/);
});
test('CLI is strict and cannot route to hidden holdouts or baseline writes', async () => {
  const head = 'a'.repeat(40);
  assert.deepEqual(parseTetArgs(['--diagnose', '--expected-head', head, '--workers', '4']),
    { mode: 'diagnose', workers: 4, expectedHead: head });
  for (const args of [[], ['--mode', 'baseline'], ['--holdout3k'], ['--prepare', '--write'],
    ['--diagnose'], ['--diagnose', '--expected-head', head, '--holdout2.4k'],
    ['--diagnose', '--expected-head', head, '--workers', '16'],
    ['--diagnose', '--expected-head', head, '--expected-head', head]]) assert.throws(() => parseTetArgs(args));
  assert.equal((await main(['--prepare'])).inputManifestDigest, verifyTetArchiveAndPrepare().inputManifestDigest);
});

test('exact raw archive pin survives real Git autocrlf true filters', () => {
  const repo = new URL('../../', import.meta.url);
  const archive = 'docs/engineering/release-preparation/phase13a-baseline-and-measurement/phase13a-tet2027-624-baseline.v1.json';
  const filtered = execFileSync('git', ['-c', 'core.autocrlf=true', 'cat-file', '--filters', 'HEAD:' + archive], { cwd: repo });
  assert.equal(sha256(filtered), TET_ARCHIVE_SHA256);
  const attrs = execFileSync('git', ['check-attr', 'text', 'eol', '--', archive], { cwd: repo, encoding: 'utf8' });
  assert.ok(attrs.includes(archive + ': text: set'));
  assert.ok(attrs.includes(archive + ': eol: lf'));
});

// Synthetic vector tests use the actual frozen priority partition. They
// exercise consensus/census only; no runtime or editorial outcome is claimed.
function fixture(control = false) {
  const manifest = verifyTetArchiveAndPrepare();
  const rows = control ? manifest.controls : manifest.priority;
  const assignments = Object.fromEntries(rows.map(row => {
    const h = Number(row.representativeId.split('|h=')[1].split('|')[0]);
    const key = row.expectedReportingKey ?? row.representativeId.replace('|h=23|', '|h=0|') + '|lateTy:' + (h === 23 ? 1 : 0);
    return [row.representativeId, key];
  }));
  const outcomeBytes = new Uint8Array(rows.length * 14);
  const palaceIndexBytes = new Uint8Array(rows.length * 14);
  const emptyMajorRep = rows.find(r => r.input.hour === 1 && r.input.gender === 1).representativeId;
  const emptyTier1Rep = rows.find(r => r.input.hour === 0 && r.input.gender === -1).representativeId;
  const perChartRows = rows.map((row, i) => {
    const emptyMajor = row.representativeId === emptyMajorRep;
    if (emptyMajor) outcomeBytes.fill(6, i * 14, (i + 1) * 14);
    const emptyTier1 = row.representativeId === emptyTier1Rep;
    return { index: i % 7, majorCleanCount: emptyMajor ? 0 : 14,
      tier1PalaceCount: emptyTier1 ? 0 : 1, tier1Bitmask: emptyTier1 ? 0 : 1,
      thanCuFunctionId: 'menh' };
  });
  return { rows, assignments, measured: { outcomeBytes, palaceIndexBytes, perChartRows },
    expected: control ? { reportingGroups: 52, canonicalKeys: 48 } : { reportingGroups: 338, canonicalKeys: 312 } };
}
test('reporting census uses distinct groups with full member consensus and separate raw input counts', () => {
  for (const control of [false, true]) {
    const f = fixture(control);
    const result = summarizeTetReportingGroups(f.rows, f.assignments, f.measured, f.expected);
    assert.equal(result.reportingGroups, f.expected.reportingGroups);
    assert.equal(result.canonicalGroupKeys, f.expected.canonicalKeys);
    assert.equal(result.rawInputs, control ? 96 : 624);
    assert.equal(result.emptyMajorGroups, 1);
    assert.equal(result.emptyMajorInputs, 2);
    assert.equal(result.emptyTier1Groups, 1);
    assert.equal(result.emptyTier1Inputs, 1);
    assert.equal(result.byGender.male.emptyMajorGroups, 1);
    assert.equal(result.byGender.female.emptyTier1Groups, 1);
    assert.equal(result.memberConsensus, 'EXACT_OUTCOME_PALACE_VECTORS_AND_SEMANTIC_ROWS');
  }
});
test('rejects differences even when aggregate clean and tier counts match; rejects missing members and canonical drift', () => {
  for (const mutate of [
    (f, i) => { f.measured.outcomeBytes[i * 14] = 1; },
    (f, i) => { f.measured.palaceIndexBytes[i * 14] = 1; },
    (f, i) => { f.measured.perChartRows[i].thanCuFunctionId = 'tai_bach'; },
    (f, i) => { f.measured.perChartRows[i].tier1Bitmask = 2; }
  ]) {
    const f = fixture();
    const i = f.rows.findIndex(r => r.input.hour === 4);
    mutate(f, i);
    assert.throws(() => summarizeTetReportingGroups(f.rows, f.assignments, f.measured, f.expected), /member disagreement/);
  }
  const f = fixture(true);
  assert.throws(() => summarizeTetReportingGroups(f.rows, f.assignments, f.measured, { reportingGroups: 52, canonicalKeys: 52 }));
  const i = f.rows.findIndex(r => r.input.hour === 4);
  const without = items => [...items.slice(0, i), ...items.slice(i + 1)];
  f.rows = without(f.rows);
  f.measured.perChartRows = without(f.measured.perChartRows);
  for (const k of ['outcomeBytes', 'palaceIndexBytes']) {
    f.measured[k] = new Uint8Array([...f.measured[k].slice(0, i * 14), ...f.measured[k].slice((i + 1) * 14)]);
  }
  assert.throws(() => summarizeTetReportingGroups(f.rows, f.assignments, f.measured, f.expected), /member count mismatch/);
});
