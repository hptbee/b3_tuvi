// Authenticated production execution adapters & risk-sensitive B3 governance compatibility
// for Autonomous Authority (Wave 19 Hardened — Workstreams A & B).
// Fail-closed by default. Never treats synthetic test authorization or no-op callbacks as production authority.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, constants as fsConstants, existsSync, fstatSync, lstatSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { isDeepStrictEqual, types as utilTypes } from 'node:util';
import { snapshotData } from '../plainSnapshot.js';

import {
    AUTONOMOUS_AUDIT_RECEIPT_SCHEMA,
    CANONICAL_REPOSITORY,
    DECISION_CLASS,
    EDITORIAL_REVIEW_RECEIPT_SCHEMA,
    INDEPENDENT_VERIFIER_RECEIPT_SCHEMA,
    SHA256_RE,
    STAGES,
    canonicalDigest,
    deepFreeze,
} from './schema.js';
import {
    FORBIDDEN_TOUCH_PREFIXES,
    STAGE_FORBIDDEN_PATHS,
    evaluateAutonomousAction,
} from './policyEngine.js';
import {
    STAGE_ALLOWED_PATH_PATTERNS,
    AUDIT_MAX_RECEIPTS, AUDIT_MAX_RECEIPT_BYTES, AUDIT_MAX_TOTAL_BYTES, assertAuditCapacity,
    buildAppendOnlyAuditArtifact,
    checkDelegationAndRuleConflicts,
    discoverCandidateActions,
    generateScopedPrPlan,
    verifyDelegationAndRevocations,
    verifyExecutionReceipts,
    verifyMergePolicyCompliance,
    verifySourceAndDomainReadiness,
} from './executor.js';

function isObj(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
}

export const EXECUTION_MODES = Object.freeze({
    LIVE_PRODUCTION: 'LIVE_PRODUCTION',
    TEST_ONLY_SYNTHETIC_ISOLATED: 'TEST_ONLY_SYNTHETIC_ISOLATED',
});

export const EXECUTION_LIFECYCLE_STATES = Object.freeze({
    PLANNED: 'PLANNED',
    MATERIALIZED: 'MATERIALIZED',
    PR_CREATED: 'PR_CREATED',
    REVIEWED: 'REVIEWED',
    MERGED: 'MERGED',
    COMPLETED: 'COMPLETED',
    BLOCKED: 'BLOCKED',
    FAILED: 'FAILED',
});

export const GATE_EVIDENCE_SCHEMA = 'b3.gate-evidence/1';

export const STAGE_EXECUTION_REQUIREMENTS = deepFreeze({
    ADOPTION_PR: { mustMaterialize: true, mustCreatePr: true, mustVerifyMerge: false },
    REVIEWED_MERGE: { mustMaterialize: false, mustCreatePr: false, mustVerifyMerge: true },
    RUNTIME_BASE_MOVE: { mustMaterialize: true, mustCreatePr: true, mustVerifyMerge: false },
    WITHHELD_REGISTRATION: { mustMaterialize: true, mustCreatePr: true, mustVerifyMerge: false },
    EDITORIAL_REVIEW: { mustMaterialize: true, mustCreatePr: true, mustVerifyMerge: false },
    PUBLIC_RELEASE: { mustMaterialize: true, mustCreatePr: true, mustVerifyMerge: false },
});

export const RISK_TIERS = Object.freeze({
    ORDINARY_ENGINEERING: 'ORDINARY_ENGINEERING',
    PRIVILEGED_AUTHORITY: 'PRIVILEGED_AUTHORITY',
});

export const CANONICAL_PRIVILEGED_PROTECTED_PATHS = Object.freeze([
    'backend/src/knowledge/v3Release/',
    'backend/src/knowledge/stars/aiReleasePolicy.js',
    'backend/src/knowledge/semantics/domainContracts/',
    'backend/src/knowledge/semantics/autonomousAuthority/',
    'scripts/trust/',
    'docs/planning/adoption/',
    'docs/knowledge/releases/',
    'docs/tuvi/RELEASE_GOVERNANCE_V2.md',
    'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md',
    '.github/',
    '.b3/',
]);

const CANONICAL_EVIDENCE_CONTRACT_REL =
    'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidenceReadinessContract.mjs';

const CANONICAL_ADAPTER_BRAND = Symbol('B3_CANONICAL_PRODUCTION_ADAPTER');
const SHA40_RE = /^[0-9a-f]{40}$/;

function lfSha256(text) {
    return createHash('sha256').update(String(text).replace(/\r\n/g, '\n'), 'utf8').digest('hex');
}

function readLfSha256(absPath) {
    return lfSha256(readFileSync(absPath, 'utf8'));
}

function normalizeRelPath(p) {
    return String(p ?? '').replace(/\\/g, '/').replace(/^\.\//, '');
}

function runGit(repoRoot, args) {
    return execFileSync('git', args, {
        cwd: repoRoot,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
}

function tryGit(repoRoot, args) {
    try {
        return { ok: true, stdout: runGit(repoRoot, args) };
    } catch (err) {
        return { ok: false, stdout: '', error: err?.message ?? String(err) };
    }
}

/**
 * Exact file matching vs directory-prefix matching (prevents prefix confusion like `v2` matching `v2-evil`).
 */
export function matchesPathRule(relPath, rule) {
    const norm = normalizeRelPath(relPath);
    const normRule = normalizeRelPath(rule);
    if (!norm || !normRule) return false;

    if (normRule.endsWith('/**') || normRule.endsWith('/*')) {
        const dirPrefix = normRule.replace(/\/\*\*?$/, '/');
        return norm.startsWith(dirPrefix);
    }
    if (normRule.endsWith('/')) {
        return norm.startsWith(normRule);
    }
    if (normRule.includes('*')) {
        // Safe prefix before wildcard: require exact boundary
        const beforeStar = normRule.slice(0, normRule.indexOf('*'));
        return norm.startsWith(beforeStar);
    }
    // Exact file match only
    return norm === normRule;
}

function matchesAnyPathRule(relPath, rules) {
    if (!Array.isArray(rules) || rules.length === 0) return false;
    return rules.some((rule) => matchesPathRule(relPath, rule));
}

/**
 * Enforces safe subpath containment, rejects `.git` metadata writes, and detects symlink/junction escapes.
 */
function assertSafeSubpath(repoRoot, relPath, label = 'PATH', { allowDotGit = false } = {}) {
    if (
        typeof relPath !== 'string' ||
        !relPath.trim() ||
        isAbsolute(relPath) ||
        relPath.includes('..') ||
        relPath.includes('\0')
    ) {
        throw new Error(`UNSAFE_${label}: ${String(relPath)}`);
    }
    const absRoot = resolve(repoRoot);
    const realRoot = existsSync(absRoot) ? realpathSync(absRoot) : absRoot;
    const absTarget = resolve(absRoot, relPath);
    const rel = relative(absRoot, absTarget).replace(/\\/g, '/');
    if (rel.startsWith('..') || isAbsolute(rel)) {
        throw new Error(`PATH_TRAVERSAL_${label}: ${rel}`);
    }
    if (!allowDotGit && (rel === '.git' || rel.startsWith('.git/'))) {
        throw new Error(`GIT_METADATA_WRITE_FORBIDDEN_${label}: ${rel}`);
    }

    // Walk existing ancestors from target up to absRoot to detect symlink/junction escapes
    let probe = absTarget;
    while (probe && probe !== absRoot && probe !== dirname(probe)) {
        if (existsSync(probe)) {
            const st = lstatSync(probe);
            if (st.isSymbolicLink()) {
                const resolvedLink = realpathSync(probe);
                const relFromRealRoot = relative(realRoot, resolvedLink).replace(/\\/g, '/');
                if (relFromRealRoot.startsWith('..') || isAbsolute(relFromRealRoot)) {
                    throw new Error(`SYMLINK_ESCAPE_DETECTED_${label}: ${rel}`);
                }
            }
            const realProbe = realpathSync(probe);
            const relFromRealRoot = relative(realRoot, realProbe).replace(/\\/g, '/');
            if (relFromRealRoot.startsWith('..') || isAbsolute(relFromRealRoot)) {
                throw new Error(`SYMLINK_ESCAPE_DETECTED_${label}: ${rel}`);
            }
            break;
        }
        probe = dirname(probe);
    }

    return { absRoot, realRoot, absTarget, rel };
}

function inspectAuditDirectory(repoRoot, auditDir) {
    const { absRoot, absTarget } = assertSafeSubpath(repoRoot, auditDir, 'AUDIT_DIR');
    if (absTarget === absRoot) throw new Error('AUDIT_DIR_UNSAFE');
    let targetExists = false;
    // Check all existing components even if the leaf is absent; lstat also sees
    // dangling links that existsSync would treat as absent.
    for (let probe = absTarget; probe !== absRoot && probe !== dirname(probe); probe = dirname(probe)) {
        let stat;
        try { stat = lstatSync(probe); } catch (err) {
            if (err?.code === 'ENOENT') continue;
            throw err;
        }
        if (stat.isSymbolicLink() || !stat.isDirectory()) throw new Error('AUDIT_DIR_UNSAFE');
        if (probe === absTarget) targetExists = true;
    }
    return { absRoot, absTarget, targetExists };
}

// Capture only audit receipt names and exact bytes. A missing directory is distinct
// from an empty directory; fingerprints are observations, not authentication.
function readAuditReceiptFiles(repoRoot, auditDir, inspected = inspectAuditDirectory(repoRoot, auditDir)) {
    const { absRoot, absTarget, targetExists } = inspected;
    if (!targetExists) return Object.freeze({ state: 'MISSING', entries: Object.freeze([]) });
    // Non-receipt files are not part of the append-only chain. Bound receipt
    // count and total bytes so validation cannot consume unbounded resources.
    const names = readdirSync(absTarget).filter((name) => name.endsWith('.audit.v1.json')).sort();
    if (names.length > AUDIT_MAX_RECEIPTS) throw new Error('AUDIT_CHAIN_LIMIT_EXCEEDED');
    let totalBytes = 0;
    const entries = names.map((name) => {
        const { absTarget: file } = assertSafeSubpath(repoRoot, `${normalizeRelPath(auditDir)}/${name}`, 'AUDIT_FILE');
        assertMaterializationPathNoLinks(absRoot, file);
        const stat = lstatSync(file);
        if (!stat.isFile() || stat.nlink > 1) throw new Error('AUDIT_FILE_UNSAFE');
        totalBytes += stat.size;
        if (stat.size > AUDIT_MAX_RECEIPT_BYTES || totalBytes > AUDIT_MAX_TOTAL_BYTES) throw new Error('AUDIT_CHAIN_LIMIT_EXCEEDED');
        const fd = openSync(file, fsConstants.O_RDONLY | (fsConstants.O_NOFOLLOW ?? 0) | (fsConstants.O_NONBLOCK ?? 0));
        try {
            const opened = fstatSync(fd);
            if (!opened.isFile() || opened.nlink > 1 || opened.dev !== stat.dev || opened.ino !== stat.ino || opened.size !== stat.size) throw new Error('AUDIT_CHAIN_UNVERIFIABLE');
            // Read at most the checked size plus one byte; growth cannot cause an unbounded read.
            const buffer = Buffer.allocUnsafe(stat.size + 1);
            let length = 0;
            while (length < buffer.length) {
                const n = readSync(fd, buffer, length, buffer.length - length, null);
                if (n === 0) break;
                length += n;
            }
            if (length !== stat.size) throw new Error('AUDIT_CHAIN_UNVERIFIABLE');
            return { name, bytes: buffer.subarray(0, length) };
        } finally {
            closeSync(fd);
        }
    });
    return { state: 'PRESENT', entries };
}

function captureAuditReceiptFiles(repoRoot, auditDir) {
    const snapshot = readAuditReceiptFiles(repoRoot, auditDir);
    return Object.freeze({ state: snapshot.state, entries: Object.freeze(snapshot.entries.map(({ name, bytes }) =>
        Object.freeze({ name, byteLength: bytes.length, bytesSha256: createHash('sha256').update(bytes).digest('hex') }))) });
}

function observeAuditChain(repoRoot, auditDir, expectedDelegationId) {
    const before = captureAuditReceiptFiles(repoRoot, auditDir);
    const chain = verifyAppendOnlyAuditChain({ repoRoot, auditDir, expectedDelegationId });
    const after = captureAuditReceiptFiles(repoRoot, auditDir);
    if (!isDeepStrictEqual(before, after)) throw new Error('AUDIT_CHAIN_UNVERIFIABLE');
    return Object.freeze({ files: after, chain });
}

// Synthetic materialization must not follow a link, including a dangling link.
// lstat (rather than existsSync) detects links whose destination is absent.
function assertMaterializationPathNoLinks(absRoot, absTarget) {
    let probe = absTarget;
    while (probe !== absRoot && probe !== dirname(probe)) {
        let st;
        try {
            st = lstatSync(probe);
        } catch (err) {
            if (err?.code !== 'ENOENT') throw err;
            probe = dirname(probe);
            continue;
        }
        if (st.isSymbolicLink()) throw new Error('MATERIALIZE_SYMLINK_FORBIDDEN');
        if (probe === absTarget && st.isFile() && st.nlink > 1) throw new Error('MATERIALIZE_HARDLINK_FORBIDDEN');
        if (probe === absTarget ? !st.isFile() : !st.isDirectory()) {
            throw new Error('MATERIALIZE_PATH_TYPE_INVALID');
        }
        probe = dirname(probe);
    }
}

function materializationTargetKey(absRoot, absTarget) {
    let existing = absTarget;
    while (existing !== absRoot) {
        try {
            lstatSync(existing);
            break;
        } catch (err) {
            if (err?.code !== 'ENOENT') throw err;
            existing = dirname(existing);
        }
    }
    // Resolve existing ancestor spellings, including Windows short-name aliases.
    const canonical = resolve(realpathSync(existing), relative(existing, absTarget));
    return process.platform === 'win32' ? canonical.toLowerCase() : canonical;
}

// This preflight prevents invalid later entries from following earlier writes.
// It is not a transaction: later filesystem errors or races may leave writes.
function preflightMaterializationBatch(repoRoot, proposedWrites, stage, allowedPatterns, forbiddenPatterns) {
    if (utilTypes.isProxy(proposedWrites)) throw new Error('MATERIALIZE_BATCH_INVALID');
    const prepared = [];
    const keys = new Set();
    for (let index = 0; index < proposedWrites.length; index += 1) {
        const itemDescriptor = Object.getOwnPropertyDescriptor(proposedWrites, String(index));
        if (!itemDescriptor || !('value' in itemDescriptor)) throw new Error('MATERIALIZE_ITEM_INVALID');
        const w = itemDescriptor.value;
        if (!isObj(w) || utilTypes.isProxy(w) || ![Object.prototype, null].includes(Object.getPrototypeOf(w))) {
            throw new Error('MATERIALIZE_ITEM_INVALID');
        }
        const pathDescriptor = Object.getOwnPropertyDescriptor(w, 'path');
        const contentDescriptor = Object.getOwnPropertyDescriptor(w, 'content');
        if (!pathDescriptor || !('value' in pathDescriptor) || typeof pathDescriptor.value !== 'string' ||
            !contentDescriptor || !('value' in contentDescriptor) || typeof contentDescriptor.value !== 'string') {
            throw new Error('MATERIALIZE_ITEM_INVALID');
        }
        const rawPath = pathDescriptor.value;
        // Reject Windows alternate streams and path components that Windows aliases.
        if (/[<>:"|?*\x00-\x1f]/.test(rawPath) || rawPath.split(/[\\/]/).some((part) =>
            (part !== '.' && /[. ]$/.test(part)) || /^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])[ ]*(?:\.|$)/i.test(part))) {
            throw new Error('MATERIALIZE_PATH_ALIAS_FORBIDDEN');
        }
        const { absRoot, absTarget, rel } = assertSafeSubpath(repoRoot, rawPath, 'MATERIALIZE_PATH');
        if (allowedPatterns.length === 0) throw new Error(`MATERIALIZE_EMPTY_ALLOWLIST_NO_WRITES: ${rel} (stage=${stage})`);
        if (matchesAnyPathRule(rel, forbiddenPatterns) || matchesAnyPathRule(rel, FORBIDDEN_TOUCH_PREFIXES)) {
            throw new Error(`MATERIALIZE_FORBIDDEN_PATH: ${rel}`);
        }
        if (!matchesAnyPathRule(rel, allowedPatterns)) throw new Error(`MATERIALIZE_OUTSIDE_STAGE_ALLOWLIST: ${rel} (stage=${stage})`);
        assertMaterializationPathNoLinks(absRoot, absTarget);
        const key = materializationTargetKey(absRoot, absTarget);
        if ([...keys].some((existing) => key === existing || key.startsWith(`${existing}${requirePathSeparator()}`) || existing.startsWith(`${key}${requirePathSeparator()}`))) {
            throw new Error('MATERIALIZE_DUPLICATE_OR_CONFLICTING_PATH');
        }
        keys.add(key);
        prepared.push(Object.freeze({ absRoot, absTarget, rel, content: contentDescriptor.value.replace(/\r\n/g, '\n') }));
    }
    return Object.freeze(prepared);
}

// The expected strings are private immutable snapshots; never derive the expected
// digest from bytes read back from a callback-controlled filesystem.
function verifyMaterializedBytes(expectedWrites) {
    for (const { absRoot, absTarget, rel, content } of expectedWrites) {
        try {
            assertMaterializationPathNoLinks(absRoot, absTarget);
            if (!readFileSync(absTarget).equals(Buffer.from(content, 'utf8'))) {
                return { code: 'MATERIALIZED_BYTES_MISMATCH', detail: `Materialized bytes changed for ${rel}; reconciliation required` };
            }
        } catch {
            return { code: 'MATERIALIZED_BYTES_UNVERIFIABLE', detail: `Cannot verify safe regular file ${rel}; reconciliation required` };
        }
    }
    return null;
}

// Never access callback-controlled getters or return nested callback objects.
function snapshotPrResult(value) {
    if (value === null || typeof value !== 'object' || utilTypes.isProxy(value) || Array.isArray(value)) return null;
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) return null;
    const result = Object.create(null);
    for (const key of ['created', 'enableAutoMerge', 'prNumber', 'prId', 'headSha', 'stage']) {
        const descriptor = Object.getOwnPropertyDescriptor(value, key);
        if (!descriptor) continue;
        if (!('value' in descriptor) || (descriptor.value !== null && !['string', 'number', 'boolean'].includes(typeof descriptor.value))) return null;
        result[key] = descriptor.value;
    }
    return Object.freeze(result);
}

