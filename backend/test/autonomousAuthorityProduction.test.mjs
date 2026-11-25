/**
 * backend/test/autonomousAuthorityProduction.test.mjs
 *
 * Wave 18 Workstreams A & B — Production Execution Adapters, Risk-Sensitive B3 Governance
 * Compatibility & Adversarial Verification Suite.
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
    AUTONOMOUS_AUDIT_RECEIPT_SCHEMA,
    CANONICAL_OWNER_HANDLE,
    CANONICAL_PRIVILEGED_PROTECTED_PATHS,
    CANONICAL_REPOSITORY,
    CONTRACTS,
    DECISION_CLASS,
    EDITORIAL_REVIEW_RECEIPT_SCHEMA,
    EXECUTION_MODES,
    INDEPENDENT_VERIFIER_RECEIPT_SCHEMA,
    OWNER_DELEGATION_SCHEMA,
    OWNER_REVOCATION_SCHEMA,
    RISK_TIERS,
    STAGES,
    V2_GENESIS_SHA256,
    auditB3ResearchMergePolicy,
    canonicalDigest,
    deriveTrustedRepoState,
    discoverEligibleCandidatesFromArtifacts,
    executeAuthenticatedStage,
    revalidateLiveHeadBeforeExecution,
    validateEditorialReceipt,
    validateVerifierReceipt,
    verifyAppendOnlyAuditChain,
} from '../src/knowledge/semantics/autonomousAuthority/index.js';

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), '../..');

function makeTempGitRepo(prefix = 'b3-auth-prod-') {
    const dir = fs.mkdtempSync(path.join(tmpdir(), prefix));
    execFileSync('git', ['init', '-b', 'main'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.email', 'test@example.invalid'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.name', 'Test Harness'], { cwd: dir, stdio: 'ignore' });
    fs.writeFileSync(path.join(dir, 'README.md'), '# isolated synthetic test repo\n', 'utf8');
    execFileSync('git', ['add', 'README.md'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'init'], { cwd: dir, stdio: 'ignore' });
    const headSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: dir, encoding: 'utf8' }).trim();
    return { dir, headSha };
}

function makeSyntheticFixture(headSha) {
    const ownerCommit = 'a'.repeat(40);
    const acceptedBase = headSha;
    const currentMain = headSha;
    const contractId = 'MDC-SUPBR/1';
    const contractSpec = CONTRACTS.find((c) => c.id === contractId);
    const proposedPath = path.join(
        REPO_ROOT,
        'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json'
    );
    const baseProposed = JSON.parse(fs.readFileSync(proposedPath, 'utf8'));

    const delegation = {
        ...baseProposed,
        delegationId: 'OD-DEL-SYNTH-TEST-01',
        status: 'ACTIVE',
        owner: {
            ...baseProposed.owner,
            authorizationChannel: 'COMMITTED_OWNER_DECISION_RECORD',
            authorizationRef: 'docs/planning/adoption/v2/OD-DEL-SYNTH-TEST-01.decision.md',
            recordedCommitSha: ownerCommit,
        },
        allowedContractIds: [contractId],
        allowedDecisionKeys: [`${contractId}#SUP-BR`],
        reviewedConstraints: {
            baseMainSha: acceptedBase,
            contractDigests: { [contractId]: contractSpec.docSha256 },
            specDigests: { [contractId]: contractSpec.spec.sha256 },
            reviewedCommits: { [contractId]: headSha },
        },
        auditAndRollback: {
            ...baseProposed.auditAndRollback,
            appendOnlyAuditDir: 'docs/engineering/authority-audit-test',
        },
    };

    const revocations = {
        schema: OWNER_REVOCATION_SCHEMA,
        revokedDelegationIds: [],
    };

    const delDigest = canonicalDigest(delegation);
    const repoState = {
        repository: CANONICAL_REPOSITORY,
        delegationPinnedOnTrustedBase: true,
        pinnedDelegationDigests: { [delegation.delegationId]: delDigest },
        trustedOwnerCommitShas: [ownerCommit],
        acceptedBaseSha: acceptedBase,
        currentMainSha: currentMain,
        currentHeadSha: headSha,
        acceptedBaseIsAncestorOfCurrentMain: true,
        v2GenesisSha256: V2_GENESIS_SHA256,
        observedContractDigests: { [contractId]: contractSpec.docSha256 },
        observedSpecDigests: { [contractId]: contractSpec.spec.sha256 },
        observedReviewedCommits: { [contractId]: headSha },
        reviewedCommitsVerifiedOnBase: true,
        registeredVerifiers: ['verifier-agent-1'],
        registeredEditorialReviewers: ['gemini-4-carbon-high'],
        gates: {
            strictLiveGates: true,
            testsPassed: true,
            releaseBuildCheckPassed: true,
            privacyPassed: true,
            trustRootsPassed: true,
            docLinksPassed: true,
            mergePolicyCompliant: true,
            autoMergeEnabled: true,
            ordinaryAutoMergeOnly: true,
            protectedPathsExcludedFromAutoMerge: true,
            prAutoMergeEnabled: false,
            rightsGateCleared: true,
            expertVerified: true,
        },
    };

    const makeReceipts = (stage, unitDigests = ['c'.repeat(64)]) => {
        const branch = `anti1/authority-${stage.toLowerCase()}`;
        const verifierBase = {
            schema: INDEPENDENT_VERIFIER_RECEIPT_SCHEMA,
            verifierId: 'verifier-agent-1',
            proposerId: 'anti1-agent',
            verdict: 'PASS',
            verifiedHeadSha: headSha,
            verifiedBaseSha: currentMain,
            branch,
            stage,
            evaluatedAt: '2026-11-25T01:00:00Z',
        };
        const verifierReceipt = { ...verifierBase, receiptDigest: canonicalDigest(verifierBase) };

        const editorialBase = {
            schema: EDITORIAL_REVIEW_RECEIPT_SCHEMA,
            reviewerId: 'gemini-4-carbon-high',
            profileId: 'carbon-high-editorial',
            decision: 'APPROVE',
            verifiedHeadSha: headSha,
            unitDigests,
            reviewedUnitDigests: unitDigests,
            evaluatedAt: '2026-11-25T01:05:00Z',
        };
        const editorialReceipt = { ...editorialBase, receiptDigest: canonicalDigest(editorialBase) };

        return { independentVerifier: verifierReceipt, editorialReview: editorialReceipt };
    };

    return { delegation, revocations, repoState, makeReceipts };
}

describe('Wave 18 Workstreams A & B — Autonomous Authority Production Adapters & Governance', () => {
    it('1. Workstream B: audits live .b3/research-policy.json without mutating it and detects all 3 governance discrepancies', () => {
        const audit = auditB3ResearchMergePolicy({
            repoRoot: REPO_ROOT,
            stage: 'ADOPTION_PR',
            changedPaths: ['docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json'],
        });
        assert.equal(audit.exists, true);
        assert.equal(audit.riskTier, RISK_TIERS.PRIVILEGED_AUTHORITY);
        assert.equal(audit.privilegedAutoMergePermitted, false);
        assert.equal(audit.ownerEscalationRequired, true);
        assert.ok(audit.discrepancies.includes('AUTO_MERGE_AUTHORIZED_WITH_REQUIRE_CI_FALSE'));
        assert.ok(audit.discrepancies.includes('AUTO_MERGE_AUTHORIZED_WITH_REQUIRE_REVIEW_FALSE'));
        assert.ok(audit.missingProtectedPaths.length > 0);
        assert.equal(CANONICAL_PRIVILEGED_PROTECTED_PATHS.length, 11);

        // Ordinary unprotected engineering PR is cleanly separated
        const ordinaryAudit = auditB3ResearchMergePolicy({
            repoRoot: REPO_ROOT,
            changedPaths: ['backend/test/someOrdinary.test.mjs'],
        });
        assert.equal(ordinaryAudit.riskTier, RISK_TIERS.ORDINARY_ENGINEERING);
        assert.equal(ordinaryAudit.ordinaryAutoMergePermitted, true);
        assert.equal(ordinaryAudit.privilegedAutoMergePermitted, false);
    });

    it('2. Workstream A (Live Production): fails closed against live repo with OD-DEL-TIER1-01 (PROPOSED_NOT_OWNER_APPROVED) and ignores caller repoState', () => {
        const delPath = 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json';
        const delegation = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, delPath), 'utf8'));
        const trustedState = deriveTrustedRepoState({
            repoRoot: REPO_ROOT,
            delegationPath: delPath,
            stage: 'ADOPTION_PR',
        });
        assert.equal(trustedState.derivedIndependentlyFromGit, true);
        assert.equal(trustedState.delegationPinnedOnTrustedBase, false);

        const res = executeAuthenticatedStage({
            repoRoot: REPO_ROOT,
            delegation,
            delegationPath: delPath,
            revocations: { schema: OWNER_REVOCATION_SCHEMA, repository: CANONICAL_REPOSITORY, updatedAt: '2026-11-25T00:00:00Z', revocations: [] },
            actionRequest: {
                stage: 'ADOPTION_PR',
                proposerId: 'anti1-agent',
                targetHeadSha: trustedState.currentHeadSha,
                contractIds: ['MDC-SUPBR/1'],
                decisionKeys: ['MDC-SUPBR/1#SUP-BR'],
            },
            receipts: {},
            nowIso: '2026-11-25T06:00:00Z',
            mode: 'execute',
            executionMode: EXECUTION_MODES.LIVE_PRODUCTION,
            writeAudit: false,
        });
        assert.equal(res.ok, false);
        assert.equal(res.executed, false);
        assert.equal(res.productionAuthorityGranted, false);
        assert.equal(res.decisionClass, DECISION_CLASS.HARD_BLOCK);
    });

    it('3. Workstream A (Candidate Discovery): consumes Anti 2 Evidence-Readiness Contract & 241 ledger, yielding 24 pure-J2 cells and excluding Batch K1 / NAJ', async () => {
        const delPath = path.join(REPO_ROOT, 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json');
        const delegation = JSON.parse(fs.readFileSync(delPath, 'utf8'));
        const discovery = await discoverEligibleCandidatesFromArtifacts({ repoRoot: REPO_ROOT, delegation });
        assert.equal(discovery.totalScanned, 241);
        assert.equal(discovery.eligibleCount, 24);
        assert.equal(discovery.withinDelegationMaxCells, true);
        assert.equal(discovery.impersonationRejections.length, 0);
        assert.ok(discovery.excludedCount >= 90);
    });

    it('4. Workstream A (End-to-End 6-Stage Isolated Synthetic Execution + Safe Interrupted Resume + Chained Audit Log)', () => {
        const { dir, headSha } = makeTempGitRepo();
        try {
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
            const stageWriteTargets = {
                ADOPTION_PR: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json',
                REVIEWED_MERGE: null,
                RUNTIME_BASE_MOVE: 'backend/src/knowledge/v3Release/v3Runtime.js',
                WITHHELD_REGISTRATION: 'backend/src/knowledge/v3Release/v3Inputs.js',
                EDITORIAL_REVIEW: 'docs/knowledge/releases/v3/ai-reviews/synth-review.json',
                PUBLIC_RELEASE: 'backend/src/knowledge/v3Release/v3-release.v1.json',
            };

            const prCalls = [];
            const completed = [];

            // Execute first 3 stages, then simulate interruption and resume stages 4..6 from on-disk audit chain!
            for (let i = 0; i < STAGES.length; i++) {
                const stage = STAGES[i];
                const targetPath = stageWriteTargets[stage];
                const unitDigests = ['c'.repeat(64)];
                const receipts = makeReceipts(stage, unitDigests);

                const res = executeAuthenticatedStage({
                    repoRoot: dir,
                    delegation,
                    revocations,
                    actionRequest: {
                        stage,
                        proposerId: 'anti1-agent',
                        targetHeadSha: headSha,
                        branch: `anti1/authority-${stage.toLowerCase()}`,
                        branchName: `anti1/authority-${stage.toLowerCase()}`,
                        contractIds: ['MDC-SUPBR/1'],
                        decisionKeys: ['MDC-SUPBR/1#SUP-BR'],
                        unitDigests,
                        targetPaths: targetPath ? [targetPath] : [],
                        cellsCount: 1,
                        unitsCount: 1,
                        prsCreatedInRun: i,
                    },
                    receipts,
                    nowIso: `2026-11-25T02:0${i}:00Z`,
                    mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED,
                    writeAudit: true,
                    syntheticTestHarness: {
                        label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION',
                        repoState: {
                            ...repoState,
                            // Resume test: on stage >= 3, omit completedStages so executor reconstructs from on-disk audit chain!
                            completedStages: i < 3 ? [...completed] : undefined,
                            adoptionPrMergedToMain: i >= 2,
                            editorialReviewApproved: i >= 5,
                        },
                    },
                    stageMaterializer: targetPath
                        ? ({ stage: s, authorizationMode }) => [{
                            path: targetPath,
                            content: JSON.stringify({ stage: s, authorizationMode, productionAuthorityGranted: false }, null, 2) + '\n',
                        }]
                        : null,
                    prAdapter: (prArgs) => {
                        assert.equal(prArgs.enableAutoMerge, false);
                        assert.equal(prArgs.authorizationMode, 'TEST_ONLY_SYNTHETIC_AUTHORIZATION');
                        prCalls.push(prArgs.stage);
                        return { created: true, stage: prArgs.stage, enableAutoMerge: false };
                    },
                });

                assert.equal(res.ok, true, `Stage ${stage} failed: ${JSON.stringify(res.reasons)}`);
                assert.equal(res.executed, true);
                assert.equal(res.authorizationMode, 'TEST_ONLY_SYNTHETIC_AUTHORIZATION');
                assert.equal(res.productionAuthorityGranted, false);
                assert.equal(res.headRevalidation.valid, true);
                completed.push(stage);
            }

            assert.deepEqual(prCalls, STAGES);
            const chain = verifyAppendOnlyAuditChain({
                repoRoot: dir,
                auditDir: delegation.auditAndRollback.appendOnlyAuditDir,
            });
            assert.equal(chain.valid, true);
            assert.equal(chain.count, 6);
            assert.deepEqual(chain.completedStages, STAGES);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    it('5. Adversarial Security Controls: synthetic auth in live mode, TOCTOU HEAD drift, tampered audit chain, forbidden materialization path, missing strict gates, and forged receipts', () => {
        const { dir, headSha } = makeTempGitRepo('b3-auth-adv-');
        try {
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);

            // (a) Synthetic harness passed to LIVE_PRODUCTION -> HARD_BLOCK
            const synthInLive = executeAuthenticatedStage({
                repoRoot: REPO_ROOT,
                delegation,
                revocations,
                actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha },
                receipts: makeReceipts('ADOPTION_PR'),
                nowIso: '2026-11-25T03:00:00Z',
                mode: 'execute',
                executionMode: EXECUTION_MODES.LIVE_PRODUCTION,
                syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
            });
            assert.equal(synthInLive.decisionClass, DECISION_CLASS.HARD_BLOCK);
            assert.equal(synthInLive.reasons[0].code, 'SYNTHETIC_AUTH_FORBIDDEN_IN_LIVE_PRODUCTION');

            // (b) Synthetic isolated mode refuses real workspace
            assert.throws(
                () => executeAuthenticatedStage({
                    repoRoot: REPO_ROOT,
                    delegation,
                    revocations,
                    actionRequest: { stage: 'ADOPTION_PR' },
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                }),
                /SYNTHETIC_TEST_MUST_USE_ISOLATED_TMP_WORKSPACE/
            );

            // (c) Forged verifier receipt (self-verification & tampered digest)
            const badVerifier = validateVerifierReceipt(
                { schema: INDEPENDENT_VERIFIER_RECEIPT_SCHEMA, verifierId: 'anti1-agent', verdict: 'PASS', verifiedHeadSha: headSha, receiptDigest: '0'.repeat(64) },
                { proposerId: 'anti1-agent', expectedHeadSha: headSha }
            );
            assert.equal(badVerifier.valid, false);
            assert.ok(badVerifier.problems.includes('CIRCULAR_SELF_VERIFICATION'));
            assert.ok(badVerifier.problems.includes('RECEIPT_DIGEST_TAMPERED'));

            // (d) Forged editorial receipt (same as verifier & wrong unit digest)
            const badEditorial = validateEditorialReceipt(
                { schema: EDITORIAL_REVIEW_RECEIPT_SCHEMA, reviewerId: 'verifier-agent-1', verdict: 'APPROVED', unitDigests: { 'P2:da_la:menh:1': 'f'.repeat(64) } },
                { proposerId: 'anti1-agent', verifierId: 'verifier-agent-1', expectedUnitDigests: { 'P2:da_la:menh:1': 'c'.repeat(64) } }
            );
            assert.equal(badEditorial.valid, false);
            assert.ok(badEditorial.problems.includes('EDITORIAL_REVIEWER_SAME_AS_VERIFIER'));
            assert.ok(badEditorial.problems.includes('UNIT_DIGEST_MISMATCH:P2:da_la:menh:1'));

            // (e) Missing mandatory gate value in strictLiveGates mode -> HARD_BLOCK (not treated as success!)
            const missingGateRes = executeAuthenticatedStage({
                repoRoot: dir,
                delegation,
                revocations,
                actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha, contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                receipts: makeReceipts('ADOPTION_PR'),
                nowIso: '2026-11-25T03:00:00Z',
                mode: 'check',
                executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED,
                syntheticTestHarness: {
                    label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION',
                    repoState: {
                        ...repoState,
                        gates: { ...repoState.gates, testsPassed: undefined },
                    },
                },
            });
            assert.equal(missingGateRes.decisionClass, DECISION_CLASS.HARD_BLOCK);

            // (f) Forbidden path materialization (trying to write to backend/src/routes/starRoutes.js or path traversal)
            assert.throws(
                () => executeAuthenticatedStage({
                    repoRoot: dir,
                    delegation,
                    revocations,
                    actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha, branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                    receipts: makeReceipts('ADOPTION_PR'),
                    nowIso: '2026-11-25T03:01:00Z',
                    mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                    stageMaterializer: () => [{ path: 'backend/src/routes/starRoutes.js', content: '// pwn\n' }],
                }),
                /MATERIALIZE_FORBIDDEN_PATH/
            );

            // (g) TOCTOU live HEAD drift detection
            fs.writeFileSync(path.join(dir, 'drift.txt'), 'drift\n', 'utf8');
            execFileSync('git', ['add', 'drift.txt'], { cwd: dir, stdio: 'ignore' });
            execFileSync('git', ['commit', '-m', 'drift'], { cwd: dir, stdio: 'ignore' });
            assert.throws(
                () => revalidateLiveHeadBeforeExecution({ repoRoot: dir, expectedHeadSha: headSha }),
                /TOCTOU_HEAD_DRIFT/
            );

            // (h) Audit-log tampering detection
            const auditDirAbs = path.join(dir, delegation.auditAndRollback.appendOnlyAuditDir);
            fs.mkdirSync(auditDirAbs, { recursive: true });
            fs.writeFileSync(
                path.join(auditDirAbs, 'ADOPTION_PR-tampered.audit.v1.json'),
                JSON.stringify({ schema: AUTONOMOUS_AUDIT_RECEIPT_SCHEMA, stage: 'ADOPTION_PR', previousAuditDigest: '0'.repeat(64), receiptDigest: 'f'.repeat(64) }),
                'utf8'
            );
            const tamperedChain = verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir });
            assert.equal(tamperedChain.valid, false);
            assert.ok(tamperedChain.problems.some((p) => p.startsWith('AUDIT_DIGEST_TAMPERED')));
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});
