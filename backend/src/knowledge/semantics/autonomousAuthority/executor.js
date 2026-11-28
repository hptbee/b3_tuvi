// Minimal Reliable Staged Executor for the B3 Autonomous Authority Framework (Wave 16).
// Implements all 10 required governance capabilities with strict single-stage progression and dry-run default.
// Never collapses stages; never auto-mutates adoption/v2/, adoptionPins.v2.json, v3Runtime.js, or v3-release.v1.json.

import { randomBytes } from 'node:crypto';
import { closeSync, constants, fstatSync, fsyncSync, linkSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, realpathSync, unlinkSync, writeFileSync } from 'node:fs';
import { verifyAuditReceiptBytes } from './auditChain.js';
import { dirname, isAbsolute, relative, resolve, win32 } from 'node:path';
import { V2_GENESIS_SHA256, V2_GENESIS_PATH, V2_PINS_PATH } from '../domainContracts/authorityV2.js';
import { CONTRACTS, specOf } from '../domainContracts/contracts.js';
import {
    AUTONOMOUS_AUDIT_RECEIPT_SCHEMA,
    DECISION_CLASS,
    STAGES,
    STAGE_INDEX,
    STAGE_PREDECESSOR,
    DELEGATION_STATUS,
    CANONICAL_REPOSITORY,
    COMMIT40_RE,
    SHA256_RE,
    canonicalDigest,
    deepFreeze,
    validateDelegationContract,
    validateRevocationRegistry,
    validateAutonomousDecision,
} from './schema.js';
import {
    FORBIDDEN_TOUCH_PREFIXES,
    STAGE_FORBIDDEN_PATHS,
    detectDelegationConflicts,
    evaluateAutonomousAction,
} from './policyEngine.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonEmptyStr = (v) => typeof v === 'string' && v.trim().length > 0;

export const AUDIT_MAX_RECEIPTS = 4096;
export const AUDIT_MAX_RECEIPT_BYTES = 4 * 1024 * 1024;
export const AUDIT_MAX_TOTAL_BYTES = 32 * 1024 * 1024;

export function assertAuditCapacity(count, existingBytes, candidateBytes) {
    if (count >= AUDIT_MAX_RECEIPTS || candidateBytes > AUDIT_MAX_RECEIPT_BYTES ||
        existingBytes + candidateBytes > AUDIT_MAX_TOTAL_BYTES) throw new Error('AUDIT_CHAIN_LIMIT_EXCEEDED');
}

// Audit files never belong inside code, authority, release, or Git metadata.
// This is a conservative writer boundary, not an authority or release decision.
const AUDIT_PROTECTED_PATHS = Object.freeze([
    ...FORBIDDEN_TOUCH_PREFIXES,
    ...Object.values(STAGE_FORBIDDEN_PATHS).flat(),
    'backend/src/knowledge/v3Release/', 'backend/src/knowledge/stars/aiReleasePolicy.js',
    'backend/src/knowledge/semantics/domainContracts/', 'backend/src/knowledge/semantics/autonomousAuthority/',
    'scripts/trust/', 'docs/planning/adoption/', 'docs/knowledge/releases/',
    'docs/tuvi/RELEASE_GOVERNANCE_V2.md', 'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md', '.github/', '.b3/',
]);

function assertAuditRelativePath(relDir) {
    if (typeof relDir !== 'string' || !relDir.trim() || isAbsolute(relDir) || win32.isAbsolute(relDir) ||
        /[<>:"|?*\x00-\x1f]/.test(relDir)) throw new Error('AUDIT_WRITE_DIR_INVALID');
    const parts = relDir.replace(/\\/g, '/').split('/');
    if (parts.some((part) => !part || part === '.' || part.includes('..') || /[. ]$/.test(part) ||
        /^\.git$/i.test(part) || /^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])[ ]*(?:\.|$)/i.test(part))) {
        throw new Error('AUDIT_WRITE_DIR_INVALID');
    }
    return parts.join('/');
}

