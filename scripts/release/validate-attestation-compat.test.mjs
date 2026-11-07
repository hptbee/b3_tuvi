// Compatibility and zero-publication tests C01-C07 of the inert attestation validator
// (docs/engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md section 9). Run: node --test scripts/release/validate-attestation-compat.test.mjs
// They prove the validator cannot change any release outcome while revision 3.1 is unadopted. Everything is SYNTHETIC.
import { SUPPORTING_ADDITION_FILES } from '../../backend/src/knowledge/stars/supportingRegistrations.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LIBRARIES, PATHS, SUPPORTING_PATHS, readReports, reportsSha256 } from '../../backend/scripts/buildStarRelease.mjs';
import * as policy from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { attestationPath } from '../../backend/src/knowledge/attestation/reviewAttestation.js';
import { FIXTURE_DIGEST, FIXTURE_LIBRARY, FIXTURE_STAR, attestationText, fixtureAttestation, fixtureReport, fixtureTranscript, reportText } from './validate-attestation.fixtures.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lf = (t) => t.replace(/\r\n/g, '\n');
const sha = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const ATTEST_DIR = path.join(ROOT, 'backend/src/knowledge/attestation');
const NEW_SCRIPTS = /^validate-attestation[\w.-]*\.mjs$/;
const isNewFile = (file) => file.startsWith(`${ATTEST_DIR}${path.sep}`) || (path.dirname(file) === path.join(ROOT, 'scripts/release') && NEW_SCRIPTS.test(path.basename(file)));

function sourceFiles(dir) {
    const out = [];
    const walk = (current) => {
        if (!fs.existsSync(current)) return;
        for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
            const full = path.join(current, entry.name);
            if (entry.isDirectory()) { if (entry.name !== 'node_modules') walk(full); } else if (/\.(?:js|mjs)$/.test(entry.name)) out.push(full);
        }
    };
    walk(dir);
    return out;
}

