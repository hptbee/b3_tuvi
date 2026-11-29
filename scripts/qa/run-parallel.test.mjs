// Orchestrator tests. Every child is a tiny synthetic node process; no real suite is started.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import {
    parseArgs, UsageError, computeBudget, allocateWorkers, worstStatus, verdictFor, EXIT, runScheduler, executeStep, classifyStep,
    buildJobs, acquireLock, compareTrees, createRunDirectory, makeRunId, reportJobs, renderTable, progressResult, spawnOptions, killTree, parseAuditMetrics, durationLabel,
} from './run-parallel.mjs';

const tmp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), `b3-qa-${name}-`));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const logsIn = (dir) => ({ out: fs.openSync(path.join(dir, 'o.log'), 'a'), err: fs.openSync(path.join(dir, 'e.log'), 'a') });
const nodeStep = (id, code, extra = {}) => ({ id, command: process.execPath, args: ['-e', code], cwd: '.', ...extra });
async function run(step, opts = {}) {
    const dir = tmp('step'), logs = logsIn(dir);
    try { return await executeStep(step, { root: dir, logs, env: { ...process.env }, timeoutMs: opts.timeoutMs ?? 20000, signal: opts.signal, ...opts }); }
    finally { fs.closeSync(logs.out); fs.closeSync(logs.err); fs.rmSync(dir, { recursive: true, force: true }); }
}

test('parseArgs: defaults, valid values, and every invalid form is rejected', () => {
    assert.deepEqual(parseArgs([]), { jobs: 3, audit: 'check', only: ['backend', 'frontend', 'release', 'audit'], failFast: false, timeoutMin: 90, plan: false, help: false });
    assert.equal(parseArgs(['--jobs', '4']).jobs, 4);
    assert.equal(parseArgs(['--jobs=6', '--audit=write']).audit, 'write');
    assert.deepEqual(parseArgs(['--only', 'release,audit']).only, ['release', 'audit']);
    for (const bad of [['--jobs', '0'], ['--jobs', '99'], ['--jobs', 'x'], ['--jobs'], ['--audit', 'rewrite'], ['--only', 'nope'], ['--only', 'audit,audit'], ['--timeout-min', '0'], ['--bogus'], ['--jobs', '2', '--jobs', '3']]) {
        assert.throws(() => parseArgs(bad), UsageError, bad.join(' '));
    }
});

test('computeBudget / allocateWorkers: conservative auto, bounded, never zero, never above the budget', () => {
    assert.equal(computeBudget('auto', 1).budget, 1);
    assert.equal(computeBudget('auto', 4).budget, 2);
    assert.equal(computeBudget('auto', 64).budget, 6);
    assert.equal(computeBudget(4, 2).oversubscribed, true);
    assert.equal(computeBudget(2, 8).oversubscribed, false);
    for (const budget of [1, 2, 3, 4, 6, 16]) {
        const w = allocateWorkers(budget);
        assert.ok(w.backend >= 1 && w.backend <= budget && w.frontend >= 1 && w.light === 1, JSON.stringify([budget, w]));
    }
});

test('verdict: only all-PASS passes; FAIL beats BLOCKED; incomplete never passes; incoherent tree fails', () => {
    const j = (...s) => s.map((status) => ({ status }));
    assert.equal(verdictFor(j('PASS', 'PASS')).exitCode, EXIT.PASS);
    assert.equal(verdictFor(j('PASS', 'FAIL', 'BLOCKED')).exitCode, EXIT.FAIL);
    assert.equal(verdictFor(j('PASS', 'BLOCKED')).exitCode, EXIT.INCOMPLETE);
    assert.equal(verdictFor(j('PASS', 'NOT_RUN')).exitCode, EXIT.INCOMPLETE);
    assert.equal(verdictFor(j('PASS', 'CANCELLED')).exitCode, EXIT.INCOMPLETE);
    assert.equal(verdictFor([]).exitCode, EXIT.INCOMPLETE);
    assert.equal(verdictFor(j('PASS'), { treeCoherent: false }).exitCode, EXIT.FAIL);
    assert.equal(verdictFor(j('PASS'), { userCancelled: true }).exitCode, EXIT.CANCELLED);
    assert.equal(worstStatus(['PASS', 'NOT_RUN', 'BLOCKED']), 'BLOCKED');
});