// Treat a synthetic merge callback as untrusted data, not a verified merge.
// Only copy primitive own-data fields so getters/proxies never run later.
function snapshotMergeResult(value) {
    if (value === null || typeof value !== 'object' || utilTypes.isProxy(value) || Array.isArray(value)) return null;
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) return null;
    const result = Object.create(null);
    for (const key of ['merged', 'mergeCommitSha', 'prNumber', 'headSha']) {
        const descriptor = Object.getOwnPropertyDescriptor(value, key);
        if (!descriptor) continue;
        if (!('value' in descriptor) || (descriptor.value !== null && !['string', 'number', 'boolean'].includes(typeof descriptor.value))) return null;
        result[key] = descriptor.value;
    }
    return Object.freeze(result);
}

function requirePathSeparator() {
    return process.platform === 'win32' ? '\\' : '/';
}

/**
 * Module-private helper to brand trusted built-in production adapters.
 * Never exported publicly so external callers cannot self-brand arbitrary callbacks.
 */
function brandCanonicalProductionAdapter(name, fn) {
    if (typeof fn !== 'function') {
        throw new Error('CANONICAL_ADAPTER_MUST_BE_FUNCTION');
    }
    const wrapped = (...args) => fn(...args);
    Object.defineProperty(wrapped, CANONICAL_ADAPTER_BRAND, { value: name, enumerable: false, configurable: false });
    return Object.freeze(wrapped);
}

export function isCanonicalProductionAdapter(fn) {
    return typeof fn === 'function' && typeof fn[CANONICAL_ADAPTER_BRAND] === 'string';
}

