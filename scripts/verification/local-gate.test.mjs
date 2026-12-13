import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Writable } from 'node:stream';
import { parseArgs, observeOutput, classify, runCommand, selectedExit, findNpmCli, commandEnvironment, validateCoverage, dirtyBackendBlocked, readinessFor } from './local-gate.mjs';
import { buildPlan, BACKEND_REGISTRY, backendAreas } from './local-plan.mjs';
import { unitTests, integrationTests, serialTests, validateRegistry } from '../../backend/scripts/runTests.mjs';
import { verifyWave25LiveV2 } from '../../docs/engineering/release-preparation/wave25-test-completeness/verify.mjs';
import { EOL_FILES } from './eol-audit.mjs';
import { aggregate } from './local-gate.mjs';

test('serial failure area summaries use occurrence telemetry rather than absent stdout headers',()=>{
    const registry=BACKEND_REGISTRY.map((file,occurrence)=>({file,occurrence,state:'PENDING',exitCode:null,signal:null}));
    const first=registry.find(row=>row.file==='test/formationsV3Status.test.mjs');
    const second=registry.find(row=>row.file==='test/formationsV3Sources.test.mjs');
    Object.assign(first,{state:'PASS',exitCode:0});Object.assign(second,{state:'FAIL',exitCode:7});
    const areas=aggregate([{id:'backend-ci',backend:true,status:'FAIL',areas:['Backend'],executionEvidence:{registry},counts:{files:[],tap:{tests:0}}}]);
    assert.equal(areas.M5.PASS,1);assert.equal(areas.M5.FAIL,1);
    assert.ok(areas.M5.NOT_RUN>0);
    const pending=areas.M5.details.find(row=>row.id.endsWith('test/formationsV3Definitions.test.mjs'));
    assert.equal(pending.status,'NOT_RUN');
});
import { EXECUTION_EVIDENCE_SCHEMA, createExecutionEvidence, validateExecutionEvidence } from '../../backend/scripts/testExecutionEvidence.mjs';
const sink = () => new Writable({ write(_chunk, _encoding, done) { done(); } });
const blank = () => ({ workerJobs: 2, exitCode: 0, signal: null, timedOut: false, spawnError: null, stdoutTail: '', stderrTail: '', counts: observeOutput().state });

test('fixed local plan covers canonical registries and safety groups without hosted or write commands', () => {
    const plan = buildPlan('npm-cli.js');
    assert.equal(new Set(plan.map(s => s.id)).size, plan.length);
    assert.deepEqual(BACKEND_REGISTRY, [...unitTests, ...integrationTests]);
    assert.equal(plan.filter(s => s.backend).length, 1, 'run expensive backend registry once');
    for (const name of ['interpretationV3Wave1.test.mjs','interpretationV3Wave2.test.mjs','interpretationV3Wave2Reconciliation.test.mjs','formationsV3Status.test.mjs','formationsV3Sources.test.mjs','formationsV3Definitions.test.mjs','formationsV3Peers.test.mjs','formationsV3Boundary.test.mjs','t01ContractVerification.test.mjs','publicApiSecurity.integration.test.mjs','apiPrivacy.integration.test.mjs','t01ContractVerification.integration.test.mjs']) assert.ok(BACKEND_REGISTRY.includes(`test/${name}`), name);
    assert.ok(plan.some(s => s.id === 'attestation-enforcement'));
    assert.ok(plan.some(s => s.args.includes('scripts/release/validate-attestation-enforce.test.mjs')));
    for (const id of ['star-release-check','contextual-release-check','v3-release-check']) assert.equal(plan.find(s => s.id === id).args.at(-1), '--check');
    assert.ok(plan.every(s => !s.args.some(a => /--write|--sync-ledger|workflow_dispatch|workflow run|enable_auto_merge/.test(a))));
    assert.equal(plan.some(s => /verifyP2Wave[12]/.test(s.args.join(' '))), false, 'witness verifiers already covered by canonical tests');
    assert.ok(findNpmCli() === null || findNpmCli().endsWith('npm-cli.js'));
});

test('CLI selects only known groups with bounded parallelism and no ambiguous options', () => {
    assert.deepEqual(parseArgs(['--run','--groups','tooling,integrity','--jobs','1']).groups, ['tooling','integrity']);
    assert.equal(parseArgs([]).run, false);
    for (const args of [['--jobs','16'],['--jobs','auto'],['--groups','x'],['--groups','backend,backend'],['--output'],['--run','--plan'],['--run','--run'],['--write']]) assert.throws(() => parseArgs(args));
});

