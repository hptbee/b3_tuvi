#!/usr/bin/env node
// Fail-Closed Production Autonomous Authority CLI (Wave 20 — Workstream A5).
// Defaults to --mode=dry-run. Never auto-mutates adoption/v2/, adoptionPins.v2.json, v3Runtime.js, or v3-release.v1.json
// without verified Owner delegation, independent receipts, live clock, and explicit --confirm-live-production.
// Exit codes:
//   0 = AUTO_EXECUTE / PASS
//   2 = OWNER_REQUIRED (fail-closed escalation to Owner)
//   1 = HARD_BLOCK or invalid arguments / unparseable JSON / failed postcondition

import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    DECISION_CLASS,
    EXECUTION_MODES,
    STAGES,
    auditB3ResearchMergePolicy,
    deriveTrustedRepoState,
    executeAuthenticatedStage,
    getCanonicalProductionAdapters,
    runStagedAutonomousExecutor,
    validateDelegationContract,
    verifyAppendOnlyAuditChain,
} from '../../backend/src/knowledge/semantics/autonomousAuthority/index.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SUPPORTED_MODES = Object.freeze(['dry-run', 'check', 'plan', 'validate', 'execute', 'resume', 'audit']);

function isMain() {
    if (!process.argv[1]) return false;
    try {
        return realpathSync.native(fileURLToPath(import.meta.url)) === realpathSync.native(process.argv[1]);
    } catch {
        return false;
    }
}

export function parseCliArgs(argv) {
    const out = {
        mode: 'dry-run',
        delegationPath: null,
        revocationsPath: null,
        requestPath: null,
        repoStatePath: null,
        receiptsPath: null,
        gateEvidencePath: null,
        bundlePath: null,
        auditDir: null,
        baseRef: 'origin/main',
        repoRoot: ROOT,
        nowIso: null,
        nowExplicit: false,
        writeAudit: false,
        validateDelegationOnly: false,
        confirmLiveProduction: false,
        help: false,
    };

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === '--help' || arg === '-h') {
            out.help = true;
        } else if (arg.startsWith('--mode=')) {
            out.mode = arg.slice('--mode='.length);
        } else if (arg === '--mode') {
            out.mode = argv[++i] ?? '';
        } else if (arg.startsWith('--delegation=')) {
            out.delegationPath = arg.slice('--delegation='.length);
        } else if (arg === '--delegation') {
            out.delegationPath = argv[++i] ?? null;
        } else if (arg.startsWith('--revocations=')) {
            out.revocationsPath = arg.slice('--revocations='.length);
        } else if (arg === '--revocations') {
            out.revocationsPath = argv[++i] ?? null;
        } else if (arg.startsWith('--request=')) {
            out.requestPath = arg.slice('--request='.length);
        } else if (arg === '--request') {
            out.requestPath = argv[++i] ?? null;
        } else if (arg.startsWith('--repo-state=')) {
            out.repoStatePath = arg.slice('--repo-state='.length);
        } else if (arg === '--repo-state') {
            out.repoStatePath = argv[++i] ?? null;
        } else if (arg.startsWith('--receipts=')) {
            out.receiptsPath = arg.slice('--receipts='.length);
        } else if (arg === '--receipts') {
            out.receiptsPath = argv[++i] ?? null;
        } else if (arg.startsWith('--gate-evidence=')) {
            out.gateEvidencePath = arg.slice('--gate-evidence='.length);
        } else if (arg === '--gate-evidence') {
            out.gateEvidencePath = argv[++i] ?? null;
        } else if (arg.startsWith('--bundle=')) {
            out.bundlePath = arg.slice('--bundle='.length);
        } else if (arg === '--bundle') {
            out.bundlePath = argv[++i] ?? null;
        } else if (arg.startsWith('--audit-dir=')) {
            out.auditDir = arg.slice('--audit-dir='.length);
        } else if (arg === '--audit-dir') {
            out.auditDir = argv[++i] ?? null;
        } else if (arg.startsWith('--base-ref=')) {
            out.baseRef = arg.slice('--base-ref='.length);
        } else if (arg === '--base-ref') {
            out.baseRef = argv[++i] ?? 'origin/main';
        } else if (arg.startsWith('--repo-root=')) {
            out.repoRoot = resolve(arg.slice('--repo-root='.length));
        } else if (arg === '--repo-root') {
            out.repoRoot = resolve(argv[++i] ?? ROOT);
        } else if (arg.startsWith('--now=')) {
            out.nowIso = arg.slice('--now='.length);
            out.nowExplicit = true;
        } else if (arg === '--now') {
            out.nowIso = argv[++i] ?? '';
            out.nowExplicit = true;
        } else if (arg === '--write-audit') {
            out.writeAudit = true;
        } else if (arg === '--validate-delegation') {
            out.validateDelegationOnly = true;
        } else if (arg === '--confirm-live-production') {
            out.confirmLiveProduction = true;
        } else {
            throw new Error(`CLI_UNKNOWN_ARGUMENT: ${arg}`);
        }
    }
    return out;
}

