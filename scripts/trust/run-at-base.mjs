#!/usr/bin/env node
// Trusted-base runner: run a repository script AS IT WAS AT A TRUSTED BASE COMMIT, against the working tree being judged.
//
//   node run-at-base.mjs --base <40-hex sha> [--trusted-ref refs/remotes/origin/main] -- <repo-relative script> [args...]
//
// Security principle: code from the evaluated head must not judge itself. A head that rewrites its own validator to
// "always pass" would otherwise defeat the check. This runner materialises the BASE revision's `scripts/` and
// `backend/src/` trees plus `package.json` / `backend/package.json` into a fresh temp directory and executes the target
// from there, with cwd = the repository root (the head working tree), so the base code reads head DATA.
//
// Dependency-free (node: builtins only): extract it from a trusted commit and run it alone:
//   git show <trusted>:scripts/trust/run-at-base.mjs > run-at-base.mjs
//
// Fails closed (exit 1, message `FAIL BASE_RUNNER_<CODE>: ...`) unless: the target is on the built-in allowlist
// (DEFAULT_ALLOWLIST; only an exported-function parameter can change it, for tests); the repo has no refs/replace/*,
// no info/grafts and is not shallow (git runs with --no-replace-objects and GIT_NO_REPLACE_OBJECTS=1); the child gets an
// allowlisted environment (no NODE_OPTIONS/NODE_PATH/STAR_RELEASE_ROOT/GIT_*) and a realpath'd temp dir; a target that
// exits 0 without printing anything fails (BASE_RUNNER_NO_OUTPUT: its main-guard probably did not fire);
// base is a full 40-hex sha resolving to a commit;
// base is an ancestor of HEAD and of the trusted ref; the target exists at base inside the materialised trees; the
// materialised trees contain no symlink (120000) or gitlink (160000) entries.
//
// WINDOWS: child_process may resolve `git.exe` / `node.exe` from the current directory before PATH. Run from a fresh clone
// whose cwd holds no planted executables (CI is Linux and unaffected).
//
// RESIDUAL (documented limitation): only the files materialised above are base bytes. Anything the base script loads by a
// WORKING-TREE path (process.cwd()/repoRoot-relative reads, e.g. validate-research.mjs importing the policy.reuse.* packet
// modules from docs/knowledge/research/**) still executes head bytes. validate-research.mjs refuses (before importing) any
// reuse module, or any file in its static relative-import closure, whose bytes differ from the base (reuseClosureProblems); that protection applies once it is on the base. Bare-package imports (node_modules) do not resolve
// from the temp directory either; scripts run this way must be dependency-free or use only node: builtins.
// The sha-pinned base must itself be trusted (ancestor of the trusted ref); this runner does not prove who wrote it.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, writeSync, rmSync, realpathSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';

export const TREES = ['scripts', 'backend/src', 'backend/scripts', 'package.json', 'backend/package.json'];
const SHA_RE = /^[0-9a-f]{40}$/;

// Targets that may be run. Review of these targets (not a machine proof) found that they take their DATA root from
// process.cwd() (the runner executes the target from a temp copy of the base code with cwd = the working tree), and a test
// (run-at-base.test.mjs) walks their static relative imports to prove every reachable module lies inside TREES. Dynamic
// imports with computed specifiers are not covered by that walk. Scripts that derive a data root from import.meta.url
// (audit-integrity, wave2-integrity, validate-van-xuong-compat, validate-attestation) would validate the temp dir instead:
// NOT allowed. validate-research.mjs passes root: process.cwd() to validateAuditData/validateWave2Data, so it is allowed;
// a base that predates that change still uses its import.meta.url ROOT (fails closed: the temp dir lacks the data).
export const DEFAULT_ALLOWLIST = Object.freeze([
    'scripts/research/validate-research.mjs',
    'scripts/research/freeze-research.mjs',
    'scripts/release/check-star-ledger.mjs',
    'scripts/release/validate-attestation-enforce.mjs',
]);

