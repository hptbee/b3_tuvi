import { SUPPORTING_ADDITION_FILES } from '../../backend/src/knowledge/stars/supportingRegistrations.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, HISTORICAL_BASELINE, PROPOSAL_CHECKPOINT, validateVanXuongCompatibility as validate } from './validate-van-xuong-compat.mjs';
import { PROPOSAL_PATH, validateProposal } from '../../docs/knowledge/research/van-xuong-editorial-revision-v2/validate-proposal.mjs';
import { LIBRARIES, readLibraryInputs, deriveRelease, serialize } from '../../backend/scripts/buildStarRelease.mjs';
import { CONTEXTUAL_PATHS, readContextualInputs, deriveContextualRelease } from '../../backend/scripts/buildContextualRelease.mjs';
import { aiFixtureTexts } from '../../backend/test/fixtures/aiReleaseFixtures.mjs';

const proposal = JSON.parse(fs.readFileSync(path.join(ROOT, PROPOSAL_PATH), 'utf8'));
const proposalDir = path.posix.dirname(PROPOSAL_PATH);
const lf = (value) => value.replace(/\r\n/g, '\n');
const read = (root, relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const write = (root, relative, text) => {
    fs.mkdirSync(path.dirname(path.join(root, relative)), { recursive: true });
    fs.writeFileSync(path.join(root, relative), text);
};
const pathsUnder = (root, relative) => fs.readdirSync(path.join(root, relative), { withFileTypes: true }).flatMap((entry) => {
    const file = `${relative}/${entry.name}`;
    return entry.isDirectory() ? pathsUnder(root, file) : [file];
});
function fixture(t) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3 vx compatibility '));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const files = new Set([
        ...SUPPORTING_ADDITION_FILES,
        ...pathsUnder(ROOT, proposalDir), ...Object.keys(proposal.filePins), ...proposal.evidence.map((e) => e.path),
        ...Object.values(LIBRARIES).flatMap((library) => Object.values(library.paths)),
        ...Object.values(CONTEXTUAL_PATHS), ...pathsUnder(ROOT, 'docs/knowledge/releases')
    ]);
    for (const file of files) write(root, file, read(ROOT, file));
    return root;
}
const snapshot = (root) => pathsUnder(root, 'docs').concat(pathsUnder(root, 'backend')).sort().map((file) => [file, read(root, file)]);
async function checkedReadOnly(root, mode = 'current') {
    const before = snapshot(root);
    const result = await validate({ root, mode });
    assert.deepEqual(snapshot(root), before, 'validator must not change, create or remove input files');
    return result;
}
const rejected = async (root, pattern) => {
    const result = await checkedReadOnly(root);
    assert.ok(result.problems.length, 'a corrupted fixture must fail');
    assert.match(result.problems.join('\n'), pattern);
    return result;
};

test('historical and current modes identify separate trust boundaries and stay read-only', async (t) => {
    const root = fixture(t);
    const historical = await checkedReadOnly(root, 'historical');
    assert.deepEqual(historical.problems, []);
    assert.equal(historical.historicalBaseline, HISTORICAL_BASELINE);
    assert.equal(historical.proposalCheckpoint, PROPOSAL_CHECKPOINT);
    assert.deepEqual(historical.currentArtifactChecks, [], 'historical mode never certifies current artifacts');
    const current = await checkedReadOnly(root);
    assert.deepEqual(current.problems, []);
    assert.deepEqual(current.currentArtifactChecks.map((c) => c.status), ['PASS', 'PASS']);
    // Frozen validator keeps its original assumptions and still rejects migrated release artifacts.
    assert.ok(validateProposal(proposal).some((p) => p.includes('Frozen/governance input changed: backend/')));
    assert.ok(current.historicalGovernanceDrift.some((p) => p.path.endsWith('star-release.v2.json')));
});

for (const ending of ['CRLF', 'mixed']) test(`compatibility accepts ${ending} inputs, including frozen wording and current artifacts`, async (t) => {
    const root = fixture(t);
    for (const [file, text] of snapshot(root)) {
        const lines = lf(text).split('\n');
        write(root, file, lines.map((line, i) => line + (i === lines.length - 1 ? '' : ending === 'CRLF' || i % 2 ? '\r\n' : '\n')).join(''));
    }
    assert.deepEqual((await checkedReadOnly(root)).problems, []);
});

for (const [label, mutate] of [
    ['candidate wording', (p) => { p.proposedEditorial.overviewVi += ' FORGED'; }],
    ['candidate digest', (p) => { p.candidateContentDigest = 'a'.repeat(64); }],
    ['source pointer', (p) => { p.evidence[0].startLine++; }],
    ['baseline', (p) => { p.baseline = 'f'.repeat(40); }]
]) test(`frozen ${label} corruption fails even when it is valid JSON`, async (t) => {
    const root = fixture(t);
    const copy = structuredClone(proposal);
    mutate(copy);
    write(root, PROPOSAL_PATH, serialize(copy));
    await rejected(root, /Frozen proposal changed/);
});

