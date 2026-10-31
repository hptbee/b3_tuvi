// OA-1 adapter: builds the injected `trustedBase` object consumed by the domain-contract authority loader
// (backend/src/knowledge/semantics/domainContracts/authority.js trustedBaseProblems / OA1_VERIFIER_INTERFACE, PR #329).
//
//   const trustedBase = makeTrustedBase({ repoRoot, revision, trustedRef: 'refs/remotes/origin/main', allowedSignersPath, sshKeygen });
//   // frozen { revision, readText(rel), isAncestor(sha), oa1(evidence) }
//
// - readText(rel): bytes of a REGULAR blob (100644/100755) at `revision`, as utf8; never the working tree; null on anything else.
// - isAncestor(sha): true only for a 40-hex sha that is an ancestor of `revision`.
// - oa1(evidence): evidence { schema 'b3.oa1-evidence/1', contractId, trustedBaseRevision, recordPath, recordSha256, authorityPath }.
//   Returns EXACTLY { schema: 'b3.oa1-verification/1', verified: true, trustedBaseRevision, recordSha256 } when: the evidence is
//   well formed; the record at `revision` hashes (LF-normalised sha256) to recordSha256; the allowed-signers file passes the same
//   validation verify-owner-range.mjs applies (outside the repository, regular, nlink <= 1, parses); the record path has exactly
//   ONE commit in its history (added once, never modified) and that commit is SSH-signed by a key in the allowed-signers file;
//   recordPath is exactly the adoption file of contractId (PR #329 adoptionPathFor: contract.id 'MDC-D3/1' -> adoptionName 'M3-D3' ->
//   docs/planning/adoption/M3-D3.adoption.json; the id -> adoptionName table is copied from #329 CONTRACTS, unknown ids fail closed);
//   recordSha256 is in the ACTIVE pin list of authority.js at `revision` (parsed exactly like #329 pinnedRecordShasInSource: one
//   `export const TRUSTED_ADOPTION_RECORD_SHA256 = Object.freeze([...]);`, `//` comments stripped, items '<64hex>'); and, taking F =
//   the earliest commit whose authority.js has the sha in its active list, F and EVERY commit touching authority.js between F and
//   `revision` (rev-list --full-history, merges included) are owner-signed and not web-flow. Commits touching authority.js before F
//   are not constrained. Otherwise { schema, verified: false, reason: '<CODE>' }. It never throws.
//
// ADOPTION CONSTRAINTS (fail closed by design)
// - A record or pin introduced via a MERGE commit can never verify: a merge touching the record makes its history not a single commit
//   (RECORD_HISTORY_NOT_SINGLE_COMMIT) and GitHub web-flow merge commits are rejected as non-owner. Adoption must be a direct
//   owner-signed, fast-forward (linear) history: pin adoption and every later authority.js change must be owner-signed commits.
// - Any key in the allowed-signers file counts as the owner: the signer principal is NOT bound to the committer email.
// - Windows: child_process may resolve `git.exe` / `ssh-keygen.exe` from the current directory before PATH. Run from a fresh clone
//   whose working directory contains no planted executables (CI is Linux and unaffected).
//
// SECURITY NOTES
// - This adapter itself must be loaded from BASE-revision code: extract scripts/trust/ from the trusted revision of a FRESH CLONE
//   (e.g. `git archive <trusted> scripts/trust | tar -x -C <empty dir>`, or run via run-at-base), never from the head under review.
//   A head that carries its own adapter could simply return verified:true.
// - It proves signatures by keys present in the pinned allowed-signers file ONLY, not who holds those keys; pin that file out of band.
// - It is NOT wired anywhere. The loader takes `trustedBase` as an injected parameter; the caller must build it from base code.
// - Git runs hardened (verify-owner-range.mjs makeGit: --no-replace-objects, no system/global config, no signature programs) and
//   with core.commitGraph=false; git's own signature verdict is never used: signatures are checked with ssh-keygen -Y directly.
//   A FRESH CLONE made by the verifier is the trust anchor; a long-lived local .git (stale/forged commit-graph, replace refs,
//   grafts, shallow history) is not.
// Dependency-free: node: builtins and the sibling verify-owner-range.mjs only.
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, rmSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SHA_RE, makeGit, repoIntegrityProblem, checkOwnerIdentity, verifySshCommit } from './verify-owner-range.mjs';

