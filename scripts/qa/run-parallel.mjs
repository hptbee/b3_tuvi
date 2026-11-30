#!/usr/bin/env node
// Parallel QA orchestrator (local execution optimization only). It starts the independent QA groups concurrently under one
// worker budget, keeps one log pair per group, and reports an honest verdict. It never edits release decisions, approvals or
// tracked reports (the audit report is rewritten only with an explicit `--audit write`, after every other job has finished).
//
//   node scripts/qa/run-parallel.mjs [--jobs N|auto] (default 3) [--audit check|skip|write] [--only backend,frontend,release,audit]
//                                    [--fail-fast] [--timeout-min N] [--plan]
//
// Groups: backend (the complete registered suite via backend/scripts/runTests.mjs, using its TEST_JOBS pool and per-file execution
// evidence), frontend (vitest + vite build), release (release/ledger/coverage consistency checks), audit (release audit check).
// The wall-clock-sensitive backend files (serialTests) are never run beside other jobs: the backend suite is split with the runner's
// B3_TEST_PHASE hook into a `pooled` phase (concurrent with the other jobs) and a `serial` phase (alone, after them).
// Exit codes: 0 PASS, 1 FAIL, 2 INCOMPLETE (BLOCKED or NOT_RUN, never counted as PASS), 64 usage error, 130 cancelled.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { StringDecoder } from 'node:string_decoder';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findNpmCli, observeOutput } from '../verification/local-gate.mjs';
import { unitTests, integrationTests, serialTests, filesForPhase } from '../../backend/scripts/runTests.mjs';
import { readExecutionEvidence, validateExecutionEvidence } from '../../backend/scripts/testExecutionEvidence.mjs';
import { REPORT_PATH } from './audit-released.mjs';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const SCHEMA = 'b3.qa-parallel/1';
export const EXIT = Object.freeze({ PASS: 0, FAIL: 1, INCOMPLETE: 2, USAGE: 64, CANCELLED: 130 });
export const GROUPS = Object.freeze(['backend', 'frontend', 'release', 'audit']);
export const AUDIT_MODES = Object.freeze(['check', 'skip', 'write']);
export const DEFAULT_JOBS = 3; // default worker budget; `--jobs auto` is CPU-derived
export const OUTPUT_DIR = '.b3/qa-parallel';
const REGISTRY_TEST_IN_RELEASE = 'test/p2Decisions2Served.integration.test.mjs';
// Worst first: the job status is the worst of its step statuses.
const SEVERITY = ['FAIL', 'BLOCKED', 'CANCELLED', 'NOT_RUN', 'PASS'];
const sha = (value) => createHash('sha256').update(value).digest('hex');

export class UsageError extends Error {}

// ---------------------------------------------------------------- options and CPU budget
export function parseArgs(argv) {
    const options = { jobs: DEFAULT_JOBS, audit: 'check', only: [...GROUPS], failFast: false, timeoutMin: 90, plan: false, help: false };
    const seen = new Set();
    for (let i = 0; i < argv.length; i++) {
        const raw = argv[i];
        const eq = raw.startsWith('--') ? raw.indexOf('=') : -1;
        const key = eq > 0 ? raw.slice(0, eq) : raw;
        const inline = eq > 0 ? raw.slice(eq + 1) : undefined;
        if (seen.has(key)) throw new UsageError(`Duplicate option ${key}`);
        seen.add(key);
        const value = () => {
            const v = inline ?? argv[++i];
            if (v === undefined || v === '' || v.startsWith('--')) throw new UsageError(`Missing value for ${key}`);
            return v;
        };
        if (key === '--jobs') {
            const v = value();
            if (v !== 'auto' && !(/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 16)) throw new UsageError(`--jobs must be auto or an integer from 1 to 16 (got ${v})`);
            options.jobs = v === 'auto' ? 'auto' : Number(v);
        } else if (key === '--audit') {
            const v = value();
            if (!AUDIT_MODES.includes(v)) throw new UsageError(`--audit must be one of ${AUDIT_MODES.join(', ')} (got ${v})`);
            options.audit = v;
        } else if (key === '--only') {
            const list = value().split(',');
            if (list.some((g) => !GROUPS.includes(g)) || new Set(list).size !== list.length) throw new UsageError(`--only takes a comma list of ${GROUPS.join(', ')}`);
            options.only = list;
        } else if (key === '--timeout-min') {
            const v = value();
            if (!/^\d+$/.test(v) || Number(v) < 1 || Number(v) > 720) throw new UsageError(`--timeout-min must be an integer from 1 to 720 (got ${v})`);
            options.timeoutMin = Number(v);
        } else if (key === '--fail-fast') options.failFast = true;
        else if (key === '--plan') options.plan = true;
        else if (key === '--help' || key === '-h') options.help = true;
        else throw new UsageError(`Unknown option ${raw}`);
    }
    return options;
}

/** Total worker budget shared by every job. `auto` is half the logical CPUs, at most 6 (conservative: tests also use disk, ports and git). */
export function computeBudget(requested = 'auto', cpus = os.availableParallelism()) {
    const logical = Number.isInteger(cpus) && cpus >= 1 ? cpus : 1;
    if (requested === 'auto') return { cpus: logical, requested: 'auto', budget: Math.max(1, Math.min(6, Math.floor(logical / 2))), oversubscribed: false };
    if (!Number.isInteger(requested) || requested < 1 || requested > 16) throw new UsageError(`Invalid job budget ${requested}`);
    return { cpus: logical, requested, budget: requested, oversubscribed: requested > logical };
}

