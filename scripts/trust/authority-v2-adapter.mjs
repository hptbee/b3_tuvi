// AUTHORITY_V2 trusted base: same acceptance rules as oa1-adapter.mjs (which is unchanged and still owns v1), scoped to the v2
// record paths and the v2 pin file, with history starting at the single introduction of the hash-pinned genesis.
// The retired v1 edge (4bff42f0) is never consulted: v1 paths and adoptionPins.json are outside every v2 check, so they can
// neither validate nor poison v2. Read-only; never fetches, writes or authenticates a human. Used by v3Runtime.js through loadAuthorityV2.js when V3_DOMAIN_AUTHORITY_V2_BASE is set (on since #600).
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SHA_RE, makeGit } from './verify-owner-range.mjs';
import { makeTrustedBase } from './oa1-adapter.mjs';
import { parseAdoptionPins } from '../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { __claimTrustedBaseV2Minter } from '../../backend/src/knowledge/semantics/domainContracts/trustedBaseV2Registry.js';
import { AUTHORITY_V2_LANE, V2_GENESIS_PATH, V2_PINS_PATH, V2_RECORD_PATHS, V2_SCOPE_EXTENSIONS, V2_SCOPE_EXTENSION_PATH_RE, parseV2Genesis } from '../../backend/src/knowledge/semantics/domainContracts/authorityV2.js';

const hash = text => createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');
const paths = new Set(V2_RECORD_PATHS);
const PREINDEXED_PATHS = Object.freeze([V2_GENESIS_PATH, V2_PINS_PATH, ...V2_RECORD_PATHS, ...V2_SCOPE_EXTENSIONS.map(x => x.path)]);
// One-shot claim at import: the only module that can mint a v2 trusted base.
const mintTrustedBaseV2 = __claimTrustedBaseV2Minter();
let privateDir;
function configDir() {
    if (!privateDir) {
        privateDir = realpathSync(mkdtempSync(join(tmpdir(), 'b3-authority-v2-')));
        process.once('exit', () => { rmSync(privateDir, {recursive: true, force: true}); });
    }
    return privateDir;
}

