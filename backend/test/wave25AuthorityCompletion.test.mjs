/**
 * backend/test/wave25AuthorityCompletion.test.mjs
 *
 * Wave 25 Lane 5 (Workstream F: F01–F06 / AUTH-01..06) — Autonomous Authority
 * Technical Completion & Adversarial Regression Suite.
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import * as authorityApi from '../src/knowledge/semantics/autonomousAuthority/index.js';
import {
    AUTONOMOUS_AUDIT_RECEIPT_SCHEMA,
    CANONICAL_PRIVILEGED_PROTECTED_PATHS,
    CANONICAL_REPOSITORY,
    CONTRACTS,
    DECISION_CLASS,
    EDITORIAL_REVIEW_RECEIPT_SCHEMA,
    EXECUTION_MODES,
    INDEPENDENT_VERIFIER_RECEIPT_SCHEMA,
    OWNER_REVOCATION_SCHEMA,
    RISK_TIERS,
    STAGES,
    V2_GENESIS_SHA256,
    auditB3ResearchMergePolicy,
    buildAppendOnlyAuditArtifact,
    canonicalDigest,
    deriveTrustedRepoState,
    executeAuthenticatedStage,
    getCanonicalProductionAdapters,
    isCanonicalProductionAdapter,
    matchesPathRule,
    validateEditorialReceipt,
    validateVerifierReceipt,
    verifyAppendOnlyAuditChain,
    verifyGitHubMergePostcondition,
    verifyGitHubPrPostcondition,
} from '../src/knowledge/semantics/autonomousAuthority/index.js';
import { verifyAuditReceiptBytes } from '../src/knowledge/semantics/autonomousAuthority/auditChain.js';
import { executeCli } from '../../scripts/trust/autonomous-authority-cli.mjs';

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), '../..');

function makeTempGitRepo(prefix = 'b3-w25-auth-') {
    const dir = fs.mkdtempSync(path.join(tmpdir(), prefix));
    execFileSync('git', ['init', '-b', 'main'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.email', 'test@example.invalid'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.name', 'Wave25 Harness'], { cwd: dir, stdio: 'ignore' });
    fs.writeFileSync(path.join(dir, 'README.md'), '# isolated temp workspace\n', 'utf8');
    execFileSync('git', ['add', 'README.md'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'init'], { cwd: dir, stdio: 'ignore' });
    const headSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: dir, encoding: 'utf8' }).trim();
    return { dir, headSha };
}

function makeSyntheticFixture(headSha) {
    const ownerCommit = 'a'.repeat(40);
    const contractId = 'MDC-SUPBR/1';
    const contractSpec = CONTRACTS.find((c) => c.id === contractId);
    const proposedPath = path.join(
        REPO_ROOT,
        'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json'
    );
    const baseProposed = JSON.parse(fs.readFileSync(proposedPath, 'utf8'));

    const delegation = {
        ...baseProposed,
        delegationId: 'OD-DEL-W25-SYNTH-01',
        status: 'ACTIVE',
        owner: {
            ...baseProposed.owner,
            authorizationChannel: 'COMMITTED_OWNER_DECISION_RECORD',
            authorizationRef: 'docs/planning/adoption/v2/OD-DEL-W25-SYNTH-01.decision.md',
            recordedCommitSha: ownerCommit,
        },
        allowedContractIds: [contractId],
        allowedDecisionKeys: [`${contractId}#SUP-BR`],
        reviewedConstraints: {
            baseMainSha: headSha,
            contractDigests: { [contractId]: contractSpec.docSha256 },
            specDigests: { [contractId]: contractSpec.spec.sha256 },
            reviewedCommits: { [contractId]: headSha },
        },
        auditAndRollback: {
            ...baseProposed.auditAndRollback,
            appendOnlyAuditDir: 'docs/engineering/authority-audit-w25',
        },
    };

    const revocations = {
        schema: OWNER_REVOCATION_SCHEMA,
        revokedDelegationIds: [],
    };

    const repoState = {
        repository: CANONICAL_REPOSITORY,
        delegationPinnedOnTrustedBase: true,
        pinnedDelegationDigests: { [delegation.delegationId]: canonicalDigest(delegation) },
        trustedOwnerCommitShas: [ownerCommit],
        acceptedBaseSha: headSha,
        currentMainSha: headSha,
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
            verifiedBaseSha: headSha,
            branch,
            stage,
            evaluatedAt: '2026-11-28T01:00:00Z',
        };
        const editorialBase = {
            schema: EDITORIAL_REVIEW_RECEIPT_SCHEMA,
            reviewerId: 'gemini-4-carbon-high',
            profileId: 'carbon-high-editorial',
            decision: 'APPROVE',
            verifiedHeadSha: headSha,
            unitDigests,
            reviewedUnitDigests: unitDigests,
            evaluatedAt: '2026-11-28T01:05:00Z',
        };
        return {
            independentVerifier: { ...verifierBase, receiptDigest: canonicalDigest(verifierBase) },
            editorialReview: { ...editorialBase, receiptDigest: canonicalDigest(editorialBase) },
        };
    };

    return { delegation, revocations, repoState, makeReceipts };
}

describe('Wave 25 Workstream F (AUTH-01..06) — Authority Technical Completion', () => {
    it('AUTH-01 & AUTH-02: keeps remote identity, Owner commits, and issuer registries unverified fail-closed on live/temp repos', () => {
        const { dir, headSha } = makeTempGitRepo('b3-w25-auth01-');
        try {
            execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/hptbee/b3_tuvi.git'], { cwd: dir, stdio: 'ignore' });
            const canonicalUrlOnly = deriveTrustedRepoState({ repoRoot: dir, baseRef: 'main' });
            assert.equal(canonicalUrlOnly.canonicalRemoteUrlMatches, true);
            assert.equal(canonicalUrlOnly.remoteRepositoryVerified, false);
            assert.equal(canonicalUrlOnly.remoteIdentityStatus, 'UNVERIFIED');
            assert.equal(canonicalUrlOnly.repository, 'UNTRUSTED_REMOTE_REPOSITORY');
            assert.equal(canonicalUrlOnly.delegationPinnedOnTrustedBase, false);
            assert.deepEqual(canonicalUrlOnly.trustedOwnerCommitShas, []);
            assert.deepEqual(canonicalUrlOnly.registeredVerifiers, []);
            assert.deepEqual(canonicalUrlOnly.registeredEditorialReviewers, []);
            assert.equal(canonicalUrlOnly.ownerAuthorizationEvidenceStatus, 'UNVERIFIED');
            assert.equal(canonicalUrlOnly.issuerProvenanceStatus, 'UNVERIFIED');

            execFileSync('git', ['remote', 'set-url', 'origin', 'https://github.com/hptbee/b3_tuvi.evil.git'], { cwd: dir, stdio: 'ignore' });
            const spoofed = deriveTrustedRepoState({ repoRoot: dir, baseRef: 'main' });
            assert.equal(spoofed.canonicalRemoteUrlMatches, false);
            assert.equal(spoofed.remoteRepositoryVerified, false);

            const vBase = {
                schema: INDEPENDENT_VERIFIER_RECEIPT_SCHEMA,
                verifierId: 'verifier-agent-1',
                verdict: 'PASS',
                verifiedHeadSha: headSha,
                repository: CANONICAL_REPOSITORY,
                verificationScope: 'ADOPTION_PR:MDC-SUPBR/1',
            };
            const strictV = validateVerifierReceipt(
                { ...vBase, receiptDigest: canonicalDigest(vBase) },
                { strictIssuerRegistry: true, expectedHeadSha: headSha, registeredVerifiers: ['verifier-agent-1'] }
            );
            assert.equal(strictV.valid, false);
            assert.ok(strictV.problems.includes('ISSUER_PROVENANCE_UNVERIFIED'));

            const eBase = {
                schema: EDITORIAL_REVIEW_RECEIPT_SCHEMA,
                reviewerId: 'gemini-4-carbon-high',
                decision: 'APPROVE',
                repository: CANONICAL_REPOSITORY,
                reviewedUnitDigests: ['c'.repeat(64)],
            };
            const strictE = validateEditorialReceipt(
                { ...eBase, receiptDigest: canonicalDigest(eBase) },
                { strictIssuerRegistry: true, registeredEditorialReviewers: ['gemini-4-carbon-high'], expectedUnitDigests: ['c'.repeat(64)] }
            );
            assert.equal(strictE.valid, false);
            assert.ok(strictE.problems.includes('ISSUER_PROVENANCE_UNVERIFIED'));
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    it('AUTH-03: enforces LIVE_PRODUCTION unavailable fail-closed plus bounded, traversal-free, tamper-checked materialization', () => {
        assert.equal('createCanonicalProductionAdapter' in authorityApi, false);
        const builtIns = getCanonicalProductionAdapters();
        assert.equal(Object.isFrozen(builtIns), true);
        assert.equal(isCanonicalProductionAdapter(builtIns.stageMaterializer), true);

        const { dir, headSha } = makeTempGitRepo('b3-w25-auth03-');
        try {
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
            let liveCalls = 0;
            const liveBlocked = executeAuthenticatedStage({
                repoRoot: dir,
                delegation,
                revocations,
                actionRequest: {
                    stage: 'ADOPTION_PR',
                    proposerId: 'anti1-agent',
                    targetHeadSha: headSha,
                    branch: 'anti1/authority-adoption_pr',
                    contractIds: ['MDC-SUPBR/1'],
                    decisionKeys: ['MDC-SUPBR/1#SUP-BR'],
                    proposedWrites: [{ path: 'docs/planning/adoption/v2/evil.json', content: '{}' }],
                },
                receipts: makeReceipts('ADOPTION_PR'),
                nowIso: '2026-11-28T02:00:00Z',
                mode: 'execute',
                executionMode: EXECUTION_MODES.LIVE_PRODUCTION,
                stageMaterializer: () => { liveCalls += 1; return []; },
                prAdapter: () => { liveCalls += 1; },
                mergeAdapter: () => { liveCalls += 1; },
            });
            assert.equal(liveCalls, 0);
            assert.equal(liveBlocked.executed, false);
            assert.equal(liveBlocked.decisionClass, DECISION_CLASS.HARD_BLOCK);
            assert.equal(liveBlocked.reasons[0].code, 'LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE');

            const runSynth = (stage, writes, {
                completedStages = STAGES.slice(0, Math.max(0, STAGES.indexOf(stage))),
                stageMaterializer = ({ actionRequest: req }) => req.proposedWrites,
                prAdapter = () => ({ created: true, enableAutoMerge: false, prNumber: 77, headSha, stage }),
                mergeAdapter = () => ({ merged: true, mergeCommitSha: headSha, headSha }),
            } = {}) =>
                executeAuthenticatedStage({
                    repoRoot: dir,
                    delegation,
                    revocations,
                    actionRequest: {
                        stage,
                        proposerId: 'anti1-agent',
                        targetHeadSha: headSha,
                        branch: `anti1/authority-${stage.toLowerCase()}`,
                        contractIds: ['MDC-SUPBR/1'],
                        decisionKeys: ['MDC-SUPBR/1#SUP-BR'],
                        unitDigests: ['c'.repeat(64)],
                        ...(writes !== undefined ? { proposedWrites: writes } : {}),
                    },
                    receipts: makeReceipts(stage),
                    nowIso: '2026-11-28T02:01:00Z',
                    mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState: { ...repoState, completedStages } },
                    stageMaterializer,
                    prAdapter,
                    mergeAdapter,
                });

            // Traversal & out-of-stage paths throw before any write
            assert.throws(() => runSynth('ADOPTION_PR', [{ path: '../outside.json', content: '{}' }]), /MATERIALIZE_PATH/);
            assert.throws(() => runSynth('ADOPTION_PR', [{ path: 'backend/src/index.js', content: 'evil' }]), /MATERIALIZE_OUTSIDE_STAGE_ALLOWLIST/);
            assert.throws(() => runSynth('REVIEWED_MERGE', [{ path: 'docs/planning/adoption/v2/SUPBR.adoption.v2.json', content: '{}' }]), /MATERIALIZE_EMPTY_ALLOWLIST_NO_WRITES/);

            // Bounded write-count & byte limits enforced on runaway stageMaterializer outputs
            const tooManyWrites = Array.from({ length: 65 }, () => ({
                path: 'docs/planning/adoption/v2/SUPBR.adoption.v2.json',
                content: '{}\n',
            }));
            assert.throws(() => runSynth('ADOPTION_PR', undefined, { stageMaterializer: () => tooManyWrites }), /MATERIALIZE_BATCH_LIMIT_EXCEEDED/);

            assert.throws(
                () => runSynth('ADOPTION_PR', undefined, {
                    stageMaterializer: () => [{ path: 'docs/planning/adoption/v2/SUPBR.adoption.v2.json', content: 'x'.repeat(2 * 1024 * 1024 + 1) }],
                }),
                /MATERIALIZE_BATCH_LIMIT_EXCEEDED/
            );

            const tooLargeTotal = [
                'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json',
                'docs/planning/adoption/v2/SUPBR.adoption.v2.json',
                'docs/planning/adoption/v2/SUPSET.adoption.v2.json',
                'docs/planning/adoption/v2/SUPGRP.adoption.v2.json',
                'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
                'backend/src/knowledge/semantics/domainContracts/authorityV2.js',
            ].map((p) => ({ path: p, content: 'x'.repeat(1500000) }));
            assert.throws(
                () => runSynth('ADOPTION_PR', undefined, { stageMaterializer: () => tooLargeTotal }),
                /MATERIALIZE_BATCH_LIMIT_EXCEEDED/
            );

            // CRLF normalization succeeds when file stays intact, while post-write tampering fails closed
            const crlfTarget = 'docs/planning/adoption/v2/SUPBR.adoption.v2.json';
            const okRes = runSynth('ADOPTION_PR', [{ path: crlfTarget, content: '{"ok":true}\r\n' }]);
            assert.equal(okRes.ok, true, JSON.stringify(okRes.reasons));
            assert.equal(fs.readFileSync(path.join(dir, crlfTarget), 'utf8'), '{"ok":true}\n');

            const tamperTarget = 'docs/planning/adoption/v2/SUPSET.adoption.v2.json';
            const tampered = runSynth('ADOPTION_PR', [{ path: tamperTarget, content: '{"safe":true}\n' }], {
                prAdapter: () => {
                    fs.writeFileSync(path.join(dir, tamperTarget), '{"safe":false}\n', 'utf8');
                    return { created: true, enableAutoMerge: false, prNumber: 78, headSha, stage: 'ADOPTION_PR' };
                },
            });
            assert.equal(tampered.ok, false);
            assert.ok(tampered.reasons.some((f) => f.code === 'MATERIALIZED_BYTES_MISMATCH'));

            // Extra hardlink added post-materialization causes unverifiable file rejection
            const hardlinkTarget = 'docs/planning/adoption/v2/SUPGRP.adoption.v2.json';
            const hardlinked = runSynth('ADOPTION_PR', [{ path: hardlinkTarget, content: '{"link":1}\n' }], {
                prAdapter: () => {
                    fs.linkSync(path.join(dir, hardlinkTarget), path.join(dir, 'docs/planning/adoption/v2/extra-link.json'));
                    return { created: true, enableAutoMerge: false, prNumber: 79, headSha, stage: 'ADOPTION_PR' };
                },
            });
            assert.equal(hardlinked.ok, false);
            assert.ok(hardlinked.reasons.some((f) => f.code === 'MATERIALIZED_BYTES_UNVERIFIABLE'));
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    it('AUTH-04: enforces lock-contention fail-closed, lock cleanup, and single-delegation consistency even when expectedDelegationId is null', () => {
        const dir = fs.mkdtempSync(path.join(tmpdir(), 'b3-w25-auth04-'));
        try {
            const auditDir = 'audit';
            const auditAbs = path.join(dir, auditDir);
            fs.mkdirSync(auditAbs, { recursive: true });
            const baseArgs = {
                delegation: { delegationId: 'DEL-A', auditAndRollback: { appendOnlyAuditDir: auditDir } },
                repoRoot: dir,
                writeAudit: true,
                actionRequest: {},
                repoState: {},
                receipts: {},
                decision: {
                    delegationId: 'DEL-A',
                    stage: STAGES[0],
                    decisionClass: 'ALLOW',
                    allowed: true,
                    reasons: [],
                    evaluatedAt: '2026-11-28T02:10:00Z',
                    targetHeadSha: null,
                    verifiedBaseSha: null,
                    auditDigest: null,
                },
                prPlan: { singleStageOnly: true },
                mergePolicy: { compliant: true },
                mode: 'execute',
            };

            const r1 = buildAppendOnlyAuditArtifact(baseArgs);
            assert.equal(fs.existsSync(path.join(auditAbs, '.audit-chain.lock')), false);

            // Lock contention does not write or remove pre-existing lock
            const lockPath = path.join(auditAbs, '.audit-chain.lock');
            fs.writeFileSync(lockPath, '99999\n', 'utf8');
            assert.throws(
                () => buildAppendOnlyAuditArtifact({
                    ...baseArgs,
                    previousAuditDigest: r1.receiptDigest,
                    decision: { ...baseArgs.decision, stage: STAGES[1], evaluatedAt: '2026-11-28T02:11:00Z' },
                }),
                /AUDIT_WRITE_LOCK_CONTENTION/
            );
            assert.equal(fs.existsSync(lockPath), true);
            fs.unlinkSync(lockPath);

            // Cross-delegation mixed chain is rejected even when expectedDelegationId is omitted (null)
            const payloadB = {
                schema: AUTONOMOUS_AUDIT_RECEIPT_SCHEMA,
                delegationId: 'DEL-B',
                stage: STAGES[1],
                allowed: true,
                mode: 'execute',
                previousAuditDigest: r1.receiptDigest,
            };
            const digestB = canonicalDigest(payloadB);
            fs.writeFileSync(
                path.join(auditAbs, '02-foreign.audit.v1.json'),
                JSON.stringify({ ...payloadB, receiptDigest: digestB }),
                'utf8'
            );

            const verifyNullExpected = verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir });
            assert.equal(verifyNullExpected.valid, false);
            assert.ok(verifyNullExpected.problems.some((p) => p.startsWith('CROSS_DELEGATION_AUDIT_REPLAY')));

            const directNullExpected = verifyAuditReceiptBytes([
                { name: 'a.audit.v1.json', bytes: Buffer.from(JSON.stringify(r1), 'utf8') },
                { name: 'b.audit.v1.json', bytes: Buffer.from(JSON.stringify({ ...payloadB, receiptDigest: digestB }), 'utf8') },
            ], null);
            assert.equal(directNullExpected.valid, false);
            assert.ok(directNullExpected.problems.some((p) => p.startsWith('CROSS_DELEGATION_AUDIT_REPLAY')));

            const resumeMixed = executeCli(['--mode=resume', `--audit-dir=${auditDir}`, `--repo-root=${dir}`]);
            assert.equal(resumeMixed.exitCode, 1);
            assert.equal(resumeMixed.output.valid, false);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    it('AUTH-05: supports stage retry/abort/resume lifecycle and enforces PR/merge branch & stage postconditions', () => {
        const { dir, headSha } = makeTempGitRepo('b3-w25-auth05-');
        try {
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
            const auditDir = delegation.auditAndRollback.appendOnlyAuditDir;

            const STAGE_WRITES = {
                ADOPTION_PR: [{ path: 'docs/planning/adoption/v2/SUPBR.adoption.v2.json', content: '{"a":1}\n' }],
                REVIEWED_MERGE: undefined,
                RUNTIME_BASE_MOVE: [{ path: 'backend/src/knowledge/v3Release/v3Runtime.js', content: '// test\n' }],
                WITHHELD_REGISTRATION: [{ path: 'backend/src/knowledge/v3Release/v3Inputs.js', content: '// test\n' }],
                EDITORIAL_REVIEW: [{ path: 'docs/knowledge/releases/review.json', content: '{"ok":true}\n' }],
                PUBLIC_RELEASE: [{ path: 'backend/src/knowledge/v3Release/v3-release.v1.json', content: '{"ok":true}\n' }],
            };

            const runStage = (stage, { mode = 'execute', completedStages = [], prAdapter, mergeAdapter } = {}) =>
                executeAuthenticatedStage({
                    repoRoot: dir,
                    delegation,
                    revocations,
                    actionRequest: {
                        stage,
                        proposerId: 'anti1-agent',
                        targetHeadSha: headSha,
                        branch: `anti1/authority-${stage.toLowerCase()}`,
                        contractIds: ['MDC-SUPBR/1'],
                        decisionKeys: ['MDC-SUPBR/1#SUP-BR'],
                        unitDigests: ['c'.repeat(64)],
                        proposedWrites: STAGE_WRITES[stage],
                    },
                    receipts: makeReceipts(stage),
                    nowIso: '2026-11-28T02:20:00Z',
                    mode,
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED,
                    writeAudit: true,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState: { ...repoState, completedStages } },
                    stageMaterializer: ({ actionRequest: req }) => req.proposedWrites ?? [],
                    prAdapter,
                    mergeAdapter,
                });

            // Stage 0 execute -> Stage 0 dry-run (abort/inspect) does not advance -> Stage 0 retry -> resume reports REVIEWED_MERGE
            const s0 = runStage('ADOPTION_PR', {
                prAdapter: () => ({ created: true, enableAutoMerge: false, prNumber: 101, headSha, stage: 'ADOPTION_PR' }),
            });
            assert.equal(s0.ok, true, JSON.stringify(s0.reasons));

            const s1Dry = runStage('REVIEWED_MERGE', {
                mode: 'dry-run',
                completedStages: ['ADOPTION_PR'],
            });
            assert.equal(s1Dry.ok, true);
            assert.equal(s1Dry.executed, false);

            const s0Retry = runStage('ADOPTION_PR', {
                completedStages: ['ADOPTION_PR'],
                prAdapter: () => ({ created: true, enableAutoMerge: false, prNumber: 102, headSha, stage: 'ADOPTION_PR' }),
            });
            assert.equal(s0Retry.ok, true);

            const resumeMid = executeCli(['--mode=resume', `--audit-dir=${auditDir}`, `--repo-root=${dir}`]);
            assert.equal(resumeMid.exitCode, 0);
            assert.equal(resumeMid.output.nextPendingStage, 'REVIEWED_MERGE');

            // Mismatched PR stage claim fails closed
            const badPrStage = runStage('ADOPTION_PR', {
                completedStages: ['ADOPTION_PR'],
                prAdapter: () => ({ created: true, enableAutoMerge: false, prNumber: 103, headSha, stage: 'REVIEWED_MERGE' }),
            });
            assert.equal(badPrStage.ok, false);
            assert.ok(badPrStage.reasons.some((f) => f.code === 'PR_CREATION_POSTCONDITION_FAILED'));

            // Complete remaining stages cleanly across all 6 canonical stages
            const s1 = runStage('REVIEWED_MERGE', {
                completedStages: ['ADOPTION_PR'],
                mergeAdapter: () => ({ merged: true, mergeCommitSha: headSha, headSha }),
            });
            assert.equal(s1.ok, true, JSON.stringify(s1.reasons));
            const s2 = runStage('RUNTIME_BASE_MOVE', {
                completedStages: STAGES.slice(0, 2),
                prAdapter: () => ({ created: true, enableAutoMerge: false, prNumber: 104, headSha, stage: 'RUNTIME_BASE_MOVE' }),
            });
            assert.equal(s2.ok, true, JSON.stringify(s2.reasons));
            const s3 = runStage('WITHHELD_REGISTRATION', {
                completedStages: STAGES.slice(0, 3),
                prAdapter: () => ({ created: true, enableAutoMerge: false, prNumber: 105, headSha, stage: 'WITHHELD_REGISTRATION' }),
            });
            assert.equal(s3.ok, true, JSON.stringify(s3.reasons));
            const s4 = runStage('EDITORIAL_REVIEW', {
                completedStages: STAGES.slice(0, 4),
                prAdapter: () => ({ created: true, enableAutoMerge: false, prNumber: 1055, headSha, stage: 'EDITORIAL_REVIEW' }),
            });
            assert.equal(s4.ok, true, JSON.stringify(s4.reasons));
            const s5 = runStage('PUBLIC_RELEASE', {
                completedStages: STAGES.slice(0, 5),
                prAdapter: () => ({ created: true, enableAutoMerge: false, prNumber: 106, headSha, stage: 'PUBLIC_RELEASE' }),
            });
            assert.equal(s5.ok, true, JSON.stringify(s5.reasons));

            const resumeDone = executeCli(['--mode=resume', `--audit-dir=${auditDir}`, `--repo-root=${dir}`]);
            assert.equal(resumeDone.exitCode, 0);
            assert.equal(resumeDone.output.nextPendingStage, null);
            assert.deepEqual(resumeDone.output.completedStages, STAGES);

            // Real GitHub PR & merge postcondition branch verifiers
            const wrongHeadBranch = verifyGitHubPrPostcondition({
                repoRoot: dir,
                prNumber: 201,
                expectedHeadSha: headSha,
                expectedHeadBranch: 'anti1/authority-adoption_pr',
                ghRunner: () => ({
                    number: 201,
                    state: 'OPEN',
                    headRefOid: headSha,
                    headRefName: 'anti1/wrong-branch',
                    baseRefName: 'main',
                    autoMergeRequest: null,
                }),
            });
            assert.equal(wrongHeadBranch.valid, false);
            assert.ok(wrongHeadBranch.problems.some((p) => p.startsWith('PR_HEAD_BRANCH_MISMATCH:')));

            const wrongMergeBase = verifyGitHubMergePostcondition({
                repoRoot: dir,
                prNumber: 202,
                baseRef: 'main',
                expectedBaseBranch: 'main',
                expectedHeadSha: headSha,
                ghRunner: () => ({
                    number: 202,
                    state: 'MERGED',
                    mergeCommit: { oid: headSha },
                    headRefOid: headSha,
                    baseRefName: 'release-other',
                    autoMergeRequest: null,
                }),
            });
            assert.equal(wrongMergeBase.valid, false);
            assert.ok(wrongMergeBase.problems.some((p) => p.startsWith('PR_BASE_BRANCH_MISMATCH:')));
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    it('AUTH-06: normalizes redundant prefixes, escalates protected paths on live/temp policy, and checks touchedPaths + targetPaths', () => {
        assert.equal(matchesPathRule('./docs//planning/adoption/v2/x.json', 'docs/planning/adoption/v2/'), true);
        assert.equal(matchesPathRule('docs/planning/adoption/v2-evil/x.json', 'docs/planning/adoption/v2/'), false);

        const liveAudit = auditB3ResearchMergePolicy({
            repoRoot: REPO_ROOT,
            changedPaths: ['./.b3/research-policy.json'],
        });
        assert.equal(liveAudit.exists, true);
        assert.equal(liveAudit.riskTier, RISK_TIERS.PRIVILEGED_AUTHORITY);
        assert.equal(liveAudit.touchesPrivilegedPath, true);
        assert.equal(liveAudit.ownerEscalationRequired, true);
        assert.equal(liveAudit.privilegedAutoMergePermitted, false);
        assert.equal(liveAudit.ordinaryAutoMergePermitted, false);
        assert.equal(CANONICAL_PRIVILEGED_PROTECTED_PATHS.length, 11);
        assert.ok(liveAudit.discrepancies.includes('AUTO_MERGE_AUTHORIZED_WITH_REQUIRE_CI_FALSE'));
        assert.ok(liveAudit.discrepancies.includes('AUTO_MERGE_AUTHORIZED_WITH_REQUIRE_REVIEW_FALSE'));
        assert.ok(liveAudit.discrepancies.some((d) => d.startsWith('PROTECTED_PATHS_INCOMPLETE:')));

        const { dir, headSha } = makeTempGitRepo('b3-w25-auth06-');
        try {
            fs.mkdirSync(path.join(dir, '.b3'), { recursive: true });
            fs.writeFileSync(
                path.join(dir, '.b3/research-policy.json'),
                JSON.stringify({
                    auto_merge: 'authorized',
                    require_ci: true,
                    require_review: true,
                    allow_protected_paths: false,
                    protected_paths: CANONICAL_PRIVILEGED_PROTECTED_PATHS,
                }),
                'utf8'
            );
            const cleanOrdinary = auditB3ResearchMergePolicy({
                repoRoot: dir,
                changedPaths: ['backend/test/ordinary.test.mjs'],
            });
            assert.equal(cleanOrdinary.riskTier, RISK_TIERS.ORDINARY_ENGINEERING);
            assert.equal(cleanOrdinary.ordinaryAutoMergePermitted, true);
            assert.equal(cleanOrdinary.ownerEscalationRequired, false);

            const touchedPrivileged = auditB3ResearchMergePolicy({
                repoRoot: dir,
                changedPaths: ['./backend//src/knowledge/semantics/autonomousAuthority/adapters.js'],
            });
            assert.equal(touchedPrivileged.riskTier, RISK_TIERS.PRIVILEGED_AUTHORITY);
            assert.equal(touchedPrivileged.touchesPrivilegedPath, true);
            assert.equal(touchedPrivileged.ordinaryAutoMergePermitted, false);
            assert.equal(touchedPrivileged.privilegedAutoMergePermitted, false);

            const { delegation, revocations, makeReceipts } = makeSyntheticFixture(headSha);
            const blockedTouched = executeAuthenticatedStage({
                repoRoot: dir,
                delegation,
                revocations,
                actionRequest: {
                    stage: 'ADOPTION_PR',
                    proposerId: 'anti1-agent',
                    targetHeadSha: headSha,
                    branch: 'anti1/authority-adoption_pr',
                    touchedPaths: ['.b3/research-policy.json'],
                },
                receipts: makeReceipts('ADOPTION_PR'),
                nowIso: '2026-11-28T02:30:00Z',
                mode: 'dry-run',
                executionMode: EXECUTION_MODES.LIVE_PRODUCTION,
            });
            assert.equal(blockedTouched.ok, false);
            assert.equal(blockedTouched.mergePolicy.compliant, false);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});