/** How the budget is spent: the backend pool gets about half, vitest at most two workers (jsdom hosts time out when starved). */
export function allocateWorkers(budget) {
    return { backend: Math.max(1, Math.round(budget / 2)), frontend: budget >= 4 ? 2 : 1, light: 1 };
}

export function durationLabel(ms) {
    const total = Math.max(0, Math.round(ms / 1000)), h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
    const two = (n) => String(n).padStart(2, '0');
    return h ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
}

// ---------------------------------------------------------------- verdict
export function worstStatus(statuses) {
    for (const status of SEVERITY) if (statuses.includes(status)) return status;
    return 'NOT_RUN';
}
/** Overall verdict over report jobs. Only all-PASS is PASS; BLOCKED / NOT_RUN / CANCELLED are never counted as PASS. */
export function verdictFor(reportJobs, { userCancelled = false, treeCoherent = true } = {}) {
    if (userCancelled) return { status: 'CANCELLED', exitCode: EXIT.CANCELLED };
    const statuses = reportJobs.map((j) => j.status);
    if (statuses.includes('FAIL') || !treeCoherent) return { status: 'FAIL', exitCode: EXIT.FAIL };
    if (statuses.every((s) => s === 'PASS') && statuses.length > 0) return { status: 'PASS', exitCode: EXIT.PASS };
    return { status: 'INCOMPLETE', exitCode: EXIT.INCOMPLETE };
}

