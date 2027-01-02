// Legacy import path retained. Domain authority now uses accepted Git decision records, not Owner signing.
// A maintainer supplies the accepted base; the adapter never fetches, writes records, invokes signing tools,
// or authenticates a human. Run trusted repository code in an intact, non-shallow checkout.
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SHA_RE, makeGit, repoIntegrityProblem } from './verify-owner-range.mjs';
import { CONTRACTS, adoptionPathFor } from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { parseAdoptionPins, ADOPTION_PINS_PATH } from '../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DOT_REGISTER, parseDotRegister } from '../../backend/src/knowledge/semantics/domainContracts/dotReceipts.js';
import { delegatedPathFor } from '../../backend/src/knowledge/semantics/domainContracts/delegatedDecision.js';

const hash = text => createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');
// Owner adoption records and AI_DELEGATED_DOMAIN_DECISION records share the same immutable-history and append-only pin rules.
const paths = new Set(CONTRACTS.flatMap(c => [adoptionPathFor(c.id), delegatedPathFor(c.id)]));
const safeRel = p => typeof p === 'string' && p !== '' && !p.includes('\\') && !p.includes('\0') && !p.startsWith('/') && !/^[A-Za-z]:/.test(p)
    && p.split('/').every(s => s !== '' && s !== '.' && s !== '..');
const fail = code => { throw new Error(`DECISION_BASE_${code}`); };
let privateDir;
function configDir() {
    if (!privateDir) {
        privateDir = realpathSync(mkdtempSync(join(tmpdir(), 'b3-decision-base-')));
        process.once('exit', () => { rmSync(privateDir, {recursive: true, force: true}); });
    }
    return privateDir;
}

/** Immutable Git readers. `revision` must already be accepted on trustedRef and precede the evaluated commit.
 * No environment or public request selects this base. Old signing options are no longer consumed.
 */