function assertAuditAllowedPath(rel) {
    const norm = rel.replace(/\\/g, '/').toLowerCase();
    if (!norm || norm.startsWith('../') || isAbsolute(norm) || norm.split('/').some((part) => part === '.git')) {
        throw new Error('AUDIT_WRITE_FORBIDDEN_PATH');
    }
    for (const protectedPath of AUDIT_PROTECTED_PATHS) {
        const base = protectedPath.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
        if (norm === base || norm.startsWith(`${base}/`)) throw new Error('AUDIT_WRITE_FORBIDDEN_PATH');
    }
}

function inspectAuditPath(root, target, realRoot) {
    let rootStat;
    let currentRealRoot;
    try { rootStat = lstatSync(root); currentRealRoot = realpathSync(root); } catch { throw new Error('AUDIT_WRITE_ROOT_INVALID'); }
    if (rootStat.isSymbolicLink() || !rootStat.isDirectory() || currentRealRoot !== realRoot) {
        throw new Error('AUDIT_WRITE_ROOT_INVALID');
    }
    let probe = target;
    let nearest = null;
    while (probe !== root && probe !== dirname(probe)) {
        try {
            const stat = lstatSync(probe);
            if (stat.isSymbolicLink()) throw new Error('AUDIT_WRITE_SYMLINK_FORBIDDEN');
            if (probe !== target && !stat.isDirectory()) throw new Error('AUDIT_WRITE_PARENT_INVALID');
            if (!nearest) nearest = probe;
        } catch (err) {
            if (err?.code !== 'ENOENT') {
                if (String(err?.message ?? '').startsWith('AUDIT_WRITE_')) throw err;
                throw new Error('AUDIT_WRITE_IO_FAILED: reconciliation required');
            }
        }
        probe = dirname(probe);
    }
    // Resolve existing ancestor spellings (e.g. Windows 8.3 aliases) before
    // applying the same protected-path rules to the eventual destination.
    nearest ??= root;
    let realTarget;
    try { realTarget = resolve(realpathSync(nearest), relative(nearest, target)); } catch { throw new Error('AUDIT_WRITE_IO_FAILED: reconciliation required'); }
    const canonicalRel = relative(realRoot, realTarget);
    assertAuditAllowedPath(canonicalRel);
}

export const EXECUTOR_CAPABILITIES = Object.freeze([
    '1_DISCOVERY',
    '2_DELEGATION_AND_REVOCATION_VERIFICATION',
    '3_SOURCE_AND_DOMAIN_READINESS',
    '4_RECEIPT_VALIDATION',
    '5_CONFLICT_AND_OVERLAP_DETECTION',
    '6_DETERMINISTIC_DECISION_OUTPUT',
    '7_APPEND_ONLY_AUDIT_ARTIFACT',
    '8_SCOPED_PR_PLAN_GENERATION',
    '9_MERGE_POLICY_COMPLIANCE_CHECK',
    '10_SINGLE_STAGE_NON_COLLAPSIBLE_PROGRESSION',
]);

export const STAGE_ALLOWED_PATH_PATTERNS = Object.freeze({
    ADOPTION_PR: Object.freeze([
        'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json',
        'docs/planning/adoption/v2/SUPBR.adoption.v2.json',
        'docs/planning/adoption/v2/SUPSET.adoption.v2.json',
        'docs/planning/adoption/v2/SUPGRP.adoption.v2.json',
        'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
        'backend/src/knowledge/semantics/domainContracts/authorityV2.js',
    ]),
    REVIEWED_MERGE: Object.freeze([]),
    RUNTIME_BASE_MOVE: Object.freeze([
        'backend/src/knowledge/v3Release/v3Runtime.js',
        'backend/test/domainAuthorityV2.test.mjs',
        'backend/test/domainAuthorityV2Wiring.test.mjs',
    ]),
    WITHHELD_REGISTRATION: Object.freeze([
        'backend/src/knowledge/v3Release/v3Inputs.js',
        'backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js',
    ]),
    EDITORIAL_REVIEW: Object.freeze([
        'docs/knowledge/releases/',
    ]),
    PUBLIC_RELEASE: Object.freeze([
        'backend/src/knowledge/v3Release/v3-release.v1.json',
        'docs/planning/CURRENT_STATUS.md',
        'docs/planning/MASTER_ROADMAP.md',
    ]),
});