// ---------------------------------------------------------------- process control
const liveChildren = new Set();
/** Kill a child and everything it started. Windows: taskkill /T. POSIX: the child leads its own process group (detached). */
export function killTree(child, { platform = process.platform, run = execFileSync, kill = process.kill } = {}) {
    if (!child?.pid) return;
    try {
        if (platform === 'win32') run('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
        else kill(-child.pid, 'SIGKILL');
    } catch {
        try { child.kill('SIGKILL'); } catch { /* already gone */ }
    }
}
process.on('exit', () => { for (const child of liveChildren) killTree(child); });

export function spawnOptions({ cwd, env, platform = process.platform }) {
    return { cwd, env, shell: false, windowsHide: true, detached: platform !== 'win32', stdio: ['ignore', 'pipe', 'pipe'] };
}
function stepEnvironment(extra = {}, parent = process.env) {
    const env = { ...parent, ...extra, NO_COLOR: '1' };
    const pathKey = Object.keys(env).find((k) => k.toLowerCase() === 'path') ?? 'PATH';
    env[pathKey] = path.dirname(process.execPath) + path.delimiter + (env[pathKey] ?? '');
    return env;
}

const FAILURE_LINE = /^(?:\s*(?:not ok|FAIL |FAIL$|AssertionError|Error:|TypeError:|RangeError:|Test failed:|✗|×|Command failed)|.*\bERR_[A-Z_]+\b)/;
/** Runs one command with no shell. Output goes to the job logs and to counters; nothing is printed to the terminal. */
export async function executeStep(step, { root, logs, env, timeoutMs, signal, spawnImpl = spawn, platform = process.platform }) {
    const started = Date.now(), observer = observeOutput(), decoder = new StringDecoder('utf8'), failure = [];
    let pending = '', tail = '', timedOut = false, spawnError = null, aborted = false, bytes = 0;
    const note = (line) => { if (failure.length < 12 && FAILURE_LINE.test(line)) failure.push(line.trim().slice(0, 220)); };
    const feed = (chunk) => {
        pending += decoder.write(chunk);
        const lines = pending.split(/\r?\n/);
        pending = lines.pop();
        if (pending.length > 65536) pending = pending.slice(-65536);
        for (const line of lines) { observer.line(line); note(line.replace(/\x1b\[[0-9;]*m/g, '')); }
    };
    fs.writeSync(logs.out, `=== ${step.id}: ${[step.command, ...step.args].join(' ')}\n`);
    fs.writeSync(logs.err, `=== ${step.id}\n`);
    let child;
    const result = await new Promise((resolve) => {
        let settled = false, timer, graceTimer;
        const done = (value) => { if (settled) return; settled = true; clearTimeout(timer); clearTimeout(graceTimer); signal?.removeEventListener('abort', onAbort); if (child) liveChildren.delete(child); resolve(value); };
        const stop = () => { killTree(child, { platform }); graceTimer = setTimeout(() => done({ exitCode: null, signal: 'SIGKILL', closeTimeout: true }), 10000); };
        const onAbort = () => { aborted = true; stop(); };
        try {
            child = spawnImpl(step.command, step.args, spawnOptions({ cwd: path.resolve(root, step.cwd ?? '.'), env, platform }));
        } catch (error) { spawnError = error.message; return done({ exitCode: null, signal: null }); }
        liveChildren.add(child);
        child.stdout.on('data', (chunk) => { bytes += chunk.length; fs.writeSync(logs.out, chunk); feed(chunk); tail = (tail + chunk.toString('utf8')).slice(-8192); });
        child.stderr.on('data', (chunk) => { bytes += chunk.length; fs.writeSync(logs.err, chunk); for (const line of chunk.toString('utf8').split(/\r?\n/)) note(line); tail = (tail + chunk.toString('utf8')).slice(-8192); });
        child.on('error', (error) => { spawnError = error.message; done({ exitCode: null, signal: null }); });
        child.on('close', (exitCode, sig) => done({ exitCode, signal: sig }));
        timer = setTimeout(() => { timedOut = true; stop(); }, timeoutMs);
        if (signal?.aborted) onAbort(); else signal?.addEventListener('abort', onAbort, { once: true });
    });
    observer.line(pending + decoder.end());
    if (!failure.length && result.exitCode !== 0) failure.push(...tail.split(/\r?\n/).filter(Boolean).slice(-6).map((l) => l.slice(0, 220)));
    return { ...result, spawnError, timedOut, aborted, counts: observer.state, firstFailure: failure, startedAt: started, elapsedMs: Date.now() - started, logBytes: bytes, tail };
}

/** One step's status. Exit 0 alone is not enough: counters that contradict it, or missing execution evidence, are FAIL. */
export function classifyStep(step, raw, { readEvidence = readExecutionEvidence } = {}) {
    if (raw.spawnError) return { status: 'BLOCKED', reason: `SPAWN_ERROR:${raw.spawnError}` };
    if (raw.aborted) return { status: 'CANCELLED', reason: 'CANCELLED' };
    if (raw.timedOut) return { status: 'BLOCKED', reason: 'TIMEOUT' };
    if (raw.signal) return { status: 'BLOCKED', reason: `SIGNAL:${raw.signal}` };
    if (raw.exitCode !== 0) return { status: 'FAIL', reason: `EXIT_${raw.exitCode}` };
    const { tap, vitest, files } = raw.counts;
    if (tap.fail > 0 || vitest?.fail > 0 || files.some((f) => f.failed)) return { status: 'FAIL', reason: 'TEST_FAILURE_WITH_ZERO_EXIT' };
    const expect = step.expect ?? {};
    if (expect.kind === 'vitest' && !(vitest?.pass > 0)) return { status: 'FAIL', reason: 'NO_FRONTEND_TEST_EVIDENCE' };
    if (expect.kind === 'tap' && !(tap.tests > 0 && tap.pass > 0)) return { status: 'FAIL', reason: 'NO_NODE_TEST_EVIDENCE' };
    if (expect.kind === 'backend') {
        let report;
        try { report = readEvidence(expect.evidencePath); } catch { return { status: 'FAIL', reason: 'MISSING_EXECUTION_EVIDENCE' }; }
        const verdict = validateExecutionEvidence(report, expect.registry, expect.mode);
        if (!verdict.valid) return { status: 'FAIL', reason: verdict.reason };
        return { status: 'PASS', reason: null, evidence: { kind: 'EXECUTED', files: verdict.executions, phase: expect.phase, completion: 'EXACT_PHASE_INVENTORY_AND_PER_FILE_SUCCESS' } };
    }
    return { status: 'PASS', reason: null };
}

// ---------------------------------------------------------------- jobs
const BACKEND_PACKAGES = ['ajv', 'cors', 'dotenv', 'express'].map((p) => `backend/node_modules/${p}/package.json`);
const FRONTEND_PACKAGES = ['react', 'react-dom', 'react-router-dom', 'vitest', 'jsdom', 'vite', '@vitejs/plugin-react'].map((p) => `frontend/node_modules/${p}/package.json`);

/** The fixed job catalog for one run. Every command is spelled out; nothing is read from the environment or the network. */
export function buildJobs({ options, workers, npmCli, dir, registry = [...unitTests, ...integrationTests], serial = serialTests, nodePath = process.execPath, auditReport = REPORT_PATH }) {
    const node = (id, args, extra = {}) => ({ id, command: nodePath, args, cwd: '.', ...extra });
    const npm = (id, script, args = [], extra = {}) => node(id, [npmCli ?? 'NPM_CLI_UNAVAILABLE', '--prefix', 'frontend', ...script, ...(args.length ? ['--', ...args] : [])], extra);
    const pooledExpected = filesForPhase(registry, 'pooled', serial), serialExpected = filesForPhase(registry, 'serial', serial);
    const backendStep = (phase, expected) => {
        const evidencePath = path.join(dir, `backend-${phase}.execution.json`);
        return node(`backend-${phase}`, ['backend/scripts/runTests.mjs', 'all'], {
            env: { TEST_JOBS: String(workers.backend), B3_TEST_PHASE: phase, B3_TEST_EXECUTION_REPORT: evidencePath },
            expect: { kind: 'backend', phase, registry: expected, evidencePath, mode: workers.backend === 1 ? 'serial' : 'concurrent' } });
    };
    const jobs = [];
    const selected = (group) => options.only.includes(group);
    if (selected('backend')) {
        jobs.push({ id: 'backend-pooled', group: 'backend', title: 'Backend tests', logName: 'backend', weight: workers.backend, priority: 100, requires: BACKEND_PACKAGES, steps: [backendStep('pooled', pooledExpected)] });
    }
    if (selected('audit') && options.audit === 'check') {
        jobs.push({ id: 'audit-check', group: 'audit', title: 'Release audit', logName: 'audit', weight: workers.light, priority: 80, requires: BACKEND_PACKAGES,
            steps: [node('audit-check', ['scripts/qa/audit-released.mjs', '--check'], { expect: { kind: 'audit' } })] });
    }
    if (selected('frontend')) {
        jobs.push({ id: 'frontend', group: 'frontend', title: 'Frontend tests', logName: 'frontend', weight: workers.frontend, priority: 60, needsNpm: true, requires: [...BACKEND_PACKAGES, ...FRONTEND_PACKAGES],
            steps: [npm('frontend-test', ['test'], ['--run', `--maxWorkers=${workers.frontend}`, '--minWorkers=1'], { expect: { kind: 'vitest' } }),
                npm('frontend-build', ['run', 'build'])] });
    }
    if (selected('release')) {
        const steps = [];
        // Deduplicate only when the selected backend job actually covers this test.
        const coveredByBackend = selected('backend') && registry.includes(REGISTRY_TEST_IN_RELEASE);
        if (!coveredByBackend) steps.push(node('p2-decisions-served', ['--test', 'backend/test/p2Decisions2Served.integration.test.mjs'], { expect: { kind: 'tap' } }));
        steps.push(node('chinhtinh-operational-status-test', ['--test', 'scripts/planning/chinhtinh-operational-status.test.mjs'], { expect: { kind: 'tap' } }),
            node('v3-release-check', ['backend/scripts/buildV3Release.mjs', '--check']),
            node('star-ledger-check', ['scripts/release/check-star-ledger.mjs']),
            node('chinhtinh-coverage-check', ['scripts/planning/build-chinhtinh-coverage.mjs', '--check']));
        jobs.push({ id: 'release', group: 'release', title: 'Release checks', logName: 'release-checks', weight: workers.light, priority: 40, requires: BACKEND_PACKAGES, steps,
            coveredByBackend: coveredByBackend ? [REGISTRY_TEST_IN_RELEASE] : [] });
    }
    const phaseOne = jobs.map((j) => j.id);
    if (selected('backend')) {
        jobs.push({ id: 'backend-serial', group: 'backend', title: 'Backend tests', logName: 'backend', exclusive: true, priority: 0, after: phaseOne, requires: BACKEND_PACKAGES, steps: [backendStep('serial', serialExpected)] });
    }
    if (selected('audit') && options.audit === 'write') {
        const every = jobs.map((j) => j.id);
        jobs.push({ id: 'audit-write', group: 'audit', title: 'Release audit', logName: 'audit', exclusive: true, priority: 0, after: every, requires: BACKEND_PACKAGES, lock: 'audit-write',
            steps: [node('audit-write', ['scripts/qa/audit-released.mjs', '--write'], { expect: { kind: 'audit' }, generates: auditReport })] });
        jobs.push({ id: 'audit-verify', group: 'audit', title: 'Release audit', logName: 'audit', exclusive: true, priority: 0, requires: ['audit-write'], after: ['audit-write'],
            steps: [node('audit-verify', ['scripts/qa/audit-released.mjs', '--check'], { expect: { kind: 'audit' } })] });
    }
    return jobs;
}

// ---------------------------------------------------------------- scheduler
/**
 * Weighted scheduler. A job starts when its `after` jobs have finished, its `requires` jobs have PASSed (otherwise it is NOT_RUN)
 * and its weight fits the remaining budget. `exclusive` jobs run alone. Longest-priority first; later small jobs may backfill.
 */
export async function runScheduler(jobs, { budget, execute, abort, clock = Date.now, onStart = () => {}, onEnd = () => {}, failFast = false }) {
    const ids = new Set(jobs.map((j) => j.id));
    for (const job of jobs) for (const dep of [...(job.after ?? []), ...(job.requires ?? []).filter((r) => job.steps && !r.includes('/'))]) {
        if (!ids.has(dep)) throw new Error(`Job ${job.id} depends on unknown job ${dep}`);
    }
    const entries = jobs.map((job, index) => ({ job, index, state: 'PENDING', result: null }));
    const byId = new Map(entries.map((e) => [e.job.id, e]));
    const running = new Map(), events = [];
    let used = 0, peak = 0, stopReason = null;
    const weightOf = (job) => (job.exclusive ? budget : Math.min(Math.max(1, job.weight ?? 1), budget));
    const finishWithout = (entry, reason) => {
        entry.state = 'DONE';
        entry.result = { status: 'NOT_RUN', reason, steps: [], startedAt: null, finishedAt: null, durationMs: 0 };
        events.push({ type: 'not-run', job: entry.job.id, reason, at: clock() });
        onEnd(entry.job, entry.result);
    };
    const start = (entry, weight) => {
        entry.state = 'RUNNING';
        used += weight; peak = Math.max(peak, used);
        events.push({ type: 'start', job: entry.job.id, weight, at: clock(), concurrentWeight: used });
        onStart(entry.job, weight);
        const promise = (async () => {
            let result;
            try { result = await execute(entry.job); } catch (error) { result = { status: 'FAIL', reason: `ORCHESTRATOR_ERROR:${error.message}`, steps: [] }; }
            entry.state = 'DONE'; entry.result = result;
            used -= weight; running.delete(entry.job.id);
            events.push({ type: 'end', job: entry.job.id, status: result.status, at: clock() });
            onEnd(entry.job, result);
            if (failFast && result.status === 'FAIL' && !stopReason) { stopReason = 'FAIL_FAST'; abort?.('FAIL_FAST'); }
        })();
        running.set(entry.job.id, promise);
    };
    for (;;) {
        const pending = entries.filter((e) => e.state === 'PENDING').sort((a, b) => (b.job.priority ?? 0) - (a.job.priority ?? 0) || a.index - b.index);
        for (const entry of pending) {
            const { job } = entry;
            if (stopReason || abort?.aborted) { finishWithout(entry, stopReason ?? 'CANCELLED_BEFORE_START'); continue; }
            const after = job.after ?? [], requires = (job.requires ?? []).filter((r) => ids.has(r));
            if (![...after, ...requires].every((id) => byId.get(id).state === 'DONE')) continue;
            const notPassed = requires.filter((id) => byId.get(id).result.status !== 'PASS');
            if (notPassed.length) { finishWithout(entry, `DEPENDENCY_NOT_PASSED:${notPassed.join(',')}`); continue; }
            const weight = weightOf(job);
            if (running.size === 0 || (!job.exclusive && used + weight <= budget)) start(entry, weight);
        }
        if (entries.every((e) => e.state === 'DONE')) break;
        if (running.size === 0) { for (const e of entries.filter((x) => x.state === 'PENDING')) finishWithout(e, 'UNSATISFIABLE_DEPENDENCY'); break; }
        await Promise.race(running.values());
    }
    return { results: new Map(entries.map((e) => [e.job.id, e.result])), events, peakWeight: peak, stopReason };
}

/** Runs the steps of one job in order. A failing step does not hide later steps: every command's result is reported. */
export async function executeJob(job, ctx) {
    const startedAt = new Date().toISOString(), started = Date.now();
    const missing = (job.requires ?? []).filter((p) => p.includes('/') && !fs.existsSync(path.join(ctx.root, p)));
    if (job.needsNpm && !ctx.npmCli) missing.push('npm CLI');
    const base = { id: job.id, startedAt, weight: job.exclusive ? ctx.budget : job.weight };
    if (missing.length) return { ...base, status: 'BLOCKED', reason: `MISSING_DEPENDENCY:${missing.join(',')}`, steps: [], finishedAt: new Date().toISOString(), durationMs: 0 };
    const out = fs.openSync(path.join(ctx.dir, `${job.logName}.stdout.log`), 'a'), err = fs.openSync(path.join(ctx.dir, `${job.logName}.stderr.log`), 'a');
    const steps = [];
    try {
        for (const step of job.steps) {
            if (ctx.signal?.aborted) { steps.push({ id: step.id, status: 'CANCELLED', reason: 'CANCELLED_BEFORE_START' }); continue; }
            const raw = await executeStep(step, { root: ctx.root, logs: { out, err }, env: stepEnvironment(step.env), timeoutMs: ctx.timeoutMs, signal: ctx.signal, spawnImpl: ctx.spawnImpl, platform: ctx.platform });
            const outcome = classifyStep(step, raw);
            const record = { id: step.id, command: [path.basename(step.command), ...step.args.map((a) => (path.isAbsolute(a) ? path.relative(ctx.root, a) || a : a))].join(' '),
                ...outcome, exitCode: raw.exitCode, signal: raw.signal, durationMs: raw.elapsedMs, counts: { tap: raw.counts.tap, vitest: raw.counts.vitest }, firstFailure: outcome.status === 'PASS' ? [] : raw.firstFailure };
            if (step.expect?.kind === 'audit') record.derived = parseAuditMetrics(raw.tail);
            steps.push(record);
        }
    } finally { fs.closeSync(out); fs.closeSync(err); }
    return { ...base, status: worstStatus(steps.map((s) => s.status)), reason: steps.find((s) => s.status !== 'PASS')?.reason ?? null, steps,
        finishedAt: new Date().toISOString(), durationMs: Date.now() - started };
}
/** The audit prints one JSON metrics line on stderr. It is a derived release metric, not test execution evidence. */
export function parseAuditMetrics(tail) {
    for (const line of String(tail ?? '').split(/\r?\n/).reverse()) {
        try {
            const value = JSON.parse(line);
            if (value && typeof value === 'object' && 'released' in value) return { kind: 'DERIVED_RELEASE_METRICS', ...value };
        } catch { /* not the metrics line */ }
    }
    return null;
}

// ---------------------------------------------------------------- tree coherence and audit write lock
const gitOutput = (root, args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] });
export function workingTreeState(root) {
    const head = gitOutput(root, ['rev-parse', 'HEAD']).trim();
    const branch = gitOutput(root, ['rev-parse', '--abbrev-ref', 'HEAD']).trim();
    const names = new Set([...gitOutput(root, ['diff', '--name-only', '-z', 'HEAD']).split('\0'), ...gitOutput(root, ['ls-files', '--others', '--exclude-standard', '-z']).split('\0')].filter(Boolean));
    const files = new Map();
    for (const name of [...names].sort()) {
        try { files.set(name, sha(fs.readFileSync(path.join(root, name)))); } catch { files.set(name, null); }
    }
    return { head, branch, dirty: files.size > 0, fingerprint: sha(JSON.stringify([...files])), files };
}
export function compareTrees(before, after, allowed = []) {
    const names = new Set([...before.files.keys(), ...after.files.keys()]);
    const changed = [...names].filter((n) => before.files.get(n) !== after.files.get(n)).sort();
    const unexpected = changed.filter((n) => !allowed.includes(n));
    return { coherent: before.head === after.head && unexpected.length === 0, headChanged: before.head !== after.head, changed, unexpected };
}
export function acquireLock(lockPath, { runId, isAlive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } } } = {}) {
    fs.mkdirSync(path.dirname(lockPath), { recursive: true });
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            fs.writeFileSync(lockPath, JSON.stringify({ pid: process.pid, runId, at: new Date().toISOString() }), { flag: 'wx' });
            const release = () => { try { if (JSON.parse(fs.readFileSync(lockPath, 'utf8')).pid === process.pid) fs.rmSync(lockPath); } catch { /* already released */ } };
            process.on('exit', release);
            return () => { process.off('exit', release); release(); };
        } catch (error) {
            if (error.code !== 'EEXIST') throw error;
            let holder = null;
            try { holder = JSON.parse(fs.readFileSync(lockPath, 'utf8')); } catch { /* unreadable lock is stale */ }
            if (holder && Number.isInteger(holder.pid) && isAlive(holder.pid)) throw new Error(`AUDIT_WRITE_LOCKED by pid ${holder.pid} (run ${holder.runId})`);
            fs.rmSync(lockPath, { force: true }); // stale: its owner is gone
        }
    }
    throw new Error('AUDIT_WRITE_LOCK_UNAVAILABLE');
}

