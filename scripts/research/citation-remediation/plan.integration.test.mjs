import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { fixture } from './fixture.mjs';
import { run } from './plan.mjs';
import { buildCitationPlan } from './planner.mjs';
import { sha } from '../../../docs/knowledge/research/source-reproducibility-v3/quotation-rights/counts.mjs';

const cli = fileURLToPath(new URL('./plan.mjs', import.meta.url));
const root = path.resolve(path.dirname(cli), '../../..');
const command = args => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

test('full live dry-run validates V3 and changes no tracked file', () => {
    const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter(Boolean);
    const snapshot = () => files.map(f => [f, sha(fs.readFileSync(path.join(root, f)))]);
    const before = snapshot();
    const p = buildCitationPlan({ repoRoot: root });
    const p2 = buildCitationPlan({ repoRoot: root });
    assert.equal(JSON.stringify(p), JSON.stringify(p2));
    assert.equal(p.summary.inventoryOccurrences, p.rows.length);
    assert.equal(p.summary.readyForProposal, 0);
    assert.ok(p.rows.some(r => r.readiness === 'PROJECTION_TRUST_BLOCKED'));
    assert.ok(p.rows.some(r => r.blockers.includes('AMBIGUOUS_LOCATOR')));
    assert.ok(p.rows.some(r => r.engineeringDependents.some(d => d.kind === 'HASH_PIN_BINDING')));
    assert.ok(p.rows.every(r => !r.sourceVerified && !r.transformationAuthorized && !r.publicReleaseAuthorized));
    const a = command(['--dry-run', '--repo-root', root]);
    const b = command(['--dry-run', '--repo-root', root]);
    assert.equal(a.status, 0, a.stderr); assert.equal(b.status, 0, b.stderr);
    assert.equal(a.stdout, b.stdout);
    assert.deepEqual(snapshot(), before);
});

test('optional ignored output is exclusive, filtered and never a migration', () => {
    const r = fixture();
    try {
        const args = ['--dry-run', '--repo-root', r.root, '--source', 'T1', '--out', 'synthetic.json'];
        const a = command(args); assert.equal(a.status, 0, a.stderr);
        const generated = path.join(r.root, '.b3/generated/citation-remediation/synthetic.json');
        const before = fs.readFileSync(generated, 'utf8');
        assert.equal(JSON.parse(before).rows.length, 1);
        assert.equal(command(args).status, 1);
        assert.equal(fs.readFileSync(generated, 'utf8'), before);
        const summaries = []; run(['--repo-root', r.root, '--packet', 'not-selected'], x => summaries.push(JSON.parse(x)));
        assert.equal(summaries[0].selectedOccurrences, 0);
        assert.equal(command(['--repo-root', r.root, '--out', '../overwrite.json']).status, 1);
        assert.equal(command(['--repo-root', r.root, '--out', 'docs/knowledge/research/evidence.json']).status, 1);
        assert.equal(command(['--repo-root', r.root, '--write']).status, 1);
        assert.equal(command(['--repo-root', r.root, '--source', 'T1', '--source', 'T1']).status, 1);
        assert.equal(command(['--repo-root', r.root, '--source']).status, 1);
        assert.equal(command(['--repo-root', r.root, '--strategy', 'delete']).status, 1);
        r.row.sha256 = 'f'.repeat(64); r.save();
        assert.equal(command(['--repo-root', r.root, '--out', 'invalid.json']).status, 1);
        assert.equal(fs.existsSync(path.join(r.root, '.b3/generated/citation-remediation/invalid.json')), false);
    } finally { r.cleanup(); }
});

test('symlinked generated directory cannot redirect output', { skip: process.platform === 'win32' }, () => {
    const r = fixture();
    try {
        fs.symlinkSync(path.join(r.root, 'docs/knowledge/research'), path.join(r.root, '.b3'), 'dir');
        assert.equal(command(['--repo-root', r.root, '--out', 'blocked.json']).status, 1);
        assert.equal(fs.existsSync(path.join(r.root, 'docs/knowledge/research/generated')), false);
    } finally { r.cleanup(); }
});
