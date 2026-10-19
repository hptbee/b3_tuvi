// Operational CLI regressions use temporary synthetic inputs and artifacts only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArguments, DEFAULT_OUT } from '../scripts/knowledgeProject.mjs';
import { buildResearchProjection } from '../src/knowledge/projection/buildProjection.js';
import { serializeProjection } from '../src/knowledge/projection/projectionArtifact.js';
import { SUPPORTING_FILES } from '../src/knowledge/projection/wave3Supporting.js';
import { makeAnchoredProjectionRepo } from './fixtures/anchoredProjectionRepo.mjs';
const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = makeAnchoredProjectionRepo();
const output = fs.mkdtempSync(path.join(os.tmpdir(), 'projection-operations-'));
const cli = (...args) => spawnSync(process.execPath, ['scripts/knowledgeProject.mjs', '--repo-root', repo.root, ...args], { cwd: backendRoot, encoding: 'utf8' });
try {
    assert.equal(parseArguments([]).out, DEFAULT_OUT);
    assert.equal(path.basename(parseArguments(['--version', '2']).out), 'research-projection.v2.json');
    assert.equal(path.basename(parseArguments(['--version', '2', '--supporting']).out), 'research-projection.v2-supporting.json');
    const modes = [
        [[], 1, false, 'research-projection.v1.json'],
        [['--version', '2'], 2, false, 'research-projection.v2.json'],
        [['--version', '2', '--supporting'], 2, true, 'research-projection.v2-supporting.json']
    ];
    const saved = new Map();
    for (const [args, version, withSupportingEvidence, name] of modes) {
        const out = path.join(output, name);
        assert.equal(cli(...args, '--out', out, '--check', '--trust-base', repo.base).status, 0);
        const result = cli(...args, '--out', out, '--trust-base', repo.base);
        assert.equal(result.status, 0, result.stderr);
        const text = fs.readFileSync(out, 'utf8'); saved.set(out, text);
        const expected = buildResearchProjection({ repoRoot: repo.root, version, withSupportingEvidence, trustBase: repo.base }).projection;
        assert.equal(text, serializeProjection(expected));
        assert.equal(cli(...args, '--out', out, '--trust-base', repo.base).status, 0);
        assert.equal(fs.readFileSync(out, 'utf8'), text, 'atomic repeat is deterministic');
        const checked = cli(...args, '--out', out, '--check', '--trust-base', repo.base);
        assert.equal(checked.status, 0, checked.stderr); assert.equal(JSON.parse(checked.stdout).artifact, 'current');
        const verified = cli(...args, '--out', out, '--verify-existing', '--trust-base', repo.base);
        assert.equal(verified.status, 0, verified.stderr); assert.equal(JSON.parse(verified.stdout).status, 'source_consistent');
        assert.equal(fs.readFileSync(out, 'utf8'), text);
    }
    assert.deepEqual(fs.readdirSync(output).sort(), modes.map(mode => mode[3]).sort());
    const out = path.join(output, 'research-projection.v2-supporting.json');
    const extension = ['--version', '2', '--supporting'];
    const invalid = [
        ['--supporting'], ['--version', '1', '--supporting'], ['--version', '3'], ['--version', '2.0'],
        ['--unknown'], ['positional'], ['--check', '--check'], ['--supporting', '--supporting'],
        ['--version', '2', '--version', '2'], ['--version', '1', '--version', '2'], ['--out', out, '--out', out],
        ['--trust-base', repo.base, '--trust-base', repo.base], ['--repo-root', repo.root], // cli already supplied this option
        ['--version'], ['--out'], ['--repo-root'], ['--trust-base'], ['--out', '--check'],
        ['--version', '2', '--supporting', '--check', '--verify-existing', '--trust-base', repo.base],
        ['--verify-existing'], ['--verify-existing', '--trust-base', 'HEAD'], ['--verify-existing', '--trust-base', repo.base.slice(0, 7)]
    ];
    for (const args of invalid) {
        const failed = cli(...args);
        assert.equal(failed.status, 1, args.join(' '));
        for (const [file, text] of saved) assert.equal(fs.readFileSync(file, 'utf8'), text);
    }
    assert.throws(() => parseArguments(['--out', '\0']), /needs a value/);
    for (const name of ['research-projection.v1.json', 'research-projection.v2.json', 'RESEARCH-PROJECTION.V2.JSON']) {
        const file = path.join(output, name);
        if (!fs.existsSync(file)) fs.writeFileSync(file, 'prior bytes');
        const prior = fs.readFileSync(file);
        const failed = cli(...extension, '--out', file);
        assert.equal(failed.status, 1); assert.match(failed.stderr, /refusing to write/);
        assert.ok(fs.readFileSync(file).equals(prior));
    }
    const missing = cli(...extension, '--out', `${out}.missing`, '--verify-existing', '--trust-base', repo.base);
    assert.equal(missing.status, 1); assert.equal(fs.existsSync(`${out}.missing`), false);
    assert.equal(cli('--out', out, '--verify-existing', '--trust-base', repo.base).status, 1, 'wrong selected format');
    const original = saved.get(out);
    for (const corrupt of ['{', original.replace(/"contentDigest": "[a-f0-9]+"/, '"contentDigest": "bad"')]) {
        fs.writeFileSync(out, corrupt);
        assert.equal(cli(...extension, '--out', out, '--verify-existing', '--trust-base', repo.base).status, 1);
        assert.equal(fs.readFileSync(out, 'utf8'), corrupt);
    }
    fs.writeFileSync(out, original);
    repo.write(SUPPORTING_FILES.stars[0], '{tampered');
    const failedBuild = cli(...extension, '--out', out, '--trust-base', repo.base);
    assert.equal(failedBuild.status, 1); assert.ok(fs.readFileSync(out, 'utf8') === original);
    assert.equal(fs.readdirSync(output).some(file => file.includes('.tmp-')), false);
    console.log(`projection CLI: ${modes.length} build/check/verify modes, ${invalid.length} invalid argument cases, separated atomic outputs and preserved failures passed`);
} finally { repo.cleanup(); fs.rmSync(output, { recursive: true, force: true }); }