test('C01 nothing outside the validator and its module reaches or mentions the attestation module', () => {
    const entries = ['backend/server.js', 'backend/src/app.js', 'backend/scripts/buildStarRelease.mjs', 'backend/scripts/buildContextualRelease.mjs',
        'backend/scripts/buildV3Release.mjs', 'scripts/release/check-star-ledger.mjs', 'scripts/release/record-ai-review.mjs', 'scripts/release/prepare-ai-review.mjs',
        'backend/src/knowledge/stars/aiReleasePolicy.js', 'backend/src/knowledge/stars/starReleaseV2.js', 'backend/src/knowledge/stars/supportingStarRelease.js',
        'backend/src/knowledge/v3Release/v3Policy.js', 'backend/src/knowledge/v3Release/v3Runtime.js', 'backend/src/knowledge/contextualRelease/contextualReleasePolicy.js']
        .map((p) => path.join(ROOT, p));
    entries.push(...sourceFiles(path.join(ROOT, 'backend/src/routes')));
    for (const entry of entries) assert(fs.existsSync(entry), `entry point exists: ${rel(entry)}`);
    const specifier = /(?:\bimport|\bexport)\s+(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
    const seen = new Set();
    const queue = [...entries];
    while (queue.length) {
        const file = queue.pop();
        if (seen.has(file)) continue;
        seen.add(file);
        assert(!file.startsWith(`${ATTEST_DIR}${path.sep}`), `${rel(file)} is reachable from a release entry point`);
        for (const match of fs.readFileSync(file, 'utf8').matchAll(specifier)) {
            const spec = match[1] ?? match[2];
            if (!spec.startsWith('.')) continue;
            const target = path.resolve(path.dirname(file), spec);
            if (fs.existsSync(target) && fs.statSync(target).isFile()) queue.push(target);
        }
    }
    assert(seen.size > 30, `the walk visited ${seen.size} files`);
    const scanned = [...sourceFiles(path.join(ROOT, 'backend/src')), ...sourceFiles(path.join(ROOT, 'backend/scripts')), ...sourceFiles(path.join(ROOT, 'scripts/release'))]
        .filter((file) => !isNewFile(file));
    assert(scanned.length > 50);
    for (const file of scanned) {
        const text = fs.readFileSync(file, 'utf8');
        assert(!text.includes('knowledge/attestation/'), `${rel(file)} names the attestation module`);
        assert(!text.includes('b3.ai-review-attestation'), `${rel(file)} names the attestation schema`);
    }
});

test('C02 the evaluator surface is unchanged', () => {
    assert(Object.keys(policy.REASONS).every((key) => !key.startsWith('ATTEST_')));
    assert(Object.values(policy.REASONS).every((value) => !String(value).startsWith('ATTEST_')));
    assert.deepEqual([...policy.REPORT_KEYS], ['schema', 'libraryId', 'starId', 'reviewedDigest', 'profileId', 'model', 'rubricVersion', 'reviewedAt', 'decision', 'dimensions', 'summary', 'unresolved']);
    assert.deepEqual([...policy.REPORT_OPTIONAL_KEYS], ['provenanceEvidence', 'escalationReason']);
    assert.deepEqual([...policy.AI_DECISION_KEYS], ['decision', 'profileId', 'model', 'rubricVersion', 'reviewedAt', 'reviewedDigest', 'reportPath', 'reportSha256', 'dimensions', 'note']);
    assert.deepEqual([...policy.AI_ENTRY_KEYS], ['recordId', 'starId', 'contentDigest', 'sourceRevision', 'editorialVersion', 'aiVerification', 'sourceAuthentication', 'rights']);
    assert.equal(policy.RELEASE_POLICY, 'b3-release-policy/3');
});

test('C03 tripwire: no attestation is committed (removed only by the change that implements adopted revision 3.1, gate G6)', () => {
    const releases = path.join(ROOT, 'docs/knowledge/releases');
    for (const name of fs.readdirSync(releases, { withFileTypes: true })) {
        if (name.isDirectory()) assert.equal(fs.existsSync(path.join(releases, name.name, 'attestations')), false, `${name.name}/attestations exists; remove this tripwire only with the change that implements adopted revision 3.1 (gate G6)`);
    }
    const needle = Buffer.from('b3.ai-review-attestation/1');
    const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                assert.notEqual(entry.name, 'attestations', `${rel(full)}: a directory named attestations is committed under docs/knowledge/`);
                walk(full);
            } else if (entry.isFile()) {
                assert(!fs.readFileSync(full).includes(needle), `${rel(full)} holds an attestation; remove this tripwire only with the change that implements adopted revision 3.1 (gate G6)`);
            }
        }
    };
    walk(path.join(ROOT, 'docs/knowledge'));
});

function fixtureTree(t) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-attest-compat-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const put = (relPath, text) => { fs.mkdirSync(path.dirname(path.join(tmp, relPath)), { recursive: true }); fs.writeFileSync(path.join(tmp, relPath), text); };
    return { tmp, put };
}
function addFixtureReportAndAttestation(put, libraryId) {
    const report = fixtureReport({ libraryId });
    const buf = fixtureTranscript({ report });
    const attestation = fixtureAttestation(report, buf);
    put(attestation.reportPath, reportText(report));
    put(attestationPath(libraryId, FIXTURE_STAR, FIXTURE_DIGEST), attestationText(attestation));
    return attestation.reportPath;
}

test('C04 builders cannot see attestations', (t) => {
    const { tmp, put } = fixtureTree(t);
    const reportPath = `docs/knowledge/releases/${FIXTURE_LIBRARY}/ai-reviews/${FIXTURE_STAR}-ffffffffffff.json`;
    put(reportPath, reportText(fixtureReport()));
    const without = readReports(LIBRARIES.starLibraryV2, tmp);
    const hashWithout = reportsSha256(without);
    addFixtureReportAndAttestation(put, FIXTURE_LIBRARY);
    const withAttestations = readReports(LIBRARIES.starLibraryV2, tmp);
    assert.deepEqual(Object.keys(withAttestations), [reportPath]);
    assert.equal(reportsSha256(withAttestations), hashWithout);
});

test('C05 the checker cannot see attestations', (t) => {
    const { tmp, put } = fixtureTree(t);
    const reportPath = addFixtureReportAndAttestation(put, FIXTURE_LIBRARY);
    const checker = pathToFileURL(path.join(ROOT, 'scripts/release/check-star-ledger.mjs')).href;
    const code = `import { listReportFiles } from ${JSON.stringify(checker)}; console.log(JSON.stringify(listReportFiles('docs/knowledge/releases/${FIXTURE_LIBRARY}/ai-reviews')));`;
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { cwd: tmp, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout.trim()), [reportPath]);
});

