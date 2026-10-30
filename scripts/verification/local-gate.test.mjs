import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { parseArgs, observeOutput, classify, runCommand, selectedExit, findNpmCli, commandEnvironment } from './local-gate.mjs';
import { buildPlan, BACKEND_REGISTRY, backendAreas } from './local-plan.mjs';
import { unitTests, integrationTests, serialTests } from '../../backend/scripts/runTests.mjs';
import { EOL_FILES } from './eol-audit.mjs';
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

test('TAP and Vitest observation distinguishes script executions, cases and skipped cases', () => {
    const o = observeOutput();
    for (const line of ['--- test/first.test.mjs','TAP version 13','# tests 4','# pass 3','# fail 0','# skipped 1','# duration_ms 5', '# tests 2','# pass 2','# fail 0', '\u001b[32m Tests  12 passed | 2 skipped (14)\u001b[39m']) o.line(line);
    assert.deepEqual(o.state.tap, { tests: 6, pass: 5, fail: 0, skipped: 1 });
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
    assert.equal(classify({ backend: true }, raw).status, 'PASS');
    raw.counts.files.pop(); assert.equal(classify({ backend: true }, raw).status, 'FAIL');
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


test('LV001 serial backend mode uses canonical exit/TAP/coverage evidence; concurrent inventory stays strict', () => {
    const raw = { ...blank(), workerJobs: 1 };
    assert.equal(classify({ backend: true }, raw).status, 'FAIL');
    raw.counts.tap = { tests: 12, pass: 12, fail: 0, skipped: 0 };
    const result = classify({ backend: true }, raw);
    assert.equal(result.status, 'PASS'); assert.match(result.completionEvidence, /NOT_PER_FILE/);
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
    assert.equal(commandEnvironment({}, { parent: { RESEARCH_CI_BASE: 'caller-owned' }, base: 'injected', jobs: 1 }).RESEARCH_CI_BASE, 'caller-owned');
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-env-scope-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    for (const trustedBase of [false, true]) {
        const step = { id: 'scope-' + trustedBase, trustedBase, command: process.execPath, cwd: '.', args: ['-e', 'console.log(JSON.stringify(process.env.RESEARCH_CI_BASE ?? null))'] };
        const result = await runCommand(step, { root, directory: root, env: commandEnvironment(step, { parent, base: 'trusted-base', jobs: 1 }), out: sink(), err: sink() });
        assert.equal(result.exitCode, 0);
        assert.equal(JSON.parse(result.stdoutTail), trustedBase ? 'trusted-base' : null);
    }
});
