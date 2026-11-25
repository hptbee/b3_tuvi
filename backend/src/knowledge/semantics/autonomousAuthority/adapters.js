// Authenticated production execution adapters & risk-sensitive B3 governance compatibility
// for Autonomous Authority (Workstreams A & B).
// Fail-closed by default. Never treats synthetic test authorization as production authority.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { tmpdir } from 'node:os';

import {
    AUTONOMOUS_AUDIT_RECEIPT_SCHEMA,
    CANONICAL_REPOSITORY,
    DECISION_CLASS,
    EDITORIAL_REVIEW_RECEIPT_SCHEMA,
    INDEPENDENT_VERIFIER_RECEIPT_SCHEMA,
    SHA256_RE,
    STAGES,
    STAGE_PREDECESSOR,
    canonicalDigest,
    deepFreeze,
} from './schema.js';

function isObj(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
}
import {
    FORBIDDEN_TOUCH_PREFIXES,
    STAGE_FORBIDDEN_PATHS,
    evaluateAutonomousAction,
} from './policyEngine.js';
import {
    STAGE_ALLOWED_PATH_PATTERNS,
    buildAppendOnlyAuditArtifact,
    checkDelegationAndRuleConflicts,
    discoverCandidateActions,
    generateScopedPrPlan,
    verifyDelegationAndRevocations,
    verifyExecutionReceipts,
    verifyMergePolicyCompliance,
    verifySourceAndDomainReadiness,
} from './executor.js';