/** A temporary copy of the release inputs of both star libraries, built like scratch() in ai-review-tools.test.mjs (registry kept as committed) plus both artifacts. */
function releaseCopy(t) {
    const { tmp, put } = fixtureTree(t);
    const read = (relPath) => lf(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
    for (const relPath of new Set([...Object.values(PATHS), ...Object.values(SUPPORTING_PATHS), ...SUPPORTING_ADDITION_FILES])) put(relPath, read(relPath));
    for (const relPath of [PATHS.packet, SUPPORTING_PATHS.packet]) {
        for (const def of Object.values(JSON.parse(read(relPath)).sourceFiles ?? {})) if (def?.path && fs.existsSync(path.join(ROOT, def.path))) put(def.path, read(def.path));
    }
    for (const lib of Object.values(LIBRARIES)) {
        for (const dir of [lib.reviewsDir, lib.revisionsDir].filter(Boolean)) {
            if (!fs.existsSync(path.join(ROOT, dir))) continue;
            for (const name of fs.readdirSync(path.join(ROOT, dir))) if (name.endsWith('.json')) put(`${dir}/${name}`, read(`${dir}/${name}`));
        }
    }
    return { tmp, put };
}
const runBuilder = (script, { root, cwd = ROOT }) => {
    const env = { ...process.env };
    if (root) env.STAR_RELEASE_ROOT = root; else delete env.STAR_RELEASE_ROOT;
    const r = spawnSync(process.execPath, [path.join(ROOT, script), '--check'], { cwd, env, encoding: 'utf8' });
    return { status: r.status, stdout: r.stdout, stderr: r.stderr };
};

test('C06 builder output is byte-identical with and without attestations', (t) => {
    const { tmp, put } = releaseCopy(t);
    const artifacts = [PATHS.artifact, SUPPORTING_PATHS.artifact];
    const hashes = () => artifacts.map((a) => sha(lf(fs.readFileSync(path.join(tmp, a), 'utf8'))));
    const first = runBuilder('backend/scripts/buildStarRelease.mjs', { root: tmp });
    assert.equal(first.status, 0, first.stdout + first.stderr);
    const hashesBefore = hashes();
    // Attestations only: ai-reviews/ is untouched.
    for (const libraryId of [FIXTURE_LIBRARY, 'supporting-stars-v1']) {
        const report = fixtureReport({ libraryId });
        put(attestationPath(libraryId, FIXTURE_STAR, FIXTURE_DIGEST), attestationText(fixtureAttestation(report, fixtureTranscript({ report }))));
    }
    assert(fs.existsSync(path.join(tmp, 'docs/knowledge/releases/star-library-v2/attestations')));
    assert(fs.existsSync(path.join(tmp, 'docs/knowledge/releases/supporting-stars-v1/attestations')));
    const second = runBuilder('backend/scripts/buildStarRelease.mjs', { root: tmp });
    assert.equal(second.status, 0, second.stdout + second.stderr);
    assert.deepEqual(second, first);
    assert.deepEqual(hashes(), hashesBefore);
});

test('C07 the real repository is untouched by the builders', () => {
    const files = [PATHS.artifact, SUPPORTING_PATHS.artifact, 'backend/src/knowledge/contextualRelease/contextual-release.v1.json', 'backend/src/knowledge/v3Release/v3-release.v1.json',
        PATHS.aiLedger, 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json', PATHS.aiReviewers];
    const hashes = () => files.map((f) => sha(lf(fs.readFileSync(path.join(ROOT, f), 'utf8'))));
    const before = hashes();
    for (const script of ['backend/scripts/buildStarRelease.mjs', 'backend/scripts/buildContextualRelease.mjs', 'backend/scripts/buildV3Release.mjs']) {
        const r = runBuilder(script, { root: null });
        assert.equal(r.status, 0, `${script}: ${r.stdout}${r.stderr}`);
    }
    assert.deepEqual(hashes(), before);
});
