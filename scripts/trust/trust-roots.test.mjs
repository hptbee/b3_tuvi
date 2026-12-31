import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTrustRoots, covered, pathspec, isTestExempt, isImmutableRecord } from './trust-roots.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const manifest = loadTrustRoots(readFileSync(join(ROOT, 'scripts/trust/trust-roots.json'), 'utf8'));

const AUTHORITY_DIRS = ['backend/src/knowledge/semantics/domainContracts/', 'backend/src/knowledge/attestation/'];
const SCAN_DIRS = ['backend/src', 'backend/scripts', 'backend/private', 'scripts', '.github/scripts', 'frontend/src'];
const CODE_RE = /\.(js|mjs|cjs)$/;

function walk(rel, out) {
    const abs = join(ROOT, rel);
    if (!existsSync(abs)) return;
    for (const name of readdirSync(abs)) {
        if (name === 'node_modules' || name === '.git') continue;
        const childRel = `${rel}/${name}`;
        const st = statSync(join(ROOT, childRel));
        if (st.isDirectory()) walk(childRel, out);
        else if (CODE_RE.test(name)) out.push(childRel);
    }
}

/** Static import/export-from, side-effect import, dynamic import('...') and require('...') string specifiers. */
export function specifiers(src) {
    const found = new Set();
    const res = [
        /\b(?:import|export)\s[^'"`;]*?\sfrom\s*['"]([^'"]+)['"]/g,
        /\bimport\s*['"]([^'"]+)['"]/g,
        /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
        /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
    ];
    for (const re of res) for (const m of src.matchAll(re)) found.add(m[1]);
    return [...found];
}

function resolveRel(fromFile, spec, files) {
    if (!spec.startsWith('.')) return null;
    const base = posix.normalize(posix.join(posix.dirname(fromFile), spec));
    for (const cand of [base, `${base}.js`, `${base}.mjs`, `${base}.cjs`, `${base}/index.js`, `${base}/index.mjs`]) {
        if (files.has(cand)) return cand;
    }
    return null;
}

/** files: Map<repoRelPath, sourceText>. Returns offenders: non-test importers of an authority module that no trust root covers. */
export function auditImporters(files, mf) {
    const loaders = new Set(mf.authorityLoaders);
    const isAuthority = (p) => loaders.has(p) || AUTHORITY_DIRS.some((d) => p.startsWith(d));
    const offenders = [];
    for (const [file, src] of files) {
        if (isTestExempt(file, mf) || covered(file, mf)) continue;
        for (const spec of specifiers(src)) {
            const target = resolveRel(file, spec, files);
            if (target && isAuthority(target)) offenders.push({ file, imports: target });
        }
    }
    return offenders;
}

test('manifest schema loads and rejects malformed input', () => {
    assert.equal(manifest.schema, 'b3.trust-roots/1');
    assert.throws(() => loadTrustRoots('{}'), /TRUST_ROOTS_INVALID/);
    assert.throws(() => loadTrustRoots('nope'), /TRUST_ROOTS_INVALID/);
    assert.throws(() => loadTrustRoots(JSON.stringify({ schema: 'b3.trust-roots/1', roots: [{ path: '../x', kind: 'file' }] })), /TRUST_ROOTS_INVALID/);
    assert.throws(() => loadTrustRoots(JSON.stringify({ schema: 'b3.trust-roots/1', roots: [{ path: 'a/*', kind: 'dir' }] })), /TRUST_ROOTS_INVALID/);
});

test('covered() matches dirs by prefix, files exactly, and not by sibling-name prefix', () => {
    assert.ok(covered('.github/workflows/ci.yml', manifest));
    assert.ok(covered('backend/src/knowledge/semantics/domainContracts/authority.js', manifest));
    assert.ok(covered('./scripts\\trust/trust-roots.json', manifest));
    assert.ok(!covered('scripts/trustworthy/x.js', manifest));
    assert.ok(covered('scripts/evaluation/phase9ADiagnosisWorker.mjs', manifest));
    assert.ok(!covered('scripts/evaluation/phase9ADiagnosisWorker.mjs.bak', manifest));
    assert.ok(!covered('scripts/evaluation/unrelatedWorker.mjs', manifest));
    assert.ok(!covered('backend/src/app.jsx', manifest));
    assert.ok(isImmutableRecord('docs/planning/adoption/M3-D3.adoption.json', manifest));
});

