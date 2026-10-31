import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createExecutionEvidence, readExecutionEvidence, validateExecutionEvidence } from './testExecutionEvidence.mjs';

test('actual canonical runner records both pool and serial completion and preserves failure/stderr', t => {
    const root=fs.mkdtempSync(path.join(os.tmpdir(),'b3-canonical-runner-'));
    t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
    fs.mkdirSync(path.join(root,'scripts'));fs.mkdirSync(path.join(root,'test'));
    const replaceRegistry=(code,name,files)=>{
        const begin=code.indexOf('export const '+name+' = [');
        const end=code.indexOf('\n];',begin);
        assert.ok(begin>=0&&end>begin,name+' registry must be located, never silently skipped');
        return code.slice(0,begin)+'export const '+name+' = '+JSON.stringify(files)+';'+code.slice(end+4);
    };
    const registry=['test/pool.test.mjs','test/serial.test.mjs'];
    let code=fs.readFileSync(new URL('./runTests.mjs',import.meta.url),'utf8');
    code=replaceRegistry(code,'unitTests',registry);
    code=replaceRegistry(code,'integrationTests',[]);
    code=replaceRegistry(code,'serialTests',[registry[1]]);
    fs.writeFileSync(path.join(root,'scripts/runTests.mjs'),code);
    fs.copyFileSync(new URL('./testExecutionEvidence.mjs',import.meta.url),path.join(root,'scripts/testExecutionEvidence.mjs'));
    fs.writeFileSync(path.join(root,registry[0]),"console.error('SYNTHETIC_STDERR');process.exit(process.env.SYNTHETIC_FAILURE==='1'?7:0);");
    fs.writeFileSync(path.join(root,registry[1]),"console.log('SYNTHETIC_SERIAL');");
    for(const [jobs,fail] of [[1,false],[2,false],[2,true]]){
        const reportPath=path.join(root,'result-'+jobs+'-'+fail+'.json');
        const result=spawnSync(process.execPath,[path.join(root,'scripts/runTests.mjs'),'unit'],{cwd:root,encoding:'utf8',
            env:{...process.env,TEST_JOBS:String(jobs),B3_TEST_EXECUTION_REPORT:reportPath,SYNTHETIC_FAILURE:fail?'1':'0'}});
        assert.equal(result.status,fail?7:0,result.stderr);
        assert.match(result.stdout+result.stderr,/SYNTHETIC_STDERR/);
        const report=readExecutionEvidence(reportPath);
        assert.equal(validateExecutionEvidence(report,registry,jobs===1?'serial':'concurrent').valid,!fail);
        assert.equal(report.complete,!fail);
        if(fail)assert.equal(report.registry[1].state,'PENDING','failed pool must not invent later serial completion');
        else assert.match(result.stdout,/SYNTHETIC_SERIAL/);
    }
});

test('execution evidence records exact duplicate occurrences and becomes complete only after successful runner exit', t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-execution-evidence-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const reportPath = path.join(root, 'nested', 'evidence.json');
    const registry = ['test/a.test.mjs', 'test/duplicate.test.mjs', 'test/duplicate.test.mjs'];
    const evidence = createExecutionEvidence({ registry, mode: 'serial', reportPath });
    let report = readExecutionEvidence(reportPath);
    assert.equal(report.complete, false);
    assert.equal(report.registry.length, 3);
    assert.equal(validateExecutionEvidence(report, registry, 'serial').reason, 'EXECUTION_INCOMPLETE');

    const first = evidence.startFile(registry[0]);
    evidence.finishFile(first, { exitCode: 0 });
    const second = evidence.startFile(registry[1]);
    evidence.finishFile(second, { exitCode: 0 });
    const third = evidence.startFile(registry[2]);
    evidence.finishFile(third, { exitCode: 0 });
    assert.throws(() => evidence.startFile(registry[1]), /Unregistered or excess/);
    report = evidence.finishRun({ exitCode: 0 });
    assert.equal(report.complete, true);
    assert.deepEqual(validateExecutionEvidence(report, registry, 'serial'), { valid: true, mode: 'serial', executions: 3 });
    assert.equal(validateExecutionEvidence(report, registry, 'concurrent').reason, 'EXECUTION_MODE_MISMATCH');
    assert.throws(() => evidence.finishFile(first, { exitCode: 0 }), /already finalized/);
});

test('nonzero exit, signal, omitted file, or nonzero runner exit keeps completion false', t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-execution-failure-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const registry = ['test/exit.test.mjs', 'test/signal.test.mjs', 'test/omitted.test.mjs'];
    const evidence = createExecutionEvidence({ registry, mode: 'concurrent', reportPath: path.join(root, 'evidence.json') });
    const exit = evidence.startFile(registry[0]); evidence.finishFile(exit, { exitCode: 7 });
    const signal = evidence.startFile(registry[1]); evidence.finishFile(signal, { exitCode: null, signal: 'SIGTERM' });
    const report = evidence.finishRun({ exitCode: 1 });
    assert.equal(report.complete, false);
    assert.equal(validateExecutionEvidence(report, registry, 'concurrent').reason, 'EXECUTION_INCOMPLETE');
    assert.equal(report.registry[2].state, 'PENDING');
});

test('helper rejects invalid configuration and inventory mismatches', t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-execution-invalid-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    assert.throws(() => createExecutionEvidence({ registry: [], mode: 'serial', reportPath: path.join(root, 'e.json') }), /registry/);
    assert.throws(() => createExecutionEvidence({ registry: ['test/a.test.mjs'], mode: 'other', reportPath: path.join(root, 'e.json') }), /mode/);
    const report = { schema: 'b3.test-execution-evidence/1', mode: 'serial', complete: true, runnerExitCode: 0,
        registry: [{ file: 'test/a.test.mjs', state: 'PASS', exitCode: 0, signal: null }] };
    assert.equal(validateExecutionEvidence(report, ['test/a.test.mjs', 'test/a.test.mjs'], 'serial').reason, 'EXECUTION_INVENTORY_MISMATCH');
});