export { STAGE_FORBIDDEN_PATHS };

/**
 * Capability 1: Discovery of candidate stages, contracts, and pending artifacts.
 */
export function discoverCandidateActions({ delegation, repoState, requestedStage = null } = {}) {
    const completedStages = Array.isArray(repoState?.completedStages) ? repoState.completedStages : [];
    const nextSequentialStage = STAGES.find((s) => !completedStages.includes(s)) ?? null;
    const targetStage = requestedStage ?? nextSequentialStage;
    const allowedContractIds = Array.isArray(delegation?.allowedContractIds) ? [...delegation.allowedContractIds] : [];
    const allowedDecisionKeys = Array.isArray(delegation?.allowedDecisionKeys) ? [...delegation.allowedDecisionKeys] : [];

    return deepFreeze({
        completedStages: [...completedStages],
        nextSequentialStage,
        targetStage,
        predecessorStage: targetStage && STAGES.includes(targetStage) ? STAGE_PREDECESSOR[targetStage] : null,
        allowedContractIds,
        allowedDecisionKeys,
        liveV2GenesisPath: V2_GENESIS_PATH,
        liveV2PinsPath: V2_PINS_PATH,
    });
}

/**
 * Capability 2: Delegation & Revocation Verification.
 */
export function verifyDelegationAndRevocations({ delegation, revocations, nowIso }) {
    const delResult = validateDelegationContract(delegation);
    const revResult = validateRevocationRegistry(revocations);
    const isRevoked =
        delResult.status === DELEGATION_STATUS.REVOKED ||
        (delResult.valid && revResult.valid && revResult.revokedDelegationIds.includes(delegation.delegationId));
    const nowMs = typeof nowIso === 'string' ? Date.parse(nowIso) : NaN;
    const fromMs = isObj(delegation?.validity) ? Date.parse(delegation.validity.validFrom) : NaN;
    const untilMs = isObj(delegation?.validity) ? Date.parse(delegation.validity.validUntil) : NaN;
    const withinWindow = !Number.isNaN(nowMs) && !Number.isNaN(fromMs) && !Number.isNaN(untilMs) && nowMs >= fromMs && nowMs <= untilMs;

    return deepFreeze({
        delegationValid: delResult.valid,
        delegationStatus: delResult.status,
        canAutoExecute: delResult.canAutoExecute && revResult.valid && !isRevoked && withinWindow,
        revocationValid: revResult.valid,
        isRevoked,
        withinValidityWindow: withinWindow,
        problems: [...delResult.problems, ...revResult.problems],
    });
}

/**
 * Capability 3: Source & Domain Readiness Evaluation.
 */
export function verifySourceAndDomainReadiness({ delegation, repoState, actionRequest }) {
    const contractsById = new Map(CONTRACTS.map((c) => [c.id, c]));
    const contractReadiness = [];
    for (const cid of Array.isArray(delegation?.allowedContractIds) ? delegation.allowedContractIds : []) {
        const c = contractsById.get(cid);
        const pinnedContractDigest = delegation?.reviewedConstraints?.contractDigests?.[cid] ?? null;
        const canonicalContractDigest = c?.docSha256 ?? null;
        const canonicalSpecDigest = c ? specOf(c).sha256 : null;
        contractReadiness.push({
            contractId: cid,
            registeredInContractsJs: Boolean(c),
            contractDigestMatchesCanonical: Boolean(c && pinnedContractDigest === canonicalContractDigest),
            canonicalContractDigest,
            canonicalSpecDigest,
        });
    }

    const rightsGateCleared = repoState?.gates?.rightsGateCleared === true && !actionRequest?.unresolvedRightsGate;
    const sourceExpertVerified = repoState?.gates?.expertVerified === true && actionRequest?.expertVerified !== false;

    return deepFreeze({
        v2GenesisSha256: V2_GENESIS_SHA256,
        contractReadiness,
        rightsGateCleared,
        sourceExpertVerified,
        ready: contractReadiness.length > 0 && contractReadiness.every((r) => r.registeredInContractsJs && r.contractDigestMatchesCanonical) && rightsGateCleared && sourceExpertVerified,
    });
}