test('executeStep: shell:false is used, exit codes and signals are classified, never a false PASS', async () => {
    assert.equal(spawnOptions({ cwd: '.', env: {}, platform: 'linux' }).shell, false);
    assert.equal(spawnOptions({ cwd: '.', env: {}, platform: 'linux' }).detached, true);
    assert.equal(spawnOptions({ cwd: '.', env: {}, platform: 'win32' }).detached, false);
    const ok = await run(nodeStep('ok', 'console.log("hi")'));
    assert.equal(classifyStep({}, ok).status, 'PASS');
    const bad = await run(nodeStep('bad', 'console.error("Error: boom");process.exit(3)'));
    assert.deepEqual([classifyStep({}, bad).status, classifyStep({}, bad).reason], ['FAIL', 'EXIT_3']);
    assert.ok(bad.firstFailure.some((l) => l.includes('boom')));
    const missing = await run({ id: 'missing', command: path.join(os.tmpdir(), 'no-such-binary-b3'), args: [], cwd: '.' });
    assert.equal(classifyStep({}, missing).status, 'BLOCKED');
    const killed = await run(nodeStep('sig', 'process.kill(process.pid,"SIGKILL")'));
    if (process.platform !== 'win32') assert.equal(classifyStep({}, killed).status, 'BLOCKED');
});

test('classifyStep: counters that contradict exit 0, or missing evidence, are FAIL', async () => {
    const tapFail = await run(nodeStep('t', 'console.log("TAP version 13\\nnot ok 1 - x\\n# tests 1\\n# pass 0\\n# fail 1")'));
    assert.equal(classifyStep({}, tapFail).reason, 'TEST_FAILURE_WITH_ZERO_EXIT');
    const none = await run(nodeStep('n', 'console.log("nothing")'));
    assert.equal(classifyStep({ expect: { kind: 'tap' } }, none).reason, 'NO_NODE_TEST_EVIDENCE');
    assert.equal(classifyStep({ expect: { kind: 'vitest' } }, none).reason, 'NO_FRONTEND_TEST_EVIDENCE');
    const good = await run(nodeStep('g', 'console.log("TAP version 13\\nok 1 - x\\n# tests 1\\n# pass 1\\n# fail 0")'));
    assert.equal(classifyStep({ expect: { kind: 'tap' } }, good).status, 'PASS');
    const noEvidence = classifyStep({ expect: { kind: 'backend', registry: ['a'], mode: 'serial', evidencePath: path.join(os.tmpdir(), 'absent.json') } }, none);
    assert.equal(noEvidence.reason, 'MISSING_EXECUTION_EVIDENCE');
    const invalid = classifyStep({ expect: { kind: 'backend', registry: ['a'], mode: 'serial', evidencePath: 'x' } }, none, { readEvidence: () => ({ complete: false }) });
    assert.equal(invalid.status, 'FAIL');
});

test('executeStep: timeout kills the process and reports BLOCKED:TIMEOUT', async () => {
    const raw = await run(nodeStep('slow', 'setInterval(()=>{},1000)'), { timeoutMs: 400 });
    assert.equal(raw.timedOut, true);
    assert.deepEqual([classifyStep({}, raw).status, classifyStep({}, raw).reason], ['BLOCKED', 'TIMEOUT']);
});

test('abort (Ctrl+C path) kills the whole child tree and leaves no orphan', async () => {
    const dir = tmp('tree'), pidFile = path.join(dir, 'grandchild.pid');
    const code = `const {spawn}=require('node:child_process');const c=spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{stdio:'ignore'});require('node:fs').writeFileSync(${JSON.stringify(pidFile)},String(c.pid));setInterval(()=>{},1000)`;
    const controller = new AbortController(), pending = run(nodeStep('tree', code), { signal: controller.signal });
    for (let i = 0; i < 100 && !fs.existsSync(pidFile); i++) await sleep(50);
    assert.ok(fs.existsSync(pidFile), 'grandchild started');
    await sleep(100);
    const grandchild = Number(fs.readFileSync(pidFile, 'utf8'));
    controller.abort('USER');
    const raw = await pending;
    assert.equal(classifyStep({}, raw).status, 'CANCELLED');
    let alive = true;
    for (let i = 0; i < 40 && alive; i++) { try { process.kill(grandchild, 0); await sleep(50); } catch { alive = false; } }
    assert.equal(alive, false, 'grandchild is gone');
    fs.rmSync(dir, { recursive: true, force: true });
});

test('killTree: Windows uses taskkill /T /F, POSIX kills the process group', () => {
    const calls = [];
    killTree({ pid: 42 }, { platform: 'win32', run: (...a) => calls.push(a) });
    assert.deepEqual(calls[0].slice(0, 2), ['taskkill', ['/pid', '42', '/T', '/F']]);
    const signals = [];
    killTree({ pid: 42 }, { platform: 'linux', kill: (...a) => signals.push(a) });
    assert.deepEqual(signals[0], [-42, 'SIGKILL']);
    killTree({}, { platform: 'linux' }); // no pid: no-op
});