test('TAP and Vitest observation distinguishes script executions, skipped, todo and cancelled cases', () => {
    const o = observeOutput();
    for (const line of ['--- test/first.test.mjs','TAP version 13','# tests 4','# pass 3','# fail 0','# skipped 1','# todo 2','# cancelled 1','# duration_ms 5', '# tests 2','# pass 2','# fail 0', '\u001b[32m Tests  12 passed | 2 skipped (14)\u001b[39m']) o.line(line);
    assert.deepEqual(o.state.tap, { tests: 6, pass: 5, fail: 0, skipped: 1, todo: 2, cancelled: 1 });
    assert.deepEqual(o.state.files, [{ file: 'test/first.test.mjs', failed: false }]);
    assert.deepEqual(o.state.vitest, { total: 14, pass: 12, fail: 0, skipped: 2 });
});

test('raw nonzero exits, signals, malformed evidence and zero-test successes cannot become PASS', () => {
    for (const exitCode of [1,2,7,null]) assert.notEqual(classify({}, { ...blank(), exitCode }).status, 'PASS');
    assert.equal(classify({}, { ...blank(), spawnError: 'ENOENT' }).status, 'BLOCKED');
    assert.equal(classify({}, { ...blank(), signal: 'SIGTERM' }).status, 'BLOCKED');
    assert.equal(classify({ id: 'frontend-components' }, blank()).status, 'FAIL');
    assert.equal(classify({ eolAudit: true }, { ...blank(), stdoutTail: '{bad' }).status, 'FAIL');
    assert.equal(classify({ eolAudit: true }, { ...blank(), exitCode: 1, stdoutTail: '{"status":"FAIL"}' }).status, 'FAIL');
    const raw = blank(); raw.counts.tap.fail = 1;
    assert.equal(classify({}, raw).status, 'FAIL');
    assert.equal(selectedExit([{ status: 'BASELINE_BLOCKED' }]), 2);
    assert.equal(selectedExit([{ status: 'BASELINE_BLOCKED' }, { status: 'FAIL' }]), 1);
});

test('baseline classification matches only exact three historical EOL errors; unrelated tamper fails', () => {
    const raw = { ...blank(), exitCode: 1, stdoutTail: JSON.stringify({ trustMode: 'base-anchored', problems: 3, policyChanges: [] }), stderrTail: EOL_FILES.map(f => `FAIL Frozen research file modified: ${f}`).join('\n') };
    assert.equal(classify({ baselineKind: 'research' }, raw, { status: 'BASELINE_BLOCKED' }).status, 'BASELINE_BLOCKED');
    assert.equal(raw.exitCode, 1, 'raw failure remains intact');
    assert.equal(classify({ baselineKind: 'research' }, raw, null).status, 'FAIL');
    assert.equal(classify({ baselineKind: 'research' }, { ...raw, stderrTail: raw.stderrTail + '\nFAIL unrelated tamper' }, { status: 'BASELINE_BLOCKED' }).status, 'FAIL');
    assert.equal(classify({ baselineKind: 'research' }, { ...raw, stdoutTail: '{"trustMode":"base-anchored","problems":4,"policyChanges":[]}' }, { status: 'BASELINE_BLOCKED' }).status, 'FAIL');
});

test('reconciliation research gaps stay BLOCKED, never success; unexplained exit2 is failure', () => {
    assert.equal(classify({ reconciliation: true }, { ...blank(), exitCode: 2, declaredStatus: 'UNKNOWN_INCOMPLETE' }).status, 'BLOCKED');
    assert.equal(classify({ reconciliation: true }, { ...blank(), exitCode: 0, declaredStatus: 'UNKNOWN_INCOMPLETE' }).status, 'FAIL');
    assert.equal(classify({ reconciliation: true }, { ...blank(), exitCode: 2 }).status, 'FAIL');
});