/**
 * Capability 4: Receipt Validation (Independent Verifier & Digest-Bound Editorial Reviewer).
 */
export function verifyExecutionReceipts({ delegation, actionRequest, receipts, repoState }) {
    const problems = [];
    const vr = isObj(receipts) ? receipts.independentVerifier : null;
    const er = isObj(receipts) ? receipts.editorialReview : null;

    if (!isObj(vr)) {
        problems.push({ code: 'VERIFIER_RECEIPT_MISSING', detail: 'Missing independentVerifier receipt' });
    } else {
        if (!nonEmptyStr(actionRequest?.proposerId)) {
            problems.push({ code: 'ACTION_PROPOSER_MISSING', detail: 'actionRequest.proposerId must be a non-empty string' });
        }
        if (!nonEmptyStr(vr.proposerId) || vr.proposerId !== actionRequest?.proposerId) {
            problems.push({ code: 'VERIFIER_RECEIPT_PROPOSER_MISMATCH', detail: 'Verifier receipt proposerId must be non-empty and match actionRequest.proposerId' });
        }
        if (!nonEmptyStr(actionRequest?.proposerId) || vr.verifierId === actionRequest?.proposerId || vr.verifierId === vr.proposerId) {
            problems.push({ code: 'CIRCULAR_SELF_VERIFICATION', detail: 'Proposer and verifier must be distinct identities' });
        }
        if (vr.verdict !== 'PASS') {
            problems.push({ code: 'VERIFICATION_GATE_FAILED', detail: `Verifier verdict is ${String(vr.verdict)}` });
        }
        if (vr.branch !== actionRequest?.branch) {
            problems.push({ code: 'CROSS_BRANCH_RECEIPT_REPLAY', detail: 'Verifier branch mismatch' });
        }
        if (vr.verifiedHeadSha !== actionRequest?.targetHeadSha) {
            problems.push({ code: 'TOCTOU_HEAD_SHA_MISMATCH', detail: 'Verifier head SHA mismatch' });
        }
        if (Array.isArray(repoState?.registeredVerifiers) && !repoState.registeredVerifiers.includes(vr.verifierId)) {
            problems.push({ code: 'FAKE_VERIFIER_RECEIPT', detail: 'Verifier is not registered' });
        }
    }

    const stage = actionRequest?.stage;
    const requiresEditorialReceipt = stage === 'EDITORIAL_REVIEW' || stage === 'PUBLIC_RELEASE' || actionRequest?.requiresEditorialReview === true;
    if (requiresEditorialReceipt || isObj(er)) {
        if (!isObj(er)) {
            problems.push({ code: 'EDITORIAL_RECEIPT_MISSING', detail: 'Missing editorialReview receipt' });
        } else {
            if (!nonEmptyStr(actionRequest?.proposerId) || er.reviewerId === actionRequest?.proposerId || er.reviewerId === vr?.verifierId) {
                problems.push({ code: 'CIRCULAR_EDITORIAL_AUTHORIZATION', detail: 'Editorial reviewer must be distinct from proposer and verifier' });
            }
            if (!delegation?.verificationRequirements?.allowedEditorialProfiles?.includes(er.profileId)) {
                problems.push({ code: 'UNAUTHORIZED_EDITORIAL_PROFILE', detail: `Profile ${String(er.profileId)} not authorized` });
            }
            if (er.decision !== 'APPROVE') {
                problems.push({ code: 'EDITORIAL_REVIEW_REJECTED', detail: `Decision is ${String(er.decision)}` });
            }
            if (requiresEditorialReceipt) {
                const validReq = Array.isArray(actionRequest?.unitDigests) && actionRequest.unitDigests.length > 0 && actionRequest.unitDigests.every((d) => typeof d === 'string' && SHA256_RE.test(d));
                const validRev = Array.isArray(er.reviewedUnitDigests) && er.reviewedUnitDigests.length > 0 && er.reviewedUnitDigests.every((d) => typeof d === 'string' && SHA256_RE.test(d));
                if (!validReq || !validRev) {
                    problems.push({ code: 'EDITORIAL_UNIT_DIGESTS_MISSING', detail: 'Non-empty 64-hex unitDigests and reviewedUnitDigests are required' });
                }
            }
        }
    }

    return deepFreeze({
        valid: problems.length === 0,
        problems,
    });
}