// ---------------------------------------------------------------- reporting
export function makeRunId(now = new Date()) {
    return `${now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, '').replace('T', '-')}-${process.pid}-${randomBytes(3).toString('hex')}`;
}
export function createRunDirectory(outputRoot, runId) {
    for (const dir of [path.dirname(outputRoot), outputRoot]) if (fs.existsSync(dir) && fs.lstatSync(dir).isSymbolicLink()) throw new Error('Output symlinks are forbidden');
    fs.mkdirSync(outputRoot, { recursive: true });
    const dir = path.join(outputRoot, runId);
    fs.mkdirSync(dir); // never recursive: an existing run directory is an error, previous evidence is never overwritten
    return dir;
}

const TITLES = { backend: 'Backend tests', frontend: 'Frontend tests', release: 'Release checks', audit: 'Release audit' };
/** Merge scheduler jobs of one group (backend has a pooled and a serial phase; audit may have write + verify) into one report job. */
export function reportJobs(jobs, results, selectedGroups) {
    const out = [];
    for (const group of GROUPS) {
        const members = jobs.filter((j) => j.group === group);
        if (!members.length) {
            out.push({ group, title: TITLES[group], status: 'NOT_RUN', reason: selectedGroups.includes(group) ? 'NOT_REQUESTED_BY_MODE' : 'NOT_SELECTED', phases: [], steps: [], durationMs: 0 });
            continue;
        }
        const parts = members.map((j) => ({ id: j.id, ...results.get(j.id) }));
        const times = parts.filter((p) => p.startedAt).map((p) => [Date.parse(p.startedAt), Date.parse(p.finishedAt)]);
        const steps = parts.flatMap((p) => p.steps ?? []);
        const coveredByBackend = members.flatMap((j) => j.coveredByBackend ?? []);
        const coverageVerified = coveredByBackend.every((file) => {
            const owners = jobs.filter((j) => j.group === 'backend' && j.steps.some((s) => s.expect?.kind === 'backend' && s.expect.registry.includes(file)));
            return owners.length === 1 && results.get(owners[0].id)?.status === 'PASS';
        });
        let status = worstStatus(parts.map((p) => p.status));
        let reason = parts.find((p) => p.status !== 'PASS')?.reason ?? null;
        if (status === 'PASS' && !coverageVerified) {
            status = 'BLOCKED';
            reason = 'BACKEND_COVERAGE_UNVERIFIED';
        }
        out.push({ group, title: TITLES[group], status, reason,
            startedAt: times.length ? new Date(Math.min(...times.map((t) => t[0]))).toISOString() : null, finishedAt: times.length ? new Date(Math.max(...times.map((t) => t[1]))).toISOString() : null,
            durationMs: parts.reduce((n, p) => n + (p.durationMs ?? 0), 0), wallMs: times.length ? Math.max(...times.map((t) => t[1])) - Math.min(...times.map((t) => t[0])) : 0,
            phases: parts.map((p) => ({ id: p.id, status: p.status, reason: p.reason, weight: p.weight, durationMs: p.durationMs ?? 0 })), steps,
            logs: { stdout: `${members[0].logName}.stdout.log`, stderr: `${members[0].logName}.stderr.log` },
            coveredByBackend });
    }
    return out;
}
export function renderTable(rows, overall, wallMs) {
    const lines = ['', 'QA RESULTS', ''];
    for (const row of rows) lines.push(`${row.title.padEnd(18)}${row.status.padEnd(11)}${row.status === 'NOT_RUN' ? '-' : durationLabel(row.wallMs ?? row.durationMs)}${row.reason && row.status !== 'PASS' ? `   (${row.reason})` : ''}`);
    lines.push('', `Overall: ${overall.status}`, `Total wall time: ${durationLabel(wallMs)}`, '');
    return lines.join('\n');
}
export function progressResult(job, result) {
    if (result.status === 'PASS' && job.coveredByBackend?.length) {
        return `[PENDING] ${job.title} local checks passed; backend coverage verification pending ${durationLabel(result.durationMs)}\n`;
    }
    return `[${result.status}] ${job.title}${job.id.includes('serial') ? ' (serial phase)' : ''} ${result.status === 'NOT_RUN' ? result.reason : durationLabel(result.durationMs)}\n`;
}
export function renderMarkdown(summary) {
    const lines = [`# Parallel QA run ${summary.runId}`, '', `**Overall: ${summary.overall.status}** (exit ${summary.overall.exitCode}), wall time ${durationLabel(summary.elapsedMs)}.`, '',
        `- Git HEAD: \`${summary.git.head}\` on \`${summary.git.branch}\`; working tree ${summary.git.dirty ? 'dirty' : 'clean'} (fingerprint \`${summary.git.fingerprint.slice(0, 16)}\`).`,
        `- Tree coherent during the run: ${summary.git.coherent ? 'yes' : `**NO** (${summary.git.unexpectedChanges.join(', ') || 'HEAD changed'})`}.`,
        `- CPU: ${summary.config.cpus} logical; worker budget ${summary.config.budget} (backend ${summary.config.workers.backend}, frontend ${summary.config.workers.frontend}); peak scheduled weight ${summary.config.peakWeight}; audit mode \`${summary.config.audit}\`.`, '',
        '| Job | Status | Wall | Reason | Logs |', '| --- | --- | --- | --- | --- |'];
    for (const job of summary.jobs) lines.push(`| ${job.title} | ${job.status} | ${job.status === 'NOT_RUN' ? '-' : durationLabel(job.wallMs ?? job.durationMs)} | ${job.reason ?? ''} | ${job.logs ? `${job.logs.stdout}, ${job.logs.stderr}` : ''} |`);
    for (const job of summary.jobs.filter((j) => j.steps.length)) {
        lines.push('', `## ${job.title}`, '', '| Step | Status | Exit | Time | Executed cases |', '| --- | --- | --- | --- | --- |');
        for (const s of job.steps) lines.push(`| ${s.id} | ${s.status}${s.reason ? ` (${s.reason})` : ''} | ${s.exitCode ?? ''} | ${s.durationMs == null ? '' : durationLabel(s.durationMs)} | ${s.counts?.vitest ? `${s.counts.vitest.pass}/${s.counts.vitest.total} vitest` : s.counts?.tap?.tests ? `${s.counts.tap.pass}/${s.counts.tap.tests} TAP` : ''} |`);
        for (const s of job.steps.filter((x) => x.firstFailure?.length)) lines.push('', `First failure output of \`${s.id}\`:`, '', '```', ...s.firstFailure, '```');
    }
    lines.push('', '## Evidence classes', '', '- **EXECUTED**: exit codes, TAP/vitest counters and the backend per-file execution evidence (exact registry inventory per phase).',
        '- **DERIVED**: values the audit computes from committed artifacts (released/withheld counts, finding counts). They are not test execution.', '- Hosted CI: PENDING_QUOTA / NOT_RUN. This is local evidence only.');
    if (summary.audit?.generated) lines.push('', '## Audit regeneration', '', `\`${summary.audit.generated.path}\`: ${summary.audit.generated.changed ? 'CHANGED' : 'unchanged'} (before ${summary.audit.generated.before ?? 'absent'}, after ${summary.audit.generated.after ?? 'absent'}).`);
    return lines.join('\n') + '\n';
}

