// CLI: atomic publish, check/drift, and a failed or corrupted build never replaces the previous artifact.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { fixtureRecord, makeRepo } from './fixtures/knowledgeProjectionRepo.mjs';

const backendRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const B1 = 'docs/knowledge/research/batch-1/knowledge-records.json';
const runCli = (env, ...args) => spawnSync(process.execPath, ['scripts/knowledgeProject.mjs', ...args], { cwd: backendRoot, encoding: 'utf8', env });
// The non-Git fixtures deliberately exercise self-attested projection, not the
// CI checkout's trusted commit. Isolate only this fixture child's environment.
const fixtureEnv = { ...process.env };
delete fixtureEnv.RESEARCH_CI_BASE;
const cli = (...args) => runCli(fixtureEnv, ...args);

const repo = makeRepo({ files: { [B1]: { batchId: 'B-1', records: [fixtureRecord('R-1')] } } });
const outDir = path.join(repo.root, 'out');
const out = path.join(outDir, 'research-projection.v1.json');
try {
    // Production CLI must still fail closed if a supplied environment base is
    // unavailable. Never silently turn an anchored request into self-attestation.
    const unavailableBase = runCli({ ...fixtureEnv, RESEARCH_CI_BASE: 'unavailable-projection-fixture-base' },
        '--repo-root', repo.root, '--out', out);
    assert.equal(unavailableBase.status, 1);
    assert.match(unavailableBase.stderr, /git.*rev-parse.*git-common-dir/);
    assert.equal(fs.existsSync(out), false);

    // Check before any artifact exists.
    const pre = cli('--check', '--repo-root', repo.root, '--out', out);
    assert.equal(pre.status, 0, pre.stderr);
    assert.equal(JSON.parse(pre.stdout).artifact, 'absent');

    // Build writes atomically and leaves no temp files.
    const built = cli('--repo-root', repo.root, '--out', out);
    assert.equal(built.status, 0, built.stderr);
    const bytes = fs.readFileSync(out);
    assert.deepEqual(JSON.parse(bytes).inputs.trust, { mode: 'working_tree_self_attested', base: null });
    assert.deepEqual(fs.readdirSync(outDir), ['research-projection.v1.json']);
    // Rebuild is byte-identical; check agrees.
    assert.equal(cli('--repo-root', repo.root, '--out', out).status, 0);
    assert.ok(fs.readFileSync(out).equals(bytes));
    const ok = cli('--check', '--repo-root', repo.root, '--out', out);
    assert.equal(ok.status, 0, ok.stderr);
    assert.equal(JSON.parse(ok.stdout).artifact, 'current');

    // Inputs change (an additive record, properly indexed and frozen) → check reports drift, artifact untouched.
    const grown = makeRepo({ files: { [B1]: { batchId: 'B-1', records: [fixtureRecord('R-1'), fixtureRecord('R-2', { subject: { starId: 'thai_am', palaceId: 'menh' } })] } } });
    try {
        const drift = cli('--check', '--repo-root', grown.root, '--out', out);
        assert.equal(drift.status, 1);
        assert.equal(JSON.parse(drift.stdout).status, 'drift');
        assert.ok(fs.readFileSync(out).equals(bytes));
    } finally {
        grown.cleanup();
    }

    // A failing build (record file tampered after freezing) exits 1 and does not alter the previous artifact.
    repo.write(B1, JSON.stringify({ batchId: 'B-1', records: [fixtureRecord('R-1', { status: { ...fixtureRecord('x').status, publicRelease: 'released' } })] }));
    const failed = cli('--repo-root', repo.root, '--out', out);
    assert.equal(failed.status, 1);
    assert.match(failed.stderr, /UNTRUSTED_FILE/);
    assert.ok(fs.readFileSync(out).equals(bytes));
    assert.deepEqual(fs.readdirSync(outDir), ['research-projection.v1.json']);

    // A corrupted artifact on disk is detected by --check.
    fs.writeFileSync(out, bytes.toString('utf8').replace('"publicAllowed": false', '"publicAllowed": true'));
    repo.write(B1, JSON.stringify({ batchId: 'B-1', records: [fixtureRecord('R-1')] }, null, 1));
    const corrupt = cli('--check', '--repo-root', repo.root, '--out', out);
    assert.equal(corrupt.status, 1);
    assert.match(corrupt.stderr, /invalid research projection/);

    // Bad arguments fail without writing.
    const badArg = cli('--out');
    assert.equal(badArg.status, 1);

    console.log('knowledge projection CLI: atomic publish, drift detection and failed builds keep the previous artifact');
} finally {
    repo.cleanup();
}