const EVIDENCE_SCHEMA = 'b3.oa1-evidence/1';
const VERIFICATION_SCHEMA = 'b3.oa1-verification/1';
const AUTHORITY_PATH = 'backend/src/knowledge/semantics/domainContracts/authority.js';
const RECORD_DIR = 'docs/planning/adoption/';
const EVIDENCE_KEYS = ['schema', 'contractId', 'trustedBaseRevision', 'recordPath', 'recordSha256', 'authorityPath'];
const SHA256_RE = /^[0-9a-f]{64}$/;
// Mirrors PR #329 contracts.js: contract.id = `${id}/${version}`; adoptionPathFor(id) = `docs/planning/adoption/${adoptionName}.adoption.json`.
// The file name is NOT the contract id (MDC-D3/1 -> M3-D3), so the id -> adoptionName table is copied from CONTRACTS. Unknown ids fail closed.
const ADOPTION_NAME_BY_CONTRACT_ID = Object.freeze({ 'MDC-D8/1': 'M3-D8', 'MDC-D1-D6/1': 'M3-D1-D6', 'MDC-D3/1': 'M3-D3', 'MDC-D8A/1': 'M3-D8A' });
const adoptionPathFor = (contractId) => (Object.hasOwn(ADOPTION_NAME_BY_CONTRACT_ID, contractId) ? `${RECORD_DIR}${ADOPTION_NAME_BY_CONTRACT_ID[contractId]}.adoption.json` : null);
const PIN_LIST = /export const TRUSTED_ADOPTION_RECORD_SHA256 = Object\.freeze\(\[([^\]]*)\]\);/g;
/** Same parse as PR #329 pinnedRecordShasInSource: string[] of active pins, or null unless exactly one parseable pin list exists. */
function pinnedShas(text) {
    if (typeof text !== 'string') return null;
    const all = [...lf(text).matchAll(PIN_LIST)];
    if (all.length !== 1) return null;
    const body = all[0][1].replace(/\/\/[^\n]*/g, '');
    const items = body.split(',').map((x) => x.trim()).filter((x) => x !== '');
    const shas = items.map((x) => /^'([a-f0-9]{64})'$/.exec(x)?.[1] ?? null);
    return shas.includes(null) ? null : shas;
}

class Fail extends Error {
    constructor(code, msg) { super(`OA1_ADAPTER_${code}: ${msg}`); }
}

// One private directory for git's empty global config, removed at process exit.
let shared = null;
function sharedDir() {
    if (!shared) {
        shared = realpathSync.native(mkdtempSync(join(tmpdir(), 'b3-oa1-adapter-')));
        process.once('exit', () => { try { rmSync(shared, { recursive: true, force: true }); } catch { /* best effort */ } });
    }
    return shared;
}

const lf = (s) => s.replace(/\r\n/g, '\n');
const fail = (reason) => ({ schema: VERIFICATION_SCHEMA, verified: false, reason });

/** Safe repo-relative path: no empty / '.' / '..' segments, no backslash, drive, absolute, NUL. */
function safeRel(p) {
    if (typeof p !== 'string' || p === '' || p.includes('\\') || p.includes('\0') || p.startsWith('/') || /^[A-Za-z]:/.test(p)) return false;
    return p.split('/').every((seg) => seg !== '' && seg !== '.' && seg !== '..');
}