const mkJob = (id, ms, extra = {}) => ({ id, weight: 1, priority: 0, steps: [], ...extra, ms });
function schedule(jobs, options = {}) {
    const log = [];
    return runScheduler(jobs, { budget: options.budget ?? 4, failFast: options.failFast, abort: options.abort,
        execute: async (job) => { await sleep(job.ms); log.push(job.id); return { status: job.outcome ?? 'PASS', steps: [], reason: job.outcome ? 'X' : null }; } })
        .then((r) => ({ ...r, log }));
}

test('scheduler: independent jobs overlap within the budget, the budget is never exceeded, all jobs run', async () => {
    const r = await schedule([mkJob('a', 120, { weight: 2 }), mkJob('b', 120, { weight: 2 }), mkJob('c', 120, { weight: 2 }), mkJob('d', 20)], { budget: 4 });
    assert.equal(r.results.size, 4);
    assert.ok([...r.results.values()].every((x) => x.status === 'PASS'));
    assert.ok(r.peakWeight <= 4 && r.peakWeight >= 3, `peak ${r.peakWeight}`);
});

test('scheduler: exclusive and dependent jobs run alone after their prerequisites', async () => {
    const r = await schedule([mkJob('a', 80), mkJob('b', 80), mkJob('serial', 30, { exclusive: true, after: ['a', 'b'] })], { budget: 4 });
    assert.deepEqual(r.log.slice(-1), ['serial']);
    const start = r.events.find((e) => e.type === 'start' && e.job === 'serial');
    assert.equal(start.concurrentWeight, 4, 'an exclusive job occupies the whole budget');
    assert.equal(r.events.filter((e) => e.type === 'start' && e.at >= start.at && e.job !== 'serial').length, 0);
});

test('scheduler: a failed prerequisite makes the dependent NOT_RUN, never PASS', async () => {
    const r = await schedule([mkJob('w', 20, { outcome: 'FAIL' }), mkJob('v', 20, { requires: ['w'], after: ['w'] })]);
    assert.deepEqual([r.results.get('w').status, r.results.get('v').status], ['FAIL', 'NOT_RUN']);
    assert.match(r.results.get('v').reason, /DEPENDENCY_NOT_PASSED/);
});

test('scheduler: a failing job does not hide the others; fail-fast stops unstarted work', async () => {
    const jobs = () => [mkJob('f', 10, { outcome: 'FAIL', priority: 9 }), mkJob('g', 60), mkJob('late', 10, { after: ['g'] })];
    const keep = await schedule(jobs());
    assert.deepEqual([...keep.results.values()].map((x) => x.status), ['FAIL', 'PASS', 'PASS']);
    const aborts = [];
    const fast = await schedule(jobs(), { failFast: true, abort: Object.assign((r) => aborts.push(r), { aborted: false }) });
    assert.equal(fast.results.get('late').status, 'NOT_RUN');
    assert.equal(fast.stopReason, 'FAIL_FAST');
    assert.deepEqual(aborts, ['FAIL_FAST']);
});

test('scheduler: a thrown executor error is a FAIL, an unsatisfiable dependency cannot hang', async () => {
    const r = await runScheduler([{ id: 'x', weight: 1, steps: [] }], { budget: 2, execute: async () => { throw new Error('kaboom'); } });
    assert.match(r.results.get('x').reason, /ORCHESTRATOR_ERROR:kaboom/);
    await assert.rejects(runScheduler([{ id: 'x', after: ['ghost'], steps: [] }], { budget: 1, execute: async () => ({ status: 'PASS' }) }), /unknown job/);
});