/** Throws DECISION_BASE_* exactly as makeTrustedBase does for Git-less, shallow, replaced, unaccepted or non-ancestor bases. */
export function makeTrustedBaseV2({ repoRoot, revision, trustedRef = 'refs/remotes/origin/main', evaluatedRevision = 'HEAD', ...rest } = {}) {
    if (Object.keys(rest).length) throw new Error('DECISION_BASE_UNKNOWN_OPERAND');
    // Acceptance boundary, repository integrity, full SHA, base-before-HEAD and immutable readers come from the v1 adapter verbatim.
    const base = makeTrustedBase({ repoRoot, revision, trustedRef, evaluatedRevision });
    const git = makeGit(repoRoot, configDir());
    const memo = (fn) => { const cache = new Map(); return (...args) => { const key = JSON.stringify(args); if (!cache.has(key)) cache.set(key, fn(...args)); return cache.get(key); }; };
    const ancestor = memo((a, b) => SHA_RE.test(a) && SHA_RE.test(b) && git(['merge-base', '--is-ancestor', a, b]).status === 0);
    const blobAt = (sha, rel) => base.readTextAt(sha, rel);
    // Single batched full-history scan over all known V2 governance paths (genesis, pins, records, scope extensions)
    // eliminates ~20+ redundant `git log --full-history` spawns per load without skipping or relaxing any check.
    const batchHistory = memo(() => {
        const result = git(['-c', 'diff.renames=false', 'log', '--full-history', '--root', '-m', '--no-renames', '--format=%x00%H %P', '--name-only', '-z', base.revision, '--', ...PREINDEXED_PATHS.map(p => `:(literal)${p}`)]);
        if (result.status !== 0) return null;
        const byPath = new Map(PREINDEXED_PATHS.map(p => [p, []]));
        const parentsBySha = new Map();
        let curSha = null;
        for (const tok of result.out.split('\0')) {
            if (!tok) continue;
            const trimmed = tok.replace(/^\n+/, '');
            const headerCandidate = trimmed.trimEnd();
            if (/^[a-f0-9]{40}(?: [a-f0-9]{40})*$/.test(headerCandidate)) {
                const parts = headerCandidate.split(' ');
                curSha = parts[0];
                if (!parentsBySha.has(curSha)) parentsBySha.set(curSha, Object.freeze(parts.slice(1)));
            } else if (curSha && byPath.has(trimmed)) {
                const arr = byPath.get(trimmed);
                if (arr[arr.length - 1] !== curSha) arr.push(curSha);
            }
        }
        return { byPath, parentsBySha };
    });
    const touching = memo(rel => {
        const idx = batchHistory();
        if (idx && idx.byPath.has(rel)) return idx.byPath.get(rel);
        const result = git(['log', '--full-history', '--format=%H', base.revision, '--', `:(literal)${rel}`]);
        return result.status === 0 ? result.out.split('\n').filter(Boolean) : null;
    });
    const parents = memo(sha => {
        const idx = batchHistory();
        if (idx && idx.parentsBySha.has(sha)) return idx.parentsBySha.get(sha);
        const result = git(['rev-list', '--parents', '-n', '1', sha]);
        return result.status === 0 ? Object.freeze(result.out.trim().split(' ').slice(1)) : null;
    });
    // One immutable introduction of the pinned genesis bytes; any edit, deletion or re-add is fatal for the whole lane.
    const immutableHistory = (rel, expected, errors, prefix) => {
        const commits = touching(rel);
        let additions = 0;
        const intros = [];
        if (!commits?.length) errors.push(`${prefix}_HISTORY_UNAVAILABLE`);
        for (const sha of commits ?? []) {
            const text = blobAt(sha, rel), ps = parents(sha);
            if (text === null || hash(text) !== expected || ps === null) { errors.push(`${prefix}_HISTORY_CHANGED`); continue; }
            const previous = ps.map(p => blobAt(p, rel));
            if (previous.every(p => p === null)) { additions++; intros.push(sha); }
            if (previous.some(p => p !== null && hash(p) !== expected)) errors.push(`${prefix}_HISTORY_CHANGED`);
        }
        if (additions !== 1) errors.push(`${prefix}_HISTORY_DUPLICATE`);
        return additions === 1 ? intros[0] : null;
    };
    const genesisState = memo(() => {
        const errors = [];
        const text = base.readText(V2_GENESIS_PATH);
        const genesis = parseV2Genesis(text);
        if (!genesis) { errors.push('GENESIS_INVALID'); return { errors, intro: null, retired: new Set() }; }
        const intro = immutableHistory(V2_GENESIS_PATH, hash(text), errors, 'GENESIS');
        return { errors, intro, retired: new Set(genesis.historicalRetiredV1RecordSha256.digests) };
    });
    const pinHistoryState = memo(() => {
        const { intro, retired } = genesisState();
        const afterGenesis = sha => intro !== null && ancestor(intro, sha);
        const errors = [];
        // v2 pins are append-only from the genesis onward; v1 adoptionPins.json is never read here.
        const pinCommits = touching(V2_PINS_PATH);
        if (!pinCommits?.length) errors.push('PIN_HISTORY_UNAVAILABLE');
        for (const sha of pinCommits ?? []) {
            const list = parseAdoptionPins(blobAt(sha, V2_PINS_PATH)), ps = parents(sha);
            if (list === null || ps === null) { errors.push('PIN_HISTORY_INVALID'); continue; }
            if (!afterGenesis(sha)) errors.push('PIN_HISTORY_BEFORE_GENESIS');
            if (list.some(p => retired.has(p))) errors.push('PIN_HISTORY_RETIRED_DIGEST');
            for (const parent of ps) {
                const old = blobAt(parent, V2_PINS_PATH);
                if (old === null) continue;
                if (!afterGenesis(parent)) errors.push('PIN_HISTORY_BEFORE_GENESIS');
                const pins = parseAdoptionPins(old);
                if (pins === null || pins.some(p => !list.includes(p))) errors.push('PIN_HISTORY_REWRITTEN');
            }
        }
        const basePins = parseAdoptionPins(base.readText(V2_PINS_PATH));
        return { errors: Object.freeze(errors), basePins: basePins ? new Set(basePins) : null };
    });
    const historyCache = new Map();
    const recordHistoryProblems = (recordPath, recordSha256) => {
        if (!paths.has(recordPath) || typeof recordSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(recordSha256)) return ['INVALID_RECORD_IDENTITY'];
        const cacheKey = `${recordPath}:${recordSha256}`;
        if (historyCache.has(cacheKey)) return [...historyCache.get(cacheKey)];
        const { errors: genesisErrors, intro, retired } = genesisState();
        const errors = [...genesisErrors];
        const afterGenesis = sha => intro !== null && ancestor(intro, sha);
        if (retired.has(recordSha256)) errors.push('RECORD_RETIRED_V1_DIGEST');
        immutableHistory(recordPath, recordSha256, errors, 'RECORD');
        for (const sha of touching(recordPath) ?? []) if (!afterGenesis(sha)) errors.push('RECORD_HISTORY_BEFORE_GENESIS');
        const { errors: pinErrors, basePins } = pinHistoryState();
        errors.push(...pinErrors);
        const pinnedAtBase = basePins !== null && basePins.has(recordSha256);
        if (!pinnedAtBase) errors.push('PIN_NOT_ON_TRUSTED_BASE');
        const result = [...new Set(errors)];
        historyCache.set(cacheKey, result);
        return [...result];
    };
    // A code-pinned scope extension (authorityV2.js V2_SCOPE_EXTENSIONS): one immutable introduction, every touching commit after the
    // genesis introduction, and the pinned bytes on the trusted base. [] means valid; anything else keeps that extension inactive.
    const scopeExtensionHistoryProblems = (extensionPath, extensionSha256) => {
        if (typeof extensionPath !== 'string' || !V2_SCOPE_EXTENSION_PATH_RE.test(extensionPath) || typeof extensionSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(extensionSha256)) return ['INVALID_SCOPE_EXTENSION_IDENTITY'];
        const { errors: genesisErrors, intro } = genesisState();
        const errors = [...genesisErrors];
        const afterGenesis = sha => intro !== null && ancestor(intro, sha);
        immutableHistory(extensionPath, extensionSha256, errors, 'SCOPE_EXTENSION');
        for (const sha of touching(extensionPath) ?? []) if (!afterGenesis(sha)) errors.push('SCOPE_EXTENSION_HISTORY_BEFORE_GENESIS');
        const text = base.readText(extensionPath);
        if (typeof text !== 'string' || hash(text) !== extensionSha256) errors.push('SCOPE_EXTENSION_NOT_ON_TRUSTED_BASE');
        return [...new Set(errors)];
    };
    return mintTrustedBaseV2({ lane: AUTHORITY_V2_LANE, revision: base.revision, evaluatedRevision: base.evaluatedRevision, readText: base.readText,
        readTextAt: base.readTextAt, isAncestor: base.isAncestor, verifyDotHistory: base.verifyDotHistory, recordHistoryProblems, scopeExtensionHistoryProblems, genesisIntroduction: () => genesisState().intro });
}