test('zero backend exit requires every canonical concurrent execution header, including duplicate slots', () => {
    const raw = blank();
    assert.equal(classify({ backend: true }, raw).status, 'FAIL');
    raw.counts.files = BACKEND_REGISTRY.filter(f => !serialTests.includes(f)).map(file => ({ file, failed: false, tapTests: null }));
    assert.equal(classify({ backend: true }, raw).status, 'FAIL', 'stdout inventory alone cannot prove per-file completion');
    raw.executionEvidence = { schema: EXECUTION_EVIDENCE_SCHEMA, mode: 'concurrent', complete: true, runnerExitCode: 0,
        registry: BACKEND_REGISTRY.map((file, occurrence) => ({ file, occurrence, state: 'PASS', exitCode: 0, signal: null })) };
    assert.equal(classify({ backend: true }, raw).status, 'PASS');
    raw.executionEvidence.registry.pop(); assert.equal(classify({ backend: true }, raw).reason, 'EXECUTION_INVENTORY_MISMATCH');
});

test('serial and concurrent backend modes both require exact registered per-file telemetry', () => {
    for (const [workerJobs, mode] of [[1, 'serial'], [2, 'concurrent']]) {
        const raw = blank(); raw.workerJobs = workerJobs;
        raw.executionEvidence = { schema: EXECUTION_EVIDENCE_SCHEMA, mode, complete: true, runnerExitCode: 0,
            registry: BACKEND_REGISTRY.map((file, occurrence) => ({ file, occurrence, state: 'PASS', exitCode: 0, signal: null })) };
        assert.equal(classify({ backend: true }, raw).status, 'PASS', mode);
        raw.executionEvidence.registry[0] = { ...raw.executionEvidence.registry[0], state: 'FAIL', exitCode: 1 };
        assert.equal(classify({ backend: true }, raw).reason, 'EXECUTION_INCOMPLETE', mode);
        raw.executionEvidence.registry[0] = { ...raw.executionEvidence.registry[0], state: 'PASS', exitCode: 0 };
        raw.executionEvidence.mode = mode === 'serial' ? 'concurrent' : 'serial';
        assert.equal(classify({ backend: true }, raw).reason, 'EXECUTION_MODE_MISMATCH', mode);
    }
});

test('TAP todo and cancelled declarations make readiness incomplete despite successful exits', () => {
    const raw = blank(); raw.counts.tap = { tests: 4, pass: 4, fail: 0, skipped: 0, todo: 1, cancelled: 0 };
    assert.equal(classify({ args: ['--test'] }, raw).status, 'PASS');
    assert.deepEqual(readinessFor(0, true, [raw]), { readiness: 'INCOMPLETE', skipped: 0, todo: 1, cancelled: 0 });
    raw.counts.tap.todo = 0; raw.counts.tap.cancelled = 1;
    assert.equal(readinessFor(0, true, [raw]).readiness, 'INCOMPLETE');
    assert.equal(readinessFor(0, true, [{ counts: observeOutput().state }]).readiness, 'PASS');
});

test('dirty repository blocks only canonical backend execution and leaves focused groups runnable', () => {
    assert.equal(dirtyBackendBlocked({ backend: true }, true), true);
    assert.equal(dirtyBackendBlocked({ backend: true }, false), false);
    assert.equal(dirtyBackendBlocked({ backend: false }, true), false);
});

test('coverage evidence requires fresh, well-formed standard metrics with bounded values', () => {
    const total = Object.fromEntries(['lines', 'statements', 'functions', 'branches'].map(metric => [metric, { total: 10, covered: 9, skipped: 0, pct: 90 }]));
    assert.deepEqual(validateCoverage({ total }, { modifiedAt: 1001, startedAt: 1000 }), { valid: true, total });
    assert.equal(validateCoverage({}, { modifiedAt: 1001, startedAt: 1000 }).valid, false);
    assert.equal(validateCoverage({ total: { ...total, branches: undefined } }, { modifiedAt: 1001, startedAt: 1000 }).valid, false);
    assert.equal(validateCoverage({ total: { ...total, lines: { ...total.lines, pct: 101 } } }, { modifiedAt: 1001, startedAt: 1000 }).valid, false);
    assert.equal(validateCoverage({ total }, { modifiedAt: 999, startedAt: 1000 }).reason, 'STALE_COVERAGE_EVIDENCE');
});