export const EXECUTION_MODES = Object.freeze({
    LIVE_PRODUCTION: 'LIVE_PRODUCTION',
    TEST_ONLY_SYNTHETIC_ISOLATED: 'TEST_ONLY_SYNTHETIC_ISOLATED',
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

function assertSafeSubpath(repoRoot, relPath, label = 'PATH') {
    if (typeof relPath !== 'string' || !relPath.trim() || isAbsolute(relPath) || relPath.includes('..') || relPath.includes('\0')) {
        throw new Error(`UNSAFE_${label}: ${String(relPath)}`);
    }
    const absRoot = resolve(repoRoot);
    const absTarget = resolve(absRoot, relPath);
    const rel = relative(absRoot, absTarget).replace(/\\/g, '/');
    if (rel.startsWith('..') || isAbsolute(rel)) {
        throw new Error(`PATH_TRAVERSAL_${label}: ${rel}`);
    }
    return { absRoot, absTarget, rel };
}

function matchesPrefix(relPath, prefixes) {
    const norm = normalizeRelPath(relPath);
    return prefixes.some((prefix) => {
        const cleanPrefix = prefix.replace(/\*.*$/, '');
        return norm === cleanPrefix || norm.startsWith(cleanPrefix);
    });
}

/**
 * Workstream B: Audits `.b3/research-policy.json` without modifying it.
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
        (reqPath) => !configuredProtected.some((cp) => reqPath === cp || reqPath.startsWith(cp))
    );

    const normChanged = Array.isArray(changedPaths) ? changedPaths.map(normalizeRelPath) : [];
    const touchesPrivilegedPath = normChanged.some((p) => matchesPrefix(p, CANONICAL_PRIVILEGED_PROTECTED_PATHS));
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
 * Standalone validator for Independent Verifier Receipts (`b3.independent-verifier-receipt/1`).
 */
export function validateVerifierReceipt(receipt, { proposerId = null, expectedHeadSha = null } = {}) {
    const problems = [];
    if (!isObj(receipt)) {
        return deepFreeze({ valid: false, problems: ['VERIFIER_RECEIPT_NOT_OBJECT'] });
    }
    if (receipt.schema !== INDEPENDENT_VERIFIER_RECEIPT_SCHEMA) {
        problems.push(`INVALID_SCHEMA:${String(receipt.schema)}`);
    }
    if (typeof receipt.verifierId !== 'string' || !receipt.verifierId.trim()) {
        problems.push('MISSING_VERIFIER_ID');
    }
    if (proposerId && receipt.verifierId === proposerId) {
        problems.push('CIRCULAR_SELF_VERIFICATION');
    }
    if (receipt.verdict !== 'PASS') {
        problems.push(`VERDICT_NOT_PASS:${String(receipt.verdict)}`);
    }
    if (!SHA40_RE.test(String(receipt.verifiedHeadSha ?? ''))) {
        problems.push('INVALID_VERIFIED_HEAD_SHA');
    }
    if (expectedHeadSha && receipt.verifiedHeadSha !== expectedHeadSha) {
        problems.push('HEAD_SHA_MISMATCH');
    }
    if (typeof receipt.receiptDigest === 'string') {
        const copy = { ...receipt };
        delete copy.receiptDigest;
        const computed = canonicalDigest(copy);
        if (receipt.receiptDigest !== computed) {
            problems.push('RECEIPT_DIGEST_TAMPERED');
        }
    }
    return deepFreeze({ valid: problems.length === 0, problems });
}

/**
 * Standalone validator for Editorial Review Receipts (`b3.editorial-review-receipt/1`).
 */
export function validateEditorialReceipt(receipt, { proposerId = null, verifierId = null, expectedUnitDigests = null } = {}) {
    const problems = [];
    if (!isObj(receipt)) {
        return deepFreeze({ valid: false, problems: ['EDITORIAL_RECEIPT_NOT_OBJECT'] });
    }
    if (receipt.schema !== EDITORIAL_REVIEW_RECEIPT_SCHEMA) {
        problems.push(`INVALID_SCHEMA:${String(receipt.schema)}`);
    }
    if (typeof receipt.reviewerId !== 'string' || !receipt.reviewerId.trim()) {
        problems.push('MISSING_REVIEWER_ID');
    }
    if (proposerId && receipt.reviewerId === proposerId) {
        problems.push('SELF_EDITORIAL_REVIEW_FORBIDDEN');
    }
    if (verifierId && receipt.reviewerId === verifierId) {
        problems.push('EDITORIAL_REVIEWER_SAME_AS_VERIFIER');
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
    if (typeof receipt.receiptDigest === 'string') {
        const copy = { ...receipt };
        delete copy.receiptDigest;
        const computed = canonicalDigest(copy);
        if (receipt.receiptDigest !== computed) {
            problems.push('RECEIPT_DIGEST_TAMPERED');
        }
    }
    return deepFreeze({ valid: problems.length === 0, problems });
}

/**
 * Capability 11: Verifies an append-only hash-chained audit directory on disk.
 * Detects tampered receipts, broken hash links, and path traversal.
 */
export function verifyAppendOnlyAuditChain({ repoRoot, auditDir }) {
    const { absTarget } = assertSafeSubpath(repoRoot, auditDir, 'AUDIT_DIR');
    if (!existsSync(absTarget)) {
        return deepFreeze({
            valid: true,
            count: 0,
            headAuditDigest: '0'.repeat(64),
            completedStages: [],
            entries: [],
            problems: [],
        });
    }

    const files = readdirSync(absTarget)
        .filter((f) => f.endsWith('.audit.v1.json'))
        .sort();

    const entries = [];
    for (const file of files) {
        const absFile = resolve(absTarget, file);
        const parsed = JSON.parse(readFileSync(absFile, 'utf8'));
        entries.push({ file, parsed });
    }

    // Order by evaluatedAt then filename to verify chain
    entries.sort((a, b) => {
        const ta = String(a.parsed.evaluatedAt ?? '');
        const tb = String(b.parsed.evaluatedAt ?? '');
        return ta === tb ? a.file.localeCompare(b.file) : ta.localeCompare(tb);
    });

    const problems = [];
    let expectedPrev = '0'.repeat(64);
    const completedStages = [];

    for (const { file, parsed } of entries) {
        if (parsed.schema !== AUTONOMOUS_AUDIT_RECEIPT_SCHEMA) {
            problems.push(`INVALID_AUDIT_SCHEMA:${file}`);
            continue;
        }
        const copy = { ...parsed };
        const recorded = copy.receiptDigest;
        delete copy.receiptDigest;
        const computed = canonicalDigest(copy);
        if (recorded !== computed) {
            problems.push(`AUDIT_DIGEST_TAMPERED:${file}`);
        }
        if (parsed.previousAuditDigest !== expectedPrev) {
            problems.push(`AUDIT_CHAIN_BROKEN:${file}:expected=${expectedPrev}:actual=${String(parsed.previousAuditDigest)}`);
        }
        expectedPrev = recorded ?? expectedPrev;
        if (parsed.allowed === true && parsed.mode === 'execute' && STAGES.includes(parsed.stage)) {
            if (!completedStages.includes(parsed.stage)) {
                completedStages.push(parsed.stage);
            }
        }
    }

    return deepFreeze({
        valid: problems.length === 0,
        count: entries.length,
        headAuditDigest: expectedPrev,
        completedStages,
        entries: entries.map((e) => ({
            file: e.file,
            stage: e.parsed.stage,
            mode: e.parsed.mode,
            decisionClass: e.parsed.decisionClass,
            receiptDigest: e.parsed.receiptDigest,
            previousAuditDigest: e.parsed.previousAuditDigest,
        })),
        problems,
    });
}

/**
 * Capability 9: Live HEAD & base revalidation right before materialization / PR creation (TOCTOU guard).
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

/**
 * Capability 1 & 2: Consumes Anti 2's Evidence-Readiness Contract & 241-cell ledger
 * to discover eligible candidate cells/units bounded by the delegation contract.
 */
export async function discoverEligibleCandidatesFromArtifacts({
    repoRoot,
    delegation,
    ledgerPath = 'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json',
    contractModulePath = 'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidenceReadinessContract.mjs',
} = {}) {
    const { absTarget: absLedger } = assertSafeSubpath(repoRoot, ledgerPath, 'LEDGER_PATH');
    const { absTarget: absContract } = assertSafeSubpath(repoRoot, contractModulePath, 'CONTRACT_MODULE_PATH');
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

        // Strictly exclude Wikisource Batch K1 (NEEDS_RIGHTS_CLEARANCE), NAJ plates (NEEDS_SOURCE_AUTHENTICATION), and BLOCKED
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
 * Independently derives trusted repository state from Git and canonical disk artifacts.
 * Used by LIVE_PRODUCTION execution so caller-controlled `repoState` can never forge authority.
 */
export function deriveTrustedRepoState({
    repoRoot,
    baseRef = 'origin/main',
    delegationPath = null,
    stage = null,
    changedPaths = [],
    researchPolicyPath = '.b3/research-policy.json',
    auditDir = null,
    liveGates = {},
} = {}) {
    const absRoot = resolve(repoRoot);
    const headRes = tryGit(absRoot, ['rev-parse', 'HEAD']);
    const baseRes = tryGit(absRoot, ['rev-parse', baseRef]);
    const currentHeadSha = headRes.ok && SHA40_RE.test(headRes.stdout) ? headRes.stdout : null;
    const currentMainSha = baseRes.ok && SHA40_RE.test(baseRes.stdout) ? baseRes.stdout : null;

    // Extract V3_DOMAIN_AUTHORITY_V2_BASE from v3Runtime.js if present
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

    // Check whether delegation file is pinned on trusted baseRef
    let delegationPinnedOnTrustedBase = false;
    const pinnedDelegationDigests = {};
    if (delegationPath && currentMainSha) {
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

    const policyAudit = auditB3ResearchMergePolicy({
        repoRoot: absRoot,
        researchPolicyPath,
        changedPaths,
        stage,
    });

    const auditChain = auditDir
        ? verifyAppendOnlyAuditChain({ repoRoot: absRoot, auditDir })
        : deepFreeze({ valid: true, count: 0, headAuditDigest: '0'.repeat(64), completedStages: [], problems: [] });

    return deepFreeze({
        repository: CANONICAL_REPOSITORY,
        derivedIndependentlyFromGit: true,
        currentHeadSha,
        currentMainSha,
        acceptedBaseSha,
        acceptedBaseIsAncestorOfCurrentMain,
        delegationPinnedOnTrustedBase,
        pinnedDelegationDigests,
        trustedOwnerCommitShas: [],
        completedStages: auditChain.completedStages,
        auditChain,
        policyAudit,
        requireStrictLiveGates: true,
        gates: {
            strictLiveGates: true,
            testsPassed: liveGates.testsPassed === true,
            releaseBuildCheckPassed: liveGates.releaseBuildCheckPassed === true,
            privacyPassed: liveGates.privacyPassed === true,
            trustRootsPassed: liveGates.trustRootsPassed === true,
            docLinksPassed: liveGates.docLinksPassed === true,
            mergePolicyCompliant: policyAudit.privilegedAutoMergePermitted === false && auditChain.valid,
            autoMergeEnabled: policyAudit.policy?.auto_merge === 'authorized',
            ordinaryAutoMergeOnly: policyAudit.policy?.auto_merge === 'authorized' && policyAudit.policy?.allow_protected_paths === false,
            protectedPathsExcludedFromAutoMerge: policyAudit.protectedPathsExcludedFromAutoMerge,
            prAutoMergeEnabled: liveGates.prAutoMergeEnabled === true,
            rightsGateCleared: liveGates.rightsGateCleared,
            expertVerified: liveGates.expertVerified,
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
    // Also refuse if origin remote points to canonical production repo
    const remoteRes = tryGit(absRoot, ['remote', 'get-url', 'origin']);
    if (remoteRes.ok && remoteRes.stdout.includes('hptbee/b3_tuvi')) {
        return false;
    }
    return true;
}

/**
 * Authenticated production execution engine (Workstream A).
 * Connects verified authority decisions to real repository materialization, PR adapters,
 * TOCTOU live HEAD checks, hash-chained append-only audit logs, and safe resume.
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
    liveGates = {},
    stageMaterializer = null,
    prAdapter = null,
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

    // Hard boundary: TEST_ONLY_SYNTHETIC_ISOLATED must run ONLY inside an isolated temp workspace
    if (executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED) {
        if (!isIsolatedTempWorkspace(repoRoot)) {
            throw new Error('SYNTHETIC_TEST_MUST_USE_ISOLATED_TMP_WORKSPACE');
        }
        if (!isObj(syntheticTestHarness) || syntheticTestHarness.label !== 'TEST_ONLY_SYNTHETIC_AUTHORIZATION') {
            throw new Error('SYNTHETIC_TEST_HARNESS_LABEL_REQUIRED');
        }
    }

    const auditDir = auditDirOverride ?? delegation?.auditAndRollback?.appendOnlyAuditDir ?? null;
    const priorAuditChain = auditDir
        ? verifyAppendOnlyAuditChain({ repoRoot, auditDir })
        : deepFreeze({ valid: true, count: 0, headAuditDigest: '0'.repeat(64), completedStages: [], problems: [] });

    if (!priorAuditChain.valid) {
        return deepFreeze({
            ok: false,
            executed: false,
            executionMode,
            productionAuthorityGranted: false,
            decisionClass: DECISION_CLASS.HARD_BLOCK,
            reasons: priorAuditChain.problems.map((p) => ({ code: 'AUDIT_CHAIN_TAMPERED', detail: p })),
            exitCode: 1,
        });
    }

    // Derive repoState independently in LIVE_PRODUCTION (never trusting caller repoState!)
    const repoState = executionMode === EXECUTION_MODES.LIVE_PRODUCTION
        ? deriveTrustedRepoState({
            repoRoot,
            baseRef,
            delegationPath,
            stage: actionRequest?.stage ?? null,
            changedPaths: actionRequest?.targetPaths ?? [],
            researchPolicyPath,
            auditDir,
            liveGates,
        })
        : deepFreeze({
            ...syntheticTestHarness.repoState,
            completedStages: Array.isArray(syntheticTestHarness.repoState?.completedStages)
                ? syntheticTestHarness.repoState.completedStages
                : priorAuditChain.completedStages,
        });

    // Validate verifier & editorial receipts independently
    const verifierValidation = receipts?.independentVerifier
        ? validateVerifierReceipt(receipts.independentVerifier, {
            proposerId: actionRequest?.proposerId ?? null,
            expectedHeadSha: actionRequest?.targetHeadSha ?? null,
        })
        : null;
    const editorialValidation = receipts?.editorialReview
        ? validateEditorialReceipt(receipts.editorialReview, {
            proposerId: actionRequest?.proposerId ?? null,
            verifierId: receipts?.independentVerifier?.verifierId ?? null,
            expectedUnitDigests: actionRequest?.unitDigests ?? null,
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

    let materializedFiles = [];
    let prResult = null;
    let headRevalidation = null;
    let executed = false;

    if (mode === 'execute' && effectiveAllowed) {
        // Pre-execution TOCTOU live HEAD revalidation (if Git repo exists)
        if (existsSync(resolve(repoRoot, '.git')) && actionRequest?.targetHeadSha) {
            headRevalidation = revalidateLiveHeadBeforeExecution({
                repoRoot,
                expectedHeadSha: actionRequest.targetHeadSha,
                expectedBaseSha: executionMode === EXECUTION_MODES.LIVE_PRODUCTION ? repoState.currentMainSha : null,
                baseRef,
            });
        }

        // Materialize stage changes with strict path allowlist & forbidden-prefix enforcement
        if (typeof stageMaterializer === 'function') {
            const stage = actionRequest.stage;
            const allowedPatterns = STAGE_ALLOWED_PATH_PATTERNS[stage] ?? [];
            const forbiddenPatterns = STAGE_FORBIDDEN_PATHS[stage] ?? FORBIDDEN_TOUCH_PREFIXES;
            const proposedWrites = stageMaterializer({
                repoRoot,
                stage,
                delegation,
                actionRequest,
                prPlan,
                authorizationMode: executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED
                    ? 'TEST_ONLY_SYNTHETIC_AUTHORIZATION'
                    : 'LIVE_PRODUCTION',
            });

            if (!Array.isArray(proposedWrites)) {
                throw new Error('STAGE_MATERIALIZER_MUST_RETURN_WRITE_ARRAY');
            }
            for (const w of proposedWrites) {
                const { absTarget, rel } = assertSafeSubpath(repoRoot, w.path, 'MATERIALIZE_PATH');
                if (matchesPrefix(rel, forbiddenPatterns) || matchesPrefix(rel, FORBIDDEN_TOUCH_PREFIXES)) {
                    throw new Error(`MATERIALIZE_FORBIDDEN_PATH: ${rel}`);
                }
                if (allowedPatterns.length > 0 && !matchesPrefix(rel, allowedPatterns)) {
                    throw new Error(`MATERIALIZE_OUTSIDE_STAGE_ALLOWLIST: ${rel} (stage=${stage})`);
                }
                mkdirSync(dirname(absTarget), { recursive: true });
                writeFileSync(absTarget, String(w.content).replace(/\r\n/g, '\n'), 'utf8');
                materializedFiles.push(rel);
            }
        }

        // Invoke PR adapter (always enforcing enableAutoMerge: false for privileged authority PRs)
        if (typeof prAdapter === 'function') {
            prResult = prAdapter({
                repoRoot,
                stage: actionRequest.stage,
                branchName: actionRequest.branchName ?? `anti1/authority-${String(actionRequest.stage).toLowerCase()}`,
                materializedFiles,
                prPlan,
                enableAutoMerge: false,
                authorizationMode: executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED
                    ? 'TEST_ONLY_SYNTHETIC_AUTHORIZATION'
                    : 'LIVE_PRODUCTION',
            });
        }

        executed = true;
    }

    const auditArtifact = buildAppendOnlyAuditArtifact({
        delegation: auditDirOverride
            ? { ...delegation, auditAndRollback: { ...(delegation?.auditAndRollback ?? {}), appendOnlyAuditDir: auditDirOverride } }
            : delegation,
        actionRequest,
        repoState,
        receipts,
        decision: {
            ...decision,
            allowed: effectiveAllowed,
            decisionClass: effectiveDecisionClass,
            reasons: [...decision.reasons, ...extraHardBlocks],
        },
        prPlan,
        mergePolicy,
        mode,
        previousAuditDigest: priorAuditChain.headAuditDigest,
        writeAudit: writeAudit === true && Boolean(auditDir),
        repoRoot,
    });

    return deepFreeze({
        ok: effectiveAllowed,
        executed,
        mode,
        executionMode,
        authorizationMode: executionMode === EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED
            ? 'TEST_ONLY_SYNTHETIC_AUTHORIZATION'
            : 'LIVE_PRODUCTION',
        productionAuthorityGranted: executionMode === EXECUTION_MODES.LIVE_PRODUCTION && executed,
        decisionClass: effectiveDecisionClass,
        reasons: [...decision.reasons, ...extraHardBlocks],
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
        materializedFiles,
        prResult,
        priorAuditChainHead: priorAuditChain.headAuditDigest,
        auditArtifact,
        exitCode: effectiveDecisionClass === DECISION_CLASS.AUTO_EXECUTE
            ? 0
            : (effectiveDecisionClass === DECISION_CLASS.OWNER_REQUIRED ? 2 : 1),
    });
}