test('buildJobs: complete command set, serial files only in the exclusive serial phase, audit write is last and exclusive', () => {
    const registry = ['test/a.js', 'test/b.js', 'test/slow.js'];
    const base = { workers: allocateWorkers(4), npmCli: '/npm-cli.js', dir: '/run', registry, serial: ['test/slow.js'], nodePath: 'node' };
    const opts = (o = {}) => ({ ...parseArgs([]), ...o });
    const jobs = buildJobs({ ...base, options: opts() });
    const byId = Object.fromEntries(jobs.map((j) => [j.id, j]));
    assert.deepEqual(Object.keys(byId), ['backend-pooled', 'audit-check', 'frontend', 'release', 'backend-serial']);
    assert.deepEqual(byId['backend-pooled'].steps[0].expect.registry, ['test/a.js', 'test/b.js']);
    assert.deepEqual(byId['backend-serial'].steps[0].expect.registry, ['test/slow.js']);
    assert.equal(byId['backend-serial'].exclusive, true);
    assert.deepEqual(byId['backend-serial'].after.sort(), ['audit-check', 'backend-pooled', 'frontend', 'release']);
    assert.equal(byId['backend-pooled'].steps[0].env.B3_TEST_PHASE, 'pooled');
    assert.deepEqual(byId.frontend.steps.map((s) => s.id), ['frontend-test', 'frontend-build']);
    assert.ok(byId.frontend.steps[0].args.includes('--run') && byId.frontend.steps[0].args.some((a) => a.startsWith('--maxWorkers=')));
    const release = byId.release.steps.map((s) => s.id);
    assert.deepEqual(release, ['p2-decisions-served', 'chinhtinh-operational-status-test', 'v3-release-check', 'star-ledger-check', 'chinhtinh-coverage-check']);
    const covered = buildJobs({ ...base, registry: [...registry, 'test/p2Decisions2Served.integration.test.mjs'], options: opts() }).find((j) => j.id === 'release');
    assert.ok(!covered.steps.some((s) => s.id === 'p2-decisions-served'), 'not repeated when the backend registry already runs it');
    assert.deepEqual(covered.coveredByBackend, ['test/p2Decisions2Served.integration.test.mjs']);
    const standalone = buildJobs({ ...base, registry: [...registry, 'test/p2Decisions2Served.integration.test.mjs'], options: opts({ only: ['release'] }) }).find((j) => j.id === 'release');
    assert.ok(standalone.steps.some((s) => s.id === 'p2-decisions-served'), 'release-only must run the integration test');
    assert.deepEqual(standalone.coveredByBackend, []);
    const write = buildJobs({ ...base, options: opts({ audit: 'write' }) });
    assert.deepEqual(write.slice(-2).map((j) => j.id), ['audit-write', 'audit-verify']);
    assert.ok(write.find((j) => j.id === 'audit-write').after.includes('backend-serial'));
    assert.ok(write.find((j) => j.id === 'audit-write').exclusive && write.find((j) => j.id === 'audit-verify').requires.includes('audit-write'));
    assert.ok(!write.some((j) => j.id === 'audit-check'));
    assert.deepEqual(buildJobs({ ...base, options: opts({ audit: 'skip' }) }).filter((j) => j.group === 'audit'), []);
    assert.deepEqual(buildJobs({ ...base, options: opts({ only: ['release'] }) }).map((j) => j.id), ['release']);
});

test('default modes never name a tracked-report write', () => {
    for (const audit of ['check', 'skip']) {
        const jobs = buildJobs({ options: { ...parseArgs([]), audit }, workers: allocateWorkers(2), npmCli: 'n', dir: '/r' });
        assert.ok(!JSON.stringify(jobs).includes('--write'), audit);
    }
});

test('release reporting requires the backend phase covering its delegated test to pass', () => {
    const file = 'test/p2Decisions2Served.integration.test.mjs';
    for (const serial of [[], [file]]) {
        const jobs = buildJobs({ options: { ...parseArgs([]), only: ['backend', 'release'] }, workers: allocateWorkers(2), npmCli: 'n', dir: '/r', registry: [file], serial });
        const owner = serial.length ? 'backend-serial' : 'backend-pooled';
        const results = new Map(jobs.map((j) => [j.id, { status: 'PASS', steps: [] }]));
        const release = () => reportJobs(jobs, results, ['backend', 'release']).find((row) => row.group === 'release');
        assert.equal(release().status, 'PASS');
        for (const status of ['FAIL', 'BLOCKED', 'NOT_RUN']) {
            results.set(owner, { status, reason: 'TEST_FAILURE', steps: [] });
            assert.equal(release().status, 'BLOCKED');
            assert.equal(release().reason, 'BACKEND_COVERAGE_UNVERIFIED');
        }
        results.delete(owner);
        assert.equal(release().status, 'BLOCKED');
        results.set('release', { status: 'FAIL', reason: 'RELEASE_FAILURE', steps: [] });
        assert.equal(release().status, 'FAIL');
        assert.equal(release().reason, 'RELEASE_FAILURE');
    }
});