/**
 * Capability 5: Conflict & Overlap Detection across multiple delegations/rules.
 */
export function checkDelegationAndRuleConflicts({ delegation, activeDelegations = [] } = {}) {
    const list = Array.isArray(activeDelegations) && activeDelegations.length > 0
        ? activeDelegations
        : (isObj(delegation) ? [delegation] : []);
    const conflicts = detectDelegationConflicts(list);
    return deepFreeze({
        conflictFree: conflicts.length === 0,
        conflicts,
    });
}

/**
 * Capability 8: Scoped PR Plan Generation for a single stage.
 */
export function generateScopedPrPlan({ delegation, actionRequest, decision }) {
    const stage = actionRequest?.stage ?? null;
    const allowedPaths = stage && STAGE_ALLOWED_PATH_PATTERNS[stage] ? STAGE_ALLOWED_PATH_PATTERNS[stage] : [];
    const forbiddenPaths = stage && STAGE_FORBIDDEN_PATHS[stage] ? STAGE_FORBIDDEN_PATHS[stage] : FORBIDDEN_TOUCH_PREFIXES;
    const predecessor = stage && Object.hasOwn(STAGE_PREDECESSOR, stage) ? STAGE_PREDECESSOR[stage] : null;

    return deepFreeze({
        delegationId: delegation?.delegationId ?? null,
        stage,
        predecessorStage: predecessor,
        singleStageOnly: true,
        collapsibleWithOtherStages: false,
        authorizedToExecute: decision?.decisionClass === DECISION_CLASS.AUTO_EXECUTE,
        allowedPaths: [...allowedPaths],
        forbiddenPaths: [...forbiddenPaths],
        requiredVerificationCommands: [
            'node --test backend/test/autonomousAuthorityFramework.test.mjs scripts/trust/trust-roots.test.mjs backend/test/domainAuthorityV2.test.mjs backend/test/domainAuthorityV2Wiring.test.mjs',
            'node backend/scripts/buildV3Release.mjs --check',
            'node scripts/check-doc-links.mjs',
        ],
        rollbackProcedure: delegation?.auditAndRollback?.rollbackProcedure ?? 'git revert <stage-merge-commit-sha>',
    });
}

/**
 * Capability 9: Merge-Policy Compliance Check.
 */
