import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import {spawnSync} from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { orderByDuration, loadDurations, runPool, DURATIONS_PATH, unitTests, integrationTests } from '../scripts/runTests.mjs';
import { createExecutionEvidence, validateExecutionEvidence } from '../scripts/testExecutionEvidence.mjs';

const registry = [...unitTests, ...integrationTests];
const sorted = (list) => [...list].sort();

test('authority and private multi-plate regressions are registered exactly once in their intended suites', () => {
    const expected = [
        ['test/autonomousAuthorityFramework.test.mjs', unitTests],
        ['test/autonomousAuthorityProduction.test.mjs', integrationTests],
        ['test/wave20AdvancedEngines.test.mjs', integrationTests],
        ['test/multiPlatePipelineDiagnostic.test.mjs', integrationTests],
        ['test/multiPlateTemporalPilotDiagnostic.test.mjs', integrationTests],
        ['test/combo21TemporalWitness.test.mjs', integrationTests],
        ['test/eighteenFlyingStarPlacement.test.mjs', integrationTests],
        ['test/supportingCanonical948Successor.test.mjs', integrationTests],
        ['test/m6TemporalObservation.test.mjs', integrationTests],
        ['test/anti3Wave5FdP328Pilot.test.mjs', integrationTests],
        ['test/aiReviewerCarbonMedium.test.mjs', unitTests],
        ['test/v3DualAuthorityThaiDuong.test.mjs', unitTests],
        ['test/anti2Wave24Editorial75Remediation.test.mjs', unitTests],
        ['test/anti3Wave24ControlledSynthesis.test.mjs', unitTests],
        ['test/anti3Wave24PhiTinhTemporal.test.mjs', unitTests],
        ['test/anti3Wave24FormationsGapsAndParity.test.mjs', unitTests],
        ['test/anti3Wave25ControlledSynthesisCorrectness.test.mjs', unitTests],
        ['test/wave25AuthorityCompletion.test.mjs', unitTests],
        ['test/wave25TestCompleteness.test.mjs', unitTests],
        ['test/p2Decisions2Served.integration.test.mjs', integrationTests],
        ['test/v3Wave7ChinhTinhServed.integration.test.mjs', integrationTests],
        ['test/v3WaveABCServed.integration.test.mjs', integrationTests],
        ['test/anti3Wave24IntegrationAndQa.test.mjs', integrationTests],
        ['test/anti1Wave25Revisions33Submission.test.mjs', integrationTests],
    ];
    for (const [file, suite] of expected) {
        assert.equal(suite.filter((item) => item === file).length, 1, `${file} must appear in its intended suite`);
        assert.equal(registry.filter((item) => item === file).length, 1, `${file} must run exactly once overall`);
    }
});