test('actual subprocess preserves stderr, exact exit7, UTF8 and arguments containing spaces/metacharacters', async t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3 local gate ')); t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const text = 'argument with spaces & $()';
    const step = { id: 'exit-fixture', command: process.execPath, cwd: '.', args: ['-e', 'process.stdout.write(process.argv[1]+" Tử Vi");process.stderr.write("stderr-visible");process.exitCode=7', text] };
    const raw = await runCommand(step, { root, directory: root, env: process.env, out: sink(), err: sink() });
    assert.equal(raw.exitCode, 7); assert.equal(classify(step, raw).status, 'FAIL');
    assert.equal(fs.readFileSync(raw.stderrPath, 'utf8'), 'stderr-visible');
    assert.equal(fs.readFileSync(raw.stdoutPath, 'utf8'), text + ' Tử Vi');
});

test('actual hanging subprocess is terminated within bounded time and reported incomplete', async t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-gate-timeout-')); t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const raw = await runCommand({ id: 'timeout-fixture', command: process.execPath, cwd: '.', args: ['-e', 'setInterval(()=>{},1000)'] }, { root, directory: root, env: process.env, out: sink(), err: sink(), timeoutMs: 400 });
    assert.equal(raw.timedOut, true); assert.ok(raw.elapsedMs < 8000);
    assert.equal(classify({}, raw).status, 'BLOCKED');
});

test('real orchestrator writes truthful failure evidence, continues independent checks and releases only its own lock', async t => {
    const { verify } = await import('./local-gate.mjs');
    const { execFileSync } = await import('node:child_process');
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-gate-fixture-')); t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    fs.writeFileSync(path.join(root, '.gitignore'), '.b3/\n');
    const git = args => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
    git(['init','-q']);git(['add','.']);git(['-c','user.name=Synthetic','-c','user.email=fixture@example.invalid','commit','-qm','fixture']);
    const head = execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();git(['update-ref','refs/remotes/origin/main',head]);
    // A deliberately incomplete synthetic repository; every selected script is missing, none may become PASS.
    const opts = { run: true, groups: ['integrity'], jobs: 1, output: '.b3/verification/failing-run' };
    const report = await verify(opts, { root, out: sink(), err: sink() });
    assert.equal(report.exitCode, 1); assert.equal(report.readiness, 'FAIL'); assert.equal(report.coherent, true);
    assert.ok(report.steps.filter(s => s.group === 'integrity').every(s => s.status === 'FAIL'));
    assert.ok(report.steps.filter(s => s.group !== 'integrity').every(s => s.status === 'NOT_RUN'));
    const file = path.join(root, opts.output, 'report.json'); const before = fs.readFileSync(file, 'utf8');
    assert.equal(JSON.parse(before).testedTree.head, head);
    assert.equal(fs.existsSync(path.join(root,'.b3/verification/active.lock')), false);
    await assert.rejects(verify(opts,{root,out:sink(),err:sink()}), /empty/);
    assert.equal(fs.readFileSync(file,'utf8'), before, 'evidence is not overwritten');
    const lock = path.join(root,'.b3/verification/active.lock');fs.writeFileSync(lock,'SYNTHETIC other run');
    await assert.rejects(verify({...opts,output:'.b3/verification/blocked-run'},{root,out:sink(),err:sink()}), /EEXIST/);
    assert.equal(fs.readFileSync(lock,'utf8'),'SYNTHETIC other run');
    fs.rmSync(lock); // This test created this synthetic lock; no real active process owns it.
    const missing = await verify({ ...opts, groups: ['backend'], output: '.b3/verification/no-dependencies' }, { root, out: sink(), err: sink() });
    assert.equal(missing.exitCode, 2);
    assert.ok(missing.steps.filter(s => s.group === 'backend').every(s => s.status === 'BLOCKED' && s.exitCode === null));
    await assert.rejects(verify({...opts,output:'docs/knowledge/research'},{root,out:sink(),err:sink()}), /under/);
});


