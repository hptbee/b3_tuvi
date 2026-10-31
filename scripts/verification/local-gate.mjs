#!/usr/bin/env node
// Local-only orchestration. Fixed commands, no hosted workflow calls and no publication writes.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { StringDecoder } from 'node:string_decoder';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { GROUPS, BACKEND_REGISTRY, buildPlan, backendAreas } from './local-plan.mjs';
import { readExecutionEvidence, validateExecutionEvidence } from '../../backend/scripts/testExecutionEvidence.mjs';
import { EOL_FILES } from './eol-audit.mjs';
export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const hash = x => createHash('sha256').update(x).digest('hex');
const git = (root, args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 32 << 20 }).trim();
export function parseArgs(args) {
    const options = { run: false, groups: [...GROUPS], jobs: 2, output: null };
    const seen = new Set();
    for (let i = 0; i < args.length; i++) {
        const key = args[i]; if (seen.has(key)) throw Error(`Duplicate option ${key}`); seen.add(key);
        if (key === '--run') options.run = true;
        else if (key === '--plan') options.run = false;
        else if (['--groups', '--jobs', '--output'].includes(key)) {
            const value = args[++i]; if (!value || value.startsWith('--')) throw Error(`Missing ${key} value`);
            if (key === '--groups') { options.groups = value.split(','); if (new Set(options.groups).size !== options.groups.length || options.groups.some(g => !GROUPS.includes(g))) throw Error('Unknown/duplicate group'); }
            if (key === '--jobs') { options.jobs = Number(value); if (![1, 2].includes(options.jobs)) throw Error('Jobs must be 1 or 2'); }
            if (key === '--output') options.output = value;
        } else throw Error(`Unknown option ${key}`);
    }
    if (seen.has('--run') && seen.has('--plan')) throw Error('Choose --run or --plan');
    return options;
}
export function findNpmCli() {
    const candidates = [process.env.npm_execpath, path.join(path.dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js'), path.join(path.dirname(process.execPath), 'npm')];
    return candidates.filter(Boolean).map(p => { try { return fs.realpathSync(p); } catch { return null; } }).find(p => p && /npm-cli\.js$/.test(p)) ?? null;
}
export function observeOutput() {
    const state = { tap: { tests: 0, pass: 0, fail: 0, skipped: 0, todo: 0, cancelled: 0 }, files: [], vitest: null };
    let current = null;
    return { state, line(raw) {
        const line = raw.replace(/\x1b\[[0-9;]*m/g, '');
        const file = /^--- (test\/\S+?)( FAILED)?$/.exec(line);
        if (file) { current = { file: file[1], failed: Boolean(file[2]) }; state.files.push(current); }
        const tap = /^(?:# |ℹ )(tests|pass|fail|skipped|todo|cancelled) (\d+)$/u.exec(line);
        if (tap) { state.tap[tap[1]] += Number(tap[2]); }
        if (/^(?:# |ℹ )duration_ms /u.test(line)) current = null;
        const vitest = /^\s*Tests\s+(.+?)\((\d+)\)/.exec(line);
        if (vitest) state.vitest = { total: Number(vitest[2]), pass: Number(/(\d+) passed/.exec(vitest[1])?.[1] ?? 0), fail: Number(/(\d+) failed/.exec(vitest[1])?.[1] ?? 0), skipped: Number(/(\d+) skipped/.exec(vitest[1])?.[1] ?? 0) };
    } };
}
export function commandEnvironment(step, { parent = process.env, base, jobs, evidencePath } = {}) {
    const env = { ...parent, TEST_JOBS: String(jobs) };
    // Only repository trust checks receive an injected base; synthetic repositories own their trust setup.
    if (step.trustedBase) env.RESEARCH_CI_BASE = base;
    else delete env.RESEARCH_CI_BASE;
    if (step.backend && evidencePath) env.B3_TEST_EXECUTION_REPORT = evidencePath;
    const pathKey = Object.keys(env).find(k => k.toLowerCase() === 'path') ?? 'PATH';
    env[pathKey] = path.dirname(process.execPath) + path.delimiter + (env[pathKey] ?? '');
    return env;
}
export async function runCommand(step, { root, directory, env, out = process.stdout, err = process.stderr, timeoutMs = 60 * 60 * 1000 }) {
    const started = Date.now(), observer = observeOutput(), decoder = new StringDecoder('utf8');
    const stdoutPath = path.join(directory, `${step.id}.stdout.log`), stderrPath = path.join(directory, `${step.id}.stderr.log`);
    const a = fs.openSync(stdoutPath, 'wx'), b = fs.openSync(stderrPath, 'wx');
    let stdoutTail = '', stderrTail = '', pending = '', bytes = 0, timedOut = false, spawnError = null;
    const feed = chunk => { pending += decoder.write(chunk); const lines = pending.split(/\r?\n/); pending = lines.pop(); for (const line of lines) observer.line(line); if (pending.length > 65536) pending = pending.slice(-65536); };
    let child, timer;
    try {
        const result = await new Promise(resolve => {
            child = spawn(step.command, step.args, { cwd: path.resolve(root, step.cwd), env, shell: false, detached: process.platform !== 'win32', stdio: ['ignore', 'pipe', 'pipe'] });
            timer = setTimeout(() => {
                timedOut = true;
                try {
                    if (process.platform === 'win32') execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'pipe' });
                    else process.kill(-child.pid, 'SIGKILL');
                } catch (error) { err.write(`Termination failure: ${error.message}\n`); child.kill(); }
            }, timeoutMs);
            child.stdout.on('data', chunk => { bytes += chunk.length; fs.writeSync(a, chunk); out.write(chunk); stdoutTail = (stdoutTail + chunk.toString('utf8')).slice(-32768); feed(chunk); });
            child.stderr.on('data', chunk => { bytes += chunk.length; fs.writeSync(b, chunk); err.write(chunk); stderrTail = (stderrTail + chunk.toString('utf8')).slice(-32768); });
            child.on('error', error => { spawnError = error.message; });
            child.on('close', (exitCode, signal) => resolve({ exitCode, signal }));
        });
        observer.line(pending + decoder.end());
        let declaredStatus = null, researchBlockers = null;
        if (step.reconciliation && fs.statSync(stdoutPath).size <= (16 << 20)) {
            try { const doc = JSON.parse(fs.readFileSync(stdoutPath, 'utf8')); declaredStatus = doc.status; researchBlockers = doc.blockedItems; } catch { /* Non-JSON failure stays a failure. */ }
        }
        return { ...result, workerJobs: Number(env.TEST_JOBS ?? 1), declaredStatus, researchBlockers, startedAt: started, elapsedMs: Date.now() - started, logBytes: bytes, stdoutPath, stderrPath, stdoutTail, stderrTail, timedOut, spawnError, counts: observer.state };
    } finally { clearTimeout(timer); fs.closeSync(a); fs.closeSync(b); }
}
const lastJson = text => { for (const line of text.trim().split('\n').reverse()) { try { return JSON.parse(line); } catch { /* Not a JSON line. */ } } return null; };
export function classify(step, raw, eol) {
    if (raw.spawnError) return { status: 'BLOCKED', reason: raw.spawnError };
    if (raw.timedOut || raw.signal) return { status: 'BLOCKED', reason: raw.timedOut ? 'TIMEOUT' : `SIGNAL:${raw.signal}` };
    if (step.eolAudit) {
        let report; try { report = JSON.parse(raw.stdoutTail); } catch { return { status: 'FAIL', reason: 'MALFORMED_EOL_EVIDENCE' }; }
        if (raw.exitCode !== 2 || !['BASELINE_BLOCKED','AUTHORITY_REVIEW_REQUIRED'].includes(report.status)) return { status: 'FAIL', reason: 'INVALID_EOL_STATUS_OR_EXIT', eol: report };
        return { status: report.status === 'BASELINE_BLOCKED' ? 'BASELINE_BLOCKED' : 'BLOCKED', reason: report.status, eol: report };
    }
    if (raw.exitCode === 1 && eol?.status === 'BASELINE_BLOCKED') {
        const json = lastJson(raw.stdoutTail), lines = raw.stderrTail.trim().split(/\r?\n/).filter(Boolean);
        if (step.baselineKind === 'research' && json?.problems === 3 && json.trustMode === 'base-anchored' && json.policyChanges?.length === 0
            && lines.length === 3 && EOL_FILES.every(file => lines.includes(`FAIL Frozen research file modified: ${file}`))) return { status: 'BASELINE_BLOCKED', reason: 'THREE_HISTORICAL_EOL_PINS' };
        const legacyFreeze = json?.eolEquivalentPin === undefined && json?.overridesUnauthorised === undefined;
        const currentFreeze = json?.eolEquivalentPin === 3 && json?.overridesUnauthorised === 0;
        const suffix = currentFreeze ? ' [EOL_REGISTRATION_CRLF_OF_LF_BLOB]' : '';
        if (step.baselineKind === 'freeze' && json?.wouldAdd === 0 && json.changedExisting === 3 && json.pinBlobMismatch === 3
            && (legacyFreeze || currentFreeze) && lines.length === 6
            && EOL_FILES.every(file => lines.includes(`Existing frozen entry changed (not rewritten): ${file}`)
                && lines.includes(`Frozen pin does not match committed (index) blob: ${file}${suffix}`))) return { status: 'BASELINE_BLOCKED', reason: 'THREE_HISTORICAL_EOL_PINS' };
    }
    if (step.reconciliation && raw.declaredStatus === 'UNKNOWN_INCOMPLETE') return raw.exitCode === 2
        ? { status: 'BLOCKED', reason: 'RECONCILIATION_RESEARCH_GAPS' } : { status: 'FAIL', reason: 'INCONSISTENT_RECONCILIATION_EXIT' };
    if (raw.exitCode !== 0) return { status: 'FAIL', reason: `EXIT_${raw.exitCode}` };
    if (raw.counts.tap.fail > 0 || raw.counts.files.some(f => f.failed) || raw.counts.vitest?.fail > 0) return { status: 'FAIL', reason: 'TEST_FAILURE_WITH_ZERO_EXIT' };
    if (step.id === 'frontend-components' && !(raw.counts.vitest?.pass > 0)) return { status: 'FAIL', reason: 'NO_FRONTEND_TEST_EVIDENCE' };
    if (step.args?.includes('--test') && !(raw.counts.tap.tests > 0 && raw.counts.tap.pass > 0)) return { status: 'FAIL', reason: 'NO_NODE_TEST_EVIDENCE' };
    if (step.backend) {
        const evidence = validateExecutionEvidence(raw.executionEvidence, BACKEND_REGISTRY, raw.workerJobs === 1 ? 'serial' : 'concurrent');
        if (!evidence.valid) return { status: 'FAIL', reason: evidence.reason };
    }
    return { status: 'PASS', reason: null, ...(step.backend ? { completionEvidence: 'EXACT_REGISTERED_INVENTORY_AND_PER_FILE_SUCCESS' } : {}) };
}
export function validateCoverage(summary, { modifiedAt, startedAt }) {
    if (!summary || typeof summary !== 'object' || Array.isArray(summary) || !summary.total || typeof summary.total !== 'object' || Array.isArray(summary.total)) return { valid: false, reason: 'MALFORMED_COVERAGE_EVIDENCE' };
    for (const metric of ['lines', 'statements', 'functions', 'branches']) {
        const value = summary.total[metric];
        if (!value || typeof value !== 'object' || Array.isArray(value)
            || !Number.isInteger(value.total) || value.total <= 0
            || !Number.isInteger(value.covered) || value.covered < 0 || value.covered > value.total
            || !Number.isInteger(value.skipped) || value.skipped < 0 || value.skipped > value.total
            || value.covered + value.skipped > value.total
            || !Number.isFinite(value.pct) || value.pct < 0 || value.pct > 100
            || Math.abs(value.pct - value.covered / value.total * 100) > 0.02) return { valid: false, reason: `MALFORMED_COVERAGE_${metric.toUpperCase()}` };
    }
    if (!Number.isFinite(modifiedAt) || !Number.isFinite(startedAt) || modifiedAt < startedAt) return { valid: false, reason: 'STALE_COVERAGE_EVIDENCE' };
    return { valid: true, total: summary.total };
}
export const dirtyBackendBlocked = (step, dirty) => Boolean(step.backend && dirty);
export function readinessFor(exitCode, complete, steps) {
    const skipped = steps.reduce((n, s) => n + (s.counts?.tap?.skipped ?? 0) + (s.counts?.vitest?.skipped ?? 0), 0);
    const todo = steps.reduce((n, s) => n + (s.counts?.tap?.todo ?? 0), 0);
    const cancelled = steps.reduce((n, s) => n + (s.counts?.tap?.cancelled ?? 0), 0);
    return { readiness: exitCode === 1 ? 'FAIL' : exitCode === 2 || !complete || skipped > 0 || todo > 0 || cancelled > 0 ? 'INCOMPLETE' : 'PASS', skipped, todo, cancelled };
}
export function selectedExit(steps) { return steps.some(s => s.status === 'FAIL') ? 1 : steps.some(s => ['BLOCKED', 'BASELINE_BLOCKED'].includes(s.status)) ? 2 : 0; }
export function treeIdentity(root) {
    const head = git(root, ['rev-parse', 'HEAD']);
    const files = git(root, ['ls-files', '--others', '--exclude-standard', '-z']).split('\0').filter(Boolean);
    const untracked = files.map(file => [file, hash(fs.readFileSync(path.join(root, file)))]);
    const diff = execFileSync('git', ['diff', '--binary', 'HEAD'], { cwd: root, maxBuffer: 32 << 20 });
    return { head, dirty: diff.length > 0 || files.length > 0, fingerprint: hash(Buffer.concat([Buffer.from(JSON.stringify(untracked)), diff])) };
}
export function aggregate(steps) {
    const map = new Map();
    const add = (area, check) => { if (!map.has(area)) map.set(area, []); map.get(area).push(check); };
    for (const step of steps) for (const area of step.areas) add(area, { id: step.id, status: step.status, cases: step.counts?.vitest?.total ?? step.counts?.tap.tests ?? null });
    const backend = steps.find(s => s.backend);
    for (const [index, file] of BACKEND_REGISTRY.entries()) for (const area of backendAreas(file).filter(a => a !== 'Backend')) {
        const entry = backend?.executionEvidence?.registry?.[index];
        const observed = entry?.file === file && entry?.occurrence === index ? entry : null;
        const status = observed?.state === 'PASS' && observed.exitCode === 0 && observed.signal == null ? 'PASS'
            : observed?.state === 'FAIL' ? 'FAIL' : 'NOT_RUN';
        add(area, { id: `backend:${index}:${file}`, status, cases: null });
    }
    return Object.fromEntries([...map].map(([area, checks]) => [area, { checks: checks.length, PASS: checks.filter(c => c.status === 'PASS').length,
        FAIL: checks.filter(c => c.status === 'FAIL').length, BLOCKED: checks.filter(c => ['BLOCKED','BASELINE_BLOCKED'].includes(c.status)).length,
        NOT_RUN: checks.filter(c => c.status === 'NOT_RUN').length, reportedCases: checks.reduce((n, c) => n + (c.cases ?? 0), 0), details: checks }]));
}
export async function verify(options, { root = ROOT, out = process.stdout, err = process.stderr } = {}) {
    const npmCli = findNpmCli(), plan = buildPlan(npmCli ?? 'NPM_CLI_UNAVAILABLE', options.jobs);
    if (!options.run) return { schema: 'b3.local-verification-plan/1', groups: options.groups, jobs: options.jobs, steps: plan.filter(s => options.groups.includes(s.group)) };
    const parent = path.join(root, '.b3/verification');
    for (const dir of [path.join(root, '.b3'), parent]) if (fs.existsSync(dir) && fs.lstatSync(dir).isSymbolicLink()) throw Error('Output symlinks are forbidden');
    fs.mkdirSync(parent, { recursive: true });
    const directory = path.resolve(root, options.output ?? `.b3/verification/${new Date().toISOString().replace(/[:.]/g, '-')}`);
    if (path.relative(parent, directory).startsWith('..') || path.isAbsolute(path.relative(parent, directory))) throw Error('Output must stay under .b3/verification');
    let segment = parent;
    for (const part of path.relative(parent, directory).split(path.sep).filter(Boolean)) {
        segment = path.join(segment, part);
        if (fs.existsSync(segment) && fs.lstatSync(segment).isSymbolicLink()) throw Error('Output symlinks are forbidden');
    }
    fs.mkdirSync(directory, { recursive: true });
    if (fs.readdirSync(directory).length) throw Error('Output directory must be empty; previous evidence is never overwritten');
    if (!fs.realpathSync(directory).startsWith(fs.realpathSync(root) + path.sep)) throw Error('Output symlink escapes repository');
    const lockPath = path.join(parent, 'active.lock'); const lock = fs.openSync(lockPath, 'wx'); fs.writeSync(lock, JSON.stringify({ pid: process.pid, directory }));
    const started = Date.now(); let eol = null;
    try {
        const before = treeIdentity(root), base = git(root, ['merge-base', 'HEAD', 'origin/main']);
        const steps = [];
        for (const step of plan) {
            const record = { ...step };
            if (!options.groups.includes(step.group)) { steps.push({ ...record, status: 'NOT_RUN', reason: 'GROUP_NOT_SELECTED' }); continue; }
            const deps = step.dependencies ?? [];
            const missing = deps.filter(p => !fs.existsSync(path.join(root, p)));
            if (step.requiresNpm && !npmCli) missing.push('npm CLI');
            if (missing.length) { steps.push({ ...record, status: 'BLOCKED', reason: `MISSING_DEPENDENCY:${missing.join(',')}`, exitCode: null }); continue; }
            if (dirtyBackendBlocked(step, before.dirty)) { steps.push({ ...record, status: 'BLOCKED', reason: 'DIRTY_TREE_REQUIRES_SINGLE_SHA', exitCode: null }); continue; }
            out.write(`\n[local verification] ${step.id}\n`);
            const executionEvidencePath = step.backend ? path.join(directory, `${step.id}.execution.json`) : undefined;
            const raw = await runCommand(step, { root, directory, env: commandEnvironment(step, { base, jobs: options.jobs, evidencePath: executionEvidencePath }), out, err });
            if (executionEvidencePath) {
                try { raw.executionEvidence = readExecutionEvidence(executionEvidencePath); }
                catch { raw.executionEvidence = null; }
            }
            const outcome = classify(step, raw, eol); if (outcome.eol) eol = outcome.eol;
            if (['backend-ci','frontend-components'].includes(step.id) && outcome.status === 'PASS') {
                try {
                    const coveragePath = path.join(root, step.backend ? 'backend' : 'frontend', 'coverage/coverage-summary.json');
                    const coverage = validateCoverage(JSON.parse(fs.readFileSync(coveragePath, 'utf8')), { modifiedAt: fs.statSync(coveragePath).mtimeMs, startedAt: raw.startedAt });
                    if (!coverage.valid) { outcome.status = 'FAIL'; outcome.reason = coverage.reason; }
                    else raw.coverage = coverage.total;
                } catch { outcome.status = 'FAIL'; outcome.reason = 'MISSING_COVERAGE_EVIDENCE'; }
            }
            if (step.id === 'attestation-enforcement') raw.enforcementState = /attestation enforcement (INERT|ACTIVE|INVALID)/.exec(raw.stdoutTail)?.[1] ?? 'UNKNOWN';
            const { stdoutTail, stderrTail, ...evidence } = raw;
            steps.push({ ...record, ...evidence, ...outcome });
            fs.writeFileSync(path.join(directory, 'partial.json'), JSON.stringify({ testedTree: before, base, steps }, null, 2) + '\n');
        }
        const after = treeIdentity(root), coherent = before.head === after.head && before.fingerprint === after.fingerprint;
        if (!coherent) steps.push({ id: 'tree-coherence', areas: ['Repository Integrity'], status: 'FAIL', reason: 'TREE_CHANGED_DURING_RUN' });
        const exitCode = selectedExit(steps), complete = options.groups.length === GROUPS.length;
        const readiness = readinessFor(exitCode, complete, steps);
        const report = { schema: 'b3.local-verification/1', testedTree: before, base, finishedTree: after, coherent,
            backendRegistry: { scriptExecutions: BACKEND_REGISTRY.length, unitExecutions: (await import('../../backend/scripts/runTests.mjs')).unitTests.length,
                integrationExecutions: (await import('../../backend/scripts/runTests.mjs')).integrationTests.length },
            resources: { orchestratorPeakRSSKiB: process.resourceUsage().maxRSS || null, scope: 'Orchestrator only; child-process peak memory is not measured. Parallelism is bounded by jobs.' },
            platform: process.platform, node: process.version, cpus: os.availableParallelism(), jobs: options.jobs, elapsedMs: Date.now() - started,
            selectedGroups: options.groups, selectionStatus: exitCode === 0 ? 'PASS' : exitCode === 1 ? 'FAIL' : 'BLOCKED',
            readiness: readiness.readiness, exitCode,
            notes: ['Local evidence only; hosted CI PENDING_QUOTA / NOT_RUN.', 'Area counts overlap; per-file completion comes from canonical runner telemetry; TAP cases differ from plain assertion scripts.', 'Backend wave witness verifiers run inside registered tests, not repeated as standalone casts.', 'No browser-specific change: E2E NOT_RUN.', 'Adoption authenticity is not inferred from authorization strings.'],
            skippedCases: readiness.skipped, todoCases: readiness.todo, cancelledCases: readiness.cancelled, areas: aggregate(steps), eol, steps };
        fs.writeFileSync(path.join(directory, 'report.json'), JSON.stringify(report, null, 2) + '\n');
        out.write(`\nLOCAL_GATE_RESULT ${JSON.stringify({ status: report.selectionStatus, readiness: report.readiness, exitCode, report: path.join(directory, 'report.json'), elapsedMs: report.elapsedMs })}\n`);
        return report;
    } finally { fs.closeSync(lock); fs.rmSync(lockPath); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    try { const options = parseArgs(process.argv.slice(2)), report = await verify(options); if (!options.run) console.log(JSON.stringify(report, null, 2)); process.exitCode = report.exitCode ?? 0; }
    catch (error) { console.error(`LOCAL_GATE_BLOCKED ${error.message}`); process.exitCode = 2; }
}