test('validateRegistry accepts the real registry and rejects duplicate, missing, stale, or case-mismatched paths', async () => {
    const { validateRegistry } = await import('../scripts/runTests.mjs');
    const summary = validateRegistry();
    assert.equal(summary.unitCount, unitTests.length);
    assert.equal(summary.integrationCount, integrationTests.length);
    assert.equal(summary.totalRegistered, unitTests.length + integrationTests.length);

    const dir = mkdtempSync(join(tmpdir(), 'b3-reg-val-'));
    try {
        mkdirSync(join(dir, 'test'), { recursive: true });
        writeFileSync(join(dir, 'test', 'alpha.test.mjs'), '// ok\n');
        writeFileSync(join(dir, 'test', 'beta.test.mjs'), '// ok\n');

        assert.throws(
            () => validateRegistry({ unit: ['test/alpha.test.mjs', 'test/alpha.test.mjs'], integration: [], serial: [], cwd: dir }),
            /Duplicate test registry entry/,
        );
        assert.throws(
            () => validateRegistry({ unit: ['test/alpha.test.mjs'], integration: ['test/alpha.test.mjs'], serial: [], cwd: dir }),
            /Duplicate test registry entry/,
        );
        assert.throws(
            () => validateRegistry({ unit: ['test/missing.test.mjs'], integration: [], serial: [], cwd: dir }),
            /Missing or stale test registry entry/,
        );
        assert.throws(
            () => validateRegistry({ unit: ['test/Alpha.test.mjs'], integration: [], serial: [], cwd: dir }),
            /Case-mismatched|Missing or stale/,
        );
        assert.throws(
            () => validateRegistry({ unit: ['test/alpha.test.mjs'], integration: [], serial: ['test/beta.test.mjs'], cwd: dir }),
            /Serial test is not registered/,
        );
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('ordering is a permutation: no file added, dropped or duplicated, duplicates keep their occurrences', () => {
    const list = ['a', 'b', 'c', 'd', 'a'];
    const ordered = orderByDuration(list, { a: 5, b: 50, c: 1 });
    assert.deepEqual(sorted(ordered), sorted(list));
    const real = orderByDuration(registry, loadDurations());
    assert.equal(real.length, registry.length);
    assert.deepEqual(sorted(real), sorted(registry));
});

test('longest measured file first; ties and unmeasured files keep registry order; unmeasured run before measured', () => {
    assert.deepEqual(orderByDuration(['a', 'b', 'c', 'd', 'e'], { a: 5, c: 50, d: 5 }), ['b', 'e', 'c', 'a', 'd']);
    assert.deepEqual(orderByDuration(['x', 'y', 'z'], {}), ['x', 'y', 'z']);
});

test('deterministic: the same inputs always give the same order and the input is not mutated', () => {
    const list = ['a', 'b', 'c'];
    const copy = [...list];
    const first = orderByDuration(list, { c: 9, a: 9 });
    assert.deepEqual(orderByDuration(list, { c: 9, a: 9 }), first);
    assert.deepEqual(list, copy);
});

test('missing, malformed, wrong-schema or hostile manifests degrade to registry order, never throw', () => {
    const dir = mkdtempSync(join(tmpdir(), 'b3-dur-'));
    try {
        const write = (name, text) => { const file = join(dir, name); writeFileSync(file, text); return file; };
        assert.deepEqual(loadDurations(join(dir, 'absent.json')), {});
        assert.deepEqual(loadDurations(write('bad.json', '{not json')), {});
        assert.deepEqual(loadDurations(write('schema.json', JSON.stringify({ schema: 'other', files: { a: 1 } }))), {});
        assert.deepEqual(loadDurations(write('files.json', JSON.stringify({ schema: 'b3.test-durations/1', files: null }))), {});
        assert.deepEqual(loadDurations(write('values.json', JSON.stringify({ schema: 'b3.test-durations/1', files: { a: 'x', b: -1, c: 3, d: null } }))), { c: 3 });
        // Windows checkout: CRLF line endings parse identically.
        const lf = JSON.stringify({ schema: 'b3.test-durations/1', files: { a: 7 } }, null, 2);
        assert.deepEqual(loadDurations(write('crlf.json', lf.replaceAll('\n', '\r\n'))), { a: 7 });
    } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the committed manifest only names registered test files', () => {
    const known = new Set(registry);
    const durations = loadDurations(DURATIONS_PATH);
    assert.ok(Object.keys(durations).length > 0, 'manifest is empty or unreadable');
    for (const file of Object.keys(durations)) assert.ok(known.has(file), `${file} is in testDurations.json but not registered`);
});

test('a reordered concurrent run still produces complete, registry-valid execution evidence and timings', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'b3-sched-'));
    try {
        const files = ['p.mjs', 'q.mjs', 'r.mjs'].map((name) => { const file = join(dir, name); writeFileSync(file, `console.log('${name}');`); return file; });
        const evidence = createExecutionEvidence({ registry: files, mode: 'concurrent', reportPath: join(dir, 'evidence.json') });
        const timings = new Map();
        const order = orderByDuration(files, { [files[0]]: 1, [files[2]]: 100 });
        assert.deepEqual(order, [files[1], files[2], files[0]]);
        const sink = { write() {} };
        assert.equal(await runPool(order, 2, sink, evidence, timings), null);
        const report = evidence.finishRun({ exitCode: 0 });
        assert.equal(validateExecutionEvidence(report, files, 'concurrent').valid, true);
        assert.deepEqual(sorted([...timings.keys()]), sorted(files));
        assert.ok([...timings.values()].every((ms) => Number.isFinite(ms) && ms >= 0));
    } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a reordered run with a crashing file is still reported as failed and its evidence is invalid', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'b3-sched-'));
    try {
        const good = join(dir, 'good.mjs'); writeFileSync(good, "console.log('good');");
        const bad = join(dir, 'bad.mjs'); writeFileSync(bad, 'process.exit(5);');
        const evidence = createExecutionEvidence({ registry: [good, bad], mode: 'concurrent', reportPath: join(dir, 'evidence.json') });
        const failed = await runPool(orderByDuration([good, bad], { [bad]: 10 }), 1, { write() {} }, evidence, new Map());
        assert.equal(failed.code, 5);
        const report = evidence.finishRun({ exitCode: failed.code });
        assert.equal(validateExecutionEvidence(report, [good, bad], 'concurrent').valid, false);
    } finally { rmSync(dir, { recursive: true, force: true }); }
});