export function verifyMergePolicyCompliance({ delegation, repoState, actionRequest }) {
    const problems = [];
    if (delegation?.verificationRequirements?.respectBranchProtectionAndMergePolicy !== true) {
        problems.push({ code: 'MERGE_POLICY_REQ_DISABLED', detail: 'respectBranchProtectionAndMergePolicy must be true' });
    }
    const g = repoState?.gates ?? {};
    const riskSeparatedOrdinaryAutoMerge =
        g.ordinaryAutoMergeOnly === true &&
        g.protectedPathsExcludedFromAutoMerge === true &&
        g.prAutoMergeEnabled === false &&
        actionRequest?.enableAutoMerge !== true;
    const autoMergeForbiddenHit =
        g.prAutoMergeEnabled === true ||
        actionRequest?.enableAutoMerge === true ||
        (g.autoMergeEnabled === true && !riskSeparatedOrdinaryAutoMerge);
    if (autoMergeForbiddenHit) {
        problems.push({ code: 'AUTO_MERGE_FORBIDDEN', detail: 'GitHub auto_merge must remain disabled for privileged authority PRs' });
    }
    if (g.mergePolicyCompliant === false || actionRequest?.forcePush === true || actionRequest?.directPushToMain === true) {
        problems.push({ code: 'MERGE_POLICY_VIOLATION', detail: 'Direct push to main or force-push is forbidden' });
    }
    return deepFreeze({
        compliant: problems.length === 0,
        autoMergeDisabled: !autoMergeForbiddenHit,
        ordinaryAutoMergeSeparated: riskSeparatedOrdinaryAutoMerge,
        branchProtectionRespected: problems.length === 0,
        problems,
    });
}

/**
 * Capability 7: Append-Only Audit Artifact Generation (in-memory by default; writes to disk ONLY if writeAudit=true and file does not exist).
 */