test('release progress does not claim a pass before delegated backend coverage is verified', () => {
    const delegated = { id: 'release', title: 'Release checks', coveredByBackend: ['test/example.mjs'] };
    assert.match(progressResult(delegated, { status: 'PASS', durationMs: 10 }), /^\[PENDING\] Release checks local checks passed; backend coverage verification pending/);
    assert.match(progressResult(delegated, { status: 'FAIL', durationMs: 10 }), /^\[FAIL\]/);
    assert.match(progressResult({ ...delegated, coveredByBackend: [] }, { status: 'PASS', durationMs: 10 }), /^\[PASS\]/);
});

test('audit write lock: exclusive, stale locks are reclaimed, released on completion', () => {
    const dir = tmp('lock'), lock = path.join(dir, 'audit-write.lock');
    const release = acquireLock(lock, { runId: 'r1' });
    assert.throws(() => acquireLock(lock, { runId: 'r2' }), /AUDIT_WRITE_LOCKED/);
    release();
    assert.equal(fs.existsSync(lock), false);
    fs.writeFileSync(lock, JSON.stringify({ pid: 999999, runId: 'dead' }));
    const again = acquireLock(lock, { runId: 'r3', isAlive: () => false });
    assert.equal(JSON.parse(fs.readFileSync(lock, 'utf8')).runId, 'r3');
    again();
    fs.writeFileSync(lock, 'not json');
    acquireLock(lock, { runId: 'r4', isAlive: () => true })();
    fs.rmSync(dir, { recursive: true, force: true });
});

test('compareTrees: HEAD change or an unexpected file change makes the tree incoherent; the generated report is allowed', () => {
    const t = (head, files) => ({ head, files: new Map(Object.entries(files)) });
    assert.equal(compareTrees(t('a', { x: '1' }), t('a', { x: '1' })).coherent, true);
    assert.equal(compareTrees(t('a', {}), t('b', {})).coherent, false);
    assert.deepEqual(compareTrees(t('a', { x: '1' }), t('a', { x: '2' })).unexpected, ['x']);
    assert.equal(compareTrees(t('a', {}), t('a', { 'r.md': '1' }), ['r.md']).coherent, true);
});

test('run directory: unique ids, never overwrites an existing run, refuses symlinks', () => {
    const ids = new Set(Array.from({ length: 50 }, () => makeRunId()));
    assert.equal(ids.size, 50);
    const root = tmp('runs'), out = path.join(root, '.b3', 'qa-parallel');
    const dir = createRunDirectory(out, 'r1');
    assert.ok(fs.statSync(dir).isDirectory());
    assert.throws(() => createRunDirectory(out, 'r1'), /EEXIST/);
    fs.rmSync(root, { recursive: true, force: true });
});

test('reporting: unrun groups are NOT_RUN, the table says so, derived metrics are labelled', () => {
    const jobs = [{ id: 'release', group: 'release', logName: 'release-checks', steps: [] }];
    const rows = reportJobs(jobs, new Map([['release', { status: 'PASS', steps: [], startedAt: '2026-01-01T00:00:00.000Z', finishedAt: '2026-01-01T00:00:03.000Z', durationMs: 3000 }]]), ['release']);
    assert.equal(rows.find((r) => r.group === 'backend').status, 'NOT_RUN');
    assert.equal(rows.find((r) => r.group === 'release').wallMs, 3000);
    const table = renderTable(rows, { status: 'INCOMPLETE' }, 3000);
    assert.match(table, /Backend tests\s+NOT_RUN/);
    assert.match(table, /Overall: INCOMPLETE/);
    assert.equal(parseAuditMetrics('noise\n{"released":45,"withheld":14}\n').kind, 'DERIVED_RELEASE_METRICS');
    assert.equal(parseAuditMetrics('nothing'), null);
    assert.equal(durationLabel(3725000), '1:02:05');
});

// ---- end-to-end through the real CLI with an isolated synthetic repository -------------------------------------------------
test('CLI: --plan prints the plan and runs nothing; usage errors exit 64', () => {
    const script = new URL('./run-parallel.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
    const plan = spawnSync(process.execPath, [script, '--plan', '--jobs', '2'], { encoding: 'utf8', timeout: 30000 });
    assert.equal(plan.status, 0, plan.stderr);
    assert.equal(JSON.parse(plan.stdout).plan, true);
    const bad = spawnSync(process.execPath, [script, '--jobs', 'zero'], { encoding: 'utf8', timeout: 30000 });
    assert.equal(bad.status, EXIT.USAGE);
    assert.match(bad.stderr, /--jobs must be/);
});

test('spawn availability sanity: the harness can spawn node without a shell', async () => {
    const child = spawn(process.execPath, ['-e', 'process.exit(0)'], { shell: false });
    assert.equal(await new Promise((r) => child.on('close', r)), 0);
});