// ---------------------------------------------------------------- main
const USAGE = 'Usage: node scripts/qa/run-parallel.mjs [--jobs N|auto, default 3] [--audit check|skip|write] [--only backend,frontend,release,audit] [--fail-fast] [--timeout-min N] [--plan]';
export async function runQa(options, { root = ROOT, out = process.stdout, err = process.stderr, cpus = os.availableParallelism(), npmCli = findNpmCli(), outputRoot = path.join(root, OUTPUT_DIR),
    spawnImpl = spawn, platform = process.platform, registerSignals = true, runId = makeRunId() } = {}) {
    const { budget, oversubscribed, requested } = computeBudget(options.jobs, cpus), workers = allocateWorkers(budget);
    const dir = path.join(outputRoot, runId);
    let jobs = buildJobs({ options, workers, npmCli, dir });
    const config = { cpus, requested, budget, workers, audit: options.audit, only: options.only, failFast: options.failFast, timeoutMin: options.timeoutMin, oversubscribed };
    if (options.plan) return { plan: true, config, jobs: jobs.map(({ steps, ...j }) => ({ ...j, steps: steps.map((s) => ({ id: s.id, command: s.command, args: s.args, env: s.env && Object.keys(s.env) })) })) };

    const history = loadHistory(outputRoot);
    jobs = jobs.map((j) => (history.has(j.group) && j.priority > 0 ? { ...j, priority: 1000 + history.get(j.group) / 1000 } : j));
    let releaseLock = null;
    if (options.audit === 'write' && options.only.includes('audit')) releaseLock = acquireLock(path.join(outputRoot, 'audit-write.lock'), { runId });
    const abortController = new AbortController();
    let userCancelled = false;
    const onSignal = (name) => () => { if (!userCancelled) { userCancelled = true; err.write(`\nReceived ${name}: stopping all child processes...\n`); abortController.abort('USER'); } };
    const handlers = registerSignals ? ['SIGINT', 'SIGTERM', ...(platform === 'win32' ? ['SIGBREAK'] : [])].map((n) => [n, onSignal(n)]) : [];
    for (const [name, handler] of handlers) process.on(name, handler);
    try {
        createRunDirectory(outputRoot, runId);
        const before = workingTreeState(root), startedAt = new Date().toISOString(), started = Date.now();
        const generated = jobs.flatMap((j) => j.steps).filter((s) => s.generates).map((s) => s.generates);
        const generatedBefore = new Map(generated.map((p) => [p, fileHash(path.join(root, p))]));
        out.write(`B3 PARALLEL QA\n\nCPU: ${cpus} logical cores\nMaximum worker budget: ${budget}${oversubscribed ? ' (above the logical CPU count)' : ''}\nRun: ${runId}\nGit: ${before.head.slice(0, 12)} ${before.dirty ? '(dirty tree)' : '(clean tree)'}\n\n`);
        for (const j of jobs) out.write(`[PENDING] ${j.title}${j.id.includes('serial') ? ' (serial phase)' : ''}${j.id === 'audit-write' ? ' (regenerate)' : ''}\n`);
        out.write('\n');
        const ctx = { root, dir, budget, npmCli, signal: abortController.signal, timeoutMs: options.timeoutMin * 60000, spawnImpl, platform };
        const scheduled = await runScheduler(jobs, { budget, failFast: options.failFast, abort: Object.assign((reason) => abortController.abort(reason), { get aborted() { return abortController.signal.aborted; } }),
            execute: (job) => executeJob(job, ctx),
            onStart: (job, weight) => out.write(`[RUNNING] ${job.title}${job.id.includes('serial') ? ' (serial phase, alone)' : ''} (${weight} worker${weight === 1 ? '' : 's'})\n`),
            onEnd: (job, result) => out.write(progressResult(job, result)) });
        const after = workingTreeState(root), allowed = [...generated];
        const tree = compareTrees(before, after, allowed);
        const rows = reportJobs(jobs, scheduled.results, options.only);
        const audit = auditSection(rows, generated, generatedBefore, root);
        const overall = verdictFor(rows, { userCancelled, treeCoherent: tree.coherent });
        const summary = { schema: SCHEMA, runId, startedAt, finishedAt: new Date().toISOString(), elapsedMs: Date.now() - started, platform, node: process.version,
            git: { head: before.head, branch: before.branch, dirty: before.dirty, fingerprint: before.fingerprint, finishedFingerprint: after.fingerprint, coherent: tree.coherent, changedPaths: tree.changed, unexpectedChanges: tree.unexpected },
            config: { ...config, peakWeight: scheduled.peakWeight, stopReason: scheduled.stopReason },
            jobs: rows, overall: { ...overall, complete: rows.every((r) => r.status !== 'NOT_RUN') }, audit, events: scheduled.events,
            notes: ['Local evidence only; hosted CI is PENDING_QUOTA / NOT_RUN.', 'Derived release metrics are not test execution evidence.'] };
        fs.writeFileSync(path.join(dir, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
        fs.writeFileSync(path.join(dir, 'summary.md'), renderMarkdown(summary));
        for (const row of rows.filter((r) => ['FAIL', 'BLOCKED'].includes(r.status))) {
            const first = row.steps.find((s) => s.firstFailure?.length);
            if (first) err.write(`\n${row.title}: first failure output (${first.id}):\n${first.firstFailure.slice(0, 8).map((l) => `  ${l}`).join('\n')}\n`);
        }
        out.write(renderTable(rows, overall, summary.elapsedMs));
        out.write(`Logs and summary: ${path.relative(root, dir)}\n`);
        return { ...summary, dir };
    } finally {
        for (const [name, handler] of handlers) process.off(name, handler);
        releaseLock?.();
    }
}
const fileHash = (file) => { try { return sha(fs.readFileSync(file)); } catch { return null; } };
function auditSection(rows, generated, before, root) {
    const audit = rows.find((r) => r.group === 'audit');
    const metrics = audit?.steps.map((s) => s.derived).filter(Boolean).at(-1) ?? null;
    const section = { metrics, generated: null };
    for (const p of generated) {
        const after = fileHash(path.join(root, p));
        section.generated = { path: p, before: before.get(p)?.slice(0, 16) ?? null, after: after?.slice(0, 16) ?? null, changed: before.get(p) !== after };
        try { section.generated.diffStat = gitOutput(root, ['diff', '--stat', '--', p]).trim(); } catch { section.generated.diffStat = null; }
    }
    return section;
}
/** Measured durations of the most recent finished run, used only to order jobs longest-first. Missing or malformed history is ignored. */
export function loadHistory(outputRoot) {
    try {
        const names = fs.readdirSync(outputRoot).filter((n) => fs.existsSync(path.join(outputRoot, n, 'summary.json'))).sort().reverse();
        for (const name of names.slice(0, 5)) {
            const summary = JSON.parse(fs.readFileSync(path.join(outputRoot, name, 'summary.json'), 'utf8'));
            if (summary?.schema !== SCHEMA || !Array.isArray(summary.jobs)) continue;
            const known = summary.jobs.filter((j) => GROUPS.includes(j.group) && Number.isFinite(j.wallMs) && j.wallMs > 0);
            if (known.length >= 2) return new Map(known.map((j) => [j.group, j.wallMs]));
        }
    } catch { /* no history */ }
    return new Map();
}

export async function main(argv = process.argv.slice(2), context = {}) {
    const out = context.out ?? process.stdout, err = context.err ?? process.stderr;
    try {
        const options = parseArgs(argv);
        if (options.help) { out.write(`${USAGE}\n`); return EXIT.PASS; }
        const result = await runQa(options, context);
        if (result.plan) { out.write(`${JSON.stringify(result, null, 2)}\n`); return EXIT.PASS; }
        return result.overall.exitCode;
    } catch (error) {
        if (error instanceof UsageError) { err.write(`${error.message}\n${USAGE}\n`); return EXIT.USAGE; }
        err.write(`QA_PARALLEL_ERROR ${error.message}\n`);
        return EXIT.INCOMPLETE;
    }
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exitCode = await main();