// Complete diagnostic inventory never turns a failed run into acceptance evidence.
test('collect-all mode executes later files and preserves every failure and nonzero exit',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'b3-collect-'));
 try{
  const files=['bad','good','bad2'].map((name,i)=>{const p=join(dir,name+'.mjs');writeFileSync(p,`process.exit(${i===1?0:i===0?5:7});`);return p;});
  const evidence=createExecutionEvidence({registry:files,mode:'concurrent',reportPath:join(dir,'evidence.json')});
  let log='';const result=await runPool(files,1,{write(s){log+=s;}},evidence,new Map(),{continueOnFailure:true});
  assert.equal(result.code,5);const report=evidence.finishRun({exitCode:result.code});
  assert.equal(report.summary.completed,3);assert.equal(report.summary.failed,2);assert.equal(report.summary.pending,0);
  assert.equal(report.complete,false);assert.equal(validateExecutionEvidence(report,files,'concurrent').valid,false);
  assert.ok(log.includes(files[0]+' FAILED'));assert.ok(log.includes(files[2]+' FAILED'));
 }finally{rmSync(dir,{recursive:true,force:true});}
});

// The nested CLI must not inherit the orchestrator's phase (scripts/qa/run-parallel.mjs sets B3_TEST_PHASE=pooled),
// which would skip its serial phase and final checks and make this assertion depend on how the suite was launched.
const parentEnvWithoutPhase=()=>{const env={...process.env};delete env.B3_TEST_PHASE;return env;};
// Run the actual CLI with a synthetic registry, serial guard and final check.
test('collect-all CLI preserves failure exits after pooled, serial and final-check execution',()=>{
 for(const jobs of ['1','2']){
  const dir=mkdtempSync(join(tmpdir(),'b3-cli-'));
  try{
   mkdirSync(join(dir,'scripts'));mkdirSync(join(dir,'test'));
   let source=readFileSync(new URL('../scripts/runTests.mjs',import.meta.url),'utf8');
   const replacements={unitTests:['test/bad.mjs','test/good.mjs','test/serial.mjs'],integrationTests:[],serialTests:['test/serial.mjs'],checks:[['node',['-e',"require('fs').writeFileSync('checked','yes');process.exit(7)"]]]};
   for(const [name,value]of Object.entries(replacements)){
    const pattern=new RegExp('((?:export )?const '+name+' = )\\[[\\s\\S]*?\\n\\];');
    assert.ok(pattern.test(source),name);source=source.replace(pattern,(_,prefix)=>prefix+JSON.stringify(value)+';');
   }
   writeFileSync(join(dir,'scripts/runTests.mjs'),source);
   writeFileSync(join(dir,'scripts/testExecutionEvidence.mjs'),readFileSync(new URL('../scripts/testExecutionEvidence.mjs',import.meta.url)));
   writeFileSync(join(dir,'test/bad.mjs'),'process.exit(5);');writeFileSync(join(dir,'test/good.mjs'),'process.exit(0);');writeFileSync(join(dir,'test/serial.mjs'),'process.exit(6);');
   const reportPath=join(dir,'evidence.json');
   const result=spawnSync(process.execPath,[join(dir,'scripts/runTests.mjs'),'all'],{encoding:'utf8',env:{...parentEnvWithoutPhase(),TEST_JOBS:jobs,TEST_CONTINUE_ON_FAILURE:'1',B3_TEST_EXECUTION_REPORT:reportPath,B3_TEST_TIMINGS_REPORT:join(dir,'timings.json')},timeout:30000});
   assert.equal(result.error,undefined);assert.equal(result.status,5,result.stderr);assert.ok(existsSync(join(dir,'checked')));
   const report=JSON.parse(readFileSync(reportPath));assert.equal(report.summary.completed,3);assert.equal(report.summary.failed,2);assert.equal(report.summary.pending,0);assert.equal(report.complete,false);assert.equal(report.runnerExitCode,5);
  }finally{rmSync(dir,{recursive:true,force:true});}
 }
});

