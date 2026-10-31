#!/usr/bin/env node
// OA-1 local verifier: is a PR range BASE..HEAD (and optionally its merge commit) signed by a key pinned out of band?
// Implements docs/planning/OD_M1_FINAL_DECISIONS.md section 4 locally. Dependency-free single file (node: builtins only):
//   git show <trusted>:scripts/trust/verify-owner-range.mjs > verify-owner-range.mjs
//
//   node verify-owner-range.mjs --allowed-signers <file> --base <sha> --head <sha> [--merge <sha>]
//        [--trusted-ref refs/remotes/origin/main] [--known-good <sha>] [--ssh-keygen <path>] [--json]
//
// Run it from the repository checkout, from a shell with NO agent credentials, using a copy of this script taken from the
// trusted base (not from the head under review). Checks (each PASS / FAIL / UNVERIFIED, with a code):
//   OWNER_IDENTITY  allowed-signers file valid, regular, outside the repository
//   SIGNED_RANGE    every commit in base..head has a good ssh signature by a key in that file; none committed by web-flow
//   TRUSTED_BASE    base is an ancestor of the trusted ref
//   MERGE_*         (with --merge) 2 parents, ^2 == head, base under ^1, merge-tree tree == merge tree, committer web-flow,
//                   web-flow signature (UNVERIFIED locally), PR_CHANGE_ALTERED_IN_MERGE
//   KNOWN_GOOD      (with --known-good) is an ancestor of the trusted ref
//   TRUST_ROOT_CHANGES  manifest read from BASE (never head); lists changed trust-root paths; immutable records not modified
// Verdict: VERIFIED_LOCALLY (exit 0) | INCOMPLETE (any UNVERIFIED) | FAILED (any FAIL) | OWNER_IDENTITY_UNVERIFIED; exit 1 unless verified.
//
// LIMITS: git's own signature verdict (%G?) is NOT used at all (a repo-config gpg.program could fake it for OpenPGP/X.509
// signatures). Each commit's raw object is read with `git --no-replace-objects cat-file`, must carry exactly one gpgsig header
// that is an SSH signature, and is verified by running ssh-keygen -Y find-principals / -Y verify (-n git) directly over the
// reconstructed payload against a PRIVATE COPY of the allowed-signers file. git runs with GIT_NO_REPLACE_OBJECTS=1, no
// system/global config and non-existent gpg programs; refs/replace, info/grafts and shallow repositories are refused.
// WINDOWS: child_process may resolve `git.exe` / `ssh-keygen.exe` from the current directory before PATH. Run from a fresh
// clone whose cwd holds no planted executables (CI is Linux and unaffected).
// PATH (for git and ssh-keygen) is trusted. The web-flow signature on a merge cannot be verified without GitHub's key.
// REVOCATION: remove the key from the pinned allowed-signers file (there is no revocation list). valid-before / valid-after
// options in that file are evaluated at no particular time and commit dates are attacker-chosen: do not rely on key expiry.
import { spawnSync } from 'node:child_process';
import { lstatSync, realpathSync, readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, openSync, fstatSync, closeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { relative, isAbsolute, dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CAVEAT = 'Local verification only: proves signatures by keys in the supplied allowed-signers file, not who holds those keys; pin the file out of band (OD_M1_FINAL_DECISIONS.md OA-1).';
export const SHA_RE = /^[0-9a-f]{40}$/;
const MANIFEST_PATH = 'scripts/trust/trust-roots.json';
const KEY_TYPES = new Set(['ssh-ed25519', 'ssh-rsa', 'ssh-dss', 'ecdsa-sha2-nistp256', 'ecdsa-sha2-nistp384', 'ecdsa-sha2-nistp521', 'sk-ssh-ed25519@openssh.com', 'sk-ecdsa-sha2-nistp256@openssh.com']);

function parseArgs(argv) {
    const o = { trustedRef: 'refs/remotes/origin/main', json: false, sshKeygen: 'ssh-keygen' };
    const want = { '--allowed-signers': 'allowedSigners', '--base': 'base', '--head': 'head', '--merge': 'merge', '--trusted-ref': 'trustedRef', '--known-good': 'knownGood', '--ssh-keygen': 'sshKeygen' };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--json') o.json = true;
        else if (want[a]) { o[want[a]] = argv[++i]; if (o[want[a]] === undefined) throw new Error(`${a} needs a value`); }
        else throw new Error(`unknown option ${a}`);
    }
    return o;
}

export function verify(argv, opts = {}) {
    const priv = realpathSync.native(mkdtempSync(join(tmpdir(), 'b3-verify-owner-')));
    try { return verifyIn(argv, { cwd: opts.cwd || process.cwd(), priv }); } finally { rmSync(priv, { recursive: true, force: true }); }
}

// Never let the repository, user or system git config pick a signature verifier: the SSH signature is verified here with
// ssh-keygen directly; git is used only to read objects. These -c settings are defence in depth.
const NOPROG = 'b3-nonexistent-gpg-program';
const GIT_HARDEN = ['-c', `gpg.program=${NOPROG}`, '-c', `gpg.openpgp.program=${NOPROG}`, '-c', `gpg.x509.program=${NOPROG}`, '-c', `gpg.ssh.program=${NOPROG}`, '-c', 'core.fsmonitor=false', '-c', 'log.showSignature=false', '-c', 'core.commitGraph=false'];
// core.commitGraph=false: a forged/stale commit-graph file must not answer ancestry queries. A FRESH CLONE of the repository
// (made by the verifier from the remote) is the trust anchor; a long-lived local .git is not.

/** Hardened git runner (shared with oa1-adapter.mjs): no replace objects, no user/system config, no signature programs. `priv` is a private temp dir. */
export function makeGit(cwd, priv) {
    const emptyConfig = join(priv, 'empty-gitconfig');
    writeFileSync(emptyConfig, '');
    const gitEnv = {};
    for (const [k, v] of Object.entries(process.env)) if (!k.toUpperCase().startsWith('GIT_')) gitEnv[k] = v;
    Object.assign(gitEnv, { GIT_NO_REPLACE_OBJECTS: '1', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: emptyConfig, GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0' });
    return (args, opts = {}) => {
        const r = spawnSync('git', ['--no-replace-objects', ...GIT_HARDEN, ...args], { cwd, encoding: opts.binary ? null : 'utf8', input: opts.input, maxBuffer: 1 << 29, windowsHide: true, env: gitEnv });
        return { status: r.error ? 127 : r.status, out: r.stdout || (opts.binary ? Buffer.alloc(0) : ''), err: r.error ? r.error.message : String(r.stderr || '') };
    };
}

/** null when the repository shows the objects that were signed; otherwise a human-readable problem (replace refs, grafts, shallow). */
export function repoIntegrityProblem(git) {
    const rep = git(['for-each-ref', '--count=1', 'refs/replace']);
    const common = git(['rev-parse', '--path-format=absolute', '--git-common-dir']);
    const shallow = git(['rev-parse', '--is-shallow-repository']);
    if (rep.status !== 0 || common.status !== 0 || shallow.status !== 0) return 'cannot inspect replace refs / grafts / shallow state';
    if (rep.out.trim() !== '') return 'refs/replace/ contains refs: object replacement could make verification inspect a different commit';
    if (existsSync(join(common.out.trim(), 'info', 'grafts'))) return 'info/grafts exists: grafts rewrite history';
    if (shallow.out.trim() !== 'false') return 'shallow repository: history is truncated and cannot be verified';
    return null;
}

function verifyIn(argv, { cwd, priv }) {
    const checks = [];
    const add = (code, status, detail) => { checks.push({ code, status, detail }); return status; };
    let o;
    try { o = parseArgs(argv); } catch (e) {
        add('USAGE', 'FAIL', e.message);
        return finish(checks);
    }
    const git = makeGit(cwd, priv);
    const gitRaw = git;
    const top = git(['rev-parse', '--show-toplevel']);
    if (top.status !== 0) { add('REPOSITORY', 'FAIL', 'not inside a git work tree'); return finish(checks); }
    const toplevel = top.out.trim();

    // ---- REPLACE_OR_GRAFT: git must show the objects that were actually signed ----
    const integrity = repoIntegrityProblem(git);
    if (integrity) { add('REPLACE_OR_GRAFT', 'FAIL', integrity); return finish(checks); }

    // ---- OWNER_IDENTITY ----
    const identity = checkOwnerIdentity(o.allowedSigners, toplevel, git, priv);
    add('OWNER_IDENTITY', identity.ok ? 'PASS' : 'FAIL', identity.detail);
    if (!identity.ok) return finish(checks);

    // ---- inputs ----
    const resolveCommit = (label, ref) => {
        if (!ref || ref.startsWith('-')) { add('INPUT', 'FAIL', `${label} missing or invalid`); return null; }
        const r = git(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);
        const sha = r.out.trim();
        if (r.status !== 0 || !SHA_RE.test(sha)) { add('INPUT', 'FAIL', `${label} "${ref}" does not resolve to a commit`); return null; }
        return sha;
    };
    const base = resolveCommit('--base', o.base);
    const head = resolveCommit('--head', o.head);
    const merge = o.merge ? resolveCommit('--merge', o.merge) : null;
    const knownGood = o.knownGood ? resolveCommit('--known-good', o.knownGood) : null;
    const trusted = resolveCommit('--trusted-ref', o.trustedRef);
    if (!base || !head || !trusted || (o.merge && !merge) || (o.knownGood && !knownGood)) return finish(checks);
    const isAnc = (a, d) => git(['merge-base', '--is-ancestor', a, d]).status === 0;

    // ---- SIGNED_RANGE ----
    if (!isAnc(base, head)) add('SIGNED_RANGE', 'FAIL', `base ${base} is not an ancestor of head ${head}`);
    else {
        const list = git(['rev-list', `${base}..${head}`]).out.split('\n').filter(Boolean);
        if (list.length === 0) add('SIGNED_RANGE', 'FAIL', 'empty range base..head: nothing to verify');
        else {
            const bad = [];
            for (const c of list) {
                const raw = gitRaw(['cat-file', 'commit', c], { binary: true });
                if (raw.status !== 0) { bad.push(`${c} unreadable`); continue; }
                const res = verifySshCommit(raw.out, { sshKeygen: o.sshKeygen, allowed: identity.copy, dir: priv });
                if (!res.ok) bad.push(`${c} ${res.reason}`);
                else if (res.committerEmail.toLowerCase() === 'noreply@github.com') bad.push(`${c} committed by web-flow (GitHub-made commit is not owner-signed)`);
            }
            if (bad.length) add('SIGNED_RANGE', 'FAIL', `${bad.length}/${list.length} commits not owner-signed: ${bad.join('; ')}`);
            else add('SIGNED_RANGE', 'PASS', `${list.length} commit(s) in base..head all signed by a key in the allowed-signers file`);
        }
    }

    // ---- TRUSTED_BASE ----
    add('TRUSTED_BASE', isAnc(base, trusted) ? 'PASS' : 'FAIL', isAnc(base, trusted) ? `base is an ancestor of ${o.trustedRef}` : `base ${base} is not an ancestor of ${o.trustedRef}`);

    // ---- MERGE ----
    if (merge) checkMerge({ git, add, base, head, merge, isAnc });

    // ---- KNOWN_GOOD ----
    if (knownGood) {
        add('KNOWN_GOOD', isAnc(knownGood, trusted) ? 'PASS' : 'FAIL', isAnc(knownGood, trusted) ? `known-good is an ancestor of ${o.trustedRef}` : 'MAIN_HISTORY_REWRITTEN: known-good is not an ancestor of the trusted ref (force-push?)');
    }

    // ---- TRUST_ROOT_CHANGES (manifest from BASE, never head) ----
    checkTrustRoots({ git, add, base, head });

    return finish(checks);
}

/** Split a raw commit (Buffer) into signature + signed payload. Returns { problem } or { sig, payload, committerEmail }. */
export function splitSignedCommit(buf) {
    const text = buf.toString('latin1'); // 1 char == 1 byte, so the payload round-trips exactly
    const bodyAt = text.indexOf('\n\n');
    const head = bodyAt === -1 ? text : text.slice(0, bodyAt + 1); // headers incl. their final newline
    const rest = bodyAt === -1 ? '' : text.slice(bodyAt + 1); // starts with the blank line
    const lines = head.split('\n');
    lines.pop(); // trailing '' after final newline
    const kept = [];
    const sigs = [];
    let current = null;
    let committer = null;
    for (const line of lines) {
        if (line.startsWith(' ') && current) { current.push(line.slice(1)); continue; } // continuation of the previous header
        current = null;
        if (line.startsWith('gpgsig-sha256') ) return { problem: 'unsupported gpgsig-sha256 header' };
        if (line.startsWith('gpgsig ') || line === 'gpgsig') { current = [line.slice(7)]; sigs.push(current); continue; }
        if (line.startsWith('committer ')) committer = line;
        kept.push(line);
    }
    if (sigs.length === 0) return { problem: 'no gpgsig header (unsigned)' };
    if (sigs.length !== 1) return { problem: `${sigs.length} gpgsig headers (exactly one required)` };
    const sigText = `${sigs[0].join('\n')}\n`;
    if (!sigText.startsWith('-----BEGIN SSH SIGNATURE-----\n')) return { problem: 'signature is not an SSH signature (OpenPGP/X.509 signatures are not accepted)' };
    const m = committer && committer.match(/<([^<>]*)>[^<>]*$/);
    const payload = Buffer.from(`${kept.join('\n')}\n${rest}`, 'latin1');
    return { sig: Buffer.from(sigText, 'latin1'), payload, committerEmail: m ? m[1] : '' };
}

/** Verify one commit's SSH signature directly with ssh-keygen against the private copy of the allowed-signers file. */
export function verifySshCommit(raw, { sshKeygen, allowed, dir }) {
    const s = splitSignedCommit(raw);
    if (s.problem) return { ok: false, reason: s.problem };
    writeFileSync(join(dir, 'commit.sig'), s.sig);
    const run = (args, input) => spawnSync(sshKeygen, args, { cwd: dir, input, encoding: 'utf8', windowsHide: true });
    const fp = run(['-Y', 'find-principals', '-s', 'commit.sig', '-f', allowed]);
    if (fp.error || fp.status !== 0) return { ok: false, reason: 'signature key not found in the allowed-signers file' };
    const principals = fp.stdout.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    if (principals.length === 0) return { ok: false, reason: 'no allowed principal matches the signing key' };
    for (const p of principals) {
        const v = run(['-Y', 'verify', '-f', allowed, '-I', p, '-n', 'git', '-s', 'commit.sig'], s.payload);
        if (!v.error && v.status === 0) return { ok: true, committerEmail: s.committerEmail };
    }
    return { ok: false, reason: 'ssh signature does not verify for any allowed principal (namespace git)' };
}

function finish(checks) {
    const id = checks.find((c) => c.code === 'OWNER_IDENTITY');
    let verdict;
    if (!id || id.status !== 'PASS') verdict = id ? 'OWNER_IDENTITY_UNVERIFIED' : 'FAILED';
    else if (checks.some((c) => c.status === 'FAIL')) verdict = 'FAILED';
    else if (checks.some((c) => c.status === 'UNVERIFIED')) verdict = 'INCOMPLETE';
    else verdict = 'VERIFIED_LOCALLY';
    return { verdict, checks, caveat: CAVEAT };
}

// ---------------------------------------------------------------------------------------------------------------------

function tokenize(line) {
    const toks = [];
    let i = 0;
    while (i < line.length) {
        while (i < line.length && /\s/.test(line[i])) i++;
        if (i >= line.length) break;
        let t = '';
        let q = false;
        while (i < line.length && (q || !/\s/.test(line[i]))) {
            if (line[i] === '"') q = !q;
            t += line[i++];
        }
        if (q) return null; // unbalanced quote
        toks.push(t);
    }
    return toks;
}

/** Parse allowed_signers text. Returns { keys: n, problems: [] }. */
export function parseAllowedSigners(text) {
    const problems = [];
    let keys = 0;
    text.split(/\r?\n/).forEach((raw, n) => {
        const line = raw.trim();
        if (!line || line.startsWith('#')) return;
        const toks = tokenize(line);
        if (!toks || toks.length < 3) { problems.push(`line ${n + 1}: too few fields`); return; }
        let k = 1;
        while (k < toks.length && !KEY_TYPES.has(toks[k])) k++;
        if (k >= toks.length - 1) { problems.push(`line ${n + 1}: no recognised key type followed by a key`); return; }
        const opts = toks.slice(1, k).join(',');
        if (/cert-authority/.test(opts)) { problems.push(`line ${n + 1}: cert-authority entries are not pinned keys`); return; }
        const type = toks[k];
        const b64 = toks[k + 1];
        if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) { problems.push(`line ${n + 1}: key is not base64`); return; }
        const buf = Buffer.from(b64, 'base64');
        const len = buf.length >= 4 ? buf.readUInt32BE(0) : -1;
        if (len < 0 || buf.length < 4 + len || buf.slice(4, 4 + len).toString('latin1') !== type) { problems.push(`line ${n + 1}: key blob does not match key type ${type}`); return; }
        keys++;
    });
    if (keys === 0 && problems.length === 0) problems.push('no key lines');
    return { keys, problems };
}

export function checkOwnerIdentity(file, toplevel, git, priv) {
    const fail = (d) => ({ ok: false, detail: `${d}` });
    if (!file) return fail('--allowed-signers <file> not supplied: owner identity cannot be established');
    let st;
    try { st = lstatSync(file); } catch { return fail(`allowed-signers file not found: ${file}`); }
    if (st.isSymbolicLink()) return fail('allowed-signers file is a symlink; supply the real file');
    if (!st.isFile()) return fail('allowed-signers is not a regular file');
    let real;
    let topReal;
    try { real = realpathSync.native(file); topReal = realpathSync.native(toplevel); } catch (e) { return fail(`cannot resolve paths: ${e.message}`); }
    const inside = (root) => { const r = relative(root, real); return r === '' || (!r.startsWith('..') && !isAbsolute(r)); };
    const roots = [topReal];
    const common = git(['rev-parse', '--path-format=absolute', '--git-common-dir']).out.trim();
    if (common) { try { roots.push(realpathSync.native(common), realpathSync.native(dirname(common))); } catch { /* ignore */ } }
    if (roots.some(inside)) return fail('allowed-signers file is inside the repository (or its git dir); it must be pinned outside the repository and the agent host');
    // Read once through a single descriptor, re-check type/links on that descriptor, and hand ssh-keygen a private copy
    // (no TOCTOU between the checks and the use).
    let buf;
    try {
        const fd = openSync(real, 'r');
        try {
            const fst = fstatSync(fd);
            if (!fst.isFile()) return fail('allowed-signers is not a regular file');
            if (fst.nlink > 1) return fail('allowed-signers file is a hard link (nlink > 1); supply a file with a single link');
            buf = readFileSync(fd);
        } finally { closeSync(fd); }
    } catch (e) { return fail(`cannot read allowed-signers: ${e.message}`); }
    const text = buf.toString('utf8');
    if (text.trim() === '') return fail('allowed-signers file is empty');
    const parsed = parseAllowedSigners(text);
    if (parsed.problems.length) return fail(`allowed-signers invalid: ${parsed.problems.join('; ')}`);
    writeFileSync(join(priv, 'allowed_signers'), buf);
    return { ok: true, copy: 'allowed_signers', detail: `${parsed.keys} key(s) in ${real}, outside the repository` };
}

function checkMerge({ git, add, base, head, merge, isAnc }) {
    const rp = git(['rev-list', '--parents', '-n', '1', merge]).out.trim().split(' ');
    const parents = rp.slice(1);
    if (parents.length !== 2) { add('MERGE_PARENTS', 'FAIL', `merge has ${parents.length} parent(s); exactly 2 required (a GitHub "Create a merge commit")`); return; }
    add('MERGE_PARENTS', 'PASS', 'merge has exactly 2 parents');
    const [p1, p2] = parents;
    add('MERGE_SECOND_PARENT', p2 === head ? 'PASS' : 'FAIL', p2 === head ? 'M^2 == head' : `M^2 ${p2} != head ${head} (MERGE PARENT MISMATCH)`);
    add('MERGE_BASE_LINEAGE', isAnc(base, p1) ? 'PASS' : 'FAIL', isAnc(base, p1) ? 'base is an ancestor of M^1' : 'base is not an ancestor of M^1');

    const mt = git(['merge-tree', '--write-tree', p1, p2]);
    const mtTree = mt.out.split('\n')[0].trim();
    const mTree = git(['rev-parse', `${merge}^{tree}`]).out.trim();
    if (mt.status === 127 || (mt.status !== 0 && mt.status !== 1)) add('MERGE_TREE', 'UNVERIFIED', `git merge-tree --write-tree unavailable or failed (needs git >= 2.38): ${mt.err.trim()}`);
    else if (mt.status !== 0) add('MERGE_TREE', 'FAIL', 'merging M^1 and M^2 conflicts; the merge commit contains hand-made content (MERGE CONTENT MISMATCH)');
    else add('MERGE_TREE', mtTree === mTree ? 'PASS' : 'FAIL', mtTree === mTree ? 'merge-tree of parents equals the merge commit tree' : `MERGE CONTENT MISMATCH: recomputed ${mtTree} != merge tree ${mTree}`);

    const who = git(['log', '-1', '--format=%cn%x1f%ce', merge]).out.replace(/\n$/, '').split('\x1f');
    const webflow = who[0] === 'GitHub' && (who[1] || '').toLowerCase() === 'noreply@github.com';
    add('MERGE_COMMITTER', webflow ? 'PASS' : 'FAIL', webflow ? 'committer is GitHub <noreply@github.com> (structural web-flow)' : `committer is "${who[0]} <${who[1]}>", not GitHub <noreply@github.com>`);
    add('MERGE_WEBFLOW_SIGNATURE', 'UNVERIFIED', `web-flow signature cannot be verified locally without GitHub's key; from an owner-only shell run: gh api repos/<owner>/<repo>/commits/${merge} --jq .commit.verification (require verified=true, reason="valid", committer noreply@github.com)`);

    // PR change must be identical seen from base..head and through the merge (restricted to head's changed paths).
    const names = git(['diff', '--name-only', '-z', '--no-renames', base, head]).out.split('\0').filter(Boolean).sort();
    let altered = null;
    if (names.length === 0) altered = 'head changes nothing relative to base';
    for (let i = 0; i < names.length && altered === null; i += 100) {
        const chunk = names.slice(i, i + 100).map((p) => `:(literal)${p}`);
        const flags = ['diff', '--no-color', '--no-ext-diff', '--no-textconv', '--no-renames', '--binary'];
        const a = git([...flags, base, head, '--', ...chunk]);
        const b = git([...flags, p1, merge, '--', ...chunk]);
        if (a.status !== 0 || b.status !== 0) altered = 'git diff failed';
        else if (a.out !== b.out) altered = `diff differs for paths ${names.slice(i, i + 100).join(', ')}`;
    }
    if (altered === null) add('PR_CHANGE_ALTERED_IN_MERGE', 'PASS', 'PR diff is byte-identical through the merge');
    else add('PR_CHANGE_ALTERED_IN_MERGE', 'FAIL', `PR_CHANGE_ALTERED_IN_MERGE: ${altered} (if main changed the same files after base, rebase, re-sign and re-run; never accept by inspection)`);
}

function pathCovered(roots, p) {
    return roots.some((r) => (r.kind === 'dir' ? p.startsWith(r.path) : p === r.path));
}

function checkTrustRoots({ git, add, base, head }) {
    const show = git(['show', `${base}:${MANIFEST_PATH}`]);
    if (show.status !== 0) { add('TRUST_ROOT_CHANGES', 'UNVERIFIED', `trust-root manifest ${MANIFEST_PATH} not found at base ${base}; cannot enumerate protected paths (fail closed)`); return; }
    let m;
    try {
        m = JSON.parse(show.out);
        if (m.schema !== 'b3.trust-roots/1' || !Array.isArray(m.roots) || m.roots.length === 0) throw new Error('bad schema');
    } catch (e) { add('TRUST_ROOT_CHANGES', 'UNVERIFIED', `trust-root manifest at base is invalid: ${e.message}`); return; }
    const roots = m.roots.map((r) => ({ kind: r.kind, path: r.kind === 'dir' && !String(r.path).endsWith('/') ? `${r.path}/` : String(r.path) }));
    const immutable = (m.immutableRecords || []).map((p) => (String(p).endsWith('/') ? String(p) : `${p}/`));
    const ns = git(['diff', '--name-status', '-z', '--no-renames', base, head]);
    if (ns.status !== 0) { add('TRUST_ROOT_CHANGES', 'UNVERIFIED', 'cannot diff base..head'); return; }
    const f = ns.out.split('\0').filter(Boolean);
    const changes = [];
    for (let i = 0; i + 1 < f.length; i += 2) changes.push({ s: f[i][0], p: f[i + 1] });
    const touched = changes.filter((c) => pathCovered(roots, c.p));
    const altered = changes.filter((c) => immutable.some((d) => c.p.startsWith(d)) && c.s !== 'A');
    if (altered.length) add('TRUST_ROOT_CHANGES', 'FAIL', `ADOPTION_RECORD_MODIFIED: ${altered.map((c) => `${c.s} ${c.p}`).join(', ')} (immutable records may only be added)`);
    else add('TRUST_ROOT_CHANGES', 'PASS', touched.length ? `${touched.length} trust-root path(s) changed (covered by SIGNED_RANGE): ${touched.map((c) => `${c.s} ${c.p}`).join(', ')}` : 'no trust-root paths changed in base..head');
}

function render(res) {
    const lines = res.checks.map((c) => `[${c.status}] ${c.code}: ${c.detail}`);
    lines.push(`VERDICT ${res.verdict}`, res.caveat);
    return lines.join('\n');
}

if (process.argv[1] && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1])) {
    const argv = process.argv.slice(2);
    let res;
    try { res = verify(argv); } catch (e) { res = { verdict: 'FAILED', checks: [{ code: 'INTERNAL', status: 'FAIL', detail: String(e && e.message) }], caveat: CAVEAT }; }
    const text = argv.includes('--json') ? JSON.stringify(res, null, 2) : render(res);
    process.stdout.write(`${text}\n`);
    process.exitCode = res.verdict === 'VERIFIED_LOCALLY' ? 0 : 1;
}