class Fail extends Error {
    constructor(code, msg) { super(`FAIL BASE_RUNNER_${code}: ${msg}`); }
}

// Environment for git: never honour a caller's replace/graft/GIT_DIR style redirection. Config selectors are kept.
const KEEP_GIT_ENV = new Set(['GIT_CONFIG_GLOBAL', 'GIT_CONFIG_NOSYSTEM', 'GIT_EXEC_PATH']);
function gitEnv() {
    const env = {};
    for (const [k, v] of Object.entries(process.env)) {
        if (k.toUpperCase().startsWith('GIT_') && !KEEP_GIT_ENV.has(k.toUpperCase())) continue;
        env[k] = v;
    }
    return { ...env, GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0' };
}

// Environment for the base script: an allowlist, never the caller's whole environment (NODE_OPTIONS, NODE_PATH,
// STAR_RELEASE_ROOT, *_LOCAL_UNTRUSTED, GIT_* and credentials must not reach it).
const CHILD_ENV_KEYS = new Set(['PATH', 'PATHEXT', 'SYSTEMROOT', 'SYSTEMDRIVE', 'WINDIR', 'COMSPEC', 'TEMP', 'TMP', 'TMPDIR', 'HOME', 'USERPROFILE', 'CI', 'RUNNER_TEMP', 'LANG', 'LC_ALL']);
function childEnv(base) {
    const env = {};
    for (const [k, v] of Object.entries(process.env)) {
        const u = k.toUpperCase();
        if (CHILD_ENV_KEYS.has(u) || (u.startsWith('GITHUB_') && !/TOKEN|SECRET|KEY|PASSWORD/.test(u))) env[k] = v;
    }
    return { ...env, RESEARCH_CI_BASE: base, B3_TRUSTED_BASE_RUNNER: base };
}

function writeAll(fd, buf) {
    let off = 0;
    while (off < buf.length) {
        try { off += writeSync(fd, buf, off); } catch (e) { if (e.code !== 'EAGAIN') throw e; }
    }
}

function git(args, cwd, opts = {}) {
    // core.commitGraph=false: a (possibly forged or stale) commit-graph file must not answer ancestry queries; a FRESH CLONE
    // of the repository is the trust anchor (clone from the remote yourself; do not trust a long-lived local .git).
    const r = spawnSync('git', ['--no-replace-objects', '-c', 'core.commitGraph=false', ...args], { cwd, encoding: opts.binary ? null : 'utf8', input: opts.input, maxBuffer: 1 << 30, windowsHide: true, env: gitEnv() });
    if (r.error) throw new Fail('GIT', `cannot run git: ${r.error.message}`);
    return r;
}

function parseArgs(argv) {
    const o = { base: null, trustedRef: 'refs/remotes/origin/main', target: null, rest: [] };
    let i = 0;
    for (; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--') { i++; break; }
        if (a === '--base') o.base = argv[++i];
        else if (a === '--trusted-ref') o.trustedRef = argv[++i];
        else throw new Fail('USAGE', `unknown option ${a}`);
    }
    o.target = argv[i];
    o.rest = argv.slice(i + 1);
    if (!o.base) throw new Fail('USAGE', '--base <sha> is required');
    if (!o.target) throw new Fail('USAGE', 'missing target script after --');
    return o;
}

function normTarget(t) {
    const s = String(t).replace(/\\/g, '/');
    if (s.startsWith('/') || /^[A-Za-z]:/.test(s) || s.split('/').some((x) => x === '..' || x === '' || x === '.') || s.includes('\0')) {
        throw new Fail('TARGET', `target must be a normalised repo-relative path: ${t}`);
    }
    return s;
}

function isAncestor(root, anc, desc, label) {
    const r = git(['merge-base', '--is-ancestor', anc, desc], root);
    if (r.status === 0) return true;
    if (r.status === 1) return false;
    throw new Fail('GIT', `merge-base --is-ancestor failed for ${label}: ${String(r.stderr).trim()}`);
}

/** Parse `git ls-tree -r -z` output into [{mode, sha, path}]. */
function parseLsTree(out) {
    const entries = [];
    for (const rec of out.split('\0')) {
        if (!rec) continue;
        const tab = rec.indexOf('\t');
        const [mode, type, sha] = rec.slice(0, tab).split(' ');
        entries.push({ mode, type, sha, path: rec.slice(tab + 1) });
    }
    return entries;
}

/** Read many blobs with one `git cat-file --batch`; returns Map sha -> Buffer. */
function readBlobs(root, shas) {
    const uniq = [...new Set(shas)];
    const r = git(['cat-file', '--batch'], root, { input: `${uniq.join('\n')}\n`, binary: true });
    if (r.status !== 0) throw new Fail('GIT', `cat-file --batch failed: ${r.stderr.toString().trim()}`);
    const buf = r.stdout;
    const map = new Map();
    let pos = 0;
    for (const sha of uniq) {
        const nl = buf.indexOf(0x0a, pos);
        const header = buf.slice(pos, nl).toString('utf8').split(' ');
        if (header[0] !== sha || header[1] !== 'blob') throw new Fail('GIT', `unexpected cat-file header for ${sha}: ${header.join(' ')}`);
        const size = Number(header[2]);
        map.set(sha, buf.slice(nl + 1, nl + 1 + size));
        pos = nl + 1 + size + 1;
    }
    return map;
}

/** `allowlist` exists for tests only (exported-function parameter; there is no env or CLI way to change it). */
export function runAtBase(argv, { cwd = process.cwd(), allowlist = DEFAULT_ALLOWLIST } = {}) {
    const o = parseArgs(argv);
    if (!SHA_RE.test(o.base)) throw new Fail('BASE_NOT_SHA', `--base must be a full 40-hex lowercase sha, got "${o.base}"`);
    const target = normTarget(o.target);
    if (!allowlist.includes(target)) throw new Fail('TARGET_NOT_ALLOWED', `${target} is not an allowlisted runnable target (${allowlist.join(', ')})`);
    const top = git(['rev-parse', '--show-toplevel'], cwd);
    if (top.status !== 0) throw new Fail('NOT_A_REPO', 'not inside a git work tree');
    const root = resolve(String(top.stdout).trim());

    // replace refs / grafts / shallow clones make git show different objects than the ones that were signed or reviewed
    const replaced = git(['for-each-ref', '--count=1', 'refs/replace'], root);
    if (replaced.status !== 0) throw new Fail('GIT', `for-each-ref refs/replace failed: ${String(replaced.stderr).trim()}`);
    if (String(replaced.stdout).trim() !== '') throw new Fail('REPLACE_OR_GRAFT', 'refs/replace/ contains refs: object replacement is not allowed');
    const common = git(['rev-parse', '--path-format=absolute', '--git-common-dir'], root);
    if (common.status !== 0) throw new Fail('GIT', `cannot resolve git common dir: ${String(common.stderr).trim()}`);
    if (existsSync(join(String(common.stdout).trim(), 'info', 'grafts'))) throw new Fail('REPLACE_OR_GRAFT', 'info/grafts exists: grafts are not allowed');
    const shallow = git(['rev-parse', '--is-shallow-repository'], root);
    if (shallow.status !== 0 || String(shallow.stdout).trim() !== 'false') throw new Fail('REPLACE_OR_GRAFT', 'shallow repository (or undeterminable): history cannot be trusted');

    const bc = git(['rev-parse', '--verify', '--quiet', `${o.base}^{commit}`], root);
    if (bc.status !== 0 || String(bc.stdout).trim() !== o.base) throw new Fail('BASE_NOT_COMMIT', `${o.base} does not resolve to a commit`);
    const tr = git(['rev-parse', '--verify', '--quiet', `${o.trustedRef}^{commit}`], root);
    if (tr.status !== 0) throw new Fail('TRUSTED_REF', `trusted ref ${o.trustedRef} does not resolve to a commit`);
    if (!isAncestor(root, o.base, 'HEAD', 'HEAD')) throw new Fail('BASE_NOT_ANCESTOR_OF_HEAD', `${o.base} is not an ancestor of HEAD`);
    if (!isAncestor(root, o.base, String(tr.stdout).trim(), o.trustedRef)) {
        throw new Fail('BASE_NOT_ANCESTOR_OF_TRUSTED', `${o.base} is not an ancestor of ${o.trustedRef}`);
    }

    const exists = git(['cat-file', '-e', `${o.base}:${target}`], root);
    if (exists.status !== 0) throw new Fail('TARGET_MISSING_AT_BASE', `${target} does not exist at ${o.base}`);

    const ls = git(['ls-tree', '-r', '-z', o.base, '--', ...TREES], root);
    if (ls.status !== 0) throw new Fail('GIT', `ls-tree failed: ${String(ls.stderr).trim()}`);
    const entries = parseLsTree(String(ls.stdout));
    for (const e of entries) {
        if (e.mode === '120000') throw new Fail('SYMLINK', `symlink at base: ${e.path}`);
        if (e.mode === '160000' || e.type === 'commit') throw new Fail('GITLINK', `gitlink at base: ${e.path}`);
        if (e.type !== 'blob') throw new Fail('ENTRY', `unexpected entry type ${e.type}: ${e.path}`);
    }
    if (!entries.some((e) => e.path === target)) {
        throw new Fail('TARGET_OUTSIDE_TREES', `${target} is not under the materialised trees (${TREES.join(', ')})`);
    }

    const blobs = readBlobs(root, entries.map((e) => e.sha));
    // Canonical (realpath) temp dir: targets' main-guards compare import.meta.url (realpath) with argv[1]; under a
    // junction/symlink/8.3 TEMP an unresolved path would make the guard false and the target silently do nothing.
    const tmp = realpathSync.native(mkdtempSync(join(tmpdir(), 'b3-base-runner-')));
    try {
        const tmpResolved = tmp;
        for (const e of entries) {
            const dest = resolve(tmpResolved, ...e.path.split('/'));
            if (!dest.startsWith(tmpResolved + sep)) throw new Fail('PATH', `tree path escapes temp dir: ${e.path}`);
            mkdirSync(join(dest, '..'), { recursive: true });
            writeFileSync(dest, blobs.get(e.sha));
        }
        writeSync(1, `TRUSTED_BASE_RUNNER base=${o.base} target=${target} (code from base; data from working tree)\n`);
        const child = spawnSync(process.execPath, [join(tmpResolved, ...target.split('/')), ...o.rest], {
            cwd: root,
            stdio: ['inherit', 'pipe', 'pipe'],
            windowsHide: true,
            maxBuffer: 1 << 28,
            env: childEnv(o.base),
        });
        if (child.error) throw new Fail('SPAWN', child.error.message);
        if (child.stdout && child.stdout.length) writeAll(1, child.stdout);
        if (child.stderr && child.stderr.length) writeAll(2, child.stderr);
        const status = child.status === null ? 1 : child.status;
        // Every allowlisted target prints a summary; a silent exit 0 means its main-guard did not fire (or it is a stub).
        if (status === 0 && !(child.stdout && child.stdout.length) && !(child.stderr && child.stderr.length)) {
            throw new Fail('NO_OUTPUT', `${target} exited 0 without any output: it may not have run`);
        }
        return status;
    } finally {
        rmSync(tmp, { recursive: true, force: true });
    }
}

export function main(argv, opts = {}) {
    try {
        return runAtBase(argv, opts);
    } catch (e) {
        console.error(e instanceof Fail ? e.message : `FAIL BASE_RUNNER_INTERNAL: ${e && e.message}`);
        return 1;
    }
}

import { fileURLToPath } from 'node:url';
if (process.argv[1] && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1])) {
    process.exitCode = main(process.argv.slice(2));
}