export function buildAppendOnlyAuditArtifact({
    delegation,
    actionRequest,
    repoState,
    receipts,
    decision,
    prPlan,
    mergePolicy,
    mode = 'dry-run',
    previousAuditDigest = '0'.repeat(64),
    writeAudit = false,
    repoRoot = null,
}) {
    if (writeAudit === true && (typeof previousAuditDigest !== 'string' || !SHA256_RE.test(previousAuditDigest))) {
        throw new Error('AUDIT_CHAIN_PREDECESSOR_INVALID');
    }
    const delegationDigest = isObj(delegation) ? canonicalDigest(delegation) : null;
    const verifierReceiptDigest = isObj(receipts?.independentVerifier) ? canonicalDigest(receipts.independentVerifier) : null;
    const editorialReceiptDigest = isObj(receipts?.editorialReview) ? canonicalDigest(receipts.editorialReview) : null;

    const payload = {
        schema: AUTONOMOUS_AUDIT_RECEIPT_SCHEMA,
        mode,
        evaluatedAt: decision.evaluatedAt,
        repository: repoState?.repository ?? CANONICAL_REPOSITORY,
        delegationId: decision.delegationId,
        delegationDigest,
        stage: decision.stage,
        decisionClass: decision.decisionClass,
        allowed: decision.allowed,
        reasons: decision.reasons,
        targetHeadSha: decision.targetHeadSha,
        verifiedBaseSha: decision.verifiedBaseSha,
        verifierReceiptDigest,
        editorialReceiptDigest,
        mergePolicyCompliant: mergePolicy.compliant,
        singleStageEnforced: prPlan.singleStageOnly,
        previousAuditDigest: SHA256_RE.test(String(previousAuditDigest)) ? previousAuditDigest : '0'.repeat(64),
        decisionAuditDigest: decision.auditDigest,
    };

    const receiptDigest = canonicalDigest(payload);
    const artifact = deepFreeze({
        ...payload,
        receiptDigest,
    });

    if (writeAudit === true) {
        if (typeof repoRoot !== 'string' || !repoRoot.trim()) {
            throw new Error('AUDIT_WRITE_REPO_ROOT_REQUIRED');
        }
        const relDir = assertAuditRelativePath(delegation?.auditAndRollback?.appendOnlyAuditDir);
        const safeStage = String(decision.stage ?? 'UNKNOWN_STAGE').replace(/[^A-Z0-9_-]/gi, '_');
        const fileName = `${safeStage}-${receiptDigest.slice(0, 16)}.audit.v1.json`;
        const absRoot = resolve(repoRoot);
        const absFile = resolve(absRoot, relDir, fileName);
        const relCheck = relative(absRoot, absFile).replace(/\\/g, '/');
        assertAuditAllowedPath(relCheck);
        let realRoot;
        try { realRoot = realpathSync(absRoot); } catch { throw new Error('AUDIT_WRITE_ROOT_INVALID'); }
        inspectAuditPath(absRoot, absFile, realRoot);
        try { mkdirSync(dirname(absFile), { recursive: true }); } catch { throw new Error('AUDIT_WRITE_IO_FAILED: reconciliation required'); }
        inspectAuditPath(absRoot, absFile, realRoot);
        const serialized = `${JSON.stringify(artifact, null, 2)}\n`;
        const auditDirPath = dirname(absFile);
        const lockPath = resolve(auditDirPath, '.audit-chain.lock');
        let lockFd;
        let lockAcquired = false;
        try {
            try {
                lockFd = openSync(lockPath, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | (constants.O_NOFOLLOW ?? 0), 0o600);
                lockAcquired = true;
                writeFileSync(lockFd, `${process.pid}\n`, 'utf8');
            } catch (err) {
                if (err?.code === 'EEXIST') throw new Error('AUDIT_WRITE_LOCK_CONTENTION');
                throw new Error('AUDIT_WRITE_IO_FAILED: reconciliation required');
            } finally {
                if (lockFd !== undefined) {
                    try { closeSync(lockFd); } catch {}
                }
            }
            const names = readdirSync(auditDirPath).filter((name) => name.endsWith('.audit.v1.json'));
            assertAuditCapacity(names.length, 0, Buffer.byteLength(serialized));
            let existingBytes = 0;
            for (const name of names) {
                const stat = lstatSync(resolve(auditDirPath, name));
                if (!stat.isFile() || stat.isSymbolicLink() || stat.nlink > 1 || stat.size > AUDIT_MAX_RECEIPT_BYTES) throw new Error('AUDIT_CHAIN_UNVERIFIABLE');
                existingBytes += stat.size;
            }
            assertAuditCapacity(names.length, existingBytes, Buffer.byteLength(serialized));
            if (!nonEmptyStr(delegation?.delegationId) || !nonEmptyStr(decision?.delegationId) || delegation.delegationId !== decision.delegationId) {
                throw new Error('AUDIT_DELEGATION_MISMATCH');
            }
            let readBytes = 0;
            const files = names.map((name) => {
                const file = resolve(auditDirPath, name);
                const before = lstatSync(file);
                if (!before.isFile() || before.isSymbolicLink() || before.nlink > 1 || before.size > AUDIT_MAX_RECEIPT_BYTES) throw new Error('AUDIT_CHAIN_UNVERIFIABLE');
                readBytes += before.size;
                assertAuditCapacity(names.length, readBytes, Buffer.byteLength(serialized));
                const fd = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
                try {
                    const st = fstatSync(fd);
                    if (!st.isFile() || st.nlink > 1 || st.dev !== before.dev || st.ino !== before.ino || st.size !== before.size) throw new Error('AUDIT_CHAIN_UNVERIFIABLE');
                    const bytes = Buffer.allocUnsafe(st.size + 1);
                    let length = 0;
                    while (length < bytes.length) {
                        const n = readSync(fd, bytes, length, bytes.length - length, null);
                        if (!n) break;
                        length += n;
                    }
                    if (length !== st.size) throw new Error('AUDIT_CHAIN_UNVERIFIABLE');
                    return { name, bytes: bytes.subarray(0, length) };
                } finally { closeSync(fd); }
            });
            assertAuditCapacity(files.length, files.reduce((sum, entry) => sum + entry.bytes.length, 0), Buffer.byteLength(serialized));
            const chain = verifyAuditReceiptBytes(files, delegation.delegationId);
            if (!chain.valid || chain.headAuditDigest !== artifact.previousAuditDigest) throw new Error('AUDIT_CHAIN_PREDECESSOR_MISMATCH');
            if (!verifyAuditReceiptBytes([...files, { name: fileName, bytes: Buffer.from(serialized) }], delegation.delegationId).valid) throw new Error('AUDIT_CHAIN_CANDIDATE_INVALID');
            const tmpPath = resolve(auditDirPath, `.audit-tmp-${process.pid}-${randomBytes(8).toString('hex')}.partial`);
            let fd;
            let tmpCreated = false;
            try {
                // Write and fsync a non-.audit.v1.json temp file, then atomically linkSync
                // without overwriting any existing receipt (EEXIST fails closed).
                fd = openSync(tmpPath, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | (constants.O_NOFOLLOW ?? 0), 0o600);
                tmpCreated = true;
                writeFileSync(fd, serialized, 'utf8');
                fsyncSync(fd);
                closeSync(fd);
                fd = undefined;
                linkSync(tmpPath, absFile);
                unlinkSync(tmpPath);
                tmpCreated = false;
            } catch (err) {
                if (err?.code === 'EEXIST') throw new Error('AUDIT_WRITE_APPEND_ONLY_VIOLATION');
                throw new Error('AUDIT_WRITE_IO_FAILED: reconciliation required');
            } finally {
                if (fd !== undefined) {
                    try { closeSync(fd); } catch {}
                }
                if (tmpCreated) {
                    try { unlinkSync(tmpPath); } catch {}
                }
            }
        } finally {
            if (lockAcquired) {
                try { unlinkSync(lockPath); } catch {}
            }
        }
    }

    return artifact;
}