test('B3_TEST_PHASE: pooled and serial partition the real registry exactly; all (the default) is unchanged',async()=>{
 const {filesForPhase,testPhases,serialTests}=await import('../scripts/runTests.mjs');
 assert.deepEqual([...testPhases],['all','pooled','serial']);
 const pooled=filesForPhase(registry,'pooled'),serial=filesForPhase(registry,'serial');
 assert.deepEqual(filesForPhase(registry),registry);assert.deepEqual(filesForPhase(registry,'all'),registry);assert.notEqual(filesForPhase(registry),registry,'a copy, never the input');
 assert.deepEqual(sorted([...pooled,...serial]),sorted(registry),'no file added, dropped or duplicated');
 assert.equal(pooled.filter(f=>serial.includes(f)).length,0,'no file in both phases');
 assert.ok(serial.length>0&&serial.every(f=>serialTests.includes(f)),'the serial phase contains only explicitly exclusive files');
 assert.ok(serialTests.every(f=>registry.includes(f)),'every serial-only file is registered');
 assert.ok(pooled.every(f=>!serialTests.includes(f)));
 assert.deepEqual(sorted(serial),sorted(serialTests),'every exclusive file executes exactly once');
 assert.equal(new Set(registry).size,registry.length,'registry has no duplicate files');
 assert.equal(new Set(serialTests).size,serialTests.length,'exclusive registry has no duplicate files');
 assert.equal(pooled.length+serial.length,registry.length,'partition retains total count');
 for(const file of ['test/anti3Wave14FourLayerAdversarial.test.mjs','test/anti3Wave15SecurityAdversarialQa.test.mjs','test/anti3Wave25IntegrationCacheAndReadiness.test.mjs']){
  assert.equal(integrationTests.filter(f=>f===file).length,1,`${file} remains mandatory integration`);
  assert.equal(registry.filter(f=>f===file).length,1);
  assert.equal(serial.filter(f=>f===file).length,1);
  assert.equal(pooled.filter(f=>f===file).length,0);
 }
 assert.throws(()=>filesForPhase(registry,'both'),/Invalid B3_TEST_PHASE/);
});

function syntheticRunner(dir,{unit,serial,checks}){
 mkdirSync(join(dir,'scripts'));mkdirSync(join(dir,'test'));
 let source=readFileSync(new URL('../scripts/runTests.mjs',import.meta.url),'utf8');
 const replacements={unitTests:unit,integrationTests:[],serialTests:serial,checks};
 for(const [name,value]of Object.entries(replacements)){
  const pattern=new RegExp('((?:export )?const '+name+' = )\\[[\\s\\S]*?\\n\\];');
  assert.ok(pattern.test(source),name);source=source.replace(pattern,(_,prefix)=>prefix+JSON.stringify(value)+';');
 }
 writeFileSync(join(dir,'scripts/runTests.mjs'),source);
 writeFileSync(join(dir,'scripts/testExecutionEvidence.mjs'),readFileSync(new URL('../scripts/testExecutionEvidence.mjs',import.meta.url),'utf8'));
 for(const file of unit)writeFileSync(join(dir,file),`import fs from 'node:fs';fs.appendFileSync('ran.log',${JSON.stringify(file)}+'\\n');`);
}

test('B3_TEST_PHASE CLI: each phase runs only its files, writes complete evidence for its subset, and the final checks belong to the serial phase',()=>{
 const unit=['test/good1.mjs','test/serial1.mjs','test/good2.mjs'];
 for(const jobs of ['1','2']){
  for(const [phase,expectedRan,expectChecks] of [['pooled',['test/good1.mjs','test/good2.mjs'],false],['serial',['test/serial1.mjs'],true]]){
   const dir=mkdtempSync(join(tmpdir(),'b3-phase-'));
   try{
    syntheticRunner(dir,{unit,serial:['test/serial1.mjs'],checks:[['node',['-e',"require('fs').writeFileSync('checked','yes')"]]]});
    const reportPath=join(dir,'evidence.json'),mode=jobs==='1'?'serial':'concurrent';
    const result=spawnSync(process.execPath,[join(dir,'scripts/runTests.mjs'),'all'],{encoding:'utf8',cwd:dir,env:{...process.env,TEST_JOBS:jobs,B3_TEST_PHASE:phase,B3_TEST_EXECUTION_REPORT:reportPath},timeout:30000});
    assert.equal(result.error,undefined);assert.equal(result.status,0,result.stderr+result.stdout);
    assert.deepEqual(readFileSync(join(dir,'ran.log'),'utf8').trim().split('\n').sort(),expectedRan,`${phase}/${jobs}`);
    assert.equal(existsSync(join(dir,'checked')),expectChecks,`${phase}/${jobs} final checks`);
    const report=JSON.parse(readFileSync(reportPath));
    assert.equal(report.complete,true);assert.equal(report.summary.expected,expectedRan.length);assert.equal(report.summary.passed,expectedRan.length);
    assert.equal(validateExecutionEvidence(report,unit.filter(f=>expectedRan.includes(f)),mode).valid,true,'valid for its own subset');
    assert.equal(validateExecutionEvidence(report,unit,mode).valid,false,'a phase report never validates as the full inventory');
   }finally{rmSync(dir,{recursive:true,force:true});}
  }
 }
});