test('(a) every CODEOWNERS path is covered by the manifest', () => {
    const lines = readFileSync(join(ROOT, '.github/CODEOWNERS'), 'utf8').split(/\r?\n/);
    const paths = lines.map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/)[0]);
    assert.ok(paths.length > 10);
    const missing = paths.filter((p) => !covered(p.replace(/^\//, ''), manifest));
    assert.deepEqual(missing, [], `CODEOWNERS paths missing from trust-roots.json: ${missing.join(', ')}`);
});

test('(b) every root exists in the working tree unless marked mayBeAbsent', () => {
    const gone = manifest.roots.filter((r) => !r.mayBeAbsent && !existsSync(join(ROOT, r.path)));
    assert.deepEqual(gone.map((r) => r.path), []);
    for (const r of manifest.roots) {
        if (existsSync(join(ROOT, r.path))) assert.equal(statSync(join(ROOT, r.path)).isDirectory(), r.kind === 'dir', r.path);
    }
    for (const p of manifest.authorityLoaders) assert.ok(existsSync(join(ROOT, p)), `authorityLoader missing: ${p}`);
    for (const p of manifest.immutableRecords) assert.ok(manifest.roots.some((r) => r.path === p), `immutable record not a root: ${p}`);
});

test('(c) import audit: every non-test importer of an authority module is under a trust root', () => {
    const rels = [];
    for (const d of SCAN_DIRS) walk(d, rels);
    assert.ok(rels.length > 100, 'scan found too few files');
    const files = new Map(rels.map((r) => [r, readFileSync(join(ROOT, r), 'utf8')]));
    const offenders = auditImporters(files, manifest);
    assert.deepEqual(offenders, [], `uncovered importers of authority modules (add to trust-roots.json roots):\n${offenders.map((o) => `${o.file} -> ${o.imports}`).join('\n')}`);
});

test('(c) synthetic: audit catches a new uncovered importer, static, dynamic and export-from', () => {
    const files = new Map([
        ['backend/src/knowledge/semantics/domainContracts/authority.js', 'export const x = 1;'],
        ['backend/src/knowledge/semantics/domainContracts/contracts.js', 'export const y = 1;'],
        ['backend/src/knowledge/attestation/policyAdoption.js', 'export const z = 1;'],
        ['backend/src/knowledge/stars/starReleaseGates.js', 'export const g = 1;'],
        ['backend/src/newfeature/useAuthority.js', "import { x } from '../knowledge/semantics/domainContracts/authority.js';"],
        ['backend/src/newfeature/lazy.js', "export async function f() { return import('../knowledge/attestation/policyAdoption.js'); }"],
        ['backend/src/newfeature/reexport.js', "export { y } from '../knowledge/semantics/domainContracts/contracts';"],
        ['backend/src/newfeature/gates.js', "import * as g from '../knowledge/stars/starReleaseGates.js';"],
        ['backend/src/newfeature/innocent.js', "import fs from 'node:fs'; import { q } from './useAuthority.js';"],
        ['backend/src/newfeature/useAuthority.test.js', "import { x } from '../knowledge/semantics/domainContracts/authority.js';"],
        ['backend/test/foo.test.mjs', "import { x } from '../src/knowledge/semantics/domainContracts/authority.js';"],
        ['backend/src/routes/starRoutes.js', "import { g } from '../knowledge/stars/starReleaseGates.js';"],
    ]);
    const got = auditImporters(files, manifest).map((o) => o.file).sort();
    assert.deepEqual(got, [
        'backend/src/newfeature/gates.js',
        'backend/src/newfeature/lazy.js',
        'backend/src/newfeature/reexport.js',
        'backend/src/newfeature/useAuthority.js',
    ]);
    // once the owner adds the new module to the manifest, the audit is clean
    const widened = loadTrustRoots(JSON.stringify({ ...JSON.parse(readFileSync(join(ROOT, 'scripts/trust/trust-roots.json'), 'utf8')), roots: [...manifest.roots, { path: 'backend/src/newfeature/', kind: 'dir', category: 't', why: 't' }] }));
    assert.deepEqual(auditImporters(files, widened), []);
});

test('(d) OD_M1_FINAL_DECISIONS.md pathspec block equals pathspec(manifest)', () => {
    const doc = readFileSync(join(ROOT, 'docs/planning/OD_M1_FINAL_DECISIONS.md'), 'utf8').replace(/\r\n/g, '\n');
    const b = '<!-- trust-roots:pathspec:begin -->';
    const e = '<!-- trust-roots:pathspec:end -->';
    const i = doc.indexOf(b);
    const j = doc.indexOf(e);
    assert.ok(i >= 0 && j > i, 'pathspec block markers missing');
    assert.equal(doc.indexOf(b, i + 1), -1, 'duplicate begin marker');
    const block = doc.slice(i + b.length, j);
    const m = block.match(/```[a-z]*\n([\s\S]*?)\n```/);
    assert.ok(m, 'fenced block missing');
    assert.deepEqual(m[1].split('\n'), pathspec(manifest));
});

test('CLI --pathspec prints the same lines', async () => {
    const { execFileSync } = await import('node:child_process');
    const out = execFileSync(process.execPath, [join(ROOT, 'scripts/trust/trust-roots.mjs'), '--pathspec'], { encoding: 'utf8' });
    assert.deepEqual(out.trimEnd().split('\n'), pathspec(manifest));
});

test('CLI runs when invoked through a junction/symlink path (realpath main-guard)', async () => {
    const { execFileSync, spawnSync } = await import('node:child_process');
    const { mkdtempSync, symlinkSync, rmSync, realpathSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const holder = realpathSync(mkdtempSync(join(tmpdir(), 'b3-trustroots-link-')));
    const link = join(holder, 'trustlink');
    try {
        if (process.platform === 'win32') {
            const m = spawnSync('cmd', ['/c', 'mklink', '/J', link, join(ROOT, 'scripts/trust')], { encoding: 'utf8' });
            assert.equal(m.status, 0, `mklink /J failed (test must not skip): ${m.stdout}${m.stderr}`);
        } else symlinkSync(join(ROOT, 'scripts/trust'), link, 'dir');
        const out = execFileSync(process.execPath, [join(link, 'trust-roots.mjs'), '--pathspec'], { encoding: 'utf8' });
        assert.deepEqual(out.trimEnd().split('\n'), pathspec(manifest));
    } finally {
        rmSync(link, { recursive: true, force: true });
        rmSync(holder, { recursive: true, force: true });
    }
});

test('research packet modules executed in-process (reuse closure) are trust roots; explicit domainContracts file entries are pruned from the pathspec', () => {
    // transitive static relative-import closure of the research-ci.config.json `reuse` entries
    const cfg = JSON.parse(readFileSync(join(ROOT, 'scripts/research/research-ci.config.json'), 'utf8'));
    const seen = new Set();
    const queue = Object.values(cfg.reuse);
    while (queue.length) {
        const f = queue.pop();
        if (seen.has(f)) continue;
        seen.add(f);
        for (const s of specifiers(readFileSync(join(ROOT, f), 'utf8'))) if (s.startsWith('.')) queue.push(posix.normalize(posix.join(posix.dirname(f), s)));
    }
    assert.ok(seen.size >= 14, `closure unexpectedly small: ${[...seen].join(', ')}`);
    const uncovered = [...seen].filter((f) => !covered(f, manifest));
    assert.deepEqual(uncovered, [], `reuse closure modules not under a trust root: ${uncovered.join(', ')}`);
    // docs/knowledge/research as a whole stays too broad
    assert.ok(!manifest.roots.some((r) => r.path === 'docs/knowledge/research/'));

    const explicit = ['loadAuthority', 'd245Contracts', 'd2FormationAuthority', 'd4Synthesis', 'd5VoChinhDieu'].map((n) => `backend/src/knowledge/semantics/domainContracts/${n}.js`);
    for (const p of explicit) {
        const r = manifest.roots.find((x) => x.path === p);
        assert.ok(r && r.kind === 'file' && r.mayBeAbsent === true, `explicit entry ${p}`);
        assert.ok(covered(p, manifest));
    }
    // file entries nested under a dir root add nothing to the pathspec; no pathspec entry is nested under another
    const spec = pathspec(manifest);
    for (const p of explicit) assert.ok(!spec.includes(p), `${p} should be pruned`);
    assert.ok(spec.includes('backend/src/knowledge/semantics/domainContracts'));
    for (const a of spec) for (const b of spec) assert.ok(a === b || !a.startsWith(`${b}/`), `${a} nested under ${b}`);
    assert.equal(new Set(spec).size, spec.length);

    const m3 = manifest.roots.find((r) => r.path === 'docs/planning/m3-domain-decisions.v1.json');
    assert.equal(m3.expectedLfSha256AfterPr329, '077a0803c68204d426d4b4e78f1c922abd8ab86deb1483cea443c9cba107b67a');
    assert.match(m3.why, /informational/i);
    assert.match(m3.why, /not enforced/i);
    assert.ok(manifest.authorityLoaders.includes('scripts/trust/oa1-adapter.mjs'));
});

test('manifest covers package.json, backend/package.json, .gitattributes and the EOL correction records', () => {
    for (const p of ['package.json', 'backend/package.json', '.gitattributes', 'docs/planning/OD_RESEARCH_FREEZE_EOL_CORRECTION.pending-config-patch.json', 'docs/planning/OD_RESEARCH_FREEZE_EOL_OWNER_RUNBOOK.md', 'docs/planning/OD_RESEARCH_FREEZE_EOL_CORRECTION.md']) {
        assert.ok(covered(p, manifest), p);
    }
});