test('serial backend mode requires per-file evidence; frontend and ordinary node gates stay strict', () => {
    const raw = { ...blank(), workerJobs: 1 };
    assert.equal(classify({ backend: true }, raw).status, 'FAIL');
    raw.counts.tap = { tests: 12, pass: 12, fail: 0, skipped: 0 };
    assert.equal(classify({ backend: true }, raw).status, 'FAIL', 'aggregate TAP counts do not prove serial file completion');
    raw.executionEvidence = { schema: EXECUTION_EVIDENCE_SCHEMA, mode: 'serial', complete: true, runnerExitCode: 0,
        registry: BACKEND_REGISTRY.map((file, occurrence) => ({ file, occurrence, state: 'PASS', exitCode: 0, signal: null })) };
    const result = classify({ backend: true }, raw);
    assert.equal(result.status, 'PASS'); assert.match(result.completionEvidence, /PER_FILE/);
    assert.equal(classify({ backend: true }, { ...raw, workerJobs: 2 }).status, 'FAIL');
    assert.equal(classify({ args: ['--test'] }, blank()).status, 'FAIL');
    const allSkipped = blank(); allSkipped.counts.vitest = { total: 5, pass: 0, fail: 0, skipped: 5 };
    assert.equal(classify({ id: 'frontend-components' }, allSkipped).status, 'FAIL');
});

test('LV002 all known AJV consumers declare dependency preflight, without skipping independent ledger tests', () => {
    assert.ok(backendAreas('test/m5P3Adapter.test.mjs').includes('M5'));
    const plan = buildPlan('npm-cli.js');
    for (const id of ['wave1-registration','wave2-registration','existing-reconciliation','backend-ci','frontend-components','v3-release-check']) assert.ok(plan.find(s => s.id === id).dependencies.includes('backend/node_modules/ajv/package.json'), id);
    assert.equal(plan.find(s => s.id === 'ledger-tests').dependencies, undefined);
    assert.ok(buildPlan('npm-cli.js', 1).find(s => s.id === 'frontend-components').args.includes('--maxWorkers=1'));
    assert.ok(buildPlan('npm-cli.js', 1).find(s => s.id === 'tooling-tests').args.includes('--test-concurrency=1'));
});

test('LV003 trusted-base injection is scoped; synthetic repositories retain their own trust configuration', async t => {
    const plan = buildPlan('npm-cli.js');
    assert.deepEqual(plan.filter(s => s.trustedBase).map(s => s.id), ['research-validation','freeze-check','ledger-check','attestation-enforcement']);
    const parent = { Path: 'SYNTHETIC_PATH', SENTINEL: 'retained' };
    for (const step of plan) {
        const env = commandEnvironment(step, { parent, base: 'trusted-base', jobs: 2 });
        assert.equal(env.RESEARCH_CI_BASE, step.trustedBase ? 'trusted-base' : undefined, step.id);
        assert.equal(env.TEST_JOBS, '2'); assert.equal(env.SENTINEL, 'retained');
    }
    assert.deepEqual(parent, { Path: 'SYNTHETIC_PATH', SENTINEL: 'retained' });
    assert.equal(commandEnvironment(plan.find(s => s.backend), { parent, base: 'trusted-base', jobs: 2, evidencePath: 'fresh-run.json' }).B3_TEST_EXECUTION_REPORT, 'fresh-run.json');
    assert.equal(commandEnvironment(plan.find(s => s.id === 'tooling-tests'), { parent, jobs: 2, evidencePath: 'must-not-leak.json' }).B3_TEST_EXECUTION_REPORT, undefined);
    assert.equal(commandEnvironment({}, { parent: { RESEARCH_CI_BASE: 'caller-owned' }, base: 'injected', jobs: 1 }).RESEARCH_CI_BASE, undefined,
        'a parent checkout commit cannot resolve inside a disposable repository');
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-env-scope-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    for (const trustedBase of [false, true]) {
        const step = { id: 'scope-' + trustedBase, trustedBase, command: process.execPath, cwd: '.', args: ['-e', 'console.log(JSON.stringify(process.env.RESEARCH_CI_BASE ?? null))'] };
        const result = await runCommand(step, { root, directory: root, env: commandEnvironment(step, { parent, base: 'trusted-base', jobs: 1 }), out: sink(), err: sink() });
        assert.equal(result.exitCode, 0);
        assert.equal(JSON.parse(result.stdoutTail), trustedBase ? 'trusted-base' : null);
    }
});