test('frozen validator edits and added or deleted frozen files fail closed', async (t) => {
    for (const mutation of ['validator', 'added', 'deleted']) {
        const root = fixture(t);
        if (mutation === 'validator') write(root, `${proposalDir}/validate-proposal.mjs`, '// validation bypass\n');
        if (mutation === 'added') write(root, `${proposalDir}/extra.json`, '{}');
        if (mutation === 'deleted') fs.unlinkSync(path.join(root, PROPOSAL_PATH));
        await rejected(root, /Frozen proposal (changed|path set changed)/);
    }
});

test('historical mode reproduces baseline evidence; current mode rejects changed live source or packet', async (t) => {
    for (const file of [proposal.evidence[0].path, 'docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json']) {
        const root = fixture(t);
        write(root, file, `${read(root, file)}\nCORRUPTED\n`);
        assert.deepEqual((await checkedReadOnly(root, 'historical')).problems, []);
        await rejected(root, /Source file hash mismatch|Frozen\/governance input changed|Malformed or unreadable/);
    }
});

for (const file of [LIBRARIES.starLibraryV2.paths.artifact, LIBRARIES.supportingStarsV1.paths.artifact, CONTEXTUAL_PATHS.artifact]) {
    test(`current canonical check rejects corrupted artifact: ${file}`, async (t) => {
        const root = fixture(t);
        const value = JSON.parse(read(root, file));
        value.policy = 'forged-policy';
        write(root, file, serialize(value));
        const result = await rejected(root, /Current artifact check failed/);
        assert.ok(result.problems.some((problem) => problem.includes(file) && problem.includes('stale')));
        assert.deepEqual((await checkedReadOnly(root, 'historical')).problems, []);
    });
}

test('malformed current AI governance cannot be excused as historical drift', async (t) => {
    const root = fixture(t);
    write(root, LIBRARIES.starLibraryV2.paths.aiReviewers, '{"profiles":[],"profiles":[]}');
    await rejected(root, /Current artifact check failed/);
});

test('a legitimate-shaped synthetic tu_vi release remains compatible without any real approval or fixed counts', async (t) => {
    const root = fixture(t);
    const main = LIBRARIES.starLibraryV2;
    // The effective packet: committed per-record revisions (docs/knowledge/releases/<lib>/revisions) apply.
    const texts = aiFixtureTexts(main, readLibraryInputs(main, root).packet, { approve: ['tu_vi'] });
    for (const key of ['aiLedger', 'aiReviewers', 'reviewers']) write(root, main.paths[key], texts[key]);
    for (const [file, text] of Object.entries(texts.reports)) write(root, file, text);
    for (const library of Object.values(LIBRARIES)) {
        const { artifact, evaluation } = deriveRelease(library, readLibraryInputs(library, root));
        if (library === main) assert.deepEqual(evaluation.eligibleStarIds, ['tu_vi']);
        write(root, library.paths.artifact, serialize(artifact));
    }
    write(root, CONTEXTUAL_PATHS.artifact, serialize(deriveContextualRelease(readContextualInputs(undefined, root)).artifact));
    assert.deepEqual((await checkedReadOnly(root)).problems, []);
});

test('CLI requires an explicit mode and refuses write/root options before reading private inputs', () => {
    for (const args of [[], ['--write'], ['--current', '--write'], ['--root', os.tmpdir()], ['--unknown']]) {
        const run = spawnSync(process.execPath, [path.join(ROOT, 'scripts/research/validate-van-xuong-compat.mjs'), ...args], { encoding: 'utf8' });
        assert.equal(run.status, 1);
        assert.equal(run.stdout, '');
        assert.match(run.stderr, /Usage:/);
    }
});

test('historical verification fails closed when Git history cannot be read', (t) => {
    const emptyPath = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-vx-no-git-'));
    t.after(() => fs.rmSync(emptyPath, { recursive: true, force: true }));
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.toLowerCase() !== 'path'));
    env.PATH = emptyPath;
    const run = spawnSync(process.execPath, [path.join(ROOT, 'scripts/research/validate-van-xuong-compat.mjs'), '--historical'], { env, encoding: 'utf8' });
    assert.equal(run.status, 1);
    const result = JSON.parse(run.stdout);
    assert.match(result.problems.join(), /Historical\/proposal integrity failed/);
    assert.deepEqual(result.currentArtifactChecks, []);
});