export function makeTrustedBase({ repoRoot, revision, trustedRef = 'refs/remotes/origin/main', evaluatedRevision = 'HEAD' } = {}) {
    if (typeof repoRoot !== 'string' || !repoRoot) fail('REPO');
    if (typeof revision !== 'string' || !SHA_RE.test(revision)) fail('REVISION');
    // Only a named branch/ref is an acceptance boundary; an arbitrary head SHA must not stand in for one.
    if (trustedRef !== 'refs/remotes/origin/main') fail('TRUSTED_REF');
    const git = makeGit(repoRoot, configDir());
    if (git(['rev-parse', '--show-toplevel']).status !== 0) fail('REPO');
    if (repoIntegrityProblem(git)) fail('REPOSITORY_INTEGRITY');
    const commit = ref => {
        if (typeof ref !== 'string' || ref.startsWith('-')) fail('REVISION');
        const result = git(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);
        if (result.status !== 0 || !SHA_RE.test(result.out.trim())) fail('REVISION');
        return result.out.trim();
    };
    const accepted = commit(trustedRef), evaluated = commit(evaluatedRevision);
    if (commit(revision) !== revision) fail('REVISION');
    // Every Git read below is keyed by full object SHAs (or by the fixed, already-verified `revision`), whose content Git
    // addresses immutably, so one answer per key within this base is exact: memoising removes repeated `git` spawns for the
    // same object (each adoption record re-walks the shared pin history) without skipping or relaxing any check.
    const memo = (fn) => { const cache = new Map(); return (...args) => { const key = JSON.stringify(args); if (!cache.has(key)) cache.set(key, fn(...args)); return cache.get(key); }; };
    const ancestor = memo((a, b) => SHA_RE.test(a) && SHA_RE.test(b) && git(['merge-base', '--is-ancestor', a, b]).status === 0);
    if (!ancestor(revision, accepted)) fail('NOT_ACCEPTED');
    if (!ancestor(revision, evaluated)) fail('NOT_EVALUATED_ANCESTOR');

    const treeIndexAt = memo(at => {
        if (!SHA_RE.test(at)) return null;
        const tree = git(['ls-tree', '-r', '-z', '--full-tree', at, '--', 'docs/planning', 'backend/src/knowledge/semantics/domainContracts']);
        if (tree.status !== 0) return null;
        const map = new Map();
        for (const entry of tree.out.split('\0')) {
            if (!entry) continue;
            const tab = entry.indexOf('\t');
            if (tab < 0) continue;
            const header = entry.slice(0, tab), file = entry.slice(tab + 1);
            const [mode, type, sha] = header.split(' ');
            map.set(file, { mode, type, sha });
        }
        return map;
    });
    const blobBySha = memo(sha => {
        if (!SHA_RE.test(sha)) return null;
        const blob = git(['cat-file', 'blob', sha], { binary: true });
        if (blob.status !== 0 || !blob.out.equals(Buffer.from(blob.out.toString('utf8'), 'utf8'))) return null;
        return blob.out.toString('utf8');
    });
    const blobAt = memo((at, rel) => {
        try {
            if (!SHA_RE.test(at) || !safeRel(rel)) return null;
            let meta = null;
            if (rel.startsWith('docs/planning/') || rel.startsWith('backend/src/knowledge/semantics/domainContracts/')) {
                const idx = treeIndexAt(at);
                if (idx) meta = idx.get(rel) ?? null;
                else {
                    const tree = git(['ls-tree', '-z', '--full-tree', at, '--', rel]);
                    const entries = tree.out.split('\0').filter(Boolean);
                    if (tree.status !== 0 || entries.length !== 1) return null;
                    const [header, file] = entries[0].split('\t');
                    const [mode, type, sha] = header.split(' ');
                    if (file !== rel) return null;
                    meta = { mode, type, sha };
                }
            } else {
                const tree = git(['ls-tree', '-z', '--full-tree', at, '--', rel]);
                const entries = tree.out.split('\0').filter(Boolean);
                if (tree.status !== 0 || entries.length !== 1) return null;
                const [header, file] = entries[0].split('\t');
                const [mode, type, sha] = header.split(' ');
                if (file !== rel) return null;
                meta = { mode, type, sha };
            }
            if (!meta || meta.type !== 'blob' || !['100644', '100755'].includes(meta.mode) || !SHA_RE.test(meta.sha)) return null;
            return blobBySha(meta.sha);
        } catch { return null; }
    });
    const readText = rel => blobAt(revision, rel);
    const isAncestor = sha => typeof sha === 'string' && ancestor(sha, revision);
    const readTextAt = (sha, rel) => isAncestor(sha) ? blobAt(sha, rel) : null;
    const touching = memo(rel => {
        const result = git(['log', '--full-history', '--format=%H', revision, '--', `:(literal)${rel}`]);
        return result.status === 0 ? result.out.split('\n').filter(Boolean) : null;
    });
    const parents = memo(sha => {
        const result = git(['rev-list', '--parents', '-n', '1', sha]);
        return result.status === 0 ? Object.freeze(result.out.trim().split(' ').slice(1)) : null;
    });
    // Receipts must have reached trusted main before the decision, never in its own adoption PR.
    const registryHistory = memo(() => {
        const result = git(['log', '--full-history', '--root', '-m', '--no-renames', '--format=%H', accepted, '--', `:(literal)${DOT_REGISTER}`]);
        const commits = result.status === 0 ? [...new Set(result.out.split('\n').filter(Boolean))] : [];
        if (!commits.length) return null;
        for (const sha of commits) {
            const next = parseDotRegister(blobAt(sha, DOT_REGISTER));
            const ps = parents(sha);
            if (!ps) return null;
            for (const parent of ps) {
                const prev = blobAt(parent, DOT_REGISTER);
                if (prev !== null && !parseDotRegister(prev).every((r, i) => JSON.stringify(r) === JSON.stringify(next[i]))) return null;
            }
        }
        return parseDotRegister(blobAt(accepted, DOT_REGISTER));
    });
    const verifyDotHistory = (row, candidateRegister) => {
        try {
            // A runtime pin authorizes only its rows, but newer accepted history must also be intact.
            const acceptedRegister = registryHistory();
            if (!acceptedRegister || !Array.isArray(candidateRegister)
                || !acceptedRegister.every((r, i) => JSON.stringify(r) === JSON.stringify(candidateRegister[i]))
                || !isAncestor(row.reviewedCommit)) return false;
            const raw = git(['cat-file', 'commit', row.reviewedCommit], { binary: true });
            if (raw.status !== 0 || createHash('sha256').update(raw.out).digest('hex') !== row.commitSha256) return false;
            const path = row.recordPath;
            const intro = git(['log', '--first-parent', '--diff-filter=A', '--format=%H', accepted, '--', `:(literal)${path}`]);
            const sha = intro.out.trim();
            if (intro.status !== 0 || !SHA_RE.test(sha) || !isAncestor(sha)) return false;
            const prior = parents(sha)?.[0];
            return !!prior && ancestor(row.reviewedCommit, prior)
                && parseDotRegister(blobAt(prior, DOT_REGISTER)).some(x => JSON.stringify(x) === JSON.stringify(row));
        } catch { return false; }
    };
    const historyCache = new Map();
    const recordHistoryProblems = (recordPath, recordSha256) => {
        if (!paths.has(recordPath) || !/^[a-f0-9]{64}$/.test(recordSha256)) return ['INVALID_RECORD_IDENTITY'];
        const cacheKey = `${recordPath}:${recordSha256}`;
        if (historyCache.has(cacheKey)) return [...historyCache.get(cacheKey)];
        const errors = [];
        // Every version of this fixed identity must have the same canonical bytes. Merges are allowed;
        // independent duplicate introductions, edits, deletions and remove/re-add histories are refused.
        const commits = touching(recordPath);
        let additions = 0;
        if (!commits?.length) errors.push('RECORD_HISTORY_UNAVAILABLE');
        for (const sha of commits ?? []) {
            const text = blobAt(sha, recordPath), ps = parents(sha);
            if (text === null || hash(text) !== recordSha256 || ps === null) { errors.push('RECORD_HISTORY_CHANGED'); continue; }
            const previous = ps.map(p => blobAt(p, recordPath));
            if (previous.every(p => p === null)) additions++;
            if (previous.some(p => p !== null && hash(p) !== recordSha256)) errors.push('RECORD_HISTORY_CHANGED');
        }
        if (additions !== 1) errors.push('RECORD_HISTORY_DUPLICATE');
        // Pins are append-only across the entire authority history; neither removal nor rewrite is an adoption.
        const pinCommits = touching(ADOPTION_PINS_PATH);
        if (!pinCommits?.length) errors.push('PIN_HISTORY_UNAVAILABLE');
        for (const sha of pinCommits ?? []) {
            const list = parseAdoptionPins(blobAt(sha, ADOPTION_PINS_PATH)), ps = parents(sha);
            if (list === null || ps === null) { errors.push('PIN_HISTORY_INVALID'); continue; }
            for (const parent of ps) {
                const old = blobAt(parent, ADOPTION_PINS_PATH);
                if (old === null) continue;
                const pins = parseAdoptionPins(old);
                if (pins === null || pins.some(p => !list.includes(p))) errors.push('PIN_HISTORY_REWRITTEN');
            }
        }
        const result = [...new Set(errors)];
        historyCache.set(cacheKey, result);
        return [...result];
    };
    return Object.freeze({revision, evaluatedRevision: evaluated, readText, readTextAt, isAncestor, verifyDotHistory, recordHistoryProblems});
}