function defaultGhPrView(repoRoot, prNumber, fields) {
    const stdout = execFileSync(
        'gh',
        ['pr', 'view', String(prNumber), '--json', fields.join(',')],
        { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    ).trim();
    return JSON.parse(stdout);
}

/**
 * Workstream A4: Real GitHub PR postcondition verifier.
 * Independently verifies PR existence, base branch, HEAD SHA, and that GitHub auto-merge is NOT enabled.
 */
export function verifyGitHubPrPostcondition({
    repoRoot,
    prNumber,
    expectedHeadSha = null,
    expectedBaseBranch = 'main',
    ghRunner = null,
} = {}) {
    const problems = [];
    if (!Number.isInteger(prNumber) || prNumber <= 0) {
        return deepFreeze({
            valid: false,
            created: false,
            prNumber: prNumber ?? null,
            headSha: null,
            enableAutoMerge: null,
            problems: ['INVALID_PR_NUMBER'],
        });
    }
    let pr;
    try {
        const runner = typeof ghRunner === 'function' ? ghRunner : defaultGhPrView;
        pr = runner(repoRoot, prNumber, ['number', 'state', 'headRefOid', 'headRefName', 'baseRefName', 'autoMergeRequest', 'url']);
    } catch (err) {
        return deepFreeze({
            valid: false,
            created: false,
            prNumber,
            headSha: null,
            enableAutoMerge: null,
            problems: [`GH_PR_VIEW_FAILED:${err?.message ?? String(err)}`],
        });
    }
    if (!isObj(pr) || pr.number !== prNumber) {
        problems.push('PR_NUMBER_MISMATCH');
    }
    if (pr?.state !== 'OPEN' && pr?.state !== 'MERGED') {
        problems.push(`PR_STATE_INVALID:${String(pr?.state)}`);
    }
    if (expectedBaseBranch && pr?.baseRefName !== expectedBaseBranch) {
        problems.push(`PR_BASE_BRANCH_MISMATCH:${String(pr?.baseRefName)}`);
    }
    if (pr?.autoMergeRequest !== null && pr?.autoMergeRequest !== undefined) {
        problems.push('PR_AUTO_MERGE_ENABLED_FORBIDDEN');
    }
    if (!SHA40_RE.test(String(pr?.headRefOid ?? ''))) {
        problems.push('PR_HEAD_SHA_INVALID');
    } else if (expectedHeadSha && pr.headRefOid !== expectedHeadSha) {
        problems.push('PR_HEAD_SHA_MISMATCH');
    }
    const valid = problems.length === 0;
    return deepFreeze({
        valid,
        created: valid,
        prNumber,
        state: pr?.state ?? null,
        headSha: pr?.headRefOid ?? null,
        headRefName: pr?.headRefName ?? null,
        baseRefName: pr?.baseRefName ?? null,
        enableAutoMerge: Boolean(pr?.autoMergeRequest),
        url: pr?.url ?? null,
        problems,
    });
}

/**
 * Workstream A4: Real GitHub + Git merge postcondition verifier.
 * Independently verifies PR is MERGED, auto-merge was not enabled, and mergeCommit is an ancestor of baseRef.
 */
export function verifyGitHubMergePostcondition({
    repoRoot,
    prNumber,
    baseRef = 'origin/main',
    expectedHeadSha = null,
    ghRunner = null,
} = {}) {
    const problems = [];
    if (!Number.isInteger(prNumber) || prNumber <= 0) {
        return deepFreeze({
            valid: false,
            merged: false,
            prNumber: prNumber ?? null,
            mergeCommitSha: null,
            ancestorOfBase: false,
            problems: ['INVALID_PR_NUMBER'],
        });
    }
    let pr;
    try {
        const runner = typeof ghRunner === 'function' ? ghRunner : defaultGhPrView;
        pr = runner(repoRoot, prNumber, ['number', 'state', 'mergeCommit', 'headRefOid', 'baseRefName', 'autoMergeRequest']);
    } catch (err) {
        return deepFreeze({
            valid: false,
            merged: false,
            prNumber,
            mergeCommitSha: null,
            ancestorOfBase: false,
            problems: [`GH_PR_VIEW_FAILED:${err?.message ?? String(err)}`],
        });
    }
    if (!isObj(pr) || pr.number !== prNumber) {
        problems.push('PR_NUMBER_MISMATCH');
    }
    if (pr?.state !== 'MERGED') {
        problems.push(`PR_NOT_MERGED:${String(pr?.state)}`);
    }
    if (pr?.autoMergeRequest !== null && pr?.autoMergeRequest !== undefined) {
        problems.push('PR_AUTO_MERGE_ENABLED_FORBIDDEN');
    }
    const mergeCommitSha = pr?.mergeCommit?.oid ?? null;
    if (!SHA40_RE.test(String(mergeCommitSha ?? ''))) {
        problems.push('MERGE_COMMIT_SHA_INVALID');
    }
    if (expectedHeadSha && pr?.headRefOid !== expectedHeadSha) {
        problems.push('PR_HEAD_SHA_MISMATCH');
    }
    let ancestorOfBase = false;
    if (SHA40_RE.test(String(mergeCommitSha ?? ''))) {
        const anc = tryGit(resolve(repoRoot), ['merge-base', '--is-ancestor', mergeCommitSha, baseRef]);
        ancestorOfBase = anc.ok;
        if (!ancestorOfBase) {
            problems.push(`MERGE_COMMIT_NOT_ANCESTOR_OF_BASE:${baseRef}`);
        }
    }
    const valid = problems.length === 0;
    return deepFreeze({
        valid,
        merged: valid,
        prNumber,
        mergeCommitSha,
        headSha: pr?.headRefOid ?? null,
        ancestorOfBase,
        problems,
    });
}

const CANONICAL_PRODUCTION_ADAPTERS = Object.freeze({
    // No stage has a verified canonical materializer yet. Caller-supplied bytes
    // are never evidence that artifact contents are authorized.
    stageMaterializer: brandCanonicalProductionAdapter('canonical-stage-materializer', () => []),
    prAdapter: brandCanonicalProductionAdapter('canonical-github-pr-verifier', ({ repoRoot, actionRequest }) => {
        return verifyGitHubPrPostcondition({
            repoRoot,
            prNumber: actionRequest?.prNumber,
            expectedHeadSha: actionRequest?.targetHeadSha ?? null,
            expectedBaseBranch: 'main',
        });
    }),
    mergeAdapter: brandCanonicalProductionAdapter('canonical-github-merge-verifier', ({ repoRoot, actionRequest }) => {
        return verifyGitHubMergePostcondition({
            repoRoot,
            prNumber: actionRequest?.prNumber,
            baseRef: 'origin/main',
            expectedHeadSha: actionRequest?.targetHeadSha ?? null,
        });
    }),
});

/**
 * Workstream A2: Closed accessor for built-in canonical production adapters.
 */
export function getCanonicalProductionAdapters() {
    return CANONICAL_PRODUCTION_ADAPTERS;
}

/**
 * Checks gate evidence structure and digest. Issuer provenance is not authenticated.
 * Strict validation remains closed until independent provenance is available.
 */
export function validateGateEvidenceRecord(
    record,
    {
        expectedGateName,
        expectedHeadSha,
        proposerId = null,
        expectedRepository = CANONICAL_REPOSITORY,
        trustedGateIssuers = null,
        strictIssuerRegistry = false,
    } = {}
) {
    const problems = [];
    if (strictIssuerRegistry) problems.push('ISSUER_PROVENANCE_UNVERIFIED');
    if (!isObj(record)) {
        return deepFreeze({ valid: false, provenanceStatus: 'UNVERIFIED', validationScope: 'STRUCTURAL_ONLY', problems: [...problems, 'GATE_EVIDENCE_MISSING'] });
    }
    if (record.schema !== GATE_EVIDENCE_SCHEMA) {
        problems.push(`INVALID_GATE_EVIDENCE_SCHEMA:${String(record.schema)}`);
    }
    if (expectedGateName && record.gateName !== expectedGateName) {
        problems.push(`GATE_NAME_MISMATCH:${String(record.gateName)}`);
    }
    if (record.exitCode !== 0) {
        problems.push(`GATE_EXIT_CODE_NONZERO:${String(record.exitCode)}`);
    }
    if (typeof record.command !== 'string' || !record.command.trim()) {
        problems.push('GATE_COMMAND_MISSING');
    }
    if (!SHA40_RE.test(String(record.headSha ?? ''))) {
        problems.push('GATE_HEAD_SHA_INVALID');
    } else if (expectedHeadSha && record.headSha !== expectedHeadSha) {
        problems.push('GATE_HEAD_SHA_MISMATCH');
    }
    if (expectedRepository) {
        if (strictIssuerRegistry && record.repository !== expectedRepository) {
            problems.push(`GATE_REPOSITORY_MISSING_OR_MISMATCH:${String(record.repository)}`);
        } else if (record.repository !== undefined && record.repository !== expectedRepository) {
            problems.push(`GATE_REPOSITORY_MISMATCH:${String(record.repository)}`);
        }
    }
    if (typeof record.issuerId !== 'string' || !record.issuerId.trim()) {
        problems.push('GATE_ISSUER_MISSING');
    } else {
        if (proposerId && record.issuerId === proposerId) {
            problems.push('GATE_SELF_ISSUED_FORBIDDEN');
        }
        if (strictIssuerRegistry) {
            if (!Array.isArray(trustedGateIssuers) || trustedGateIssuers.length === 0) {
                problems.push('GATE_ISSUER_REGISTRY_MISSING');
            } else if (!trustedGateIssuers.includes(record.issuerId)) {
                problems.push(`UNTRUSTED_GATE_ISSUER:${record.issuerId}`);
            }
        } else if (Array.isArray(trustedGateIssuers) && !trustedGateIssuers.includes(record.issuerId)) {
            problems.push(`UNTRUSTED_GATE_ISSUER:${record.issuerId}`);
        }
    }
    if (typeof record.evidenceDigest !== 'string' || !SHA256_RE.test(record.evidenceDigest)) {
        problems.push('GATE_EVIDENCE_DIGEST_MISSING');
    } else {
        const copy = { ...record };
        delete copy.evidenceDigest;
        if (canonicalDigest(copy) !== record.evidenceDigest) {
            problems.push('GATE_EVIDENCE_DIGEST_TAMPERED');
        }
    }
    return deepFreeze({ valid: problems.length === 0, provenanceStatus: 'UNVERIFIED', validationScope: 'STRUCTURAL_ONLY', problems });
}

/**
 * Workstream B5: Audits `.b3/research-policy.json` without modifying it.
 * Distinguishes ordinary engineering auto-merge from privileged authority/adoption/runtime-pin/release operations.
 */
export function auditB3ResearchMergePolicy({
    repoRoot,
    researchPolicyPath = '.b3/research-policy.json',
    changedPaths = [],
    stage = null,
} = {}) {
    const { absTarget } = assertSafeSubpath(repoRoot, researchPolicyPath, 'RESEARCH_POLICY_PATH');
    if (!existsSync(absTarget)) {
        return deepFreeze({
            exists: false,
            policySha256: null,
            riskTier: stage ? RISK_TIERS.PRIVILEGED_AUTHORITY : RISK_TIERS.ORDINARY_ENGINEERING,
            discrepancies: ['RESEARCH_POLICY_MISSING'],
            missingProtectedPaths: [...CANONICAL_PRIVILEGED_PROTECTED_PATHS],
            ownerEscalationRequired: true,
            ordinaryAutoMergePermitted: false,
            privilegedAutoMergePermitted: false,
            protectedPathsExcludedFromAutoMerge: false,
        });
    }

    const rawText = readFileSync(absTarget, 'utf8');
    const policySha256 = lfSha256(rawText);
    const policy = JSON.parse(rawText);
    const configuredProtected = Array.isArray(policy.protected_paths)
        ? policy.protected_paths.map(normalizeRelPath)
        : [];

    const missingProtectedPaths = CANONICAL_PRIVILEGED_PROTECTED_PATHS.filter(
        (reqPath) => !configuredProtected.some((cp) => reqPath === cp || matchesPathRule(reqPath, cp))
    );

    const normChanged = Array.isArray(changedPaths) ? changedPaths.map(normalizeRelPath) : [];
    const touchesPrivilegedPath = normChanged.some((p) => matchesAnyPathRule(p, CANONICAL_PRIVILEGED_PROTECTED_PATHS));
    const isPrivileged = Boolean(stage) || touchesPrivilegedPath;
    const riskTier = isPrivileged ? RISK_TIERS.PRIVILEGED_AUTHORITY : RISK_TIERS.ORDINARY_ENGINEERING;

    const discrepancies = [];
    if (policy.auto_merge === 'authorized' && policy.require_ci === false) {
        discrepancies.push('AUTO_MERGE_AUTHORIZED_WITH_REQUIRE_CI_FALSE');
    }
    if (policy.auto_merge === 'authorized' && policy.require_review === false) {
        discrepancies.push('AUTO_MERGE_AUTHORIZED_WITH_REQUIRE_REVIEW_FALSE');
    }
    if (missingProtectedPaths.length > 0) {
        discrepancies.push(`PROTECTED_PATHS_INCOMPLETE:${missingProtectedPaths.length}_MISSING`);
    }
    if (policy.allow_protected_paths === true) {
        discrepancies.push('ALLOW_PROTECTED_PATHS_ENABLED');
    }

    const protectedPathsExcludedFromAutoMerge =
        policy.allow_protected_paths === false && missingProtectedPaths.length === 0;

    return deepFreeze({
        exists: true,
        policySha256,
        policy,
        riskTier,
        touchesPrivilegedPath,
        discrepancies,
        missingProtectedPaths,
        ownerEscalationRequired: discrepancies.length > 0,
        ordinaryAutoMergePermitted:
            !isPrivileged &&
            policy.auto_merge === 'authorized' &&
            policy.allow_protected_paths === false &&
            !touchesPrivilegedPath,
        privilegedAutoMergePermitted: false,
        protectedPathsExcludedFromAutoMerge,
    });
}

/**
 * Workstream B2 + A3: Strict standalone validator for Independent Verifier Receipts.
 * Checks receipt fields and digest; it does not authenticate the issuer.
 * Strict validation remains closed until independent provenance is available.
 */
export function validateVerifierReceipt(
    receipt,
    {
        proposerId = null,
        expectedHeadSha = null,
        expectedBranch = null,
        expectedRepository = CANONICAL_REPOSITORY,
        registeredVerifiers = null,
        revokedReceiptDigests = null,
        strictIssuerRegistry = false,
    } = {}
) {
    const problems = [];
    if (strictIssuerRegistry) problems.push('ISSUER_PROVENANCE_UNVERIFIED');
    if (!isObj(receipt)) {
        return deepFreeze({ valid: false, provenanceStatus: 'UNVERIFIED', validationScope: 'STRUCTURAL_ONLY', problems: [...problems, 'VERIFIER_RECEIPT_NOT_OBJECT'] });
    }
    if (receipt.schema !== INDEPENDENT_VERIFIER_RECEIPT_SCHEMA) {
        problems.push(`INVALID_SCHEMA:${String(receipt.schema)}`);
    }
    if (typeof receipt.verifierId !== 'string' || !receipt.verifierId.trim()) {
        problems.push('MISSING_VERIFIER_ID');
    } else if (strictIssuerRegistry) {
        if (!Array.isArray(registeredVerifiers) || registeredVerifiers.length === 0) {
            problems.push('VERIFIER_REGISTRY_MISSING');
        } else if (!registeredVerifiers.includes(receipt.verifierId)) {
            problems.push(`UNREGISTERED_VERIFIER:${receipt.verifierId}`);
        }
    } else if (Array.isArray(registeredVerifiers) && !registeredVerifiers.includes(receipt.verifierId)) {
        problems.push(`UNREGISTERED_VERIFIER:${receipt.verifierId}`);
    }
    if (proposerId && receipt.verifierId === proposerId) {
        problems.push('CIRCULAR_SELF_VERIFICATION');
    }
    if (receipt.verdict !== 'PASS') {
        problems.push(`VERDICT_NOT_PASS:${String(receipt.verdict)}`);
    }
    if (expectedRepository) {
        if (strictIssuerRegistry && receipt.repository !== expectedRepository) {
            problems.push(`REPOSITORY_MISSING_OR_MISMATCH:${String(receipt.repository)}`);
        } else if (receipt.repository !== undefined && receipt.repository !== expectedRepository) {
            problems.push(`REPOSITORY_MISMATCH:${String(receipt.repository)}`);
        }
    }
    if (strictIssuerRegistry && (typeof receipt.verificationScope !== 'string' || !receipt.verificationScope.trim())) {
        problems.push('MISSING_VERIFICATION_SCOPE');
    }
    if (expectedBranch && receipt.branch !== expectedBranch) {
        problems.push(`BRANCH_MISMATCH:${String(receipt.branch)}`);
    }
    if (!SHA40_RE.test(String(receipt.verifiedHeadSha ?? ''))) {
        problems.push('INVALID_VERIFIED_HEAD_SHA');
    } else if (expectedHeadSha && receipt.verifiedHeadSha !== expectedHeadSha) {
        problems.push('HEAD_SHA_MISMATCH');
    }
    // Mandatory canonical receiptDigest (B2 fix: never allow omitting digest!)
    if (typeof receipt.receiptDigest !== 'string' || !SHA256_RE.test(receipt.receiptDigest)) {
        problems.push('MISSING_RECEIPT_DIGEST');
    } else {
        const copy = { ...receipt };
        delete copy.receiptDigest;
        const computed = canonicalDigest(copy);
        if (receipt.receiptDigest !== computed) {
            problems.push('RECEIPT_DIGEST_TAMPERED');
        }
        if (Array.isArray(revokedReceiptDigests) && revokedReceiptDigests.includes(receipt.receiptDigest)) {
            problems.push('RECEIPT_REVOKED_OR_REPLAYED');
        }
    }
    return deepFreeze({ valid: problems.length === 0, provenanceStatus: 'UNVERIFIED', validationScope: 'STRUCTURAL_ONLY', problems });
}

/**
 * Workstream B2 + A3: Strict standalone validator for Editorial Review Receipts.
 * Checks receipt fields, reviewer separation, unit digests and replay markers.
 * Strict validation remains closed until independent reviewer provenance is available.
 */
export function validateEditorialReceipt(
    receipt,
    {
        proposerId = null,
        verifierId = null,
        expectedUnitDigests = null,
        expectedRepository = CANONICAL_REPOSITORY,
        registeredEditorialReviewers = null,
        revokedReceiptDigests = null,
        strictIssuerRegistry = false,
    } = {}
) {
    const problems = [];
    if (strictIssuerRegistry) problems.push('ISSUER_PROVENANCE_UNVERIFIED');
    if (!isObj(receipt)) {
        return deepFreeze({ valid: false, provenanceStatus: 'UNVERIFIED', validationScope: 'STRUCTURAL_ONLY', problems: [...problems, 'EDITORIAL_RECEIPT_NOT_OBJECT'] });
    }
    if (receipt.schema !== EDITORIAL_REVIEW_RECEIPT_SCHEMA) {
        problems.push(`INVALID_SCHEMA:${String(receipt.schema)}`);
    }
    if (typeof receipt.reviewerId !== 'string' || !receipt.reviewerId.trim()) {
        problems.push('MISSING_REVIEWER_ID');
    } else if (strictIssuerRegistry) {
        if (!Array.isArray(registeredEditorialReviewers) || registeredEditorialReviewers.length === 0) {
            problems.push('EDITORIAL_REVIEWER_REGISTRY_MISSING');
        } else if (!registeredEditorialReviewers.includes(receipt.reviewerId)) {
            problems.push(`UNREGISTERED_EDITORIAL_REVIEWER:${receipt.reviewerId}`);
        }
    } else if (Array.isArray(registeredEditorialReviewers) && !registeredEditorialReviewers.includes(receipt.reviewerId)) {
        problems.push(`UNREGISTERED_EDITORIAL_REVIEWER:${receipt.reviewerId}`);
    }
    if (proposerId && receipt.reviewerId === proposerId) {
        problems.push('SELF_EDITORIAL_REVIEW_FORBIDDEN');
    }
    if (verifierId && receipt.reviewerId === verifierId) {
        problems.push('EDITORIAL_REVIEWER_SAME_AS_VERIFIER');
    }
    if (expectedRepository) {
        if (strictIssuerRegistry && receipt.repository !== expectedRepository) {
            problems.push(`REPOSITORY_MISSING_OR_MISMATCH:${String(receipt.repository)}`);
        } else if (receipt.repository !== undefined && receipt.repository !== expectedRepository) {
            problems.push(`REPOSITORY_MISMATCH:${String(receipt.repository)}`);
        }
    }
    const editorialVerdict = receipt.decision ?? receipt.verdict;
    if (editorialVerdict !== 'APPROVE' && editorialVerdict !== 'APPROVED') {
        problems.push(`VERDICT_NOT_APPROVED:${String(editorialVerdict)}`);
    }
    const digestsField = receipt.reviewedUnitDigests ?? receipt.unitDigests;
    if (Array.isArray(digestsField)) {
        if (digestsField.length === 0 || !digestsField.every((d) => SHA256_RE.test(String(d)))) {
            problems.push('MISSING_OR_INVALID_UNIT_DIGESTS');
        } else if (Array.isArray(expectedUnitDigests)) {
            const set = new Set(digestsField);
            for (const d of expectedUnitDigests) {
                if (!set.has(d)) problems.push(`UNIT_DIGEST_MISMATCH:${d}`);
            }
        }
    } else if (isObj(digestsField) && Object.keys(digestsField).length > 0) {
        if (isObj(expectedUnitDigests)) {
            for (const [unitId, digest] of Object.entries(expectedUnitDigests)) {
                if (digestsField[unitId] !== digest) {
                    problems.push(`UNIT_DIGEST_MISMATCH:${unitId}`);
                }
            }
        }
    } else {
        problems.push('MISSING_UNIT_DIGESTS');
    }
    // Mandatory canonical receiptDigest (B2 fix)
    if (typeof receipt.receiptDigest !== 'string' || !SHA256_RE.test(receipt.receiptDigest)) {
        problems.push('MISSING_RECEIPT_DIGEST');
    } else {
        const copy = { ...receipt };
        delete copy.receiptDigest;
        const computed = canonicalDigest(copy);
        if (receipt.receiptDigest !== computed) {
            problems.push('RECEIPT_DIGEST_TAMPERED');
        }
        if (Array.isArray(revokedReceiptDigests) && revokedReceiptDigests.includes(receipt.receiptDigest)) {
            problems.push('RECEIPT_REVOKED_OR_REPLAYED');
        }
    }
    return deepFreeze({ valid: problems.length === 0, provenanceStatus: 'UNVERIFIED', validationScope: 'STRUCTURAL_ONLY', problems });
}

/**
 * Workstream B4: Verifies an append-only hash-chained audit directory on disk.
 * Detects tampered receipts, broken hash links, cross-delegation audit replay, and symlink escapes.
 */
export function verifyAppendOnlyAuditChain({ repoRoot, auditDir, expectedDelegationId = null } = {}) {
    const inspected = inspectAuditDirectory(repoRoot, auditDir);
    const { targetExists } = inspected;
    if (!targetExists) {
        return deepFreeze({
            valid: true,
            count: 0,
            headAuditDigest: '0'.repeat(64),
            completedStages: [],
            entries: [],
            problems: [],
        });
    }

    let files;
    try {
        files = readAuditReceiptFiles(repoRoot, auditDir, inspected).entries;
    } catch {
        return deepFreeze({ valid: false, count: 0, headAuditDigest: '0'.repeat(64), completedStages: [], entries: [], problems: ['AUDIT_CHAIN_UNVERIFIABLE'] });
    }

    const entries = [];
    const problems = [];
    const genesis = '0'.repeat(64);
    const byDigest = new Map();
    const byPredecessor = new Map();
    for (const { name: file, bytes } of files) {
        try {
            const parsed = JSON.parse(bytes.toString('utf8'));
            if (!isObj(parsed)) {
                problems.push(`INVALID_AUDIT_SCHEMA:${file}`);
                continue;
            }
            const entry = { file, parsed };
            entries.push(entry);
            if (parsed.schema !== AUTONOMOUS_AUDIT_RECEIPT_SCHEMA) problems.push(`INVALID_AUDIT_SCHEMA:${file}`);
            if (expectedDelegationId !== null &&
                (typeof expectedDelegationId !== 'string' || !expectedDelegationId.trim() ||
                 typeof parsed.delegationId !== 'string' || !parsed.delegationId.trim() ||
                 parsed.delegationId !== expectedDelegationId)) {
                problems.push(`CROSS_DELEGATION_AUDIT_REPLAY:${file}:expected=${expectedDelegationId}:actual=${String(parsed.delegationId)}`);
            }
            const { receiptDigest: recorded, ...payload } = parsed;
            if (typeof recorded !== 'string' || !SHA256_RE.test(recorded) || recorded !== canonicalDigest(payload)) {
                problems.push(`AUDIT_DIGEST_TAMPERED:${file}`);
                continue;
            }
            if (recorded === genesis || byDigest.has(recorded)) {
                problems.push(`AUDIT_CHAIN_BROKEN:${file}:duplicate receipt digest`);
                continue;
            }
            const previous = parsed.previousAuditDigest;
            if (typeof previous !== 'string' || !SHA256_RE.test(previous)) {
                problems.push(`AUDIT_CHAIN_BROKEN:${file}:invalid predecessor`);
                continue;
            }
            byDigest.set(recorded, entry);
            if (byPredecessor.has(previous)) problems.push(`AUDIT_CHAIN_BROKEN:${file}:multiple successors`);
            else byPredecessor.set(previous, entry);
        } catch {
            problems.push(`INVALID_AUDIT_SCHEMA:${file}`);
        }
    }

    // The digest links, not timestamp spelling or file names, determine order.
    // This only checks internal consistency; it does not authenticate a receipt.
    const ordered = [];
    const visited = new Set();
    let head = genesis;
    while (byPredecessor.has(head)) {
        const entry = byPredecessor.get(head);
        const digest = entry.parsed.receiptDigest;
        if (visited.has(digest)) {
            problems.push(`AUDIT_CHAIN_BROKEN:${entry.file}:cycle`);
            break;
        }
        visited.add(digest);
        ordered.push(entry);
        head = digest;
    }
    if (visited.size !== files.length) problems.push('AUDIT_CHAIN_BROKEN:disconnected or missing predecessor');
    // Never advertise an invalid chain as a valid predecessor or as completed work.
    const completedStages = [];
    if (problems.length === 0) {
        for (const { file, parsed } of ordered) {
            if (parsed.allowed !== true || parsed.mode !== 'execute') continue;
            const stageIndex = STAGES.indexOf(parsed.stage);
            if (stageIndex < 0 || stageIndex > completedStages.length) {
                problems.push(`AUDIT_STAGE_SEQUENCE_INVALID:${file}`);
                break;
            }
            if (stageIndex === completedStages.length) completedStages.push(parsed.stage);
        }
    }
    const valid = problems.length === 0;
    if (!valid) completedStages.length = 0;
    return deepFreeze({
        valid,
        count: files.length,
        headAuditDigest: valid ? head : genesis,
        completedStages,
        entries: (valid ? ordered : entries).map((e) => ({
            file: e.file,
            stage: e.parsed.stage,
            mode: e.parsed.mode,
            delegationId: e.parsed.delegationId ?? null,
            decisionClass: e.parsed.decisionClass,
            receiptDigest: e.parsed.receiptDigest,
            previousAuditDigest: e.parsed.previousAuditDigest,
        })),
        problems,
    });
}

/**
 * TOCTOU live HEAD & base revalidation right before materialization / PR creation.
 */
export function revalidateLiveHeadBeforeExecution({
    repoRoot,
    expectedHeadSha,
    expectedBaseSha = null,
    baseRef = 'origin/main',
}) {
    const headRes = tryGit(repoRoot, ['rev-parse', 'HEAD']);
    if (!headRes.ok || !SHA40_RE.test(headRes.stdout)) {
        throw new Error(`TOCTOU_GIT_HEAD_UNAVAILABLE: ${headRes.error ?? 'invalid sha'}`);
    }
    if (headRes.stdout !== expectedHeadSha) {
        throw new Error(`TOCTOU_HEAD_DRIFT: expected=${expectedHeadSha} actual=${headRes.stdout}`);
    }
    let currentBaseSha = null;
    if (expectedBaseSha) {
        const baseRes = tryGit(repoRoot, ['rev-parse', baseRef]);
        if (!baseRes.ok || !SHA40_RE.test(baseRes.stdout)) {
            throw new Error(`TOCTOU_GIT_BASE_UNAVAILABLE: ${baseRes.error ?? 'invalid sha'}`);
        }
        currentBaseSha = baseRes.stdout;
        if (baseRes.stdout !== expectedBaseSha) {
            throw new Error(`TOCTOU_BASE_DRIFT: expected=${expectedBaseSha} actual=${baseRes.stdout}`);
        }
    }
    return deepFreeze({
        valid: true,
        currentHeadSha: headRes.stdout,
        currentBaseSha,
    });
}

// A synthetic stage check must observe this temp repository's own local Git
// directory, not an ancestor repository or externally redirected metadata.
// Linked-worktree .git files are deliberately not accepted by this fixture path.
function inspectSyntheticRepositoryHead(repoRoot, expectedHeadSha) {
    let observedHeadSha = null;
    let observedCommitSha = null;
    let localGitRootMatched = false;
    try {
        const absRoot = resolve(repoRoot);
        if (lstatSync(absRoot).isSymbolicLink()) throw new Error('root link');
        const realRoot = realpathSync(absRoot);
        const realTemp = realpathSync(tmpdir());
        const fromTemp = relative(realTemp, realRoot);
        if (!fromTemp || fromTemp.startsWith('..') || isAbsolute(fromTemp)) throw new Error('not isolated');
        const dotGit = resolve(absRoot, '.git');
        const gitStat = lstatSync(dotGit);
        if (gitStat.isSymbolicLink() || !gitStat.isDirectory()) throw new Error('missing local git');
        const top = tryGit(absRoot, ['rev-parse', '--show-toplevel']);
        const gitDir = tryGit(absRoot, ['rev-parse', '--absolute-git-dir']);
        if (!top.ok || !gitDir.ok) throw new Error('git identity unavailable');
        const normalized = (p) => process.platform === 'win32' ? resolve(p).toLowerCase() : resolve(p);
        localGitRootMatched = normalized(realpathSync(top.stdout)) === normalized(realRoot) &&
            normalized(realpathSync(gitDir.stdout)) === normalized(realpathSync(dotGit));
        if (!localGitRootMatched) throw new Error('different git root');
        const head = tryGit(absRoot, ['rev-parse', '--verify', 'HEAD']);
        const commit = tryGit(absRoot, ['rev-parse', '--verify', 'HEAD^{commit}']);
        observedHeadSha = head.ok && SHA40_RE.test(head.stdout) ? head.stdout : null;
        observedCommitSha = commit.ok && SHA40_RE.test(commit.stdout) ? commit.stdout : null;
    } catch {
        // Unknown or mismatched local identity is never treated as a match.
    }
    return Object.freeze({
        localGitRootMatched,
        observedHeadSha,
        observedCommitSha,
        valid: Boolean(localGitRootMatched && SHA40_RE.test(String(expectedHeadSha ?? '')) && observedHeadSha === expectedHeadSha && observedCommitSha === expectedHeadSha),
    });
}

function inspectSyntheticPrContext(repoRoot, expectedHeadSha, expectedBranch, actionRequest) {
    const observed = inspectSyntheticRepositoryHead(repoRoot, expectedHeadSha);
    const target = utilTypes.isProxy(actionRequest) ? null : Object.getOwnPropertyDescriptor(actionRequest, 'targetHeadSha');
    const branch = utilTypes.isProxy(actionRequest) ? null : Object.getOwnPropertyDescriptor(actionRequest, 'branch');
    const targetUnchanged = Boolean(target && 'value' in target && target.value === expectedHeadSha);
    const branchUnchanged = Boolean(branch && 'value' in branch && branch.value === expectedBranch);
    return Object.freeze({ ...observed, targetUnchanged, branchUnchanged, valid: observed.valid && targetUnchanged && branchUnchanged });
}

/**
 * Workstream B3: Consumes Anti 2's Evidence-Readiness Contract & 241-cell ledger.
 * Pins contractModulePath strictly to the canonical repo path (forbids untrusted dynamic imports!).
 */
export async function discoverEligibleCandidatesFromArtifacts({
    repoRoot,
    delegation,
    ledgerPath = 'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json',
} = {}) {
    const { absTarget: absLedger } = assertSafeSubpath(repoRoot, ledgerPath, 'LEDGER_PATH');
    const { absTarget: absContract } = assertSafeSubpath(repoRoot, CANONICAL_EVIDENCE_CONTRACT_REL, 'CONTRACT_MODULE_PATH');
    if (!existsSync(absLedger)) {
        throw new Error(`CANDIDATE_LEDGER_MISSING: ${ledgerPath}`);
    }
    const ledger = JSON.parse(readFileSync(absLedger, 'utf8'));
    const ledgerFileSha256 = readLfSha256(absLedger);

    let contractMod = null;
    if (existsSync(absContract)) {
        const modUrl = new URL(`file:///${absContract.replace(/\\/g, '/')}`);
        contractMod = await import(modUrl.href);
    }

    const cells = Array.isArray(ledger.cells241) ? ledger.cells241 : [];
    const maxCells = delegation?.limits?.maxCellsPerCampaign ?? 24;
    const eligible = [];
    const excluded = [];
    const impersonationRejections = [];

    for (const rec of cells) {
        if (contractMod?.checkAntiImpersonationGuards) {
            const guardViolations = contractMod.checkAntiImpersonationGuards(rec);
            if (Array.isArray(guardViolations) && guardViolations.length > 0) {
                impersonationRejections.push({ cell: rec?.identifiers?.cell ?? null, violations: guardViolations });
                continue;
            }
        }
        const cellId = rec?.identifiers?.cell ?? '';
        const tier = rec?.priorityTier ?? '';
        const classification = rec?.evidenceClassification ?? '';

        if (
            classification === 'NEEDS_RIGHTS_CLEARANCE' ||
            classification === 'NEEDS_SOURCE_AUTHENTICATION' ||
            classification === 'BLOCKED_WITH_EVIDENCE' ||
            rec?.rightsClearance?.blockerGate === 'GATE-RIGHTS-WIKISOURCE-02' ||
            rec?.sourceAuthentication?.blockerGate === 'GATE-PLATE-NAJ-03'
        ) {
            excluded.push({ cell: cellId, reason: classification });
            continue;
        }

        if (tier === 'P0_IMMEDIATE_33_TO_57' && classification === 'NEEDS_DOMAIN_DECISION') {
            eligible.push({
                cell: cellId,
                unitIds: rec?.identifiers?.unitIds ?? [],
                cohortId: rec?.cohortId ?? null,
                evidenceClassification: classification,
                proofReceiptSha256: rec?.immutableProvenance?.proofReceiptSha256 ?? null,
            });
        }
    }

    return deepFreeze({
        ledgerPath,
        ledgerFileSha256,
        ledgerPackageSha256: ledger.packageSha256 ?? null,
        totalScanned: cells.length,
        eligibleCount: eligible.length,
        withinDelegationMaxCells: eligible.length <= maxCells,
        eligibleCells: eligible.slice(0, maxCells),
        excludedCount: excluded.length,
        impersonationRejections,
    });
}

/**
 * Collect local repository and gate observations for policy evaluation.
 * Local Git history and remote configuration do not authenticate Owner authorization;
 * the Owner authorization registry remains empty until its evidence can be verified.
 */
export function deriveTrustedRepoState({
    repoRoot,
    baseRef = 'origin/main',
    delegationPath = null,
    expectedDelegationId = null,
    proposerId = null,
    stage = null,
    changedPaths = [],
    researchPolicyPath = '.b3/research-policy.json',
    auditDir = null,
    gateEvidence = {},
    trustedGateIssuers = null,
    registeredVerifiers = null,
    registeredEditorialReviewers = null,
} = {}) {
    const absRoot = resolve(repoRoot);
    const headRes = tryGit(absRoot, ['rev-parse', 'HEAD']);
    const baseRes = tryGit(absRoot, ['rev-parse', baseRef]);
    const remoteRes = tryGit(absRoot, ['remote', 'get-url', 'origin']);
    const currentHeadSha = headRes.ok && SHA40_RE.test(headRes.stdout) ? headRes.stdout : null;
    const currentMainSha = baseRes.ok && SHA40_RE.test(baseRes.stdout) ? baseRes.stdout : null;
    const remoteUrl = remoteRes.ok ? remoteRes.stdout : null;
    // A local URL is only a shape observation, never authenticated remote identity.
    const canonicalRemoteUrlMatches = new Set([
        'https://github.com/hptbee/b3_tuvi',
        'https://github.com/hptbee/b3_tuvi.git',
        'git@github.com:hptbee/b3_tuvi',
        'git@github.com:hptbee/b3_tuvi.git',
        'ssh://git@github.com/hptbee/b3_tuvi',
        'ssh://git@github.com/hptbee/b3_tuvi.git',
    ]).has(remoteUrl);
    const remoteRepositoryVerified = false;
    const remoteIdentityStatus = 'UNVERIFIED';

    let acceptedBaseSha = null;
    const v3RuntimePath = resolve(absRoot, 'backend/src/knowledge/v3Release/v3Runtime.js');
    if (existsSync(v3RuntimePath)) {
        const rtText = readFileSync(v3RuntimePath, 'utf8');
        const m = rtText.match(/V3_DOMAIN_AUTHORITY_V2_BASE\s*=\s*['"]([0-9a-f]{40})['"]/);
        if (m) acceptedBaseSha = m[1];
    }

    let acceptedBaseIsAncestorOfCurrentMain = false;
    if (acceptedBaseSha && currentMainSha) {
        const anc = tryGit(absRoot, ['merge-base', '--is-ancestor', acceptedBaseSha, currentMainSha]);
        acceptedBaseIsAncestorOfCurrentMain = anc.ok;
    }

    let delegationPinnedOnTrustedBase = false;
    const pinnedDelegationDigests = {};
    if (delegationPath && currentMainSha && remoteRepositoryVerified) {
        const normDel = normalizeRelPath(delegationPath);
        const showRes = tryGit(absRoot, ['show', `${baseRef}:${normDel}`]);
        if (showRes.ok && showRes.stdout) {
            try {
                const parsed = JSON.parse(showRes.stdout);
                if (parsed?.delegationId && parsed?.status === 'ACTIVE') {
                    delegationPinnedOnTrustedBase = true;
                    pinnedDelegationDigests[parsed.delegationId] = canonicalDigest(parsed);
                }
            } catch {
                // fail-closed
            }
        }
    }

    // Git ancestry and locally configured remotes do not authenticate Owner authorization.
    const trustedOwnerCommitShas = [];

    const policyAudit = auditB3ResearchMergePolicy({
        repoRoot: absRoot,
        researchPolicyPath,
        changedPaths,
        stage,
    });

    const auditChain = auditDir
        ? verifyAppendOnlyAuditChain({ repoRoot: absRoot, auditDir, expectedDelegationId })
        : deepFreeze({ valid: true, count: 0, headAuditDigest: '0'.repeat(64), completedStages: [], problems: [] });

    // Caller-provided issuer lists do not establish trusted provenance.
    const ev = isObj(gateEvidence) ? gateEvidence : {};
    const checkGate = (name) =>
        validateGateEvidenceRecord(ev[name], {
            expectedGateName: name,
            expectedHeadSha: currentHeadSha,
            proposerId,
            expectedRepository: CANONICAL_REPOSITORY,
            trustedGateIssuers: null,
            strictIssuerRegistry: true,
        }).valid;

    return deepFreeze({
        repository: remoteRepositoryVerified ? CANONICAL_REPOSITORY : 'UNTRUSTED_REMOTE_REPOSITORY',
        remoteUrl,
        remoteRepositoryVerified,
        canonicalRemoteUrlMatches,
        remoteIdentityStatus,
        derivedIndependentlyFromGit: true,
        currentHeadSha,
        currentMainSha,
        acceptedBaseSha,
        acceptedBaseIsAncestorOfCurrentMain,
        delegationPinnedOnTrustedBase,
        pinnedDelegationDigests,
        trustedOwnerCommitShas,
        ownerAuthorizationEvidenceStatus: 'UNVERIFIED',
        registeredVerifiers: [],
        registeredEditorialReviewers: [],
        issuerProvenanceStatus: 'UNVERIFIED',
        completedStages: auditChain.completedStages,
        auditChain,
        policyAudit,
        requireStrictLiveGates: true,
        gates: {
            strictLiveGates: true,
            testsPassed: checkGate('tests'),
            releaseBuildCheckPassed: checkGate('releaseBuildCheck'),
            privacyPassed: checkGate('privacy'),
            trustRootsPassed: checkGate('trustRoots'),
            docLinksPassed: checkGate('docLinks'),
            mergePolicyCompliant: remoteRepositoryVerified && policyAudit.privilegedAutoMergePermitted === false && auditChain.valid,
            autoMergeEnabled: policyAudit.policy?.auto_merge === 'authorized',
            ordinaryAutoMergeOnly: policyAudit.policy?.auto_merge === 'authorized' && policyAudit.policy?.allow_protected_paths === false,
            protectedPathsExcludedFromAutoMerge: policyAudit.protectedPathsExcludedFromAutoMerge,
            prAutoMergeEnabled: false,
            rightsGateCleared: undefined,
            expertVerified: undefined,
        },
    });
}

function isIsolatedTempWorkspace(repoRoot) {
    const absRoot = resolve(repoRoot);
    const absTmp = resolve(tmpdir());
    const relFromTmp = relative(absTmp, absRoot);
    if (relFromTmp.startsWith('..') || isAbsolute(relFromTmp)) {
        return false;
    }
    const remoteRes = tryGit(absRoot, ['remote', 'get-url', 'origin']);
    if (remoteRes.ok && remoteRes.stdout.includes(CANONICAL_REPOSITORY)) {
        return false;
    }
    return true;
}

/**
 * Workstreams A1–A4 & B1–B5: Hardened Authenticated Stage Execution Engine.
 * - Eliminates no-op false execution success (requires stage-specific mandatory capabilities & postcondition verification).
 * - Rejects arbitrary caller callbacks in LIVE_PRODUCTION.
 * - Enforces empty allowlist = ZERO WRITES, exact vs directory matching, symlink escape checks, and cross-delegation audit replay protection.
 */
export function executeAuthenticatedStage({
    repoRoot,
    baseRef = 'origin/main',
    delegation,
    revocations,
    actionRequest,
    receipts,
    nowIso,
    mode = 'dry-run',
    executionMode = EXECUTION_MODES.LIVE_PRODUCTION,
    delegationPath = null,
    researchPolicyPath = '.b3/research-policy.json',
    gateEvidence = {},
    stageMaterializer = null,
    prAdapter = null,
    mergeAdapter = null,
    writeAudit = false,
    syntheticTestHarness = null,
    auditDirOverride = null,
} = {}) {
    if (!['dry-run', 'check', 'plan', 'execute'].includes(mode)) {
        throw new Error(`EXECUTOR_MODE_UNSUPPORTED: ${String(mode)}`);
    }
    if (!Object.values(EXECUTION_MODES).includes(executionMode)) {
        throw new Error(`EXECUTION_MODE_INVALID: ${String(executionMode)}`);
    }

    // Hard boundary: synthetic test authorization can NEVER be used in LIVE_PRODUCTION
    if (executionMode === EXECUTION_MODES.LIVE_PRODUCTION && syntheticTestHarness != null) {
        return deepFreeze({
            ok: false,
            executed: false,
            lifecycleState: EXECUTION_LIFECYCLE_STATES.BLOCKED,
            executionMode,
            authorizationMode: 'LIVE_PRODUCTION',
            productionAuthorityGranted: false,
            decisionClass: DECISION_CLASS.HARD_BLOCK,
            reasons: [{
                code: 'SYNTHETIC_AUTH_FORBIDDEN_IN_LIVE_PRODUCTION',
                detail: 'Synthetic test harness or mock authorization is strictly forbidden in LIVE_PRODUCTION mode',
            }],
            exitCode: 1,
        });
    }

    // Production execution stays closed until trusted authorization, artifact
    // derivation and the complete lifecycle are independently verified.
    if (executionMode === EXECUTION_MODES.LIVE_PRODUCTION && mode === 'execute') {
        return deepFreeze({
            ok: false,
            executed: false,
            lifecycleState: EXECUTION_LIFECYCLE_STATES.BLOCKED,
            executionMode,
            authorizationMode: 'LIVE_PRODUCTION',
            productionAuthorityGranted: false,
            decisionClass: DECISION_CLASS.HARD_BLOCK,
            reasons: [{ code: 'LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE', detail: 'Live execution is disabled pending verified authority and canonical stage materialization' }],
            exitCode: 1,
        });
    }

    // Workstream A2: Reject arbitrary caller-provided callbacks in LIVE_PRODUCTION
    if (executionMode === EXECUTION_MODES.LIVE_PRODUCTION && mode === 'execute') {
        if (stageMaterializer && !isCanonicalProductionAdapter(stageMaterializer)) {
            return deepFreeze({
                ok: false,
                executed: false,
                lifecycleState: EXECUTION_LIFECYCLE_STATES.BLOCKED,
                executionMode,
                authorizationMode: 'LIVE_PRODUCTION',
                productionAuthorityGranted: false,
                decisionClass: DECISION_CLASS.HARD_BLOCK,
                reasons: [{ code: 'ARBITRARY_PRODUCTION_CALLBACK_FORBIDDEN', detail: 'stageMaterializer must be a canonical production adapter' }],
                exitCode: 1,
            });
        }
        if (prAdapter && !isCanonicalProductionAdapter(prAdapter)) {
            return deepFreeze({
                ok: false,
                executed: false,
                lifecycleState: EXECUTION_LIFECYCLE_STATES.BLOCKED,
                executionMode,
                authorizationMode: 'LIVE_PRODUCTION',
                productionAuthorityGranted: false,
                decisionClass: DECISION_CLASS.HARD_BLOCK,
                reasons: [{ code: 'ARBITRARY_PRODUCTION_CALLBACK_FORBIDDEN', detail: 'prAdapter must be a canonical production adapter' }],
                exitCode: 1,
            });
        }
        if (mergeAdapter && !isCanonicalProductionAdapter(mergeAdapter)) {
            return deepFreeze({
                ok: false,
                executed: false,
                lifecycleState: EXECUTION_LIFECYCLE_STATES.BLOCKED,
                executionMode,
                authorizationMode: 'LIVE_PRODUCTION',
                productionAuthorityGranted: false,
                decisionClass: DECISION_CLASS.HARD_BLOCK,
                reasons: [{ code: 'ARBITRARY_PRODUCTION_CALLBACK_FORBIDDEN', detail: 'mergeAdapter must be a canonical production adapter' }],
                exitCode: 1,
            });
        }
    }

    // Synthetic callbacks and policy receive detached data; never freeze caller-owned input.
    let originalSyntheticBundle = null;
    let frozenSyntheticBundle = null;
    if (executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED) {
        originalSyntheticBundle = { delegation, revocations, actionRequest, receipts, syntheticTestHarness, gateEvidence };
        const snapshot = snapshotData(originalSyntheticBundle, { nodes: 65536, depth: 48, keys: 4096, string: 1 << 20, allowUndefined: true });
        if (!snapshot.ok) {
            return deepFreeze({ ok: false, executed: false, lifecycleState: EXECUTION_LIFECYCLE_STATES.BLOCKED,
                executionMode, productionAuthorityGranted: false, decisionClass: DECISION_CLASS.HARD_BLOCK,
                reasons: [{ code: 'SYNTHETIC_INPUT_UNVERIFIABLE', detail: 'Synthetic inputs must be bounded plain own-data values' }], exitCode: 1 });
        }
        frozenSyntheticBundle = deepFreeze(snapshot.value);
        ({ delegation, revocations, actionRequest, receipts, syntheticTestHarness, gateEvidence } = frozenSyntheticBundle);
    }
    const syntheticInputsUnchanged = () => {
        if (!originalSyntheticBundle) return true;
        const current = snapshotData(originalSyntheticBundle, { nodes: 65536, depth: 48, keys: 4096, string: 1 << 20, allowUndefined: true });
        return current.ok && isDeepStrictEqual(current.value, frozenSyntheticBundle);
    };
    // Context diagnostics inspect the caller's request without invoking its getters;
    // decision and audit continue to use the frozen snapshot.
    const observedRequest = () => originalSyntheticBundle ? originalSyntheticBundle.actionRequest : actionRequest;

    // Hard boundary: TEST_ONLY_SYNTHETIC_ISOLATED must run ONLY inside an isolated temp workspace
    if (executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED) {
        if (!isIsolatedTempWorkspace(repoRoot)) {
            throw new Error('SYNTHETIC_TEST_MUST_USE_ISOLATED_TMP_WORKSPACE');
        }
        if (!isObj(syntheticTestHarness) || syntheticTestHarness.label !== 'TEST_ONLY_SYNTHETIC_AUTHORIZATION') {
            throw new Error('SYNTHETIC_TEST_HARNESS_LABEL_REQUIRED');
        }
    }

    let syntheticPrBranch = null;
    let syntheticPrTarget = null;
    if (executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED && mode === 'execute') {
        const requestIsUnsafe = actionRequest === null || typeof actionRequest !== 'object' || utilTypes.isProxy(actionRequest);
        const stageDescriptor = requestIsUnsafe ? null : Object.getOwnPropertyDescriptor(actionRequest, 'stage');
        if (!stageDescriptor || !('value' in stageDescriptor)) {
            throw new Error('SYNTHETIC_REQUEST_STAGE_INVALID');
        }
        const requestStage = stageDescriptor.value;
        if (typeof requestStage === 'string' && Object.hasOwn(STAGE_EXECUTION_REQUIREMENTS, requestStage) && STAGE_EXECUTION_REQUIREMENTS[requestStage].mustCreatePr) {
            const branch = Object.getOwnPropertyDescriptor(actionRequest, 'branch');
            const target = Object.getOwnPropertyDescriptor(actionRequest, 'targetHeadSha');
            if (!branch || !('value' in branch) || typeof branch.value !== 'string' || !branch.value.trim() ||
                !target || !('value' in target) || typeof target.value !== 'string' || !SHA40_RE.test(target.value)) {
                return deepFreeze({
                    ok: false, executed: false, lifecycleState: EXECUTION_LIFECYCLE_STATES.BLOCKED,
                    mode, executionMode, authorizationMode: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', productionAuthorityGranted: false,
                    decisionClass: DECISION_CLASS.HARD_BLOCK,
                    reasons: [{ code: 'PR_INITIAL_REQUEST_UNVERIFIABLE', detail: 'Synthetic PR branch and target must be own data values' }],
                    exitCode: 1,
                });
            }
            syntheticPrBranch = branch.value;
            syntheticPrTarget = target.value;
        }
    }

    const auditDir = auditDirOverride ?? delegation?.auditAndRollback?.appendOnlyAuditDir ?? null;
    let initialAuditObservation = null;
    let priorAuditChain;
    try {
        initialAuditObservation = auditDir ? observeAuditChain(repoRoot, auditDir, delegation?.delegationId ?? null) : null;
        priorAuditChain = initialAuditObservation?.chain ?? deepFreeze({ valid: true, count: 0, headAuditDigest: '0'.repeat(64), completedStages: [], problems: [] });
    } catch {
        return deepFreeze({ ok: false, executed: false, lifecycleState: EXECUTION_LIFECYCLE_STATES.BLOCKED,
            executionMode, productionAuthorityGranted: false, decisionClass: DECISION_CLASS.HARD_BLOCK,
            reasons: [{ code: 'AUDIT_CHAIN_UNVERIFIABLE', detail: 'Audit chain cannot be observed safely' }], exitCode: 1 });
    }
    const auditChainUnchanged = () => {
        if (!auditDir) return true;
        try {
            const current = observeAuditChain(repoRoot, auditDir, delegation?.delegationId ?? null);
            return current.chain.valid && isDeepStrictEqual(current, initialAuditObservation);
        }
        catch { return false; }
    };

    if (!priorAuditChain.valid) {
        return deepFreeze({
            ok: false,
            executed: false,
            lifecycleState: EXECUTION_LIFECYCLE_STATES.BLOCKED,
            executionMode,
            productionAuthorityGranted: false,
            decisionClass: DECISION_CLASS.HARD_BLOCK,
            reasons: priorAuditChain.problems.map((p) => ({ code: 'AUDIT_CHAIN_TAMPERED', detail: p })),
            exitCode: 1,
        });
    }

    const repoState = executionMode === EXECUTION_MODES.LIVE_PRODUCTION
        ? deriveTrustedRepoState({
            repoRoot,
            baseRef,
            delegationPath,
            expectedDelegationId: delegation?.delegationId ?? null,
            proposerId: actionRequest?.proposerId ?? null,
            stage: actionRequest?.stage ?? null,
            changedPaths: actionRequest?.targetPaths ?? [],
            researchPolicyPath,
            auditDir,
            gateEvidence,
        })
        : deepFreeze({
            ...syntheticTestHarness.repoState,
            // An execution that appends a receipt must derive its predecessors
            // from that same chain, never from a caller-supplied synthetic claim.
            completedStages: mode === 'execute' && writeAudit
                ? priorAuditChain.completedStages
                : Array.isArray(syntheticTestHarness.repoState?.completedStages)
                ? syntheticTestHarness.repoState.completedStages
                : priorAuditChain.completedStages,
        });

    const isLiveProduction = executionMode === EXECUTION_MODES.LIVE_PRODUCTION;
    const verifierValidation = receipts?.independentVerifier
        ? validateVerifierReceipt(receipts.independentVerifier, {
            proposerId: actionRequest?.proposerId ?? null,
            expectedHeadSha: actionRequest?.targetHeadSha ?? null,
            expectedBranch: actionRequest?.branch ?? null,
            registeredVerifiers: repoState?.registeredVerifiers ?? null,
            revokedReceiptDigests: repoState?.revokedReceiptDigests ?? null,
            strictIssuerRegistry: isLiveProduction,
        })
        : null;
    const editorialValidation = receipts?.editorialReview
        ? validateEditorialReceipt(receipts.editorialReview, {
            proposerId: actionRequest?.proposerId ?? null,
            verifierId: receipts?.independentVerifier?.verifierId ?? null,
            expectedUnitDigests: actionRequest?.unitDigests ?? null,
            registeredEditorialReviewers: repoState?.registeredEditorialReviewers ?? null,
            revokedReceiptDigests: repoState?.revokedReceiptDigests ?? null,
            strictIssuerRegistry: isLiveProduction,
        })
        : null;

    const discovery = discoverCandidateActions({
        delegation,
        repoState,
        requestedStage: actionRequest?.stage ?? null,
    });
    const delegationVerification = verifyDelegationAndRevocations({ delegation, revocations, nowIso });
    const readiness = verifySourceAndDomainReadiness({ delegation, repoState, actionRequest });
    const receiptCheck = verifyExecutionReceipts({ delegation, actionRequest, receipts, repoState });
    const conflictCheck = checkDelegationAndRuleConflicts({
        delegation,
        activeDelegations: repoState?.activeDelegations,
    });
    const mergePolicy = verifyMergePolicyCompliance({ delegation, repoState, actionRequest });
    const decision = evaluateAutonomousAction({
        delegation,
        revocations,
        actionRequest,
        repoState,
        receipts,
        nowIso,
    });
    const prPlan = generateScopedPrPlan({ delegation, actionRequest, decision });

    const extraHardBlocks = [];
    if (verifierValidation && !verifierValidation.valid) {
        extraHardBlocks.push(...verifierValidation.problems.map((p) => ({ code: 'VERIFIER_RECEIPT_INVALID', detail: p })));
    }
    if (editorialValidation && !editorialValidation.valid) {
        extraHardBlocks.push(...editorialValidation.problems.map((p) => ({ code: 'EDITORIAL_RECEIPT_INVALID', detail: p })));
    }

    const effectiveAllowed = decision.decisionClass === DECISION_CLASS.AUTO_EXECUTE && extraHardBlocks.length === 0;
    const effectiveDecisionClass = extraHardBlocks.length > 0 ? DECISION_CLASS.HARD_BLOCK : decision.decisionClass;

    // Reserve space for the exact successful (or denied) receipt before any callback.
    // Failed postconditions do not append a receipt. The writer checks again before creation.
    if (writeAudit === true && auditDir) {
        const predicted = buildAppendOnlyAuditArtifact({
            delegation: auditDirOverride
                ? { ...delegation, auditAndRollback: { ...(delegation?.auditAndRollback ?? {}), appendOnlyAuditDir: auditDirOverride } }
                : delegation,
            actionRequest, repoState, receipts,
            decision: { ...decision, allowed: effectiveAllowed, decisionClass: effectiveDecisionClass,
                reasons: [...decision.reasons, ...extraHardBlocks] },
            prPlan, mergePolicy, mode, previousAuditDigest: priorAuditChain.headAuditDigest,
        });
        const entries = initialAuditObservation.files.entries;
        try {
            assertAuditCapacity(entries.length, entries.reduce((sum, entry) => sum + entry.byteLength, 0),
                Buffer.byteLength(`${JSON.stringify(predicted, null, 2)}\n`));
        } catch {
            return deepFreeze({ ok: false, executed: false, lifecycleState: EXECUTION_LIFECYCLE_STATES.BLOCKED,
                mode, executionMode, productionAuthorityGranted: false, decisionClass: DECISION_CLASS.HARD_BLOCK,
                reasons: [{ code: 'AUDIT_CHAIN_LIMIT_EXCEEDED', detail: 'Audit chain has insufficient capacity for this receipt' }], exitCode: 1 });
        }
    }

    let lifecycleState = effectiveAllowed ? EXECUTION_LIFECYCLE_STATES.PLANNED : EXECUTION_LIFECYCLE_STATES.BLOCKED;
    let materializedFiles = [];
    const materializedDigests = {};
    let prResult = null;
    let mergeResult = null;
    let headRevalidation = null;
    let postCallbackHeadRevalidation = null;
    let postMergeHeadRevalidation = null;
    let preMergeCallbackHeadRevalidation = null;
    let postMaterializerPrContext = null;
    let prePrCallbackContext = null;
    let executed = false;
    const postconditionFailures = [];
    let expectedWrites = null;

    if (mode === 'execute' && effectiveAllowed) {
        const stage = actionRequest.stage;
        // Snapshot the validated target before any caller-provided callback runs.
        const originalTargetHeadSha = syntheticPrTarget ?? actionRequest?.targetHeadSha;
        const reqs = STAGE_EXECUTION_REQUIREMENTS[stage];
        if (!reqs) {
            throw new Error(`STAGE_REQUIREMENTS_UNKNOWN: ${String(stage)}`);
        }

        // Synthetic PR and merge stages must have their own local Git commit before any
        // materializer runs; missing .git must not fall back to an ancestor.
        if ((reqs.mustCreatePr || reqs.mustVerifyMerge) && executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED) {
            const observed = inspectSyntheticRepositoryHead(repoRoot, originalTargetHeadSha);
            headRevalidation = Object.freeze({ ...observed, currentHeadSha: observed.observedHeadSha, currentBaseSha: null });
            if (!observed.valid) {
                postconditionFailures.push({ code: reqs.mustVerifyMerge ? 'MERGE_INITIAL_HEAD_UNVERIFIABLE' : 'PR_INITIAL_HEAD_UNVERIFIABLE', detail: 'Synthetic local repository and target commit could not be reconciled' });
            }
        } else if (existsSync(resolve(repoRoot, '.git')) && actionRequest?.targetHeadSha) {
            headRevalidation = revalidateLiveHeadBeforeExecution({
                repoRoot,
                expectedHeadSha: actionRequest.targetHeadSha,
                expectedBaseSha: executionMode === EXECUTION_MODES.LIVE_PRODUCTION ? repoState.currentMainSha : null,
                baseRef,
            });
        }

        // A1 & A3: Mandatory Materialization & Empty-Allowlist = NO WRITES
        const allowedPatterns = STAGE_ALLOWED_PATH_PATTERNS[stage] ?? [];
        const forbiddenPatterns = STAGE_FORBIDDEN_PATHS[stage] ?? FORBIDDEN_TOUCH_PREFIXES;

        if (postconditionFailures.length === 0 && reqs.mustMaterialize) {
            if (typeof stageMaterializer !== 'function') {
                postconditionFailures.push({
                    code: 'NOOP_EXECUTION_FORBIDDEN',
                    detail: `Stage ${stage} requires a stageMaterializer; refusing false no-op execution`,
                });
            } else {
                let proposedWrites;
                try { proposedWrites = stageMaterializer({
                    repoRoot,
                    stage,
                    delegation,
                    actionRequest,
                    prPlan,
                    authorizationMode: executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED
                        ? 'TEST_ONLY_SYNTHETIC_AUTHORIZATION'
                        : 'LIVE_PRODUCTION',
                }); } catch { postconditionFailures.push({ code: 'MATERIALIZER_CALLBACK_FAILED', detail: 'Materializer failed; reconciliation required' }); }
                if (!syntheticInputsUnchanged()) postconditionFailures.push({ code: 'SYNTHETIC_INPUT_DRIFT', detail: 'Synthetic inputs changed during callback; reconciliation required' });
                if (!auditChainUnchanged()) postconditionFailures.push({ code: 'AUDIT_CHAIN_CHANGED', detail: 'Audit chain changed during callback; reconciliation required' });
                if (executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED && reqs.mustCreatePr) {
                    postMaterializerPrContext = inspectSyntheticPrContext(repoRoot, originalTargetHeadSha, syntheticPrBranch, observedRequest());
                    if (!postMaterializerPrContext.valid) {
                        postconditionFailures.push({ code: 'PR_POST_MATERIALIZER_CONTEXT_UNVERIFIABLE', detail: 'Synthetic repository, target, or branch changed after materializer; reconciliation required' });
                    }
                }
                if (postconditionFailures.length > 0) {
                    // Do not inspect callback-provided writes or mutate files after context drift.
                } else if (utilTypes.isProxy(proposedWrites)) {
                    throw new Error('MATERIALIZE_BATCH_INVALID');
                } else if (!Array.isArray(proposedWrites) || proposedWrites.length === 0) {
                    postconditionFailures.push({
                        code: 'NOOP_MATERIALIZATION_FORBIDDEN',
                        detail: `Stage ${stage} materializer produced 0 file writes`,
                    });
                } else {
                    expectedWrites = preflightMaterializationBatch(repoRoot, proposedWrites, stage, allowedPatterns, forbiddenPatterns);
                    for (const { absRoot, absTarget, rel, content } of expectedWrites) {
                        // Recheck immediately before the write; this narrows but does not eliminate races.
                        try {
                            assertMaterializationPathNoLinks(absRoot, absTarget);
                            mkdirSync(dirname(absTarget), { recursive: true });
                            assertMaterializationPathNoLinks(absRoot, absTarget);
                            writeFileSync(absTarget, content, 'utf8');
                        } catch {
                            postconditionFailures.push({ code: 'MATERIALIZATION_WRITE_FAILED', detail: `Cannot safely write ${rel}; reconciliation required` });
                            break;
                        }
                        materializedFiles.push(rel);
                        materializedDigests[rel] = createHash('sha256').update(content, 'utf8').digest('hex');
                        const justWrittenMismatch = verifyMaterializedBytes([{ absRoot, absTarget, rel, content }]);
                        if (justWrittenMismatch) {
                            postconditionFailures.push(justWrittenMismatch);
                            break;
                        }
                    }
                    if (postconditionFailures.length === 0) {
                        const mismatch = verifyMaterializedBytes(expectedWrites);
                        if (mismatch) postconditionFailures.push(mismatch);
                        else lifecycleState = EXECUTION_LIFECYCLE_STATES.MATERIALIZED;
                    }
                }
            }
        } else if (postconditionFailures.length === 0 && typeof stageMaterializer === 'function') {
            // Stage forbids materialization (e.g. REVIEWED_MERGE has empty allowlist)
            let proposedWrites;
            try { proposedWrites = stageMaterializer({ repoRoot, stage, delegation, actionRequest, prPlan }); }
            catch { postconditionFailures.push({ code: 'MATERIALIZER_CALLBACK_FAILED', detail: 'Materializer failed; reconciliation required' }); }
            if (!syntheticInputsUnchanged()) postconditionFailures.push({ code: 'SYNTHETIC_INPUT_DRIFT', detail: 'Synthetic inputs changed during callback; reconciliation required' });
            if (!auditChainUnchanged()) postconditionFailures.push({ code: 'AUDIT_CHAIN_CHANGED', detail: 'Audit chain changed during callback; reconciliation required' });
            if (postconditionFailures.length === 0 && utilTypes.isProxy(proposedWrites)) {
                postconditionFailures.push({ code: 'MATERIALIZE_BATCH_INVALID', detail: 'Materializer returned an unsafe batch' });
            } else if (postconditionFailures.length === 0 && Array.isArray(proposedWrites) && proposedWrites.length > 0) {
                throw new Error(`MATERIALIZE_EMPTY_ALLOWLIST_NO_WRITES: stage ${stage} forbids file writes`);
            }
        }

        // Managed writes can themselves alter the observed audit directory.
        // Recheck before invoking a callback that may have external effects.
        if (postconditionFailures.length === 0 && !auditChainUnchanged()) postconditionFailures.push({ code: 'AUDIT_CHAIN_CHANGED', detail: 'Audit chain changed after materialization; reconciliation required' });

        // Recheck immediately before the PR callback, after managed writes.
        if (postconditionFailures.length === 0 && !syntheticInputsUnchanged()) postconditionFailures.push({ code: 'SYNTHETIC_INPUT_DRIFT', detail: 'Synthetic inputs changed before callback; reconciliation required' });
        if (postconditionFailures.length === 0 && reqs.mustCreatePr && executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED) {
            prePrCallbackContext = inspectSyntheticPrContext(repoRoot, originalTargetHeadSha, syntheticPrBranch, observedRequest());
            if (!prePrCallbackContext.valid) {
                postconditionFailures.push({ code: 'PR_PRE_CALLBACK_CONTEXT_UNVERIFIABLE', detail: 'Synthetic repository, target, or branch changed before PR callback; reconciliation required' });
            }
        }

        // A1: Mandatory PR Creation & Postcondition Verification
        if (postconditionFailures.length === 0 && reqs.mustCreatePr) {
            if (typeof prAdapter !== 'function') {
                postconditionFailures.push({
                    code: 'NOOP_PR_CREATION_FORBIDDEN',
                    detail: `Stage ${stage} requires a prAdapter; refusing false no-op execution`,
                });
            } else {
                try {
                    const callbackResult = prAdapter({
                        repoRoot,
                        stage,
                        branchName: executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED ? syntheticPrBranch : (actionRequest.branch ?? actionRequest.branchName ?? `anti1/authority-${String(stage).toLowerCase()}`),
                        materializedFiles: Object.freeze([...materializedFiles]),
                        materializedDigests: Object.freeze({ ...materializedDigests }),
                        prPlan,
                        enableAutoMerge: false,
                        authorizationMode: executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED
                            ? 'TEST_ONLY_SYNTHETIC_AUTHORIZATION'
                            : 'LIVE_PRODUCTION',
                    });
                    prResult = snapshotPrResult(callbackResult);
                } catch {
                    postconditionFailures.push({ code: 'PR_CALLBACK_FAILED', detail: 'PR callback failed; materialized files may need reconciliation' });
                }
                if (!syntheticInputsUnchanged()) postconditionFailures.push({ code: 'SYNTHETIC_INPUT_DRIFT', detail: 'Synthetic inputs changed during PR callback; reconciliation required' });
                if (!auditChainUnchanged()) postconditionFailures.push({ code: 'AUDIT_CHAIN_CHANGED', detail: 'Audit chain changed during PR callback; reconciliation required' });
                // A callback can commit or return a different SHA. Local Git is
                // observed independently; it is not proof of an actual PR.
                const observed = inspectSyntheticPrContext(repoRoot, originalTargetHeadSha, syntheticPrBranch, observedRequest());
                const observedHeadSha = observed.observedHeadSha;
                const originalRequest = observedRequest();
                const targetDescriptor = !originalRequest || utilTypes.isProxy(originalRequest) ? null : Object.getOwnPropertyDescriptor(originalRequest, 'targetHeadSha');
                const targetUnchanged = Boolean(targetDescriptor && 'value' in targetDescriptor && targetDescriptor.value === originalTargetHeadSha);
                postCallbackHeadRevalidation = Object.freeze({
                    expectedHeadSha: typeof originalTargetHeadSha === 'string' ? originalTargetHeadSha : null,
                    observedHeadSha,
                    observedCommitSha: observed.observedCommitSha,
                    localGitRootMatched: observed.localGitRootMatched,
                    callbackHeadSha: typeof prResult?.headSha === 'string' ? prResult.headSha : null,
                    targetUnchanged,
                    branchUnchanged: observed.branchUnchanged,
                    valid: Boolean(observed.valid && prResult?.headSha === originalTargetHeadSha && targetUnchanged),
                });
                if (!postCallbackHeadRevalidation.valid) {
                    postconditionFailures.push({
                        code: observed.localGitRootMatched && observedHeadSha && observed.observedCommitSha ? 'PR_HEAD_MISMATCH' : 'PR_HEAD_UNVERIFIABLE',
                        detail: 'Local HEAD, original target, and callback head could not be reconciled; reconciliation required',
                    });
                }
                if (expectedWrites) {
                    const mismatch = verifyMaterializedBytes(expectedWrites);
                    if (mismatch) postconditionFailures.push(mismatch);
                }
                const validPr =
                    isObj(prResult) &&
                    Object.hasOwn(prResult, 'created') && Object.hasOwn(prResult, 'enableAutoMerge') && Object.hasOwn(prResult, 'headSha') &&
                    prResult.created === true &&
                    prResult.enableAutoMerge === false &&
                    ((Object.hasOwn(prResult, 'prNumber') && typeof prResult.prNumber === 'number') || (Object.hasOwn(prResult, 'prId') && typeof prResult.prId === 'string')) &&
                    SHA40_RE.test(String(prResult.headSha ?? ''));
                if (!validPr) {
                    postconditionFailures.push({
                        code: 'PR_CREATION_POSTCONDITION_FAILED',
                        detail: `Stage ${stage} prAdapter did not return verified PR identity, 40-hex headSha, and enableAutoMerge: false`,
                    });
                } else if (postconditionFailures.length === 0) {
                    lifecycleState = EXECUTION_LIFECYCLE_STATES.PR_CREATED;
                }
            }
        }

        // A synthetic no-op materializer is still a callback and may have
        // changed Git state or the request after the initial stage check.
        if (postconditionFailures.length === 0 && reqs.mustVerifyMerge && !syntheticInputsUnchanged()) {
            postconditionFailures.push({ code: 'SYNTHETIC_INPUT_DRIFT', detail: 'Synthetic inputs changed before merge callback; reconciliation required' });
        }
        if (postconditionFailures.length === 0 && reqs.mustVerifyMerge && executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED) {
            const observed = inspectSyntheticRepositoryHead(repoRoot, originalTargetHeadSha);
            const originalRequest = observedRequest();
            const targetDescriptor = !originalRequest || utilTypes.isProxy(originalRequest) ? null : Object.getOwnPropertyDescriptor(originalRequest, 'targetHeadSha');
            const targetUnchanged = Boolean(targetDescriptor && 'value' in targetDescriptor && targetDescriptor.value === originalTargetHeadSha);
            preMergeCallbackHeadRevalidation = Object.freeze({ ...observed, targetUnchanged, valid: observed.valid && targetUnchanged });
            if (!preMergeCallbackHeadRevalidation.valid) {
                postconditionFailures.push({ code: 'MERGE_PRE_CALLBACK_HEAD_UNVERIFIABLE', detail: 'Synthetic repository or target changed before merge callback; reconciliation required' });
            }
        }

        // A1: Mandatory Merge Verification (REVIEWED_MERGE)
        if (postconditionFailures.length === 0 && reqs.mustVerifyMerge) {
            if (typeof mergeAdapter !== 'function') {
                postconditionFailures.push({
                    code: 'NOOP_MERGE_VERIFICATION_FORBIDDEN',
                    detail: `Stage ${stage} requires a mergeAdapter verifying actual merge commit SHA`,
                });
            } else {
                try {
                    const callbackResult = mergeAdapter({
                        repoRoot,
                        stage,
                        delegation,
                        actionRequest,
                        prPlan,
                        authorizationMode: executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED
                            ? 'TEST_ONLY_SYNTHETIC_AUTHORIZATION'
                            : 'LIVE_PRODUCTION',
                    });
                    mergeResult = snapshotMergeResult(callbackResult);
                } catch {
                    postconditionFailures.push({ code: 'MERGE_CALLBACK_FAILED', detail: 'Merge callback failed; reconciliation required' });
                }
                if (!syntheticInputsUnchanged()) postconditionFailures.push({ code: 'SYNTHETIC_INPUT_DRIFT', detail: 'Synthetic inputs changed during merge callback; reconciliation required' });
                if (!auditChainUnchanged()) postconditionFailures.push({ code: 'AUDIT_CHAIN_CHANGED', detail: 'Audit chain changed during merge callback; reconciliation required' });
                // A current commit is necessary for a synthetic check, but does
                // not establish that any PR was reviewed or actually merged.
                const observed = inspectSyntheticRepositoryHead(repoRoot, originalTargetHeadSha);
                const observedHeadSha = observed.observedHeadSha;
                const observedCommitSha = observed.observedCommitSha;
                const originalRequest = observedRequest();
                const targetDescriptor = !originalRequest || utilTypes.isProxy(originalRequest) ? null : Object.getOwnPropertyDescriptor(originalRequest, 'targetHeadSha');
                const targetUnchanged = Boolean(targetDescriptor && 'value' in targetDescriptor && targetDescriptor.value === originalTargetHeadSha);
                postMergeHeadRevalidation = Object.freeze({
                    expectedHeadSha: typeof originalTargetHeadSha === 'string' ? originalTargetHeadSha : null,
                    observedHeadSha,
                    observedCommitSha,
                    localGitRootMatched: observed.localGitRootMatched,
                    callbackMergeSha: typeof mergeResult?.mergeCommitSha === 'string' ? mergeResult.mergeCommitSha : null,
                    targetUnchanged,
                    valid: Boolean(observed.valid && mergeResult?.mergeCommitSha === originalTargetHeadSha && targetUnchanged),
                });
                if (!postMergeHeadRevalidation.valid) {
                    postconditionFailures.push({
                        code: observed.localGitRootMatched && observedHeadSha && observedCommitSha ? 'MERGE_HEAD_MISMATCH' : 'MERGE_HEAD_UNVERIFIABLE',
                        detail: 'Local commit, original target, and callback merge SHA could not be reconciled; reconciliation required',
                    });
                }
                const validMerge =
                    isObj(mergeResult) &&
                    Object.hasOwn(mergeResult, 'merged') && Object.hasOwn(mergeResult, 'mergeCommitSha') &&
                    mergeResult.merged === true &&
                    SHA40_RE.test(String(mergeResult.mergeCommitSha ?? ''));
                if (!validMerge) {
                    postconditionFailures.push({
                        code: 'MERGE_POSTCONDITION_FAILED',
                        detail: `Stage ${stage} mergeAdapter did not return verified merged: true and 40-hex mergeCommitSha`,
                    });
                } else if (postconditionFailures.length === 0) {
                    lifecycleState = EXECUTION_LIFECYCLE_STATES.MERGED;
                }
            }
        }

        if (postconditionFailures.length === 0 && !syntheticInputsUnchanged()) postconditionFailures.push({ code: 'SYNTHETIC_INPUT_DRIFT', detail: 'Synthetic inputs changed before completion; reconciliation required' });
        if (postconditionFailures.length === 0 && !auditChainUnchanged()) postconditionFailures.push({ code: 'AUDIT_CHAIN_CHANGED', detail: 'Audit chain changed before completion; reconciliation required' });
        if (postconditionFailures.length === 0) {
            executed = true;
            lifecycleState = EXECUTION_LIFECYCLE_STATES.COMPLETED;
        } else {
            executed = false;
            lifecycleState = EXECUTION_LIFECYCLE_STATES.FAILED;
        }
    }

    const finalOk = mode === 'execute' ? executed && postconditionFailures.length === 0 : effectiveAllowed;
    const finalDecisionClass = postconditionFailures.length > 0 ? DECISION_CLASS.HARD_BLOCK : effectiveDecisionClass;
    const allReasons = [...decision.reasons, ...extraHardBlocks, ...postconditionFailures];

    // B4: Never write a COMPLETED/allowed execute audit receipt if postconditions failed!
    const shouldWriteAudit = writeAudit === true && Boolean(auditDir) && postconditionFailures.length === 0;
    const auditArtifact = buildAppendOnlyAuditArtifact({
        delegation: auditDirOverride
            ? { ...delegation, auditAndRollback: { ...(delegation?.auditAndRollback ?? {}), appendOnlyAuditDir: auditDirOverride } }
            : delegation,
        actionRequest,
        repoState,
        receipts,
        decision: {
            ...decision,
            allowed: finalOk,
            decisionClass: finalDecisionClass,
            reasons: allReasons,
        },
        prPlan,
        mergePolicy,
        mode,
        previousAuditDigest: priorAuditChain.headAuditDigest,
        writeAudit: shouldWriteAudit,
        repoRoot,
    });

    return deepFreeze({
        ok: finalOk,
        executed,
        lifecycleState,
        mode,
        executionMode,
        authorizationMode: executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED
            ? 'TEST_ONLY_SYNTHETIC_AUTHORIZATION'
            : 'LIVE_PRODUCTION',
        productionAuthorityGranted: executionMode === EXECUTION_MODES.LIVE_PRODUCTION && executed,
        decisionClass: finalDecisionClass,
        reasons: allReasons,
        discovery,
        delegationVerification,
        readiness,
        receiptCheck,
        verifierValidation,
        editorialValidation,
        conflictCheck,
        mergePolicy,
        prPlan,
        headRevalidation,
        postCallbackHeadRevalidation,
        postMergeHeadRevalidation,
        preMergeCallbackHeadRevalidation,
        postMaterializerPrContext,
        prePrCallbackContext,
        materializedFiles,
        materializedDigests,
        prResult,
        mergeResult,
        priorAuditChainHead: priorAuditChain.headAuditDigest,
        auditArtifact,
        exitCode: finalOk ? 0 : (finalDecisionClass === DECISION_CLASS.OWNER_REQUIRED ? 2 : 1),
    });
}