export function makeTrustedBase({ repoRoot, revision, trustedRef = 'refs/remotes/origin/main', allowedSignersPath, sshKeygen = 'ssh-keygen' } = {}) {
    if (typeof revision !== 'string' || !SHA_RE.test(revision)) throw new Fail('REVISION', 'revision must be a full 40-hex lowercase commit sha');
    if (typeof repoRoot !== 'string' || repoRoot === '') throw new Fail('REPO', 'repoRoot required');
    const git = makeGit(repoRoot, sharedDir());
    const top = git(['rev-parse', '--show-toplevel']);
    if (top.status !== 0) throw new Fail('REPO', 'not inside a git work tree');
    const toplevel = top.out.trim();
    const g = makeGit(toplevel, sharedDir());
    const integrity = repoIntegrityProblem(g);
    if (integrity) throw new Fail('REPLACE_OR_GRAFT', integrity);
    const rc = g(['rev-parse', '--verify', '--quiet', `${revision}^{commit}`]);
    if (rc.status !== 0 || rc.out.trim() !== revision) throw new Fail('REVISION', `${revision} does not resolve to a commit`);
    if (typeof trustedRef !== 'string' || trustedRef.startsWith('-')) throw new Fail('TRUSTED_REF', 'invalid trusted ref');
    const tr = g(['rev-parse', '--verify', '--quiet', `${trustedRef}^{commit}`]);
    if (tr.status !== 0) throw new Fail('TRUSTED_REF', `trusted ref ${trustedRef} does not resolve to a commit`);
    if (g(['merge-base', '--is-ancestor', revision, tr.out.trim()]).status !== 0) throw new Fail('NOT_ANCESTOR_OF_TRUSTED', `${revision} is not an ancestor of ${trustedRef}`);

    const readText = (rel) => {
        try {
            if (!safeRel(rel)) return null;
            const ls = g(['ls-tree', '-z', '--full-tree', revision, '--', rel]);
            if (ls.status !== 0) return null;
            const recs = ls.out.split('\0').filter(Boolean);
            if (recs.length !== 1) return null;
            const tab = recs[0].indexOf('\t');
            const [mode, type, sha] = recs[0].slice(0, tab).split(' ');
            if (recs[0].slice(tab + 1) !== rel || type !== 'blob' || (mode !== '100644' && mode !== '100755') || !SHA_RE.test(sha)) return null;
            const blob = g(['cat-file', 'blob', sha], { binary: true });
            return blob.status === 0 ? blob.out.toString('utf8') : null;
        } catch { return null; }
    };

    const isAncestor = (sha) => {
        try {
            return typeof sha === 'string' && SHA_RE.test(sha) && g(['merge-base', '--is-ancestor', sha, revision]).status === 0;
        } catch { return false; }
    };

    const oa1 = (evidence) => {
        let priv = null;
        try {
            // ---- evidence shape ----
            if (evidence === null || typeof evidence !== 'object' || Array.isArray(evidence)) return fail('EVIDENCE_INVALID');
            const keys = Object.keys(evidence);
            if (keys.length !== EVIDENCE_KEYS.length || !EVIDENCE_KEYS.every((k) => keys.includes(k)) || Object.getOwnPropertySymbols(evidence).length !== 0) return fail('EVIDENCE_INVALID');
            const { schema, contractId, trustedBaseRevision, recordPath, recordSha256, authorityPath } = evidence;
            if (schema !== EVIDENCE_SCHEMA) return fail('EVIDENCE_SCHEMA');
            if (trustedBaseRevision !== revision) return fail('REVISION_MISMATCH');
            if (typeof contractId !== 'string') return fail('CONTRACT_ID_INVALID');
            const expectedRecordPath = adoptionPathFor(contractId);
            if (expectedRecordPath === null) return fail('CONTRACT_ID_INVALID');
            if (!safeRel(recordPath) || recordPath !== expectedRecordPath) return fail('RECORD_PATH_INVALID');
            if (authorityPath !== AUTHORITY_PATH) return fail('AUTHORITY_PATH_INVALID');
            if (typeof recordSha256 !== 'string' || !SHA256_RE.test(recordSha256)) return fail('RECORD_SHA256_INVALID');

            // ---- repository + record content at the base revision ----
            priv = realpathSync.native(mkdtempSync(join(tmpdir(), 'b3-oa1-verify-')));
            mkdirSync(priv, { recursive: true });
            const pg = makeGit(toplevel, priv);
            if (repoIntegrityProblem(pg)) return fail('REPLACE_OR_GRAFT');
            const record = readText(recordPath);
            if (record === null) return fail('RECORD_NOT_ON_BASE');
            if (createHash('sha256').update(lf(record)).digest('hex') !== recordSha256) return fail('RECORD_SHA256_MISMATCH');

            // ---- owner identity (same validation as verify-owner-range.mjs) ----
            const identity = checkOwnerIdentity(allowedSignersPath, toplevel, pg, priv);
            if (!identity.ok) return fail('OWNER_IDENTITY_UNVERIFIED');
            const ownerSigned = (commit) => {
                if (!SHA_RE.test(commit)) return false;
                const raw = pg(['cat-file', 'commit', commit], { binary: true });
                if (raw.status !== 0) return false;
                const res = verifySshCommit(raw.out, { sshKeygen, allowed: identity.copy, dir: priv });
                return res.ok && res.committerEmail.toLowerCase() !== 'noreply@github.com';
            };
            const logHashes = (extra) => {
                const r = pg(['log', '--format=%H', '--full-history', ...extra]);
                return r.status === 0 ? r.out.split('\n').filter(Boolean) : null;
            };

            // ---- record: added once, never modified, owner-signed ----
            const recordCommits = logHashes([revision, '--', `:(literal)${recordPath}`]);
            if (recordCommits === null || recordCommits.length !== 1) return fail('RECORD_HISTORY_NOT_SINGLE_COMMIT');
            if (!ownerSigned(recordCommits[0])) return fail('RECORD_COMMIT_NOT_OWNER_SIGNED');

            // ---- authority.js: pin present; latest commit and every pin-touching commit owner-signed ----
            // The ACTIVE pin list (parsed like PR #329, not a text search) must contain the sha at `revision`. Then find the earliest commit
            // F whose authority.js has the sha in its active list; F and EVERY commit touching authority.js from F to `revision` (merges
            // included, --full-history) must be owner-signed non-web-flow commits. History before F is not constrained.
            const pinsAt = (rev) => {
                const b = pg(['cat-file', 'blob', `${rev}:${authorityPath}`], { binary: true });
                return b.status === 0 ? pinnedShas(b.out.toString('utf8')) : null;
            };
            const headPins = pinsAt(revision);
            if (headPins === null || !headPins.includes(recordSha256)) return fail('AUTHORITY_PIN_ABSENT');
            const touching = logHashes(['--topo-order', revision, '--', `:(literal)${authorityPath}`]);
            if (touching === null || touching.length === 0) return fail('AUTHORITY_HISTORY_UNREADABLE');
            const first = [...touching].reverse().find((c) => (pinsAt(c) ?? []).includes(recordSha256));
            if (first === undefined) return fail('AUTHORITY_HISTORY_UNREADABLE');
            const par = pg(['rev-list', '--parents', '-n', '1', first]);
            if (par.status !== 0) return fail('AUTHORITY_HISTORY_UNREADABLE');
            const parents = par.out.trim().split(' ').slice(1);
            if (!parents.every((p) => SHA_RE.test(p))) return fail('AUTHORITY_HISTORY_UNREADABLE');
            const range = logHashes([revision, ...parents.map((p) => `^${p}`), '--', `:(literal)${authorityPath}`]);
            if (range === null || !range.includes(first)) return fail('AUTHORITY_HISTORY_UNREADABLE');
            if (!range.every(ownerSigned)) return fail('AUTHORITY_COMMIT_NOT_OWNER_SIGNED');

            return { schema: VERIFICATION_SCHEMA, verified: true, trustedBaseRevision: revision, recordSha256 };
        } catch {
            return fail('INTERNAL');
        } finally {
            if (priv) { try { rmSync(priv, { recursive: true, force: true }); } catch { /* best effort */ } }
        }
    };

    return Object.freeze({ revision, readText, isAncestor, oa1 });
}