test('freeze diagnostic revisions classify only the exact historical three-pin baseline', () => {
    const eol = { status: 'BASELINE_BLOCKED' };
    const stderr = suffix => EOL_FILES.flatMap(file => [
        `Existing frozen entry changed (not rewritten): ${file}`,
        `Frozen pin does not match committed (index) blob: ${file}${suffix}`
    ]).join('\n');
    const raw = (json, suffix = '') => ({ ...blank(), exitCode: 1, stdoutTail: JSON.stringify(json), stderrTail: stderr(suffix) });
    const legacy = { wouldAdd: 0, changedExisting: 3, pinBlobMismatch: 3 };
    const current = { ...legacy, eolEquivalentPin: 3, overridesUnauthorised: 0 };
    const suffix = ' [EOL_REGISTRATION_CRLF_OF_LF_BLOB]';
    for (const input of [raw(legacy), raw(current, suffix)]) {
        assert.equal(classify({ baselineKind: 'freeze' }, input, eol).status, 'BASELINE_BLOCKED');
        assert.equal(classify({ baselineKind: 'freeze' }, input, null).status, 'FAIL');
    }
    for (const input of [
        raw({ ...current, overridesUnauthorised: 1 }, suffix),
        raw({ ...current, eolEquivalentPin: 2 }, suffix),
        raw({ ...current, wouldAdd: 1 }, suffix),
        raw({ ...current, changedExisting: 4 }, suffix),
        raw({ ...current, pinBlobMismatch: 4 }, suffix),
        raw({ ...current, eolEquivalentPin: 3, overridesUnauthorised: undefined }, suffix),
        raw(current, ' [SOME_OTHER_FINDING]'), raw(current), raw(legacy, suffix),
        { ...raw(current, suffix), stderrTail: stderr(suffix) + '\nUnrelated frozen error' },
        { ...raw(current, suffix), stderrTail: stderr(suffix).replace(EOL_FILES[0], 'FOREIGN_PATH') }
    ]) assert.equal(classify({ baselineKind: 'freeze' }, input, eol).status, 'FAIL');
});

test('Node spec summaries preserve failures, skipped, TODO and cancelled counts like TAP',()=>{
    const observer=observeOutput();
    for(const line of ['ℹ tests 6','ℹ pass 2','ℹ fail 1','ℹ skipped 1','ℹ todo 1','ℹ cancelled 1'])observer.line(line);
    assert.deepEqual(observer.state.tap,{tests:6,pass:2,fail:1,skipped:1,todo:1,cancelled:1});
    assert.equal(classify({}, {...blank(),counts:observer.state}).reason,'TEST_FAILURE_WITH_ZERO_EXIT');
    const incomplete=observeOutput();
    for(const line of ['ℹ tests 4','ℹ pass 1','ℹ skipped 1','ℹ todo 1','ℹ cancelled 1'])incomplete.line(line);
    assert.equal(readinessFor(0,true,[{counts:incomplete.state}]).readiness,'INCOMPLETE');
    const mixed=observeOutput();for(const line of ['# tests 2','# pass 2','ℹ tests 3','ℹ pass 3'])mixed.line(line);
    assert.equal(mixed.state.tap.tests,5);assert.equal(mixed.state.tap.pass,5);
});


test('local catalog retains merged EOL and M1 governance security tripwires',()=>{
    const plan=buildPlan(findNpmCli()??'npm-cli',2);
    assert.ok(plan.find(s=>s.id==='research-regressions').args.includes('scripts/research/freeze-eol-correction.test.mjs'));
    assert.ok(plan.find(s=>s.id==='attestation-tests').args.includes('scripts/release/validate-attestation-governance.test.mjs'));
});

test('area reports include cross-wave, domain, M6 and private unified execution evidence',()=>{
    const expectations = [
        ['test/interpretationV3CrossWave.test.mjs', 'M3 cross-wave'],
        ['test/domainContractsUnit.test.mjs', 'M3 domain runtime'],
        ['test/domainContracts.integration.test.mjs', 'M3 domain runtime'],
        ['test/m5P3RealWitnesses.test.mjs', 'M5'],
        ['test/m6Evidence.test.mjs', 'M6'],
        ['test/m6Successor.test.mjs', 'M6'],
        ['test/m6SuccessorSecurity.test.mjs', 'M6'],
        ['test/unifiedEvidenceIsolation.test.mjs', 'Unified Evidence']
    ];
    for (const [file, area] of expectations) {
        assert.ok(BACKEND_REGISTRY.includes(file), `${file} must be registered`);
        assert.ok(backendAreas(file).includes(area), `${file} must appear under ${area}`);
    }
    const registry = BACKEND_REGISTRY.map((file, occurrence) => ({file, occurrence, state:'PASS', exitCode:0, signal:null}));
    const failed = registry.find(r => r.file === 'test/m6SuccessorSecurity.test.mjs');
    Object.assign(failed, {state:'FAIL', exitCode:1});
    const areas = aggregate([{id:'backend-ci', backend:true, status:'FAIL', areas:['Backend'], executionEvidence:{registry}}]);
    assert.equal(areas.M6.FAIL, 1);
    assert.ok(areas.M6.PASS > 0);
    for (const area of ['M3 cross-wave','M3 domain runtime','Unified Evidence']) {
        assert.ok(areas[area].PASS > 0);
        assert.equal(areas[area].NOT_RUN, 0);
    }
    const withoutExecution = aggregate([]);
    for (const area of ['M6','M3 cross-wave','M3 domain runtime','Unified Evidence']) {
        assert.equal(withoutExecution[area].PASS, 0);
        assert.ok(withoutExecution[area].NOT_RUN > 0, 'missing telemetry cannot imply an area PASS');
    }
});