/**
 * Capabilities 6 & 10: Deterministic Decision Output & Strictly Single-Stage Non-Collapsible Execution.
 * Defaults to `mode = 'dry-run'`. Never mutates live authority or release files.
 */
export function runStagedAutonomousExecutor({
    delegation,
    revocations,
    actionRequest,
    repoState,
    receipts,
    nowIso,
    mode = 'dry-run',
    previousAuditDigest = '0'.repeat(64),
    writeAudit = false,
    repoRoot = null,
} = {}) {
    if (mode !== 'dry-run' && mode !== 'check' && mode !== 'plan') {
        throw new Error(`EXECUTOR_MODE_UNSUPPORTED: ${String(mode)} (only dry-run, check, and plan are permitted)`);
    }

    const discovery = discoverCandidateActions({
        delegation,
        repoState,
        requestedStage: actionRequest?.stage ?? null,
    });
    const delegationVerification = verifyDelegationAndRevocations({
        delegation,
        revocations,
        nowIso,
    });
    const readiness = verifySourceAndDomainReadiness({
        delegation,
        repoState,
        actionRequest,
    });
    const receiptCheck = verifyExecutionReceipts({
        delegation,
        actionRequest,
        receipts,
        repoState,
    });
    const conflictCheck = checkDelegationAndRuleConflicts({
        delegation,
        activeDelegations: repoState?.activeDelegations,
    });
    const mergePolicy = verifyMergePolicyCompliance({
        delegation,
        repoState,
        actionRequest,
    });

    const decision = evaluateAutonomousAction({
        delegation,
        revocations,
        actionRequest,
        repoState,
        receipts,
        nowIso,
    });

    const decisionValidation = validateAutonomousDecision(decision);
    if (!decisionValidation.valid) {
        throw new Error(`EXECUTOR_INTERNAL_DECISION_INVALID: ${JSON.stringify(decisionValidation.problems)}`);
    }

    const prPlan = generateScopedPrPlan({
        delegation,
        actionRequest,
        decision,
    });

    const auditArtifact = buildAppendOnlyAuditArtifact({
        delegation,
        actionRequest,
        repoState,
        receipts,
        decision,
        prPlan,
        mergePolicy,
        mode,
        previousAuditDigest,
        writeAudit,
        repoRoot,
    });

    return deepFreeze({
        mode,
        capabilitiesExecuted: EXECUTOR_CAPABILITIES,
        discovery,
        delegationVerification,
        readiness,
        receiptCheck,
        conflictCheck,
        mergePolicy,
        decision,
        prPlan,
        auditArtifact,
        exitCode: decision.decisionClass === DECISION_CLASS.AUTO_EXECUTE ? 0 : (decision.decisionClass === DECISION_CLASS.OWNER_REQUIRED ? 2 : 1),
    });
}