test('B3_TEST_PHASE CLI: an invalid phase fails closed before running anything',()=>{
 const dir=mkdtempSync(join(tmpdir(),'b3-phase-bad-'));
 try{
  syntheticRunner(dir,{unit:['test/good1.mjs'],serial:[],checks:[]});
  const result=spawnSync(process.execPath,[join(dir,'scripts/runTests.mjs'),'all'],{encoding:'utf8',cwd:dir,env:{...process.env,TEST_JOBS:'1',B3_TEST_PHASE:'everything'},timeout:30000});
  assert.notEqual(result.status,0);assert.match(result.stderr,/Invalid B3_TEST_PHASE/);assert.equal(existsSync(join(dir,'ran.log')),false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

// Exercise the actual synchronous CLI with the three real registered external
// paths, using only synthetic scripts in an isolated repo-shaped directory.
test('registered ../docs occurrences are accounted exactly; nonregistered final commands never consume a test token', () => {
 const docs = [
  '../docs/engineering/major-remaining/five-cell-phu-no/verify.test.mjs',
  '../docs/engineering/release-preparation/phu-the-d2-source-successor/vx-khong-kiep-reachability.test.mjs',
  '../docs/knowledge/research/chinhtinh-d1-palace-gate/validate-d1-ready.test.mjs',
 ];
 assert.deepEqual(registry.filter(file => file.startsWith('../docs/')), docs);
 const unit = ['test/ordinary.mjs', ...docs], serial = [docs[2]];
 for (const jobs of ['1', '2']) {
  for (const phase of ['all', 'pooled', 'serial']) {
   const dir = mkdtempSync(join(tmpdir(), 'b3-external-registry-'));
   try {
    const backend = join(dir, 'backend');
    mkdirSync(backend);
    for (const file of docs) mkdirSync(join(backend, ...file.split('/').slice(0, -1)), { recursive: true });
    // The single-arg check has a test/ prefix but is not a registered test.
    syntheticRunner(backend, { unit, serial, checks: [['node', ['test/post-check.mjs']]] });
    writeFileSync(join(backend, 'test/post-check.mjs'), "import fs from 'node:fs';fs.writeFileSync('checked','yes');");
    const reportPath = join(dir, 'evidence.json');
    const result = spawnSync(process.execPath, [join(backend, 'scripts/runTests.mjs'), 'all'], {
     encoding: 'utf8', cwd: backend, timeout: 30000,
     env: { ...parentEnvWithoutPhase(), TEST_JOBS: jobs, B3_TEST_PHASE: phase,
      TEST_CONTINUE_ON_FAILURE: '0', B3_TEST_EXECUTION_REPORT: reportPath, B3_TEST_TIMINGS_REPORT: join(dir, 'timings.json') },
    });
    assert.equal(result.error, undefined);
    assert.equal(result.status, 0, result.stderr);
    const expected = phase === 'all' ? unit : phase === 'serial' ? serial : unit.filter(file => !serial.includes(file));
    const report = JSON.parse(readFileSync(reportPath, 'utf8'));
    assert.equal(validateExecutionEvidence(report, expected, jobs === '1' ? 'serial' : 'concurrent').valid, true);
    assert.deepEqual(report.summary, { expected: expected.length, completed: expected.length, passed: expected.length, failed: 0, pending: 0, running: 0 });
    assert.deepEqual(report.registry.map(row => row.file), expected);
    assert.deepEqual(sorted(readFileSync(join(backend, 'ran.log'), 'utf8').trim().split('\n')), sorted(expected));
    assert.equal(existsSync(join(backend, 'checked')), phase !== 'pooled');
    assert.ok(!report.registry.some(row => row.file === 'test/post-check.mjs'));
   } finally { rmSync(dir, { recursive: true, force: true }); }
  }
 }
});