test('parent research base cannot contaminate disposable-repository regressions',()=>{
    const parent = {PATH:'/synthetic/path', RESEARCH_CI_BASE:'a'.repeat(40), SYNTHETIC_KEEP:'yes'};
    const env = commandEnvironment({args:['--test']}, {parent, base:'b'.repeat(40), jobs:2});
    assert.equal(Object.hasOwn(env, 'RESEARCH_CI_BASE'), false);
    assert.equal(env.SYNTHETIC_KEEP, 'yes');
    assert.equal(parent.RESEARCH_CI_BASE, 'a'.repeat(40), 'parent environment must not be mutated');
    const trusted = commandEnvironment({trustedBase:true}, {parent, base:'b'.repeat(40), jobs:2});
    assert.equal(trusted.RESEARCH_CI_BASE, 'b'.repeat(40), 'repository checks use the selected trusted base');
});

test('every backend test file is registered exactly once in the canonical runner',()=>{
    assert.equal(BACKEND_REGISTRY.length, new Set(BACKEND_REGISTRY).size, 'duplicate registrations repeat tests');
    const reg = validateRegistry();
    assert.equal(reg.totalRegistered, BACKEND_REGISTRY.length, 'canonical registry count must match validateRegistry');
    const pkg = JSON.parse(fs.readFileSync(new URL('../../docs/engineering/release-preparation/wave25-test-completeness/wave25-test-completeness.v1.json', import.meta.url), 'utf8'));
    const live = JSON.parse(fs.readFileSync(new URL('../../docs/engineering/release-preparation/wave25-test-completeness/wave25-test-completeness.live-v2.json', import.meta.url), 'utf8'));
    const registered = new Set(BACKEND_REGISTRY);
    for (const item of pkg.inventory) {
        if (item.lane !== null) assert.ok(registered.has(item.runnerPath), `mandatory baseline suite dropped from runTests.mjs: ${item.runnerPath}`);
    }
    for (const item of live.additions) {
        assert.ok(registered.has(item.runnerPath), `live-v2 suite dropped from runTests.mjs: ${item.runnerPath}`);
    }
    const backendTestDir = fileURLToPath(new URL('../../backend/test/', import.meta.url));
    const walkTestFiles = (dir, prefix = 'test') => {
        const out = [];
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const rel = `${prefix}/${entry.name}`;
            if (entry.isDirectory()) out.push(...walkTestFiles(path.join(dir, entry.name), rel));
            else if (entry.name.endsWith('.test.mjs')) out.push(rel);
        }
        return out.sort();
    };
    const extendedExclusions = new Set(
        pkg.inventory
            .filter(item => item.disposition === 'extended_research' && typeof item.runnerPath === 'string')
            .map(item => item.runnerPath)
    );
    assert.equal(extendedExclusions.size, pkg.afterCounts.extendedResearchSuites, 'extended_research exclusion count must match Wave 25 baseline');
    const missingFromRegistry = walkTestFiles(backendTestDir).filter(
        runnerPath => !extendedExclusions.has(runnerPath) && !registered.has(runnerPath)
    );
    assert.deepEqual(
        missingFromRegistry,
        [],
        `non-excluded backend test files must not silently fall outside canonical coverage (missing from runTests.mjs: ${missingFromRegistry.join(', ')})`
    );
    assert.equal(verifyWave25LiveV2().ok, true, 'Wave 25 live-v2 completeness and TEST_FIXTURES.md parity must hold');
});