function readJsonFile(repoRoot, pathOrNull) {
    if (!pathOrNull) return null;
    const abs = resolve(repoRoot, pathOrNull);
    return JSON.parse(readFileSync(abs, 'utf8'));
}

export function executeCli(argv) {
    let parsed;
    try {
        parsed = parseCliArgs(argv);
    } catch (err) {
        return {
            exitCode: 1,
            output: {
                status: 'CLI_ERROR',
                decisionClass: DECISION_CLASS.HARD_BLOCK,
                error: err.message,
            },
        };
    }

    if (parsed.help) {
        return {
            exitCode: 0,
            output: {
                usage: 'node scripts/trust/autonomous-authority-cli.mjs [--mode=dry-run|check|plan|validate|execute|resume|audit] [--bundle=<json> | --delegation=<json> --revocations=<json> --request=<json> --receipts=<json> --gate-evidence=<json>] [--audit-dir=<rel>] [--base-ref=origin/main] [--now=<ISO-8601-UTC>] [--validate-delegation] [--write-audit] [--confirm-live-production]',
                supportedModes: [...SUPPORTED_MODES],
                defaultMode: 'dry-run',
                failClosed: true,
            },
        };
    }

    if (!SUPPORTED_MODES.includes(parsed.mode)) {
        return {
            exitCode: 1,
            output: {
                status: 'CLI_ERROR',
                decisionClass: DECISION_CLASS.HARD_BLOCK,
                error: `Unsupported mode: ${String(parsed.mode)} (must be one of ${SUPPORTED_MODES.join(', ')})`,
            },
        };
    }

    const repoRoot = parsed.repoRoot;
    const liveClockIso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

    try {
        // Standalone delegation validation (--validate-delegation or --mode=validate)
        if (parsed.validateDelegationOnly || parsed.mode === 'validate') {
            if (!parsed.delegationPath) {
                return {
                    exitCode: 1,
                    output: {
                        status: 'CLI_ERROR',
                        decisionClass: DECISION_CLASS.HARD_BLOCK,
                        error: '--validate-delegation / --mode=validate requires --delegation=<path>',
                    },
                };
            }
            const rawText = readFileSync(resolve(repoRoot, parsed.delegationPath), 'utf8');
            const validation = validateDelegationContract(rawText);
            const policyAudit = auditB3ResearchMergePolicy({ repoRoot, stage: 'ADOPTION_PR' });
            const trustedRepoState = deriveTrustedRepoState({
                repoRoot,
                baseRef: parsed.baseRef,
                delegationPath: parsed.delegationPath,
                stage: 'ADOPTION_PR',
            });
            return {
                exitCode: validation.valid ? 0 : 1,
                output: {
                    mode: parsed.mode,
                    validateDelegationOnly: parsed.validateDelegationOnly,
                    valid: validation.valid,
                    status: validation.status,
                    isProposed: validation.isProposed,
                    canAutoExecute: validation.canAutoExecute,
                    problems: validation.problems,
                    delegationPinnedOnTrustedBase: trustedRepoState.delegationPinnedOnTrustedBase,
                    trustedOwnerCommitCount: trustedRepoState.trustedOwnerCommitShas.length,
                    remoteRepositoryVerified: trustedRepoState.remoteRepositoryVerified,
                    canonicalRemoteUrlMatches: trustedRepoState.canonicalRemoteUrlMatches,
                    remoteIdentityStatus: trustedRepoState.remoteIdentityStatus,
                    policyAudit: {
                        riskTier: policyAudit.riskTier,
                        ownerEscalationRequired: policyAudit.ownerEscalationRequired,
                        discrepancies: policyAudit.discrepancies,
                        privilegedAutoMergePermitted: policyAudit.privilegedAutoMergePermitted,
                    },
                },
            };
        }

        // Production audit inspection (--mode=audit)
        if (parsed.mode === 'audit') {
            const delegation = readJsonFile(repoRoot, parsed.delegationPath);
            const auditDir = parsed.auditDir ?? delegation?.auditAndRollback?.appendOnlyAuditDir ?? null;
            const auditChain = auditDir
                ? verifyAppendOnlyAuditChain({
                    repoRoot,
                    auditDir,
                    expectedDelegationId: delegation?.delegationId ?? null,
                })
                : { valid: true, count: 0, headAuditDigest: '0'.repeat(64), completedStages: [], entries: [], problems: [] };
            const policyAudit = auditB3ResearchMergePolicy({ repoRoot, stage: 'ADOPTION_PR' });
            const trustedRepoState = deriveTrustedRepoState({
                repoRoot,
                baseRef: parsed.baseRef,
                delegationPath: parsed.delegationPath,
                expectedDelegationId: delegation?.delegationId ?? null,
                auditDir,
                stage: 'ADOPTION_PR',
            });
            const ok = auditChain.valid && trustedRepoState.remoteRepositoryVerified;
            return {
                exitCode: ok ? 0 : 1,
                output: {
                    mode: 'audit',
                    ok,
                    evaluatedAt: liveClockIso,
                    repository: trustedRepoState.repository,
                    remoteRepositoryVerified: trustedRepoState.remoteRepositoryVerified,
                    canonicalRemoteUrlMatches: trustedRepoState.canonicalRemoteUrlMatches,
                    remoteIdentityStatus: trustedRepoState.remoteIdentityStatus,
                    currentHeadSha: trustedRepoState.currentHeadSha,
                    currentMainSha: trustedRepoState.currentMainSha,
                    acceptedBaseSha: trustedRepoState.acceptedBaseSha,
                    acceptedBaseIsAncestorOfCurrentMain: trustedRepoState.acceptedBaseIsAncestorOfCurrentMain,
                    delegationPinnedOnTrustedBase: trustedRepoState.delegationPinnedOnTrustedBase,
                    trustedOwnerCommitShas: trustedRepoState.trustedOwnerCommitShas,
                    auditChain,
                    policyAudit: {
                        exists: policyAudit.exists,
                        policySha256: policyAudit.policySha256,
                        riskTier: policyAudit.riskTier,
                        ownerEscalationRequired: policyAudit.ownerEscalationRequired,
                        discrepancies: policyAudit.discrepancies,
                        missingProtectedPaths: policyAudit.missingProtectedPaths,
                        privilegedAutoMergePermitted: policyAudit.privilegedAutoMergePermitted,
                    },
                },
            };
        }

        // Production safe resume inspection (--mode=resume)
        if (parsed.mode === 'resume') {
            const delegation = readJsonFile(repoRoot, parsed.delegationPath);
            const auditDir = parsed.auditDir ?? delegation?.auditAndRollback?.appendOnlyAuditDir ?? null;
            if (!auditDir) {
                return {
                    exitCode: 1,
                    output: {
                        mode: 'resume',
                        status: 'AUDIT_DIR_MISSING',
                        decisionClass: DECISION_CLASS.HARD_BLOCK,
                        error: '--mode=resume requires --audit-dir=<rel> or --delegation=<path> with appendOnlyAuditDir',
                    },
                };
            }
            const auditChain = verifyAppendOnlyAuditChain({
                repoRoot,
                auditDir,
                expectedDelegationId: delegation?.delegationId ?? null,
            });
            const nextStage = STAGES.find((s) => !auditChain.completedStages.includes(s)) ?? null;
            return {
                exitCode: auditChain.valid ? 0 : 1,
                output: {
                    mode: 'resume',
                    valid: auditChain.valid,
                    evaluatedAt: liveClockIso,
                    auditDir,
                    completedStages: auditChain.completedStages,
                    nextPendingStage: nextStage,
                    allStagesComplete: nextStage === null,
                    headAuditDigest: auditChain.headAuditDigest,
                    problems: auditChain.problems,
                },
            };
        }

        // Fail-closed guards for --mode=execute before loading any mutable inputs
        if (parsed.mode === 'execute') {
            if (!parsed.confirmLiveProduction) {
                return {
                    exitCode: 1,
                    output: {
                        mode: 'execute',
                        status: 'LIVE_PRODUCTION_CONFIRMATION_REQUIRED',
                        decisionClass: DECISION_CLASS.HARD_BLOCK,
                        productionAuthorityGranted: false,
                        error: '--mode=execute requires explicit --confirm-live-production flag; refusing accidental live execution',
                    },
                };
            }
            if (parsed.nowExplicit) {
                return {
                    exitCode: 1,
                    output: {
                        mode: 'execute',
                        status: 'CLOCK_OVERRIDE_FORBIDDEN_IN_LIVE_EXECUTE',
                        decisionClass: DECISION_CLASS.HARD_BLOCK,
                        productionAuthorityGranted: false,
                        error: 'Live production execute forbids --now clock overrides; live UTC system clock is mandatory',
                    },
                };
            }
        }

        let bundle = null;
        if (parsed.bundlePath) {
            bundle = readJsonFile(repoRoot, parsed.bundlePath);
        }

        const delegation = bundle?.delegation ?? readJsonFile(repoRoot, parsed.delegationPath);
        let revocations = bundle?.revocations ?? readJsonFile(repoRoot, parsed.revocationsPath);
        if (!revocations) {
            const relRevPath = delegation?.validity?.revocationRegistryPath;
            if (typeof relRevPath !== 'string' || !relRevPath.trim() || relRevPath.includes('..') || relRevPath.startsWith('/')) {
                return {
                    exitCode: 1,
                    output: {
                        status: 'REVOCATION_REGISTRY_MISSING',
                        decisionClass: DECISION_CLASS.HARD_BLOCK,
                        error: 'REVOCATION_REGISTRY_MISSING: No --revocations supplied and delegation.validity.revocationRegistryPath is missing or invalid',
                    },
                };
            }
            const absRevPath = resolve(repoRoot, relRevPath);
            const relCheck = relative(repoRoot, absRevPath).replace(/\\/g, '/');
            if (relCheck.startsWith('..') || !existsSync(absRevPath)) {
                return {
                    exitCode: 1,
                    output: {
                        status: 'REVOCATION_REGISTRY_MISSING',
                        decisionClass: DECISION_CLASS.HARD_BLOCK,
                        error: `REVOCATION_REGISTRY_MISSING: Revocation registry file not found at ${relRevPath}`,
                    },
                };
            }
            revocations = JSON.parse(readFileSync(absRevPath, 'utf8'));
        }
        const actionRequest = bundle?.actionRequest ?? readJsonFile(repoRoot, parsed.requestPath);
        const receipts = bundle?.receipts ?? readJsonFile(repoRoot, parsed.receiptsPath);
        const gateEvidence = bundle?.gateEvidence ?? readJsonFile(repoRoot, parsed.gateEvidencePath) ?? {};

        // Live production execute path (--mode=execute)
        if (parsed.mode === 'execute') {
            if (bundle?.nowIso) {
                return {
                    exitCode: 1,
                    output: {
                        mode: 'execute',
                        status: 'CLOCK_OVERRIDE_FORBIDDEN_IN_LIVE_EXECUTE',
                        decisionClass: DECISION_CLASS.HARD_BLOCK,
                        productionAuthorityGranted: false,
                        error: 'Live production execute forbids bundle.nowIso clock overrides; live UTC system clock is mandatory',
                    },
                };
            }
            const adapters = getCanonicalProductionAdapters();
            const result = executeAuthenticatedStage({
                repoRoot,
                baseRef: parsed.baseRef,
                delegation,
                revocations,
                actionRequest,
                receipts,
                gateEvidence,
                nowIso: liveClockIso,
                mode: 'execute',
                executionMode: EXECUTION_MODES.LIVE_PRODUCTION,
                delegationPath: parsed.delegationPath,
                stageMaterializer: adapters.stageMaterializer,
                prAdapter: adapters.prAdapter,
                mergeAdapter: adapters.mergeAdapter,
                writeAudit: parsed.writeAudit,
                auditDirOverride: parsed.auditDir,
            });
            return {
                exitCode: result.exitCode,
                output: result,
            };
        }

        // Non-executing modes (dry-run, check, plan):
        // If caller explicitly supplied repoState (e.g. fixture bundle), run deterministic evaluator;
        // otherwise route through live Git-derived executeAuthenticatedStage in non-mutating mode.
        const explicitRepoState = bundle?.repoState ?? readJsonFile(repoRoot, parsed.repoStatePath);
        const nowIso = bundle?.nowIso ?? (parsed.nowExplicit ? parsed.nowIso : liveClockIso);

        if (explicitRepoState) {
            const result = runStagedAutonomousExecutor({
                delegation,
                revocations,
                actionRequest,
                repoState: explicitRepoState,
                receipts,
                nowIso,
                mode: parsed.mode,
                writeAudit: parsed.writeAudit,
                repoRoot,
            });
            return {
                exitCode: result.exitCode,
                output: result,
            };
        }

        const result = executeAuthenticatedStage({
            repoRoot,
            baseRef: parsed.baseRef,
            delegation,
            revocations,
            actionRequest,
            receipts,
            gateEvidence,
            nowIso,
            mode: parsed.mode,
            executionMode: EXECUTION_MODES.LIVE_PRODUCTION,
            delegationPath: parsed.delegationPath,
            writeAudit: parsed.writeAudit,
            auditDirOverride: parsed.auditDir,
        });

        return {
            exitCode: result.exitCode,
            output: result,
        };
    } catch (err) {
        return {
            exitCode: 1,
            output: {
                status: 'CLI_ERROR',
                decisionClass: DECISION_CLASS.HARD_BLOCK,
                error: err.message,
            },
        };
    }
}

if (isMain()) {
    const { exitCode, output } = executeCli(process.argv.slice(2));
    process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
    process.exit(exitCode);
}
