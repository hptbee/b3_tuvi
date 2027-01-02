#!/usr/bin/env node
// Bounded Phase15 nonholdout diagnostic. The accepted worker and runtime evaluate
// exact synthetic Tết primary and adjacent controls once; only aggregate metrics
// leave process memory. Repository/source/release/authority bytes are read-only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { buildTet2027Inputs } from './phase10Tet2027Cohort.mjs';
import { natalFactGroupKeyOf } from './phase8Corpus.mjs';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { assertPhase15WorkerReady, reduceTetMajorCoverage } from './phase15TetCoverageReducer.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const priorCells = new Set('thai_duong|tai_bach thai_duong|no_boc cu_mon|thien_di tham_lang|tai_bach tham_lang|phu_the that_sat|tu_tuc thien_luong|tai_bach vu_khuc|tat_ach tham_lang|huynh_de thien_dong|tai_bach that_sat|menh tham_lang|tu_tuc pha_quan|tai_bach tham_lang|dien_trach tu_vi|huynh_de thien_phu|huynh_de thien_phu|quan_loc tu_vi|quan_loc thien_dong|phu_the thien_tuong|tai_bach that_sat|tai_bach thien_co|tai_bach cu_mon|tai_bach'.split(' '));
const HIST = 'docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-tet2027-final.v1.json';
const ARTIFACT = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const LEDGER = 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
const read = rel => fs.readFileSync(new URL(rel, new URL('../../', import.meta.url)), 'utf8');
const lfSha = rel => createHash('sha256').update(read(rel).replace(/\r\n/g, '\n')).digest('hex');
function readArg(name) {
  const prefix = `--${name}=`;
  const values = process.argv.slice(2).filter(x => x.startsWith(prefix));
  assert.equal(values.length, 1, `exactly one ${prefix} required`);
  return values[0].slice(prefix.length);
}
function next(worker, type) {
  return new Promise((resolve, reject) => {
    const clean = () => {
      worker.off('message', onMessage); worker.off('error', onError); worker.off('exit', onExit);
    };
    const onMessage = m => { if (m?.type === type) { clean(); resolve(m); } };
    const onError = err => { clean(); reject(err); };
    const onExit = code => { clean(); reject(new Error(`worker exited before ${type} (code ${code})`)); };
    worker.on('message', onMessage); worker.once('error', onError); worker.once('exit', onExit);
  });
}
const expectedHead = readArg('expected-head');
assert.match(expectedHead, /^[a-f0-9]{40}$/);
const expectedReleased = Number(readArg('expected-released'));
const expectedKeys = Number(readArg('expected-active-decisions'));
assert.ok(Number.isInteger(expectedReleased) && expectedReleased > 0);
assert.ok(Number.isInteger(expectedKeys) && expectedKeys > 0);
assert.equal(process.argv.slice(2).length, 3, 'unexpected CLI options');
function snapshot() {
  const git = args => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
  const head = git(['rev-parse', 'HEAD']);
  assert.equal(head, expectedHead, 'exact checkout head mismatch');
  // Reject every non-ignored untracked path, including a new local script or
  // loader input. Results/logs must go outside the worktree.
  assert.equal(git(['status', '--porcelain', '--untracked-files=all']), '',
    'measurement requires clean tracked and non-ignored untracked state');
  return {
    head, tree: git(['rev-parse', 'HEAD^{tree}']),
    artifactSha256Lf: lfSha(ARTIFACT), ledgerSha256Lf: lfSha(LEDGER),
    historicalTetSha256Lf: lfSha(HIST),
    workerSha256Lf: lfSha('scripts/evaluation/phase13EvalWorker.mjs'),
    reducerSha256Lf: lfSha('scripts/evaluation/phase15TetCoverageReducer.mjs'),
    cliSha256Lf: lfSha('scripts/evaluation/phase15TetCoverage.mjs'),
  };
}
const start = snapshot();
const recorded = JSON.parse(read(HIST));
assert.equal(recorded.schema, 'b3.phase13l-tet2027-final/1');
const historicalEmptyKeys = new Set(recorded.tet624.distinctGroups338.historical15EmptyDetails.map(x => x.groupKey));
assert.equal(historicalEmptyKeys.size, 15, 'historical reporting cohort changed');
const rows = buildTet2027Inputs({ includeControls: true });
assert.equal(rows.length, 720);
const primary = rows.filter(x => !x.isControl), controls = rows.filter(x => x.isControl);
assert.equal(primary.length, 624); assert.equal(controls.length, 96);
const worker = new Worker(new URL('./phase13EvalWorker.mjs', import.meta.url), { execArgv: [] });
try {
  const ready = await next(worker, 'ready');
  assertPhase15WorkerReady(ready, { expectedReleased, expectedKeys });
  const results = [];
  for (const [label, entries] of [['priority', primary], ['controls', controls]]) {
    const pending = next(worker, 'shard_result');
    worker.postMessage({ type: 'eval_shard', taskId: label, entries, includeBitmasks: true, includePerChartRows: true });
    const m = await pending;
    assert.equal(m.ok, true, m.error || 'worker failed');
    assert.equal(m.result.taskId, label);
    // Cast normalization is reused only to join reporting keys to worker rows,
    // not to rerun previous interpretation/serving. No raw inputs are emitted.
    const memberKeys = entries.map(row => {
      const cast = normalizedChartCastOf({ name: '', ...row.input });
      assert.equal(cast?.chart?.ok, true, 'invalid permitted cohort member');
      const canonicalKey = natalFactGroupKeyOf(cast);
      return { canonicalKey, reportingKey: `${canonicalKey}|lateTy:${row.input.hour === 23 ? 1 : 0}`,
        sex: row.input.gender === -1 ? 'female' : 'male' };
    });
    const out = reduceTetMajorCoverage({ label, memberKeys, workerResult: m.result, priorCells, historicalEmptyKeys });
    if (label === 'priority') {
      assert.equal(out.groups.reporting, 338); assert.equal(out.groups.canonical, 312);
      assert.equal(out.groups.hist15Seen, 15); assert.equal(out.gender.female.inputs, 312); assert.equal(out.gender.male.inputs, 312);
    } else {
      assert.equal(out.groups.reporting, 52); assert.equal(out.groups.canonical, 48);
      assert.equal(out.groups.hist15Seen, 0); assert.equal(out.gender.female.inputs, 48); assert.equal(out.gender.male.inputs, 48);
    }
    out.vectorDigests.orderedSyntheticInputSha256 = createHash('sha256')
      .update(JSON.stringify(entries.map(row => row.input))).digest('hex');
    results.push(out);
  }
  // Do not claim a known snapshot if HEAD, source state, release bytes
  // or the historical reference changed while the worker was active.
  const end = snapshot();
  assert.deepEqual(end, start, 'measurement snapshot changed during run');
  const report = { schema: 'b3.phase15-tet-coverage-diagnostic/1', head: start.head, tree: start.tree,
    provenance: { releasedCount: ready.releasedCount, activeDecisions: ready.activeDecisions,
      warmSucceeded: ready.warmSucceeded, readinessStatus: ready.readinessStatus, bootDiagnostics: ready.bootDiagnostics,
      artifactSha256Lf: start.artifactSha256Lf, ledgerSha256Lf: start.ledgerSha256Lf,
      historicalTetSha256Lf: start.historicalTetSha256Lf, historicalTetDigest: recorded.deterministicDigest,
      workerSha256Lf: start.workerSha256Lf, reducerSha256Lf: start.reducerSha256Lf, cliSha256Lf: start.cliSha256Lf,
      snapshotStartEndIdentical: true, cleanTrackedAndNonIgnoredUntrackedAtBothEnds: true },
    scope: 'TET2027_NONHOLDOUT_ONLY', results };
  console.log(JSON.stringify(report, null, 2));
} finally {
  await worker.terminate();
}
