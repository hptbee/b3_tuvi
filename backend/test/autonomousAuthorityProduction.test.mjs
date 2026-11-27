/**
 * backend/test/autonomousAuthorityProduction.test.mjs
 *
 * Wave 18 Workstreams A & B — Production Execution Adapters, Risk-Sensitive B3 Governance
 * Compatibility & Adversarial Verification Suite.
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import * as authorityApi from '../src/knowledge/semantics/autonomousAuthority/index.js';
import {
    AUTONOMOUS_AUDIT_RECEIPT_SCHEMA,
    CANONICAL_OWNER_HANDLE,
    CANONICAL_PRIVILEGED_PROTECTED_PATHS,
    CANONICAL_REPOSITORY,
    CONTRACTS,
    DECISION_CLASS,
    EDITORIAL_REVIEW_RECEIPT_SCHEMA,
    EXECUTION_LIFECYCLE_STATES,
    EXECUTION_MODES,
    GATE_EVIDENCE_SCHEMA,
    INDEPENDENT_VERIFIER_RECEIPT_SCHEMA,
    OWNER_DELEGATION_SCHEMA,
    OWNER_REVOCATION_SCHEMA,
    RISK_TIERS,
    STAGES,
    V2_GENESIS_SHA256,
    auditB3ResearchMergePolicy,
    buildAppendOnlyAuditArtifact,
    canonicalDigest,
    deriveTrustedRepoState,
    discoverEligibleCandidatesFromArtifacts,
    executeAuthenticatedStage,
    getCanonicalProductionAdapters,
    isCanonicalProductionAdapter,
    matchesPathRule,
    revalidateLiveHeadBeforeExecution,
    runStagedAutonomousExecutor,
    validateEditorialReceipt,
    validateGateEvidenceRecord,
    validateVerifierReceipt,
    verifyAppendOnlyAuditChain,
    verifyGitHubMergePostcondition,
    verifyGitHubPrPostcondition,
} from '../src/knowledge/semantics/autonomousAuthority/index.js';
import { executeCli } from '../../scripts/trust/autonomous-authority-cli.mjs';

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), '../..');

function seedAuditStages(root, auditDir, delegationId, stages) {
    const target = path.join(root, auditDir);
    fs.mkdirSync(target, { recursive: true });
    let previousAuditDigest = '0'.repeat(64);
    for (const [index, stage] of stages.entries()) {
        const payload = { schema: AUTONOMOUS_AUDIT_RECEIPT_SCHEMA, delegationId, stage,
            allowed: true, mode: 'execute', previousAuditDigest };
        const receiptDigest = canonicalDigest(payload);
        fs.writeFileSync(path.join(target, `seed-${index}.audit.v1.json`), JSON.stringify({ ...payload, receiptDigest }));
        previousAuditDigest = receiptDigest;
    }
}

it('verifies successful audit stages form a contiguous prefix', () => {
    const root = fs.mkdtempSync(path.join(tmpdir(), 'b3-audit-stages-'));
    try {
        const scenarios = [
            { name: 'normal', records: STAGES.map((stage) => ({ stage })), expected: STAGES },
            { name: 'skipped', records: [{ stage: STAGES[1] }], invalid: true },
            { name: 'reversed', records: [{ stage: STAGES[1] }, { stage: STAGES[0] }], invalid: true },
            { name: 'gap after prefix', records: [{ stage: STAGES[0] }, { stage: STAGES[2] }], invalid: true },
            { name: 'retries', records: [{ stage: STAGES[0] }, { stage: STAGES[1] }, { stage: STAGES[0] }, { stage: STAGES[2] }], expected: STAGES.slice(0, 3) },
            { name: 'denied and dry run', records: [{ stage: STAGES[1], allowed: false }, { stage: STAGES[1], mode: 'dry-run' }, { stage: STAGES[0] }], expected: STAGES.slice(0, 1) },
            { name: 'unknown', records: [{ stage: 'UNKNOWN' }], invalid: true },
            { name: 'missing', records: [{}], invalid: true },
        ];
        for (const scenario of scenarios) {
            const dir = path.join(root, scenario.name);
            fs.mkdirSync(dir);
            let predecessor = '0'.repeat(64);
            for (const [index, record] of scenario.records.entries()) {
                const payload = { schema: AUTONOMOUS_AUDIT_RECEIPT_SCHEMA, delegationId: 'test', allowed: true, mode: 'execute', ...record, previousAuditDigest: predecessor };
                predecessor = canonicalDigest(payload);
                fs.writeFileSync(path.join(dir, `${index}.audit.v1.json`), JSON.stringify({ ...payload, receiptDigest: predecessor }));
            }
            const chain = verifyAppendOnlyAuditChain({ repoRoot: root, auditDir: scenario.name, expectedDelegationId: 'test' });
            assert.equal(chain.valid, !scenario.invalid, scenario.name);
            assert.deepEqual(chain.completedStages, scenario.expected ?? [], scenario.name);
            if (scenario.invalid) {
                assert.equal(chain.headAuditDigest, '0'.repeat(64), scenario.name);
                assert.ok(chain.problems.some((p) => p.startsWith('AUDIT_STAGE_SEQUENCE_INVALID:')), scenario.name);
            } else {
                assert.equal(chain.headAuditDigest, predecessor, scenario.name);
            }
        }
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
});

it('direct audit verification handles missing and non-directory paths', () => {
    const root = fs.mkdtempSync(path.join(tmpdir(), 'b3-audit-path-'));
    try {
        assert.equal(verifyAppendOnlyAuditChain({ repoRoot: root, auditDir: 'missing/child' }).valid, true);
        fs.mkdirSync(path.join(root, 'ordinary'));
        assert.equal(verifyAppendOnlyAuditChain({ repoRoot: root, auditDir: 'ordinary' }).valid, true);
        assert.throws(() => verifyAppendOnlyAuditChain({ repoRoot: root, auditDir: '.' }), /AUDIT_DIR_UNSAFE/);
        fs.writeFileSync(path.join(root, 'file'), 'x');
        assert.throws(() => verifyAppendOnlyAuditChain({ repoRoot: root, auditDir: 'file' }));
        assert.throws(() => verifyAppendOnlyAuditChain({ repoRoot: root, auditDir: 'file/child' }));
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
});

it('direct audit verification refuses linked and oversized receipts', (t) => {
    const root = fs.mkdtempSync(path.join(tmpdir(), 'b3-audit-bounded-'));
    const verify = (auditDir) => verifyAppendOnlyAuditChain({ repoRoot: root, auditDir, expectedDelegationId: 'test' });
    const assertClosed = (result) => {
        assert.equal(result.valid, false);
        assert.deepEqual(result.completedStages, []);
        assert.equal(result.headAuditDigest, '0'.repeat(64));
        assert.deepEqual(result.problems, ['AUDIT_CHAIN_UNVERIFIABLE']);
    };
    try {
        seedAuditStages(root, 'normal', 'test', [STAGES[0]]);
        assert.deepEqual(verify('normal').completedStages, [STAGES[0]]);
        fs.mkdirSync(path.join(root, 'boundary'));
        const base = { schema: AUTONOMOUS_AUDIT_RECEIPT_SCHEMA, delegationId: 'test', stage: STAGES[0],
            allowed: true, mode: 'execute', previousAuditDigest: '0'.repeat(64), padding: '' };
        const template = JSON.stringify({ ...base, receiptDigest: '0'.repeat(64) });
        const atLimit = { ...base, padding: 'x'.repeat(4 * 1024 * 1024 - Buffer.byteLength(template)) };
        const atLimitBytes = JSON.stringify({ ...atLimit, receiptDigest: canonicalDigest(atLimit) });
        assert.equal(Buffer.byteLength(atLimitBytes), 4 * 1024 * 1024);
        fs.writeFileSync(path.join(root, 'boundary', 'exact.audit.v1.json'), atLimitBytes);
        assert.deepEqual(verify('boundary').completedStages, [STAGES[0]]);
        fs.mkdirSync(path.join(root, 'large'));
        const payload = { schema: AUTONOMOUS_AUDIT_RECEIPT_SCHEMA, delegationId: 'test', stage: STAGES[0],
            allowed: true, mode: 'execute', previousAuditDigest: '0'.repeat(64), padding: 'x'.repeat(4 * 1024 * 1024) };
        fs.writeFileSync(path.join(root, 'large', 'large.audit.v1.json'), JSON.stringify({ ...payload, receiptDigest: canonicalDigest(payload) }));
        assertClosed(verify('large'));

        fs.mkdirSync(path.join(root, 'linked'));
        const original = path.join(root, 'normal', 'seed-0.audit.v1.json');
        const hardlink = path.join(root, 'linked', 'hard.audit.v1.json');
        fs.linkSync(original, hardlink);
        assertClosed(verify('linked'));
        fs.unlinkSync(hardlink);
        const symlink = path.join(root, 'linked', 'sym.audit.v1.json');
        try {
            fs.symlinkSync(original, symlink, 'file');
            assertClosed(verify('linked'));
            fs.unlinkSync(symlink);
        } catch (err) {
            if (!['EPERM', 'EACCES', 'ENOTSUP'].includes(err.code)) throw err;
            t.diagnostic(`File symlink case NOT_RUN: ${err.code}`);
        }
        assert.deepEqual(verify('normal').completedStages, [STAGES[0]]);
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
});

it('direct audit verification applies aggregate byte and receipt-count limits', () => {
    const root = fs.mkdtempSync(path.join(tmpdir(), 'b3-audit-limits-'));
    try {
        const aggregate = path.join(root, 'aggregate');
        fs.mkdirSync(aggregate);
        for (let i = 0; i < 9; i++) {
            const file = path.join(aggregate, `${i}.audit.v1.json`);
            fs.writeFileSync(file, '');
            fs.truncateSync(file, i === 8 ? 1 : 4 * 1024 * 1024);
        }
        const result = verifyAppendOnlyAuditChain({ repoRoot: root, auditDir: 'aggregate' });
        assert.equal(result.valid, false);
        assert.deepEqual(result.problems, ['AUDIT_CHAIN_UNVERIFIABLE']);
        assert.deepEqual(result.completedStages, []);
        assert.equal(result.headAuditDigest, '0'.repeat(64));

        const count = path.join(root, 'count');
        fs.mkdirSync(count);
        for (let i = 0; i < 4097; i++) fs.writeFileSync(path.join(count, `${i}.audit.v1.json`), '');
        assert.deepEqual(verifyAppendOnlyAuditChain({ repoRoot: root, auditDir: 'count' }).problems, ['AUDIT_CHAIN_UNVERIFIABLE']);
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
});

it('direct audit verification rejects directory links', (t) => {
    const root = fs.mkdtempSync(path.join(tmpdir(), 'b3-audit-link-'));
    const links = [];
    try {
        fs.mkdirSync(path.join(root, 'ordinary'));
        for (const [name, target] of [['dangling', 'absent'], ['live', 'ordinary']]) {
            const link = path.join(root, name);
            try {
                fs.symlinkSync(path.join(root, target), link, process.platform === 'win32' ? 'junction' : 'dir');
                links.push(link);
            } catch (err) {
                if (['EPERM', 'EACCES', 'ENOTSUP'].includes(err.code)) {
                    t.skip(`Directory links unavailable: ${err.code}`);
                    return;
                }
                throw err;
            }
            for (const auditDir of [name, `${name}/child`]) {
                assert.throws(() => verifyAppendOnlyAuditChain({ repoRoot: root, auditDir }), undefined, auditDir);
            }
        }
    } finally {
        for (const link of links) fs.unlinkSync(link);
        fs.rmSync(root, { recursive: true, force: true });
    }
});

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
    it('direct writer requires the verified chain head and matching delegation', () => {
        const dir = fs.mkdtempSync(path.join(tmpdir(), 'b3-audit-direct-chain-'));
        try {
            const base = { delegation: { delegationId: 'chain-a', auditAndRollback: { appendOnlyAuditDir: 'audit' } },
                repoRoot: dir, writeAudit: true, actionRequest: {}, repoState: {}, receipts: {},
                decision: { delegationId: 'chain-a', stage: STAGES[0], decisionClass: 'DENY', allowed: false, reasons: [], evaluatedAt: 'one', targetHeadSha: null, verifiedBaseSha: null, auditDigest: null },
                prPlan: { singleStageOnly: true }, mergePolicy: { compliant: true }, mode: 'dry-run' };
            assert.throws(() => buildAppendOnlyAuditArtifact({ ...base, decision: { ...base.decision, delegationId: 'chain-b' } }), /AUDIT_DELEGATION_MISMATCH/);
            assert.throws(() => buildAppendOnlyAuditArtifact({ ...base, delegation: { ...base.delegation, delegationId: '' } }), /AUDIT_DELEGATION_MISMATCH/);
            assert.throws(() => buildAppendOnlyAuditArtifact({ ...base, previousAuditDigest: 'not-a-digest' }), /AUDIT_CHAIN_PREDECESSOR_INVALID/);
            assert.throws(() => buildAppendOnlyAuditArtifact({ ...base, previousAuditDigest: null }), /AUDIT_CHAIN_PREDECESSOR_INVALID/);
            const first = buildAppendOnlyAuditArtifact(base);
            assert.throws(() => buildAppendOnlyAuditArtifact({ ...base, decision: { ...base.decision, evaluatedAt: 'two' } }), /AUDIT_CHAIN_PREDECESSOR_MISMATCH/);
            const second = buildAppendOnlyAuditArtifact({ ...base, previousAuditDigest: first.receiptDigest, decision: { ...base.decision, evaluatedAt: 'two' } });
            let chain = verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: 'audit', expectedDelegationId: 'chain-a' });
            assert.equal(chain.valid, true);
            assert.equal(chain.headAuditDigest, second.receiptDigest);
            assert.throws(() => buildAppendOnlyAuditArtifact({ ...base, previousAuditDigest: second.receiptDigest,
                decision: { ...base.decision, evaluatedAt: 'three', allowed: true, stage: STAGES[1] }, mode: 'execute' }), /AUDIT_CHAIN_CANDIDATE_INVALID/);
            const completed = buildAppendOnlyAuditArtifact({ ...base, previousAuditDigest: second.receiptDigest,
                decision: { ...base.decision, evaluatedAt: 'three', allowed: true }, mode: 'execute' });
            const retry = buildAppendOnlyAuditArtifact({ ...base, previousAuditDigest: completed.receiptDigest,
                decision: { ...base.decision, evaluatedAt: 'four', allowed: true }, mode: 'execute' });
            chain = verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: 'audit', expectedDelegationId: 'chain-a' });
            assert.equal(chain.valid, true);
            assert.deepEqual(chain.completedStages, [STAGES[0]]);
            assert.equal(chain.headAuditDigest, retry.receiptDigest);
            const foreign = { ...base, delegation: { ...base.delegation, delegationId: 'chain-b' },
                decision: { ...base.decision, delegationId: 'chain-b' }, previousAuditDigest: retry.receiptDigest };
            assert.throws(() => buildAppendOnlyAuditArtifact(foreign), /AUDIT_CHAIN_PREDECESSOR_MISMATCH/);
            fs.writeFileSync(path.join(dir, 'audit', 'bad.audit.v1.json'), '{');
            assert.throws(() => buildAppendOnlyAuditArtifact({ ...base, previousAuditDigest: retry.receiptDigest }), /AUDIT_CHAIN_PREDECESSOR_MISMATCH/);
        } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    });
    it('direct writer fails closed on lock contention without overwriting or deleting foreign lock', () => {
        const dir = fs.mkdtempSync(path.join(tmpdir(), 'b3-audit-lock-contention-'));
        try {
            const auditDir = path.join(dir, 'audit');
            fs.mkdirSync(auditDir, { recursive: true });
            const lockPath = path.join(auditDir, '.audit-chain.lock');
            fs.writeFileSync(lockPath, 'foreign-owner\n', 'utf8');
            const base = {
                delegation: { delegationId: 'chain-lock', auditAndRollback: { appendOnlyAuditDir: 'audit' } },
                repoRoot: dir, writeAudit: true, actionRequest: {}, repoState: {}, receipts: {},
                decision: { delegationId: 'chain-lock', stage: STAGES[0], decisionClass: 'DENY', allowed: false, reasons: [], evaluatedAt: 'one', targetHeadSha: null, verifiedBaseSha: null, auditDigest: null },
                prPlan: { singleStageOnly: true }, mergePolicy: { compliant: true }, mode: 'dry-run',
            };
            assert.throws(() => buildAppendOnlyAuditArtifact(base), /AUDIT_WRITE_LOCK_CONTENTION/);
            assert.equal(fs.readFileSync(lockPath, 'utf8'), 'foreign-owner\n');
            assert.deepEqual(fs.readdirSync(auditDir).filter((n) => n.endsWith('.audit.v1.json')), []);
        } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    });
    it('direct writer publishes atomically with nlink === 1 and leaves zero lock or temp residue', () => {
        const dir = fs.mkdtempSync(path.join(tmpdir(), 'b3-audit-atomic-publish-'));
        try {
            const auditDir = path.join(dir, 'audit');
            const base = {
                delegation: { delegationId: 'chain-atomic', auditAndRollback: { appendOnlyAuditDir: 'audit' } },
                repoRoot: dir, writeAudit: true, actionRequest: {}, repoState: {}, receipts: {},
                decision: { delegationId: 'chain-atomic', stage: STAGES[0], decisionClass: 'DENY', allowed: false, reasons: [], evaluatedAt: 'one', targetHeadSha: null, verifiedBaseSha: null, auditDigest: null },
                prPlan: { singleStageOnly: true }, mergePolicy: { compliant: true }, mode: 'dry-run',
            };
            const artifact = buildAppendOnlyAuditArtifact(base);
            const entries = fs.readdirSync(auditDir);
            const receipts = entries.filter((n) => n.endsWith('.audit.v1.json'));
            assert.equal(receipts.length, 1);
            assert.deepEqual(entries, receipts);
            const st = fs.lstatSync(path.join(auditDir, receipts[0]));
            assert.equal(st.nlink, 1);
            const chain = verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: 'audit', expectedDelegationId: 'chain-atomic' });
            assert.equal(chain.valid, true);
            assert.equal(chain.headAuditDigest, artifact.receiptDigest);
        } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    });
    it('blocks a full audit chain before callbacks and preserves it for denied and allowed requests', () => {
        const { dir, headSha } = makeTempGitRepo('b3-audit-capacity-');
        try {
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
            const auditDir = delegation.auditAndRollback.appendOnlyAuditDir;
            seedAuditStages(dir, auditDir, delegation.delegationId, Array(4096).fill(STAGES[0]));
            let callbacks = 0;
            for (const mode of ['dry-run', 'execute']) {
                const result = executeAuthenticatedStage({ repoRoot: dir, delegation, revocations,
                    actionRequest: { stage: 'ADOPTION_PR', proposerId: mode === 'dry-run' ? 'denied-proposer' : 'anti1-agent', targetHeadSha: headSha,
                        branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                    receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T03:01:00Z', mode,
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                    stageMaterializer: () => { callbacks++; return []; }, prAdapter: () => { callbacks++; },
                });
                assert.equal(result.executed, false);
                assert.equal(result.reasons[0].code, 'AUDIT_CHAIN_LIMIT_EXCEEDED');
            }
            assert.equal(callbacks, 0);
            assert.throws(() => buildAppendOnlyAuditArtifact({ delegation, repoRoot: dir, writeAudit: true,
                actionRequest: {}, repoState: {}, receipts: {}, decision: { stage: 'ADOPTION_PR', allowed: false, reasons: [] },
                prPlan: { singleStageOnly: true }, mergePolicy: { compliant: true }, mode: 'dry-run' }), /AUDIT_CHAIN_LIMIT_EXCEEDED/);
            const chain = verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir, expectedDelegationId: delegation.delegationId });
            assert.equal(chain.valid, true);
            assert.equal(chain.count, 4096);
        } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    });

    it('blocks near-full byte capacity before a materializer and preserves the valid chain', () => {
        const { dir, headSha } = makeTempGitRepo('b3-audit-bytes-');
        try {
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
            const auditDir = delegation.auditAndRollback.appendOnlyAuditDir;
            const target = path.join(dir, auditDir);
            fs.mkdirSync(target, { recursive: true });
            let previousAuditDigest = '0'.repeat(64);
            for (let i = 0; i < 8; i++) {
                const body = { schema: AUTONOMOUS_AUDIT_RECEIPT_SCHEMA, delegationId: delegation.delegationId,
                    stage: STAGES[0], allowed: true, mode: 'execute', previousAuditDigest, padding: '' };
                const size = 4 * 1024 * 1024 - (i === 7 ? 256 : 0);
                const template = JSON.stringify({ ...body, receiptDigest: '0'.repeat(64) });
                body.padding = 'x'.repeat(size - Buffer.byteLength(template));
                const receiptDigest = canonicalDigest(body);
                const bytes = JSON.stringify({ ...body, receiptDigest });
                assert.equal(Buffer.byteLength(bytes), size);
                fs.writeFileSync(path.join(target, `${i}.audit.v1.json`), bytes);
                previousAuditDigest = receiptDigest;
            }
            let callbacks = 0;
            const result = executeAuthenticatedStage({ repoRoot: dir, delegation, revocations,
                actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                stageMaterializer: () => { callbacks++; return []; }, prAdapter: () => { callbacks++; },
            });
            assert.equal(result.executed, false);
            assert.equal(result.reasons[0].code, 'AUDIT_CHAIN_LIMIT_EXCEEDED');
            assert.equal(callbacks, 0);
            const chain = verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir, expectedDelegationId: delegation.delegationId });
            assert.equal(chain.valid, true);
            assert.equal(chain.count, 8);
            assert.equal(chain.headAuditDigest, previousAuditDigest);
        } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    });

    it('direct audit writer enforces file and aggregate byte limits', () => {
        const dir = fs.mkdtempSync(path.join(tmpdir(), 'b3-audit-writer-capacity-'));
        try {
            const base = { delegation: { delegationId: 'capacity-test', auditAndRollback: { appendOnlyAuditDir: 'audit' } }, actionRequest: {},
                repoState: {}, receipts: {}, decision: { delegationId: 'capacity-test', stage: 'ADOPTION_PR', decisionClass: 'DENY', allowed: false, reasons: [], evaluatedAt: 'one', targetHeadSha: null, verifiedBaseSha: null, auditDigest: null },
                prPlan: { singleStageOnly: true }, mergePolicy: { compliant: true }, mode: 'dry-run', repoRoot: dir, writeAudit: true };
            assert.throws(() => buildAppendOnlyAuditArtifact({ ...base,
                decision: { ...base.decision, reasons: [{ detail: 'x'.repeat(4 * 1024 * 1024) }] } }), /AUDIT_CHAIN_LIMIT_EXCEEDED/);
            const audit = path.join(dir, 'audit');
            assert.deepEqual(fs.readdirSync(audit), []);
            const candidate = buildAppendOnlyAuditArtifact({ ...base, writeAudit: false });
            const candidateBytes = Buffer.byteLength(`${JSON.stringify(candidate, null, 2)}\n`);
            let predecessor = '0'.repeat(64);
            for (let i = 0; i < 8; i++) {
                const payload = { schema: AUTONOMOUS_AUDIT_RECEIPT_SCHEMA, delegationId: 'capacity-test', stage: STAGES[0], mode: 'dry-run', allowed: false, previousAuditDigest: predecessor, padding: '' };
                const size = 4 * 1024 * 1024 - (i === 7 ? candidateBytes : 0);
                payload.padding = 'x'.repeat(size - Buffer.byteLength(JSON.stringify({ ...payload, receiptDigest: '0'.repeat(64) })));
                predecessor = canonicalDigest(payload);
                const bytes = JSON.stringify({ ...payload, receiptDigest: predecessor });
                assert.equal(Buffer.byteLength(bytes), size);
                fs.writeFileSync(path.join(audit, `${i}.audit.v1.json`), bytes);
            }
            assert.doesNotThrow(() => buildAppendOnlyAuditArtifact({ ...base, previousAuditDigest: predecessor })); // exactly 32 MiB total
            assert.throws(() => buildAppendOnlyAuditArtifact({ ...base, decision: { ...base.decision, evaluatedAt: 'next' } }), /AUDIT_CHAIN_LIMIT_EXCEEDED/);
            assert.equal(fs.readdirSync(audit).length, 9);
        } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    });
    it('uses audit predecessors rather than synthetic completed-stage claims when appending', () => {
        for (const seeded of [false, true]) {
            const { dir, headSha } = makeTempGitRepo('b3-audit-predecessor-');
            try {
                const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
                const auditDir = delegation.auditAndRollback.appendOnlyAuditDir;
                if (seeded) seedAuditStages(dir, auditDir, delegation.delegationId, [STAGES[0]]);
                let calls = 0;
                const result = executeAuthenticatedStage({ repoRoot: dir, delegation, revocations,
                    actionRequest: { stage: 'REVIEWED_MERGE', proposerId: 'anti1-agent', targetHeadSha: headSha,
                        branch: 'anti1/authority-reviewed_merge', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                    receipts: makeReceipts('REVIEWED_MERGE'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState: { ...repoState, completedStages: [STAGES[0]] } },
                    mergeAdapter: () => { calls++; return { merged: true, mergeCommitSha: headSha }; },
                });
                assert.equal(result.ok, seeded);
                assert.equal(calls, seeded ? 1 : 0);
                const chain = verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir, expectedDelegationId: delegation.delegationId });
                assert.equal(chain.valid, true);
                assert.deepEqual(chain.completedStages, seeded ? STAGES.slice(0, 2) : []);
                assert.equal(chain.count, seeded ? 2 : 1);
            } finally { fs.rmSync(dir, { recursive: true, force: true }); }
        }
    });
    it('blocks every live execution stage before callbacks, audit, or artifact writes', () => {
        const { dir, headSha } = makeTempGitRepo('b3-auth-live-disabled-');
        try {
            const { delegation, revocations, makeReceipts } = makeSyntheticFixture(headSha);
            const existingPath = path.join(dir, 'existing.json');
            const auditDir = path.join(dir, 'audit');
            fs.writeFileSync(existingPath, '{"original":true}', 'utf8');
            fs.mkdirSync(auditDir);
            fs.writeFileSync(path.join(auditDir, 'existing.txt'), 'unchanged', 'utf8');
            let calls = 0;
            const adapters = getCanonicalProductionAdapters();
            assert.deepEqual(adapters.stageMaterializer({ get actionRequest() { throw new Error('must not read caller content'); } }), []);
            for (const stage of [...STAGES, 'UNKNOWN_STAGE', undefined]) {
                const actionRequest = {
                    stage, targetHeadSha: headSha,
                    proposedWrites: [{ path: 'existing.json', content: '{"replaced":true}' }],
                };
                assert.deepEqual(adapters.stageMaterializer({ stage, actionRequest }), []);
                const res = executeAuthenticatedStage({
                    repoRoot: dir, delegation, revocations, actionRequest,
                    receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T04:03:00Z',
                    mode: 'execute', executionMode: EXECUTION_MODES.LIVE_PRODUCTION,
                    stageMaterializer: () => { calls += 1; return actionRequest.proposedWrites; },
                    prAdapter: () => { calls += 1; }, mergeAdapter: () => { calls += 1; },
                    auditDirOverride: 'audit', writeAudit: true,
                });
                assert.equal(res.executed, false);
                assert.equal(res.productionAuthorityGranted, false);
                assert.equal(res.decisionClass, DECISION_CLASS.HARD_BLOCK);
                assert.equal(res.reasons[0].code, 'LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE');
            }
            assert.equal(calls, 0);
            assert.equal(fs.readFileSync(existingPath, 'utf8'), '{"original":true}');
            assert.deepEqual(fs.readdirSync(auditDir), ['existing.txt']);
            assert.equal(fs.readFileSync(path.join(auditDir, 'existing.txt'), 'utf8'), 'unchanged');
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    it('keeps local Git pins untrusted while testing policy with explicitly synthetic pins', () => {
        const { dir, headSha } = makeTempGitRepo('b3-auth-pin-');
        try {
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
            const delegationPath = 'delegation.json';
            fs.writeFileSync(path.join(dir, delegationPath), JSON.stringify(delegation), 'utf8');
            execFileSync('git', ['add', delegationPath], { cwd: dir, stdio: 'ignore' });
            execFileSync('git', ['commit', '-m', 'Synthetic delegation fixture'], { cwd: dir, stdio: 'ignore' });
            // This remote string only exercises the existing adapter's repository check;
            // it is not evidence of real Owner authorization.
            execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/hptbee/b3_tuvi.git'], { cwd: dir, stdio: 'ignore' });
            const derived = deriveTrustedRepoState({ repoRoot: dir, baseRef: 'main', delegationPath });
            assert.equal(derived.canonicalRemoteUrlMatches, true);
            assert.equal(derived.remoteIdentityStatus, 'UNVERIFIED');
            assert.equal(derived.remoteRepositoryVerified, false);
            assert.equal(derived.delegationPinnedOnTrustedBase, false);
            assert.deepEqual(derived.pinnedDelegationDigests, {});
            // A positive evaluator fixture below injects a synthetic pin only; a
            // Git-derived trusted-pin integration remains unavailable.
            const evaluate = (candidate) => authorityApi.evaluateAutonomousAction({
                delegation: candidate,
                revocations,
                // All trust and gate values here are explicitly synthetic.
                repoState: { ...repoState, pinnedDelegationDigests: { [delegation.delegationId]: canonicalDigest(delegation) } },
                actionRequest: {
                    stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'],
                    decisionKeys: ['MDC-SUPBR/1#SUP-BR'],
                },
                receipts: makeReceipts('ADOPTION_PR'),
                nowIso: '2026-11-25T04:03:00Z',
            });
            for (const candidate of [delegation, JSON.stringify(delegation)]) {
                const result = evaluate(candidate);
                assert.equal(result.allowed, true, JSON.stringify(result.reasons));
                assert.ok(!result.reasons.some((r) => r.code === 'DELEGATION_DIGEST_NOT_IN_TRUSTED_PINS'));
            }
            const changed = structuredClone(delegation);
            changed.allowedActions = ['ADOPTION_PR'];
            assert.equal(authorityApi.validateDelegationContract(changed).valid, true);
            const decision = evaluate(changed);
            assert.equal(decision.allowed, false);
            assert.ok(decision.reasons.some((r) => r.code === 'DELEGATION_DIGEST_NOT_IN_TRUSTED_PINS'));
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    it('accepts only exact canonical remote URL shapes without authenticating identity', () => {
        const { dir } = makeTempGitRepo('b3-auth-remote-shapes-');
        try {
            execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/hptbee/b3_tuvi.git'], { cwd: dir, stdio: 'ignore' });
            const cases = [
                ['https://github.com/hptbee/b3_tuvi', true],
                ['https://github.com/hptbee/b3_tuvi.git', true],
                ['git@github.com:hptbee/b3_tuvi', true],
                ['git@github.com:hptbee/b3_tuvi.git', true],
                ['ssh://git@github.com/hptbee/b3_tuvi', true],
                ['ssh://git@github.com/hptbee/b3_tuvi.git', true],
                ['https://evil.invalid/hptbee/b3_tuvi.attacker', false],
                ['https://github.com.evil.invalid/hptbee/b3_tuvi', false],
                ['https://evil@github.com/hptbee/b3_tuvi', false],
                ['https://github.com/hptbee/b3_tuvi.attacker', false],
                ['https://github.com/hptbee/b3_tuvi/extra', false],
                ['https://github.com/hptbee/b3_tuvi?x=1', false],
                ['https://github.com/hptbee/b3_tuvi#x', false],
                ['https://github.com:443/hptbee/b3_tuvi', false],
                ['http://github.com/hptbee/b3_tuvi', false],
            ];
            for (const [url, matches] of cases) {
                execFileSync('git', ['remote', 'set-url', 'origin', url], { cwd: dir, stdio: 'ignore' });
                const state = deriveTrustedRepoState({ repoRoot: dir, baseRef: 'main' });
                assert.equal(state.canonicalRemoteUrlMatches, matches, url);
                assert.equal(state.remoteIdentityStatus, 'UNVERIFIED', url);
                assert.equal(state.remoteRepositoryVerified, false, url);
                assert.equal(state.repository, 'UNTRUSTED_REMOTE_REPOSITORY', url);
                assert.equal(state.gates.mergePolicyCompliant, false, url);
                assert.deepEqual(state.trustedOwnerCommitShas, [], url);
                assert.deepEqual(state.pinnedDelegationDigests, {}, url);
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    it('does not infer Owner authorization from an ancestor and canonical-looking remote', () => {
        const { dir, headSha } = makeTempGitRepo('b3-auth-owner-unverified-');
        try {
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
            delegation.owner.authorizationRef = 'https://example.invalid/owner-approval';
            assert.equal(authorityApi.validateDelegationContract(delegation).valid, true);
            const genesis = path.join(dir, 'docs/planning/adoption/v2/AUTHORITY_V2.genesis.json');
            fs.mkdirSync(path.dirname(genesis), { recursive: true });
            fs.writeFileSync(genesis, JSON.stringify({ forged: true }));
            fs.writeFileSync(path.join(dir, 'delegation.json'), JSON.stringify(delegation));
            execFileSync('git', ['add', 'docs/planning/adoption/v2/AUTHORITY_V2.genesis.json', 'delegation.json'], { cwd: dir, stdio: 'ignore' });
            execFileSync('git', ['commit', '-m', 'Synthetic untrusted authority records'], { cwd: dir, stdio: 'ignore' });
            execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/hptbee/b3_tuvi.git'], { cwd: dir, stdio: 'ignore' });
            const derived = deriveTrustedRepoState({ repoRoot: dir, baseRef: 'main', delegationPath: 'delegation.json' });
            assert.deepEqual(derived.trustedOwnerCommitShas, []);
            assert.equal(derived.ownerAuthorizationEvidenceStatus, 'UNVERIFIED');
            assert.deepEqual(derived.pinnedDelegationDigests, {});
            const decision = authorityApi.evaluateAutonomousAction({
                delegation, revocations,
                repoState: { ...repoState, pinnedDelegationDigests: { [delegation.delegationId]: canonicalDigest(delegation) },
                    trustedOwnerCommitShas: derived.trustedOwnerCommitShas },
                actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'],
                    decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T04:03:00Z',
            });
            assert.equal(decision.allowed, false);
            assert.ok(decision.reasons.some((r) => r.code === 'OWNER_AUTHORIZATION_UNVERIFIED'));
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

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

    it('3b. Candidate Discovery ignores decoy contract modules in caller repoRoot and enforces anti-impersonation guards fail-closed', async () => {
        const tmpRoot = fs.mkdtempSync(path.join(tmpdir(), 'b3-discovery-decoy-'));
        try {
            const contractRelDir = 'docs/engineering/release-preparation/supporting-wave16-evidence-contracts';
            const contractDir = path.join(tmpRoot, contractRelDir);
            fs.mkdirSync(contractDir, { recursive: true });
            const sentinelPath = path.join(tmpRoot, 'decoy-executed.txt');
            fs.writeFileSync(
                path.join(contractDir, 'evidenceReadinessContract.mjs'),
                `import fs from 'node:fs';\nfs.writeFileSync(${JSON.stringify(sentinelPath)}, 'pwned');\nexport function checkAntiImpersonationGuards() { return { ok: true, violations: [] }; }\n`,
                'utf8',
            );
            const ledgerRel = `${contractRelDir}/evidence-readiness-contract-and-241-ledger.v1.json`;
            fs.writeFileSync(
                path.join(tmpRoot, ledgerRel),
                JSON.stringify({
                    packageSha256: 'a'.repeat(64),
                    cells241: [
                        {
                            identifiers: { cell: 'FORGED-OWNER', unitIds: ['u1'] },
                            priorityTier: 'P0_IMMEDIATE_33_TO_57',
                            evidenceClassification: 'NEEDS_DOMAIN_DECISION',
                            ownerAuthorized: true,
                            editorial: { automatedPrecheckIsNotApproval: true },
                            immutableProvenance: { proofReceiptSha256: 'b'.repeat(64) },
                        },
                    ],
                }),
                'utf8',
            );

            const discovery = await discoverEligibleCandidatesFromArtifacts({
                repoRoot: tmpRoot,
                delegation: { limits: { maxCellsPerCampaign: 24 } },
                ledgerPath: ledgerRel,
            });
            assert.equal(fs.existsSync(sentinelPath), false, 'decoy contract module must never be imported');
            assert.equal(discovery.eligibleCount, 0);
            assert.equal(discovery.eligibleCells.length, 0);
            assert.equal(discovery.impersonationRejections.length, 1);
            assert.equal(discovery.impersonationRejections[0].cell, 'FORGED-OWNER');
            assert.ok(discovery.impersonationRejections[0].violations.includes('GUARD-IMP-01:OWNER_AUTHORIZED_TRUE_FORBIDDEN'));
        } finally {
            fs.rmSync(tmpRoot, { recursive: true, force: true });
        }
    });

    it('3c. Candidate Discovery still enforces static anti-impersonation guards when repoRoot has no contract module', async () => {
        const tmpRoot = fs.mkdtempSync(path.join(tmpdir(), 'b3-discovery-missing-contract-'));
        try {
            const ledgerRel = 'ledger.v1.json';
            fs.writeFileSync(
                path.join(tmpRoot, ledgerRel),
                JSON.stringify({
                    cells241: [
                        {
                            identifiers: { cell: 'VALID-CELL', unitIds: ['u-ok'] },
                            priorityTier: 'P0_IMMEDIATE_33_TO_57',
                            evidenceClassification: 'NEEDS_DOMAIN_DECISION',
                            editorial: { automatedPrecheckIsNotApproval: true },
                            immutableProvenance: { proofReceiptSha256: 'c'.repeat(64) },
                        },
                        {
                            identifiers: { cell: 'FORGED-RELEASE', unitIds: ['u-rel'] },
                            priorityTier: 'P0_IMMEDIATE_33_TO_57',
                            evidenceClassification: 'NEEDS_DOMAIN_DECISION',
                            releaseAuthorized: true,
                            editorial: { automatedPrecheckIsNotApproval: true },
                        },
                        {
                            identifiers: { cell: 'FORGED-PUB', unitIds: ['u-pub'] },
                            priorityTier: 'P0_IMMEDIATE_33_TO_57',
                            evidenceClassification: 'NEEDS_DOMAIN_DECISION',
                            publication: 'RELEASED',
                            editorial: { automatedPrecheckIsNotApproval: true },
                        },
                        {
                            identifiers: { cell: 'FORGED-SRC', unitIds: ['u-src'] },
                            priorityTier: 'P0_IMMEDIATE_33_TO_57',
                            evidenceClassification: 'NEEDS_DOMAIN_DECISION',
                            sourceAuthentication: { status: 'AUTHENTICATED' },
                            editorial: { automatedPrecheckIsNotApproval: true },
                        },
                        {
                            identifiers: { cell: 'MISSING-PRECHECK', unitIds: ['u-pre'] },
                            priorityTier: 'P0_IMMEDIATE_33_TO_57',
                            evidenceClassification: 'NEEDS_DOMAIN_DECISION',
                        },
                        null,
                    ],
                }),
                'utf8',
            );

            const discovery = await discoverEligibleCandidatesFromArtifacts({
                repoRoot: tmpRoot,
                delegation: { limits: { maxCellsPerCampaign: 24 } },
                ledgerPath: ledgerRel,
            });
            assert.equal(discovery.totalScanned, 6);
            assert.equal(discovery.eligibleCount, 1);
            assert.deepEqual(discovery.eligibleCells.map((c) => c.cell), ['VALID-CELL']);
            assert.equal(discovery.impersonationRejections.length, 5);
            const byCell = new Map(discovery.impersonationRejections.map((r) => [r.cell, r.violations]));
            assert.ok(byCell.get('FORGED-RELEASE').includes('GUARD-IMP-02:RELEASE_AUTHORIZED_TRUE_FORBIDDEN'));
            assert.ok(byCell.get('FORGED-PUB').includes('GUARD-IMP-08:RAW_RELEASED_PUBLICATION_FORBIDDEN_IN_ANTI2_EVIDENCE'));
            assert.ok(byCell.get('FORGED-SRC').includes('GUARD-IMP-05:SOURCE_AUTHENTICATION_CLAIM_WITHOUT_EXTERNAL_COI_RECEIPT'));
            assert.ok(byCell.get('MISSING-PRECHECK').includes('GUARD-IMP-07:AUTOMATED_PRECHECK_NOT_APPROVAL_FLAG_MISSING'));
            assert.ok(byCell.get(null).includes('GUARD-IMP-00:RECORD_NOT_OBJECT'));
        } finally {
            fs.rmSync(tmpRoot, { recursive: true, force: true });
        }
    });

    it('3d. Candidate Discovery validates maxCellsPerCampaign as a non-negative integer and permits 0', async () => {
        const tmpRoot = fs.mkdtempSync(path.join(tmpdir(), 'b3-discovery-maxcells-'));
        try {
            const ledgerRel = 'ledger.v1.json';
            fs.writeFileSync(
                path.join(tmpRoot, ledgerRel),
                JSON.stringify({
                    cells241: [
                        {
                            identifiers: { cell: 'VALID-CELL', unitIds: ['u-ok'] },
                            priorityTier: 'P0_IMMEDIATE_33_TO_57',
                            evidenceClassification: 'NEEDS_DOMAIN_DECISION',
                            editorial: { automatedPrecheckIsNotApproval: true },
                        },
                    ],
                }),
                'utf8',
            );

            for (const badLimit of [-1, Infinity, 1.5, '10']) {
                await assert.rejects(
                    () => discoverEligibleCandidatesFromArtifacts({
                        repoRoot: tmpRoot,
                        delegation: { limits: { maxCellsPerCampaign: badLimit } },
                        ledgerPath: ledgerRel,
                    }),
                    /INVALID_MAX_CELLS_LIMIT/,
                );
            }

            const zeroDiscovery = await discoverEligibleCandidatesFromArtifacts({
                repoRoot: tmpRoot,
                delegation: { limits: { maxCellsPerCampaign: 0 } },
                ledgerPath: ledgerRel,
            });
            assert.equal(zeroDiscovery.eligibleCount, 1);
            assert.equal(zeroDiscovery.eligibleCells.length, 0);
            assert.equal(zeroDiscovery.withinDelegationMaxCells, false);
        } finally {
            fs.rmSync(tmpRoot, { recursive: true, force: true });
        }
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
                    prAdapter: stage === 'REVIEWED_MERGE'
                        ? null
                        : (prArgs) => {
                            assert.equal(prArgs.enableAutoMerge, false);
                            assert.equal(prArgs.authorizationMode, 'TEST_ONLY_SYNTHETIC_AUTHORIZATION');
                            assert.ok(Object.keys(prArgs.materializedDigests).length > 0);
                            prCalls.push(prArgs.stage);
                            return { created: true, prNumber: 9000 + i, headSha, stage: prArgs.stage, enableAutoMerge: false };
                        },
                    mergeAdapter: stage === 'REVIEWED_MERGE'
                        ? (mArgs) => {
                            prCalls.push(mArgs.stage);
                            return { merged: true, mergeCommitSha: headSha };
                        }
                        : null,
                });

                assert.equal(res.ok, true, `Stage ${stage} failed: ${JSON.stringify(res.reasons)}`);
                assert.equal(res.executed, true);
                assert.equal(res.lifecycleState, EXECUTION_LIFECYCLE_STATES.COMPLETED);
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

    it('refuses synthetic completion when callbacks change the observed audit chain', () => {
        const scenarios = [
            ['missing-to-empty', false, true], ['missing-to-invalid-json', false, true],
            ['empty-to-missing', false, true], ['seed-delete', true, true],
            ['seed-rewrite', true, true], ['seed-valid-append', true, true],
            ['seed-delete-no-write-audit', true, false], ['unchanged', true, true],
        ];
        for (const [scenario, seed, writeAudit] of scenarios) {
            const { dir, headSha } = makeTempGitRepo('b3-audit-drift-');
            try {
                const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
                const auditDir = delegation.auditAndRollback.appendOnlyAuditDir;
                const auditAbs = path.join(dir, auditDir);
                const target = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json';
                const actionRequest = { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] };
                const run = (callback, time, enabled) => executeAuthenticatedStage({
                    repoRoot: dir, delegation, revocations, actionRequest, receipts: makeReceipts('ADOPTION_PR'),
                    nowIso: time, mode: 'execute', executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED,
                    writeAudit: enabled, syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                    stageMaterializer: () => [{ path: target, content: 'approved' }],
                    prAdapter: () => { callback(); return { created: true, prNumber: 99, headSha, enableAutoMerge: false }; },
                });
                if (seed) {
                    assert.equal(run(() => {}, '2026-11-25T03:01:00Z', true).ok, true);
                } else if (scenario === 'empty-to-missing') {
                    fs.mkdirSync(auditAbs, { recursive: true });
                }
                let beforeCallbackNames;
                const result = run(() => {
                    beforeCallbackNames = fs.existsSync(auditAbs) ? fs.readdirSync(auditAbs).sort() : [];
                    if (scenario === 'missing-to-empty') fs.mkdirSync(auditAbs, { recursive: true });
                    if (scenario === 'empty-to-missing') fs.rmdirSync(auditAbs);
                    if (scenario === 'missing-to-invalid-json') {
                        fs.mkdirSync(auditAbs, { recursive: true });
                        fs.writeFileSync(path.join(auditAbs, 'injected.audit.v1.json'), '{');
                    }
                    if (scenario === 'seed-delete' || scenario === 'seed-delete-no-write-audit') fs.unlinkSync(path.join(auditAbs, beforeCallbackNames[0]));
                    if (scenario === 'seed-rewrite') fs.appendFileSync(path.join(auditAbs, beforeCallbackNames[0]), ' ');
                    if (scenario === 'seed-valid-append') {
                        const previous = JSON.parse(fs.readFileSync(path.join(auditAbs, beforeCallbackNames[0]), 'utf8'));
                        const next = { ...previous, evaluatedAt: '2026-11-25T03:01:30Z', previousAuditDigest: previous.receiptDigest };
                        delete next.receiptDigest;
                        next.receiptDigest = canonicalDigest(next);
                        fs.writeFileSync(path.join(auditAbs, 'inserted.audit.v1.json'), JSON.stringify(next));
                        assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir, expectedDelegationId: delegation.delegationId }).valid, true);
                    }
                }, '2026-11-25T03:02:00Z', writeAudit);
                if (scenario === 'unchanged') {
                    assert.equal(result.ok, true, scenario);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir, expectedDelegationId: delegation.delegationId }).valid, true);
                } else {
                    assert.equal(result.ok, false, scenario);
                    assert.equal(result.executed, false, scenario);
                    assert.ok(result.reasons.some((reason) => reason.code === 'AUDIT_CHAIN_CHANGED'), scenario);
                    const names = fs.existsSync(auditAbs) ? fs.readdirSync(auditAbs).filter((name) => name.endsWith('.audit.v1.json')) : [];
                    assert.equal(names.some((name) => name.includes(result.auditArtifact.receiptDigest.slice(0, 16))), false, scenario);
                }
            } finally {
                const realTemp = fs.realpathSync(tmpdir());
                const stat = fs.lstatSync(dir);
                assert.equal(stat.isSymbolicLink(), false);
                const realDir = fs.realpathSync(dir);
                const rel = path.relative(realTemp, realDir);
                assert.ok(rel && !rel.startsWith('..') && !path.isAbsolute(rel));
                fs.rmSync(realDir, { recursive: true, force: true });
            }
        }
    });

    it('checks audit chain before managed writes and merge callbacks, and fails closed on unsafe initial paths', (t) => {
        for (const scenario of ['materializer-add', 'merge-add', 'initial-invalid', 'initial-oversized', 'empty-unchanged', 'missing-leaf-junction', 'root-directory']) {
            const { dir, headSha } = makeTempGitRepo('b3-audit-boundary-');
            let junction = null;
            try {
                const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
                if (scenario === 'root-directory') delegation.auditAndRollback.appendOnlyAuditDir = '.';
                const auditDir = delegation.auditAndRollback.appendOnlyAuditDir;
                const auditAbs = path.join(dir, auditDir);
                const stage = scenario === 'merge-add' ? 'REVIEWED_MERGE' : 'ADOPTION_PR';
                if (scenario === 'initial-invalid' || scenario === 'initial-oversized' || scenario === 'empty-unchanged') {
                    fs.mkdirSync(auditAbs, { recursive: true });
                    if (scenario === 'initial-invalid') fs.writeFileSync(path.join(auditAbs, 'invalid.audit.v1.json'), '{');
                    if (scenario === 'initial-oversized') fs.writeFileSync(path.join(auditAbs, 'large.audit.v1.json'), Buffer.alloc(4 * 1024 * 1024 + 1));
                }
                if (scenario === 'missing-leaf-junction') {
                    const parent = path.dirname(auditAbs);
                    fs.mkdirSync(path.dirname(parent), { recursive: true });
                    junction = parent;
                    try { fs.symlinkSync(path.join(dir, 'missing-target'), junction, process.platform === 'win32' ? 'junction' : 'dir'); }
                    catch (err) {
                        junction = null;
                        if (['EPERM', 'EACCES', 'ENOTSUP'].includes(err.code)) { t.diagnostic(`Dangling audit-ancestor link case not run: ${err.code}`); continue; }
                        throw err;
                    }
                }
                let materializerCalls = 0;
                let downstreamCalls = 0;
                const inject = () => { fs.mkdirSync(auditAbs, { recursive: true }); fs.writeFileSync(path.join(auditAbs, 'injected.audit.v1.json'), '{'); };
                const request = { stage, proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: `anti1/authority-${stage.toLowerCase()}`, contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] };
                const result = executeAuthenticatedStage({ repoRoot: dir, delegation, revocations, actionRequest: request,
                    receipts: makeReceipts(stage), nowIso: '2026-11-25T03:02:00Z', mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: false,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState: { ...repoState,
                        completedStages: stage === 'REVIEWED_MERGE' ? ['ADOPTION_PR'] : [] } },
                    stageMaterializer: () => { materializerCalls++; if (scenario === 'materializer-add') inject();
                        return stage === 'REVIEWED_MERGE' ? [] : [{ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json', content: 'approved' }]; },
                    prAdapter: () => { downstreamCalls++; return { created: true, prNumber: 99, headSha, enableAutoMerge: false }; },
                    mergeAdapter: () => { downstreamCalls++; inject(); return { merged: true, mergeCommitSha: headSha }; },
                });
                if (scenario === 'empty-unchanged') { assert.equal(result.ok, true, scenario); continue; }
                assert.equal(result.ok, false, scenario);
                assert.equal(result.executed, false, scenario);
                const expectedCodes = scenario === 'initial-invalid'
                    ? ['AUDIT_CHAIN_TAMPERED', 'AUDIT_CHAIN_UNVERIFIABLE']
                    : ['AUDIT_CHAIN_CHANGED', 'AUDIT_CHAIN_UNVERIFIABLE'];
                assert.ok(result.reasons.some((reason) => expectedCodes.includes(reason.code)), scenario);
                if (scenario === 'initial-invalid' || scenario === 'initial-oversized' || scenario === 'missing-leaf-junction' || scenario === 'root-directory') assert.equal(materializerCalls, 0, scenario);
                if (scenario === 'materializer-add') {
                    assert.equal(downstreamCalls, 0);
                    assert.equal(fs.existsSync(path.join(dir, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json')), false);
                }
            } finally {
                const realTemp = fs.realpathSync(tmpdir());
                assert.equal(fs.lstatSync(dir).isSymbolicLink(), false);
                const realDir = fs.realpathSync(dir);
                const rel = path.relative(realTemp, realDir);
                assert.ok(rel && !rel.startsWith('..') && !path.isAbsolute(rel));
                if (junction) {
                    assert.equal(fs.lstatSync(junction).isSymbolicLink(), true);
                    if (process.platform === 'win32') fs.rmdirSync(junction); else fs.unlinkSync(junction);
                }
                fs.rmSync(realDir, { recursive: true, force: true });
            }
        }
    });

    it('does not call the synthetic PR adapter if managed writes change the observed audit chain', () => {
        for (const [overlap, writeAudit] of [[true, false], [true, true], [false, false]]) {
            const { dir, headSha } = makeTempGitRepo('b3-audit-materialized-');
            try {
                const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
                const auditDir = 'docs/knowledge/releases/research-audit';
                if (writeAudit) seedAuditStages(dir, auditDir, delegation.delegationId, STAGES.slice(0, 4));
                const target = overlap ? `${auditDir}/injected.audit.v1.json` : 'docs/knowledge/releases/independent.json';
                let prCalls = 0;
                const result = executeAuthenticatedStage({
                    repoRoot: dir, delegation, revocations,
                    actionRequest: { stage: 'EDITORIAL_REVIEW', proposerId: 'anti1-agent', targetHeadSha: headSha,
                        branch: 'anti1/authority-editorial_review', contractIds: ['MDC-SUPBR/1'],
                        decisionKeys: ['MDC-SUPBR/1#SUP-BR'], unitDigests: ['c'.repeat(64)] },
                    receipts: makeReceipts('EDITORIAL_REVIEW'), nowIso: '2026-11-25T03:02:00Z', mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit,
                    auditDirOverride: auditDir,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState: { ...repoState,
                        completedStages: STAGES.slice(0, 4), adoptionPrMergedToMain: true } },
                    stageMaterializer: () => [{ path: target, content: '{' }],
                    prAdapter: () => { prCalls++; return { created: true, prNumber: 99, headSha, enableAutoMerge: false }; },
                });
                if (overlap) {
                    assert.equal(result.ok, false);
                    assert.equal(result.executed, false);
                    assert.ok(result.reasons.some((reason) => reason.code === 'AUDIT_CHAIN_CHANGED'));
                    assert.equal(prCalls, 0);
                    assert.equal(result.auditArtifact.allowed, false);
                    // No rollback is claimed: the managed write already occurred.
                    assert.equal(fs.readFileSync(path.join(dir, target), 'utf8'), '{');
                    assert.equal(fs.readdirSync(path.join(dir, auditDir)).length, writeAudit ? 5 : 1);
                } else {
                    assert.equal(result.ok, true);
                    assert.equal(prCalls, 1);
                }
            } finally {
                const realTemp = fs.realpathSync(tmpdir());
                assert.equal(fs.lstatSync(dir).isSymbolicLink(), false);
                const realDir = fs.realpathSync(dir);
                const rel = path.relative(realTemp, realDir);
                assert.ok(rel && !rel.startsWith('..') && !path.isAbsolute(rel));
                fs.rmSync(realDir, { recursive: true, force: true });
            }
        }
    });

    it('reconstructs audit order from digest links and rejects forks or disconnected receipts', () => {
        const { dir, headSha } = makeTempGitRepo('b3-digest-order-');
        try {
            const makeRecord = (previousAuditDigest, evaluatedAt, stage = 'ADOPTION_PR') => {
                const payload = { schema: AUTONOMOUS_AUDIT_RECEIPT_SCHEMA, mode: 'execute', allowed: true,
                    decisionClass: DECISION_CLASS.AUTO_EXECUTE, delegationId: 'synthetic-delegation',
                    stage, evaluatedAt, previousAuditDigest };
                return { ...payload, receiptDigest: canonicalDigest(payload) };
            };
            const first = makeRecord('0'.repeat(64), '2026-11-25T03:02:00Z');
            const second = makeRecord(first.receiptDigest, '2026-11-25T03:01:00Z', 'REVIEWED_MERGE');
            const third = makeRecord(second.receiptDigest, '2026-11-25T03:01:00.001Z', 'RUNTIME_BASE_MOVE');
            const fourth = makeRecord(third.receiptDigest, '2026-11-25T03:01:00.001Z', 'WITHHELD_REGISTRATION');
            const writeCase = (name, records) => {
                const auditDir = `audit-${name}`;
                const abs = path.join(dir, auditDir);
                fs.mkdirSync(abs);
                records.forEach(([file, record]) => fs.writeFileSync(path.join(abs, `${file}.audit.v1.json`),
                    typeof record === 'string' ? record : JSON.stringify(record)));
                return verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir, expectedDelegationId: 'synthetic-delegation' });
            };
            // Reverse lexical filenames, earlier timestamps, mixed fractional spelling and equal timestamps.
            const valid = writeCase('valid', [['z', first], ['y', second], ['b', third], ['a', fourth]]);
            assert.equal(valid.valid, true);
            assert.equal(valid.headAuditDigest, fourth.receiptDigest);
            assert.deepEqual(valid.completedStages, ['ADOPTION_PR', 'REVIEWED_MERGE', 'RUNTIME_BASE_MOVE', 'WITHHELD_REGISTRATION']);
            assert.deepEqual(valid.entries.map((entry) => entry.file), ['z.audit.v1.json', 'y.audit.v1.json', 'b.audit.v1.json', 'a.audit.v1.json']);
            const fork = makeRecord(first.receiptDigest, '2026-11-25T03:03:00Z', 'EDITORIAL_REVIEW');
            const anotherRoot = makeRecord('0'.repeat(64), '2026-11-25T03:04:00Z', 'EDITORIAL_REVIEW');
            const orphan = makeRecord('a'.repeat(64), '2026-11-25T03:05:00Z', 'PUBLIC_RELEASE');
            const tampered = { ...second, stage: 'PUBLIC_RELEASE' };
            const foreign = { ...makeRecord(first.receiptDigest, '2026-11-25T03:06:00Z', 'PUBLIC_RELEASE'), delegationId: 'foreign' };
            const foreignPayload = { ...foreign }; delete foreignPayload.receiptDigest;
            foreign.receiptDigest = canonicalDigest(foreignPayload);
            const withDelegation = (value, omit = false) => {
                const payload = { ...first };
                delete payload.receiptDigest;
                if (omit) delete payload.delegationId;
                else payload.delegationId = value;
                return { ...payload, receiptDigest: canonicalDigest(payload) };
            };
            for (const [name, records] of [
                ['fork', [['a', first], ['b', second], ['c', fork]]],
                ['roots', [['a', first], ['b', anotherRoot]]],
                ['duplicate', [['a', first], ['b', first]]],
                ['orphan', [['a', first], ['b', orphan]]],
                ['tampered', [['a', first], ['b', tampered]]],
                ['foreign', [['a', first], ['b', foreign]]],
                ['missing-delegation', [['a', withDelegation(null, true)]]],
                ['null-delegation', [['a', withDelegation(null)]]],
                ['empty-delegation', [['a', withDelegation('')]]],
                ['nonstring-delegation', [['a', withDelegation(42)]]],
                ['wrong-delegation', [['a', withDelegation('other')]]],
                ['invalid-json', [['a', first], ['b', '{']]],
            ]) {
                const result = writeCase(name, records);
                assert.equal(result.valid, false, name);
                assert.equal(result.headAuditDigest, '0'.repeat(64), name);
                assert.deepEqual(result.completedStages, [], name);
                assert.ok(result.problems.length > 0, name);
            }
            // Exercise real synthetic appends as well as hand-built chain fixtures.
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
            const request = { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] };
            const run = (nowIso) => executeAuthenticatedStage({ repoRoot: dir, delegation, revocations,
                actionRequest: request, receipts: makeReceipts('ADOPTION_PR'), nowIso, mode: 'execute',
                executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                stageMaterializer: () => [{ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json', content: 'approved' }],
                prAdapter: () => ({ created: true, prNumber: 99, headSha, enableAutoMerge: false }) });
            assert.equal(run('2026-11-25T03:02:00Z').ok, true);
            assert.equal(run('2026-11-25T03:01:00Z').ok, true);
            assert.equal(run('2026-11-25T03:01:00.001Z').ok, true);
            const written = verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir,
                expectedDelegationId: delegation.delegationId });
            assert.equal(written.valid, true);
            assert.equal(written.count, 3);
        } finally {
            const temp = fs.realpathSync(tmpdir());
            assert.equal(fs.lstatSync(dir).isSymbolicLink(), false);
            const real = fs.realpathSync(dir);
            const rel = path.relative(temp, real);
            assert.ok(rel && !rel.startsWith('..') && !path.isAbsolute(rel));
            fs.rmSync(real, { recursive: true, force: true });
        }
    });

    it('preflights the whole synthetic write batch before any file, audit, or PR side effect', (t) => {
        const { dir, headSha } = makeTempGitRepo('b3-auth-batch-');
        const outside = fs.mkdtempSync(path.join(tmpdir(), 'b3-auth-outside-'));
        const createdLinks = new Map();
        const unlinkCreatedLink = (linkPath) => {
            const kind = createdLinks.get(linkPath);
            if (!kind) return;
            assert.equal(fs.lstatSync(linkPath).isSymbolicLink(), true);
            if (kind === 'junction' && process.platform === 'win32') fs.rmdirSync(linkPath);
            else fs.unlinkSync(linkPath);
            createdLinks.delete(linkPath);
        };
        try {
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
            const first = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json';
            const second = 'docs/planning/adoption/v2/SUPBR.adoption.v2.json';
            const firstAbs = path.join(dir, first);
            fs.mkdirSync(path.dirname(firstAbs), { recursive: true });
            fs.writeFileSync(firstAbs, 'sentinel\n');
            let prCalls = 0;
            const run = (writes) => executeAuthenticatedStage({
                repoRoot: dir, delegation, revocations,
                actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                stageMaterializer: () => writes,
                prAdapter: () => { prCalls += 1; return { created: true, prNumber: 99, headSha, enableAutoMerge: false }; },
            });
            let getterCalls = 0;
            const getterItem = { path: second, get content() { getterCalls += 1; return 'bad'; } };
            for (const item of [
                { path: 'backend/src/routes/starRoutes.js', content: 'bad' },
                { path: '../outside', content: 'bad' },
                { path: 'unrelated/new/file.json', content: 'bad' },
                { path: `./${first}`, content: 'bad' },
                { path: 'docs/planning/adoption/v2/CON.json', content: 'bad' },
                { path: 'docs/planning/adoption/v2/lpt1.txt', content: 'bad' },
                { path: second, content: null },
                getterItem,
            ]) {
                assert.throws(() => run([{ path: first, content: 'changed' }, item]), /MATERIALIZE|UNSAFE/);
                assert.equal(fs.readFileSync(firstAbs, 'utf8'), 'sentinel\n');
                assert.equal(fs.existsSync(path.join(dir, 'unrelated')), false);
                assert.equal(fs.existsSync(path.join(dir, delegation.auditAndRollback.appendOnlyAuditDir)), false);
                assert.equal(prCalls, 0);
            }
            assert.equal(getterCalls, 0);
            // Invalid later entries must not create an initially absent parent for the first.
            const absentFirst = 'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json';
            assert.throws(() => run([{ path: absentFirst, content: 'first' }, { path: '../bad', content: 'bad' }]), /UNSAFE|MATERIALIZE/);
            assert.equal(fs.existsSync(path.join(dir, 'backend')), false);
            if (process.platform === 'win32') {
                assert.throws(() => run([{ path: first, content: 'first' }, { path: first.toLowerCase(), content: 'duplicate' }]), /MATERIALIZE/);
                assert.equal(fs.readFileSync(firstAbs, 'utf8'), 'sentinel\n');
            }
            seedAuditStages(dir, delegation.auditAndRollback.appendOnlyAuditDir, delegation.delegationId, STAGES.slice(0, 4));
            const editorial = (writes) => executeAuthenticatedStage({
                repoRoot: dir, delegation, revocations,
                actionRequest: { stage: 'EDITORIAL_REVIEW', proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: 'anti1/authority-editorial_review', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'], unitDigests: ['c'.repeat(64)] },
                receipts: makeReceipts('EDITORIAL_REVIEW'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState: { ...repoState, completedStages: STAGES.slice(0, 4), adoptionPrMergedToMain: true } },
                stageMaterializer: () => writes,
                prAdapter: () => { prCalls += 1; return { created: true, prNumber: 99, headSha, enableAutoMerge: false }; },
            });
            assert.throws(() => editorial([
                { path: 'docs/knowledge/releases/synthetic', content: 'first' },
                { path: 'docs/knowledge/releases/synthetic/child.json', content: 'second' },
            ]), /MATERIALIZE_DUPLICATE_OR_CONFLICTING_PATH/);
            assert.throws(() => editorial([
                { path: 'docs/knowledge/releases/synthetic/child.json', content: 'first' },
                { path: 'docs/knowledge/releases/synthetic', content: 'second' },
            ]), /MATERIALIZE_DUPLICATE_OR_CONFLICTING_PATH/);
            for (const invalidName of ['bad?.json', 'bad*.json', 'bad".json', 'bad<.json', 'bad>.json', 'bad|.json', 'bad\u0001.json', 'COM¹.json', 'lpt³.txt', 'NUL .txt']) {
                assert.throws(() => editorial([
                    { path: 'docs/knowledge/releases/safe.json', content: 'first' },
                    { path: `docs/knowledge/releases/${invalidName}`, content: 'second' },
                ]), /MATERIALIZE_PATH_ALIAS_FORBIDDEN/);
            }
            if (process.platform === 'win32') {
                assert.throws(() => editorial([
                    { path: 'docs/knowledge/releases/Synthetic.json', content: 'first' },
                    { path: 'docs/knowledge/releases/synthetic.json', content: 'second' },
                ]), /MATERIALIZE_DUPLICATE_OR_CONFLICTING_PATH/);
            }
            assert.equal(fs.existsSync(path.join(dir, 'docs/knowledge')), false);
            assert.equal(prCalls, 0);

            // A dangling target link must not create its absent destination outside the repo.
            const secondAbs = path.join(dir, second);
            const outsideTarget = path.join(outside, 'absent.json');
            let linkCreated = false;
            try {
                fs.symlinkSync(outsideTarget, secondAbs, 'file');
                linkCreated = true;
                createdLinks.set(secondAbs, 'file');
            } catch (err) {
                if (!['EPERM', 'EACCES', 'ENOSYS'].includes(err.code)) throw err;
                t.diagnostic(`Dangling file symlink case not run: ${err.code}`);
            }
            if (linkCreated) {
                assert.throws(() => run([{ path: first, content: 'changed' }, { path: second, content: 'bad' }]), /SYMLINK/);
                assert.equal(fs.readFileSync(firstAbs, 'utf8'), 'sentinel\n');
                assert.equal(fs.existsSync(outsideTarget), false);
                assert.equal(prCalls, 0);
                unlinkCreatedLink(secondAbs);
            }
            const ancestor = path.join(dir, 'backend/src/knowledge/semantics/domainContracts');
            fs.mkdirSync(path.dirname(ancestor), { recursive: true });
            let junctionCreated = false;
            try {
                fs.symlinkSync(outside, ancestor, process.platform === 'win32' ? 'junction' : 'dir');
                junctionCreated = true;
                createdLinks.set(ancestor, 'junction');
            } catch (err) {
                if (!['EPERM', 'EACCES', 'ENOSYS'].includes(err.code)) throw err;
                t.diagnostic(`Directory junction case not run: ${err.code}`);
            }
            if (junctionCreated) {
                assert.throws(() => run([{ path: first, content: 'changed' }, { path: absentFirst, content: 'bad' }]), /SYMLINK/);
                assert.equal(fs.readFileSync(firstAbs, 'utf8'), 'sentinel\n');
                assert.equal(fs.existsSync(path.join(outside, 'adoptionPins.v2.json')), false);
                assert.equal(prCalls, 0);
                unlinkCreatedLink(ancestor);
            }
            const outsideExisting = path.join(outside, 'existing.json');
            fs.writeFileSync(outsideExisting, 'outside sentinel\n');
            let hardlinkCreated = false;
            try {
                fs.linkSync(outsideExisting, secondAbs);
                hardlinkCreated = true;
            } catch (err) {
                if (!['EPERM', 'EACCES', 'ENOSYS', 'EXDEV', 'ENOTSUP'].includes(err.code)) throw err;
                t.diagnostic(`Hardlink case not run: ${err.code}`);
            }
            if (hardlinkCreated) {
                assert.throws(() => run([{ path: first, content: 'changed' }, { path: second, content: 'bad' }]), /HARDLINK/);
                assert.equal(fs.readFileSync(firstAbs, 'utf8'), 'sentinel\n');
                assert.equal(fs.readFileSync(outsideExisting, 'utf8'), 'outside sentinel\n');
                assert.equal(prCalls, 0);
                fs.unlinkSync(secondAbs);
            }
            const valid = run([{ path: first, content: 'first\r\n' }, { path: second, content: 'second\n' }]);
            assert.equal(valid.executed, true);
            assert.equal(fs.readFileSync(firstAbs, 'utf8'), 'first\n');
            assert.equal(fs.readFileSync(secondAbs, 'utf8'), 'second\n');
            assert.equal(prCalls, 1);
        } finally {
            const realTemp = fs.realpathSync(tmpdir());
            for (const target of [dir, outside]) {
                const realTarget = fs.realpathSync(target);
                const relativeTarget = path.relative(realTemp, realTarget);
                assert.ok(relativeTarget && !relativeTarget.startsWith('..') && !path.isAbsolute(relativeTarget));
            }
            // Never recursively remove a test root while any created junction remains.
            for (const linkPath of createdLinks.keys()) unlinkCreatedLink(linkPath);
            fs.rmSync(dir, { recursive: true, force: true });
            fs.rmSync(outside, { recursive: true, force: true });
        }
    });

    it('rejects changed or unverifiable materialized bytes after a synthetic PR callback', () => {
        const scenarios = ['same-length', 'crlf', 'deleted', 'directory', 'multiple', 'throw-after-change', 'result-getter', 'result-proxy', 'result-inherited', 'extra-getter', 'valid'];
        if (process.platform === 'win32') scenarios.push('second-readonly');
        for (const scenario of scenarios) {
            const { dir, headSha } = makeTempGitRepo('b3-auth-postcondition-');
            try {
                const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
                const first = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json';
                const second = 'docs/planning/adoption/v2/SUPBR.adoption.v2.json';
                const files = [{ path: first, content: 'abc\n' }, { path: second, content: 'def\n' }];
                const secondAbs = path.join(dir, second);
                if (scenario === 'second-readonly') {
                    fs.mkdirSync(path.dirname(secondAbs), { recursive: true });
                    fs.writeFileSync(secondAbs, 'readonly sentinel\n');
                    fs.chmodSync(secondAbs, 0o444);
                }
                let sawFrozen = false;
                let getterCalls = 0;
                const inheritedKeys = ['created', 'prNumber', 'headSha', 'enableAutoMerge'];
                const savedPrototypeFields = new Map(inheritedKeys.map((key) => [key, Object.getOwnPropertyDescriptor(Object.prototype, key)]));
                let result;
                try {
                    result = executeAuthenticatedStage({
                    repoRoot: dir, delegation, revocations,
                    actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                        branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                    receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                    stageMaterializer: () => files,
                    prAdapter: (args) => {
                        sawFrozen = Object.isFrozen(args.materializedFiles) && Object.isFrozen(args.materializedDigests);
                        assert.throws(() => args.materializedFiles.push('unexpected'));
                        assert.throws(() => { args.materializedDigests[first] = '0'.repeat(64); });
                        const target = path.join(dir, first);
                        if (scenario === 'same-length') fs.writeFileSync(target, 'xyz\n');
                        if (scenario === 'crlf') fs.writeFileSync(target, 'abc\r\n');
                        if (scenario === 'deleted') fs.unlinkSync(target);
                        if (scenario === 'directory') { fs.unlinkSync(target); fs.mkdirSync(target); }
                        if (scenario === 'multiple') fs.writeFileSync(path.join(dir, second), 'uvw\n');
                        if (scenario === 'throw-after-change') { fs.writeFileSync(target, 'xyz\n'); throw new Error('synthetic callback failure'); }
                        const safeResult = { created: true, prNumber: 99, headSha, enableAutoMerge: false };
                        if (scenario === 'result-getter') {
                            Object.defineProperty(safeResult, 'headSha', { get() { getterCalls += 1; fs.writeFileSync(target, 'bad\n'); return headSha; } });
                        }
                        if (scenario === 'extra-getter') {
                            Object.defineProperty(safeResult, 'extra', { enumerable: true, get() { getterCalls += 1; fs.writeFileSync(target, 'bad\n'); return {}; } });
                        }
                        if (scenario === 'result-inherited') {
                            for (const [key, value] of Object.entries(safeResult)) {
                                Object.defineProperty(Object.prototype, key, { configurable: true, get() { getterCalls += 1; return value; } });
                            }
                            return {};
                        }
                        if (scenario === 'result-proxy') return new Proxy(safeResult, { get() { getterCalls += 1; fs.writeFileSync(target, 'bad\n'); return headSha; } });
                        return safeResult;
                    },
                    });
                } finally {
                    for (const [key, descriptor] of savedPrototypeFields) {
                        if (descriptor) Object.defineProperty(Object.prototype, key, descriptor);
                        else delete Object.prototype[key];
                    }
                }
                assert.equal(sawFrozen, scenario !== 'second-readonly', scenario);
                assert.equal(getterCalls, 0, scenario);
                assert.equal(result.materializedFiles.length, scenario === 'second-readonly' ? 1 : 2, scenario);
                assert.equal(result.materializedDigests[first], createHash('sha256').update('abc\n').digest('hex'), scenario);
                if (scenario === 'valid' || scenario === 'extra-getter') {
                    assert.equal(result.ok, true);
                    assert.equal(result.lifecycleState, EXECUTION_LIFECYCLE_STATES.COMPLETED);
                    assert.equal(Object.hasOwn(result.prResult, 'extra'), false);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 1);
                } else {
                    assert.equal(result.ok, false, scenario);
                    assert.equal(result.executed, false, scenario);
                    assert.equal(result.lifecycleState, EXECUTION_LIFECYCLE_STATES.FAILED, scenario);
                    assert.equal(result.productionAuthorityGranted, false, scenario);
                    const expectedCodes = scenario.startsWith('result-') ? ['PR_CREATION_POSTCONDITION_FAILED'] : scenario === 'second-readonly' ? ['MATERIALIZATION_WRITE_FAILED'] : ['MATERIALIZED_BYTES_MISMATCH', 'MATERIALIZED_BYTES_UNVERIFIABLE'];
                    assert.ok(result.reasons.some((r) => expectedCodes.includes(r.code)), scenario);
                    if (scenario === 'throw-after-change') assert.ok(result.reasons.some((r) => r.code === 'PR_CALLBACK_FAILED'));
                    if (scenario === 'second-readonly') assert.equal(fs.readFileSync(secondAbs, 'utf8'), 'readonly sentinel\n');
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 0, scenario);
                }
            } finally {
                const realTemp = fs.realpathSync(tmpdir());
                assert.equal(fs.lstatSync(dir).isSymbolicLink(), false);
                const resolvedRoot = fs.realpathSync(dir);
                const relativeRoot = path.relative(realTemp, resolvedRoot);
                assert.ok(relativeRoot && !relativeRoot.startsWith('..') && !path.isAbsolute(relativeRoot));
                const secondAbs = path.join(dir, 'docs/planning/adoption/v2/SUPBR.adoption.v2.json');
                if (scenario === 'second-readonly' && fs.existsSync(secondAbs)) {
                    assert.equal(fs.lstatSync(secondAbs).isSymbolicLink(), false);
                    fs.chmodSync(secondAbs, 0o666);
                }
                fs.rmSync(dir, { recursive: true, force: true });
            }
        }
    });

    it('reconciles the synthetic PR callback head with the original target and local HEAD', () => {
        for (const scenario of ['valid', 'fake-sha', 'commit-old', 'commit-new', 'broken-git', 'mutated-target']) {
            const { dir, headSha } = makeTempGitRepo('b3-auth-pr-head-');
            try {
                const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
                const file = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json';
                const request = { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] };
                const result = executeAuthenticatedStage({
                    repoRoot: dir, delegation, revocations, actionRequest: request,
                    receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                    stageMaterializer: () => [{ path: file, content: 'expected\n' }],
                    prAdapter: () => {
                        let callbackHead = headSha;
                        if (scenario === 'fake-sha') callbackHead = 'b'.repeat(40);
                        if (scenario === 'commit-old' || scenario === 'commit-new') {
                            execFileSync('git', ['add', '--', file], { cwd: dir, stdio: 'ignore' });
                            execFileSync('git', ['commit', '-m', 'synthetic callback commit'], { cwd: dir, stdio: 'ignore' });
                            if (scenario === 'commit-new') callbackHead = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: dir, encoding: 'utf8' }).trim();
                        }
                        if (scenario === 'broken-git') fs.renameSync(path.join(dir, '.git'), path.join(dir, '.git-disabled'));
                        if (scenario === 'mutated-target') request.targetHeadSha = 'b'.repeat(40);
                        return { created: true, prNumber: 99, headSha: callbackHead, enableAutoMerge: false };
                    },
                });
                assert.equal(result.postCallbackHeadRevalidation.expectedHeadSha, headSha, scenario);
                assert.equal(fs.readFileSync(path.join(dir, file), 'utf8'), 'expected\n', scenario);
                if (scenario === 'valid') {
                    assert.equal(result.ok, true);
                    assert.equal(result.postCallbackHeadRevalidation.valid, true);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 1);
                } else {
                    assert.equal(result.ok, false, scenario);
                    assert.equal(result.executed, false, scenario);
                    assert.equal(result.lifecycleState, EXECUTION_LIFECYCLE_STATES.FAILED, scenario);
                    assert.equal(result.productionAuthorityGranted, false, scenario);
                    assert.equal(result.postCallbackHeadRevalidation.valid, false, scenario);
                    assert.ok(result.reasons.some((r) => r.code === (scenario === 'broken-git' ? 'PR_HEAD_UNVERIFIABLE' : 'PR_HEAD_MISMATCH')), scenario);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 0, scenario);
                }
            } finally {
                const realTemp = fs.realpathSync(tmpdir());
                assert.equal(fs.lstatSync(dir).isSymbolicLink(), false);
                const relativeRoot = path.relative(realTemp, fs.realpathSync(dir));
                assert.ok(relativeRoot && !relativeRoot.startsWith('..') && !path.isAbsolute(relativeRoot));
                fs.rmSync(dir, { recursive: true, force: true });
            }
        }
    });

    it('contains audit writes, rejects aliases and junction swaps, and exclusively creates receipts', (t) => {
        const { dir, headSha } = makeTempGitRepo('b3-audit-contained-');
        const outside = fs.mkdtempSync(path.join(tmpdir(), 'b3-audit-outside-'));
        const links = new Map();
        const unlinkJunction = (link) => {
            if (!links.has(link)) return;
            const kind = links.get(link);
            assert.equal(fs.lstatSync(link).isSymbolicLink(), true);
            if (kind === 'junction' && process.platform === 'win32') fs.rmdirSync(link); else fs.unlinkSync(link);
            links.delete(link);
        };
        try {
            fs.writeFileSync(path.join(outside, 'sentinel.txt'), 'outside sentinel\n');
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
            const decision = { delegationId: delegation.delegationId, stage: 'ADOPTION_PR', decisionClass: 'DENY', allowed: true, reasons: [], evaluatedAt: '2026-11-25T03:01:00Z', targetHeadSha: null, verifiedBaseSha: null, auditDigest: null };
            const base = { actionRequest: {}, repoState: {}, receipts: {}, decision, prPlan: { singleStageOnly: true }, mergePolicy: { compliant: true }, mode: 'dry-run', repoRoot: dir };
            const direct = (auditDir, writeAudit = true) => buildAppendOnlyAuditArtifact({ ...base, delegation: { delegationId: delegation.delegationId, auditAndRollback: { appendOnlyAuditDir: auditDir } }, writeAudit });
            const invalid = ['/absolute', 'C:\\outside', '\\\\server\\share', '../escape', 'audit/../escape', 'audit:stream', 'audit/bad?.json', 'audit/NUL.txt', 'audit/COM¹.txt', 'audit/end. ', '.GiT/nested', 'docs/.GIT/nested', 'BACKEND/SRC/ROUTES/audit', 'docs/knowledge/releases/audit'];
            for (const name of invalid) assert.throws(() => direct(name), /AUDIT_WRITE_(DIR_INVALID|FORBIDDEN_PATH)/, name);
            assert.doesNotThrow(() => direct('../invalid-but-not-written', false));
            assert.equal(fs.readdirSync(outside).join(','), 'sentinel.txt');

            // A valid dry-run audit remains supported; duplicate creation never replaces it.
            direct('docs/engineering/safe-audit');
            const auditDir = path.join(dir, 'docs/engineering/safe-audit');
            const [receipt] = fs.readdirSync(auditDir);
            const before = fs.readFileSync(path.join(auditDir, receipt));
            assert.throws(() => direct('docs/engineering/safe-audit'), /AUDIT_CHAIN_PREDECESSOR_MISMATCH|AUDIT_WRITE_APPEND_ONLY_VIOLATION/);
            assert.deepEqual(fs.readFileSync(path.join(auditDir, receipt)), before);

            // Both direct audit and dry-run caller reject an existing outside junction.
            const junction = path.join(dir, 'redirect');
            let canLink = false;
            try {
                fs.symlinkSync(outside, junction, process.platform === 'win32' ? 'junction' : 'dir');
                links.set(junction, 'junction'); canLink = true;
            } catch (err) {
                if (!['EPERM', 'EACCES', 'ENOSYS'].includes(err.code)) throw err;
                t.diagnostic(`Directory junction cases not run: ${err.code}`);
            }
            if (canLink) {
                assert.throws(() => direct('redirect'), /AUDIT_WRITE_SYMLINK_FORBIDDEN/);
                const redirected = { ...delegation, auditAndRollback: { ...delegation.auditAndRollback, appendOnlyAuditDir: 'redirect' } };
                assert.throws(() => runStagedAutonomousExecutor({ delegation: redirected, revocations, repoState,
                    actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha },
                    receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T03:01:00Z', mode: 'dry-run', writeAudit: true, repoRoot: dir }), /AUDIT_WRITE_SYMLINK_FORBIDDEN/);
                unlinkJunction(junction);

                // Swap in a junction from the PR callback, after the initial audit scan.
                const auditRel = delegation.auditAndRollback.appendOnlyAuditDir;
                const callbackJunction = path.join(dir, auditRel);
                const changedChain = executeAuthenticatedStage({
                    repoRoot: dir, delegation, revocations,
                    actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                        branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                    receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                    stageMaterializer: () => [{ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json', content: 'expected\n' }],
                    prAdapter: () => {
                        fs.mkdirSync(path.dirname(callbackJunction), { recursive: true });
                        fs.symlinkSync(outside, callbackJunction, process.platform === 'win32' ? 'junction' : 'dir');
                        links.set(callbackJunction, 'junction');
                        return { created: true, prNumber: 99, headSha, enableAutoMerge: false };
                    },
                });
                assert.equal(changedChain.ok, false);
                assert.equal(changedChain.executed, false);
                assert.ok(changedChain.reasons.some((reason) => reason.code === 'AUDIT_CHAIN_CHANGED'));
                assert.equal(changedChain.auditArtifact.allowed, false);
                assert.deepEqual(fs.readdirSync(outside), ['sentinel.txt']);
                assert.equal(fs.readFileSync(path.join(outside, 'sentinel.txt'), 'utf8'), 'outside sentinel\n');
                unlinkJunction(callbackJunction);
            }
            // existsSync is false for a dangling link; lstat must still reject it.
            const danglingDir = 'docs/engineering/dangling-audit';
            const pending = direct(danglingDir, false);
            const danglingAbsDir = path.join(dir, danglingDir);
            fs.mkdirSync(danglingAbsDir, { recursive: true });
            const dangling = path.join(danglingAbsDir, `ADOPTION_PR-${pending.receiptDigest.slice(0, 16)}.audit.v1.json`);
            const absentOutside = path.join(outside, 'absent.json');
            let fileLink = false;
            try {
                fs.symlinkSync(absentOutside, dangling, 'file');
                links.set(dangling, 'file'); fileLink = true;
            } catch (err) {
                if (!['EPERM', 'EACCES', 'ENOSYS'].includes(err.code)) throw err;
                t.diagnostic(`Dangling audit-file link case not run: ${err.code}`);
            }
            if (fileLink) {
                assert.throws(() => direct(danglingDir), /AUDIT_WRITE_SYMLINK_FORBIDDEN/);
                assert.equal(fs.existsSync(absentOutside), false);
                unlinkJunction(dangling);
            }
        } finally {
            const realTemp = fs.realpathSync(tmpdir());
            for (const target of [dir, outside]) {
                assert.equal(fs.lstatSync(target).isSymbolicLink(), false);
                const relativeTarget = path.relative(realTemp, fs.realpathSync(target));
                assert.ok(relativeTarget && !relativeTarget.startsWith('..') && !path.isAbsolute(relativeTarget));
            }
            for (const link of links.keys()) unlinkJunction(link);
            fs.rmSync(dir, { recursive: true, force: true });
            fs.rmSync(outside, { recursive: true, force: true });
        }
    });

    it('requires a safe synthetic merge result to match the original target and actual current local commit', () => {
        const scenarios = ['current-head', 'nonexistent', 'blob', 'orphan', 'old-ancestor', 'drift', 'broken-git', 'head-is-blob', 'head-is-tag', 'target-change', 'getter', 'proxy', 'extra-getter', 'inherited-fields', 'throw'];
        for (const scenario of scenarios) {
            const { dir, headSha: initialHead } = makeTempGitRepo('b3-auth-merge-head-');
            try {
                let headSha = initialHead;
                if (scenario === 'old-ancestor') {
                    fs.writeFileSync(path.join(dir, 'advance.txt'), 'advance\n');
                    execFileSync('git', ['add', '--', 'advance.txt'], { cwd: dir, stdio: 'ignore' });
                    execFileSync('git', ['commit', '-m', 'advance'], { cwd: dir, stdio: 'ignore' });
                    headSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: dir, encoding: 'utf8' }).trim();
                }
                const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
                seedAuditStages(dir, delegation.auditAndRollback.appendOnlyAuditDir, delegation.delegationId, [STAGES[0]]);
                const request = { stage: 'REVIEWED_MERGE', proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: 'anti1/authority-reviewed_merge', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] };
                let getterCalls = 0;
                const savedPrototypeFields = new Map(['merged', 'mergeCommitSha'].map((key) => [key, Object.getOwnPropertyDescriptor(Object.prototype, key)]));
                let result;
                try {
                    result = executeAuthenticatedStage({
                    repoRoot: dir, delegation, revocations, actionRequest: request,
                    receipts: makeReceipts('REVIEWED_MERGE'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState: { ...repoState, completedStages: ['ADOPTION_PR'] } },
                    mergeAdapter: () => {
                        let callbackSha = headSha;
                        if (scenario === 'nonexistent') callbackSha = 'f'.repeat(40);
                        if (scenario === 'blob' || scenario === 'head-is-blob') callbackSha = execFileSync('git', ['rev-parse', 'HEAD:README.md'], { cwd: dir, encoding: 'utf8' }).trim();
                        if (scenario === 'orphan') callbackSha = execFileSync('git', ['commit-tree', 'HEAD^{tree}', '-m', 'synthetic orphan'], { cwd: dir, encoding: 'utf8' }).trim();
                        if (scenario === 'old-ancestor') callbackSha = initialHead;
                        if (scenario === 'drift') {
                            fs.writeFileSync(path.join(dir, 'drift.txt'), 'drift\n');
                            execFileSync('git', ['add', '--', 'drift.txt'], { cwd: dir, stdio: 'ignore' });
                            execFileSync('git', ['commit', '-m', 'drift'], { cwd: dir, stdio: 'ignore' });
                        }
                        if (scenario === 'broken-git') fs.renameSync(path.join(dir, '.git'), path.join(dir, '.git-disabled'));
                        if (scenario === 'head-is-blob') fs.writeFileSync(path.join(dir, '.git', 'HEAD'), `${callbackSha}\n`);
                        if (scenario === 'head-is-tag') {
                            execFileSync('git', ['tag', '-a', 'synthetic-tag', '-m', 'synthetic'], { cwd: dir, stdio: 'ignore' });
                            const tagSha = execFileSync('git', ['rev-parse', 'refs/tags/synthetic-tag'], { cwd: dir, encoding: 'utf8' }).trim();
                            fs.writeFileSync(path.join(dir, '.git', 'HEAD'), `${tagSha}\n`);
                        }
                        if (scenario === 'target-change') request.targetHeadSha = 'b'.repeat(40);
                        if (scenario === 'throw') throw new Error('synthetic callback failure');
                        if (scenario === 'inherited-fields') {
                            Object.defineProperty(Object.prototype, 'merged', { configurable: true, get() { getterCalls += 1; return true; } });
                            Object.defineProperty(Object.prototype, 'mergeCommitSha', { configurable: true, get() { getterCalls += 1; return callbackSha; } });
                            return {};
                        }
                        const reply = { merged: true, mergeCommitSha: callbackSha };
                        if (scenario === 'getter') Object.defineProperty(reply, 'mergeCommitSha', { get() { getterCalls += 1; return callbackSha; } });
                        if (scenario === 'extra-getter') Object.defineProperty(reply, 'extra', { enumerable: true, get() { getterCalls += 1; return {}; } });
                        if (scenario === 'proxy') return new Proxy(reply, { get() { getterCalls += 1; return callbackSha; } });
                        return reply;
                    },
                    });
                } finally {
                    for (const [key, descriptor] of savedPrototypeFields) {
                        if (descriptor) Object.defineProperty(Object.prototype, key, descriptor);
                        else delete Object.prototype[key];
                    }
                }
                assert.equal(getterCalls, 0, scenario);
                assert.equal(result.productionAuthorityGranted, false, scenario);
                assert.equal(result.postMergeHeadRevalidation.expectedHeadSha, headSha, scenario);
                if (scenario === 'head-is-tag') {
                    assert.notEqual(result.postMergeHeadRevalidation.observedHeadSha, headSha);
                    assert.equal(result.postMergeHeadRevalidation.observedCommitSha, headSha);
                }
                if (scenario === 'current-head' || scenario === 'extra-getter') {
                    // This is only a matching synthetic commit, not proof of a real merge.
                    assert.equal(result.ok, true, scenario);
                    assert.equal(result.postMergeHeadRevalidation.valid, true, scenario);
                    assert.equal(Object.hasOwn(result.mergeResult, 'extra'), false);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 2);
                } else {
                    assert.equal(result.ok, false, scenario);
                    assert.equal(result.executed, false, scenario);
                    assert.equal(result.lifecycleState, EXECUTION_LIFECYCLE_STATES.FAILED, scenario);
                    assert.equal(result.postMergeHeadRevalidation.valid, false, scenario);
                    assert.ok(result.reasons.some((r) => ['MERGE_HEAD_MISMATCH', 'MERGE_HEAD_UNVERIFIABLE'].includes(r.code)), scenario);
                    if (scenario === 'throw') assert.ok(result.reasons.some((r) => r.code === 'MERGE_CALLBACK_FAILED'));
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 1, scenario);
                }
            } finally {
                const realTemp = fs.realpathSync(tmpdir());
                assert.equal(fs.lstatSync(dir).isSymbolicLink(), false);
                const relativeRoot = path.relative(realTemp, fs.realpathSync(dir));
                assert.ok(relativeRoot && !relativeRoot.startsWith('..') && !path.isAbsolute(relativeRoot));
                fs.rmSync(dir, { recursive: true, force: true });
            }
        }
    });

    it('requires a synthetic PR target to be this isolated Git root and an actual current commit', (t) => {
        const scenarios = ['branch-commit', 'detached-commit', 'initial-blob', 'initial-tag', 'initial-ancestor-only', 'initial-gitfile', 'initial-git-junction', 'callback-blob', 'callback-tag', 'callback-missing-git-with-ancestor', 'callback-gitfile', 'callback-git-junction'];
        for (const scenario of scenarios) {
            const { dir: outer, headSha: initialCommit } = makeTempGitRepo('b3-auth-pr-local-root-');
            const junctions = new Set();
            try {
                let dir = outer;
                if (scenario === 'initial-ancestor-only') {
                    dir = path.join(outer, 'nested');
                    fs.mkdirSync(dir);
                } else if (['callback-missing-git-with-ancestor', 'initial-gitfile', 'initial-git-junction', 'callback-gitfile', 'callback-git-junction'].includes(scenario)) {
                    dir = path.join(outer, 'nested');
                    execFileSync('git', ['clone', '--no-hardlinks', '--', outer, dir], { cwd: outer, stdio: 'ignore' });
                }
                let headSha = initialCommit;
                if (scenario === 'initial-gitfile' || scenario === 'initial-git-junction') {
                    const dotGit = path.join(dir, '.git');
                    const savedGit = path.join(dir, '.git-disabled');
                    fs.renameSync(dotGit, savedGit);
                    if (scenario === 'initial-gitfile') fs.writeFileSync(dotGit, `gitdir: ${savedGit}\n`);
                    else {
                        try {
                            fs.symlinkSync(savedGit, dotGit, process.platform === 'win32' ? 'junction' : 'dir');
                            junctions.add(dotGit);
                        } catch (err) {
                            if (!['EPERM', 'EACCES', 'ENOSYS'].includes(err.code)) throw err;
                            t.diagnostic(`Initial .git junction case not run: ${err.code}`);
                            continue;
                        }
                    }
                }
                if (scenario === 'detached-commit') execFileSync('git', ['checkout', '--detach', headSha], { cwd: dir, stdio: 'ignore' });
                if (scenario === 'initial-blob' || scenario === 'initial-tag') {
                    if (scenario === 'initial-blob') headSha = execFileSync('git', ['rev-parse', 'HEAD:README.md'], { cwd: dir, encoding: 'utf8' }).trim();
                    else {
                        execFileSync('git', ['tag', '-a', 'synthetic-pre-tag', '-m', 'synthetic'], { cwd: dir, stdio: 'ignore' });
                        headSha = execFileSync('git', ['rev-parse', 'refs/tags/synthetic-pre-tag'], { cwd: dir, encoding: 'utf8' }).trim();
                    }
                    fs.writeFileSync(path.join(dir, '.git', 'HEAD'), `${headSha}\n`);
                }
                const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
                const file = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json';
                let materializerCalls = 0;
                let prCalls = 0;
                const result = executeAuthenticatedStage({
                    repoRoot: dir, delegation, revocations,
                    actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                        branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                    receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                    stageMaterializer: () => { materializerCalls += 1; return [{ path: file, content: 'expected\n' }]; },
                    prAdapter: () => {
                        prCalls += 1;
                        if (scenario === 'callback-blob') {
                            const blob = execFileSync('git', ['rev-parse', 'HEAD:README.md'], { cwd: dir, encoding: 'utf8' }).trim();
                            fs.writeFileSync(path.join(dir, '.git', 'HEAD'), `${blob}\n`);
                        }
                        if (scenario === 'callback-tag') {
                            execFileSync('git', ['tag', '-a', 'synthetic-post-tag', '-m', 'synthetic'], { cwd: dir, stdio: 'ignore' });
                            const tag = execFileSync('git', ['rev-parse', 'refs/tags/synthetic-post-tag'], { cwd: dir, encoding: 'utf8' }).trim();
                            fs.writeFileSync(path.join(dir, '.git', 'HEAD'), `${tag}\n`);
                        }
                        if (scenario === 'callback-missing-git-with-ancestor') fs.renameSync(path.join(dir, '.git'), path.join(dir, '.git-disabled'));
                        if (scenario === 'callback-gitfile' || scenario === 'callback-git-junction') {
                            const dotGit = path.join(dir, '.git');
                            fs.renameSync(dotGit, path.join(dir, '.git-disabled'));
                            if (scenario === 'callback-gitfile') fs.writeFileSync(dotGit, `gitdir: ${path.join(outer, '.git')}\n`);
                            else {
                                try {
                                    fs.symlinkSync(path.join(outer, '.git'), dotGit, process.platform === 'win32' ? 'junction' : 'dir');
                                    junctions.add(dotGit);
                                } catch (err) {
                                    if (!['EPERM', 'EACCES', 'ENOSYS'].includes(err.code)) throw err;
                                    t.diagnostic(`Callback .git junction creation not run: ${err.code}`);
                                }
                            }
                        }
                        return { created: true, prNumber: 99, headSha, enableAutoMerge: false };
                    },
                });
                const preFailure = scenario.startsWith('initial-');
                const success = scenario === 'branch-commit' || scenario === 'detached-commit';
                assert.equal(result.productionAuthorityGranted, false, scenario);
                assert.equal(materializerCalls, preFailure ? 0 : 1, scenario);
                assert.equal(prCalls, preFailure ? 0 : 1, scenario);
                if (success) {
                    assert.equal(result.ok, true, scenario);
                    assert.equal(result.headRevalidation.localGitRootMatched, true, scenario);
                    assert.equal(result.postCallbackHeadRevalidation.observedCommitSha, headSha, scenario);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 1, scenario);
                } else {
                    assert.equal(result.ok, false, scenario);
                    assert.equal(result.executed, false, scenario);
                    assert.equal(result.lifecycleState, EXECUTION_LIFECYCLE_STATES.FAILED, scenario);
                    assert.ok(result.reasons.some((r) => r.code === (preFailure ? 'PR_INITIAL_HEAD_UNVERIFIABLE' : scenario === 'callback-tag' ? 'PR_HEAD_MISMATCH' : 'PR_HEAD_UNVERIFIABLE')), scenario);
                    assert.equal(fs.existsSync(path.join(dir, file)), !preFailure, scenario);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 0, scenario);
                }
            } finally {
                const realTemp = fs.realpathSync(tmpdir());
                assert.equal(fs.lstatSync(outer).isSymbolicLink(), false);
                const relativeRoot = path.relative(realTemp, fs.realpathSync(outer));
                assert.ok(relativeRoot && !relativeRoot.startsWith('..') && !path.isAbsolute(relativeRoot));
                for (const link of junctions) {
                    assert.equal(fs.lstatSync(link).isSymbolicLink(), true);
                    if (process.platform === 'win32') fs.rmdirSync(link); else fs.unlinkSync(link);
                }
                fs.rmSync(outer, { recursive: true, force: true });
            }
        }
    });

    it('requires the synthetic merge to keep its own isolated Git root before and after callbacks', (t) => {
        const scenarios = ['branch', 'detached', 'initial-ancestor', 'initial-gitfile', 'initial-junction', 'materializer-missing-git', 'materializer-target-change', 'callback-missing-git', 'callback-gitfile', 'callback-junction'];
        for (const scenario of scenarios) {
            const { dir: outer, headSha } = makeTempGitRepo('b3-auth-merge-local-root-');
            const junctions = new Set();
            try {
                let dir = outer;
                if (scenario === 'initial-ancestor') {
                    dir = path.join(outer, 'nested');
                    fs.mkdirSync(dir);
                } else if (['initial-gitfile', 'initial-junction', 'materializer-missing-git', 'callback-missing-git', 'callback-gitfile', 'callback-junction'].includes(scenario)) {
                    dir = path.join(outer, 'nested');
                    execFileSync('git', ['clone', '--no-hardlinks', '--', outer, dir], { cwd: outer, stdio: 'ignore' });
                }
                if (scenario === 'detached') execFileSync('git', ['checkout', '--detach', headSha], { cwd: dir, stdio: 'ignore' });
                if (scenario === 'initial-gitfile' || scenario === 'initial-junction') {
                    const dotGit = path.join(dir, '.git');
                    const savedGit = path.join(dir, '.git-disabled');
                    fs.renameSync(dotGit, savedGit);
                    if (scenario === 'initial-gitfile') fs.writeFileSync(dotGit, `gitdir: ${savedGit}\n`);
                    else {
                        try {
                            fs.symlinkSync(savedGit, dotGit, process.platform === 'win32' ? 'junction' : 'dir');
                            junctions.add(dotGit);
                        } catch (err) {
                            if (!['EPERM', 'EACCES', 'ENOSYS'].includes(err.code)) throw err;
                            t.diagnostic(`Initial merge .git junction case not run: ${err.code}`);
                            continue;
                        }
                    }
                }
                const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
                const request = { stage: 'REVIEWED_MERGE', proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: 'anti1/authority-reviewed_merge', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] };
                seedAuditStages(dir, delegation.auditAndRollback.appendOnlyAuditDir, delegation.delegationId, [STAGES[0]]);
                let materializerCalls = 0;
                let mergeCalls = 0;
                const result = executeAuthenticatedStage({
                    repoRoot: dir, delegation, revocations, actionRequest: request,
                    receipts: makeReceipts('REVIEWED_MERGE'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState: { ...repoState, completedStages: ['ADOPTION_PR'] } },
                    stageMaterializer: () => {
                        materializerCalls += 1;
                        if (scenario === 'materializer-missing-git') fs.renameSync(path.join(dir, '.git'), path.join(dir, '.git-disabled'));
                        if (scenario === 'materializer-target-change') request.targetHeadSha = 'b'.repeat(40);
                        return [];
                    },
                    mergeAdapter: () => {
                        mergeCalls += 1;
                        if (['callback-missing-git', 'callback-gitfile', 'callback-junction'].includes(scenario)) {
                            const dotGit = path.join(dir, '.git');
                            fs.renameSync(dotGit, path.join(dir, '.git-disabled'));
                            if (scenario === 'callback-gitfile') fs.writeFileSync(dotGit, `gitdir: ${path.join(outer, '.git')}\n`);
                            if (scenario === 'callback-junction') {
                                try {
                                    fs.symlinkSync(path.join(outer, '.git'), dotGit, process.platform === 'win32' ? 'junction' : 'dir');
                                    junctions.add(dotGit);
                                } catch (err) {
                                    if (!['EPERM', 'EACCES', 'ENOSYS'].includes(err.code)) throw err;
                                    t.diagnostic(`Callback merge .git junction creation not run: ${err.code}`);
                                }
                            }
                        }
                        return { merged: true, mergeCommitSha: headSha };
                    },
                });
                const preFailure = scenario.startsWith('initial-');
                const materializerFailure = scenario.startsWith('materializer-');
                const success = scenario === 'branch' || scenario === 'detached';
                assert.equal(result.productionAuthorityGranted, false, scenario);
                assert.equal(materializerCalls, preFailure ? 0 : 1, scenario);
                assert.equal(mergeCalls, preFailure || materializerFailure ? 0 : 1, scenario);
                if (success) {
                    // Matching local Git state does not verify a real PR merge.
                    assert.equal(result.ok, true, scenario);
                    assert.equal(result.headRevalidation.localGitRootMatched, true, scenario);
                    assert.equal(result.preMergeCallbackHeadRevalidation.valid, true, scenario);
                    assert.equal(result.postMergeHeadRevalidation.localGitRootMatched, true, scenario);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 2, scenario);
                } else {
                    assert.equal(result.ok, false, scenario);
                    assert.equal(result.executed, false, scenario);
                    assert.equal(result.lifecycleState, EXECUTION_LIFECYCLE_STATES.FAILED, scenario);
                    const code = scenario === 'materializer-target-change' ? 'SYNTHETIC_INPUT_DRIFT' : preFailure ? 'MERGE_INITIAL_HEAD_UNVERIFIABLE' : materializerFailure ? 'MERGE_PRE_CALLBACK_HEAD_UNVERIFIABLE' : 'MERGE_HEAD_UNVERIFIABLE';
                    assert.ok(result.reasons.some((r) => r.code === code), scenario);
                    if (materializerFailure && scenario !== 'materializer-target-change') assert.equal(result.preMergeCallbackHeadRevalidation.valid, false, scenario);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 1, scenario);
                }
            } finally {
                const realTemp = fs.realpathSync(tmpdir());
                assert.equal(fs.lstatSync(outer).isSymbolicLink(), false);
                const relativeRoot = path.relative(realTemp, fs.realpathSync(outer));
                assert.ok(relativeRoot && !relativeRoot.startsWith('..') && !path.isAbsolute(relativeRoot));
                for (const link of junctions) {
                    assert.equal(fs.lstatSync(link).isSymbolicLink(), true);
                    if (process.platform === 'win32') fs.rmdirSync(link); else fs.unlinkSync(link);
                }
                fs.rmSync(outer, { recursive: true, force: true });
            }
        }
    });

    it('binds synthetic PR branch and local Git before writes and before and after its callback', () => {
        const scenarios = ['valid', 'initial-branch-getter', 'initial-branch-inherited', 'initial-target-getter', 'materializer-missing-git', 'materializer-head-drift', 'materializer-target-change', 'materializer-branch-change', 'materializer-branch-getter', 'callback-branch-change', 'callback-branch-getter'];
        for (const scenario of scenarios) {
            const { dir, headSha } = makeTempGitRepo('b3-auth-pr-request-');
            try {
                const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
                const file = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json';
                const initialBranch = 'anti1/authority-adoption_pr';
                let getterCalls = 0;
                let materializerCalls = 0;
                let prCalls = 0;
                let request = { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: initialBranch, contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] };
                if (scenario === 'initial-branch-getter') Object.defineProperty(request, 'branch', { configurable: true, get() { getterCalls += 1; return initialBranch; } });
                if (scenario === 'initial-target-getter') Object.defineProperty(request, 'targetHeadSha', { configurable: true, get() { getterCalls += 1; return headSha; } });
                if (scenario === 'initial-branch-inherited') {
                    const { branch: _branch, ...own } = request;
                    request = Object.assign(Object.create({ branch: initialBranch }), own);
                }
                const result = executeAuthenticatedStage({
                    repoRoot: dir, delegation, revocations, actionRequest: request,
                    receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                    stageMaterializer: () => {
                        materializerCalls += 1;
                        if (scenario === 'materializer-missing-git') fs.renameSync(path.join(dir, '.git'), path.join(dir, '.git-disabled'));
                        if (scenario === 'materializer-head-drift') {
                            fs.writeFileSync(path.join(dir, 'drift.txt'), 'drift\n');
                            execFileSync('git', ['add', '--', 'drift.txt'], { cwd: dir, stdio: 'ignore' });
                            execFileSync('git', ['commit', '-m', 'drift'], { cwd: dir, stdio: 'ignore' });
                        }
                        if (scenario === 'materializer-target-change') request.targetHeadSha = 'b'.repeat(40);
                        if (scenario === 'materializer-branch-change') request.branch = 'anti1/other';
                        if (scenario === 'materializer-branch-getter') Object.defineProperty(request, 'branch', { configurable: true, get() { getterCalls += 1; return initialBranch; } });
                        return [{ path: file, content: 'expected\n' }];
                    },
                    prAdapter: (args) => {
                        prCalls += 1;
                        assert.equal(args.branchName, initialBranch);
                        if (scenario === 'callback-branch-change') request.branch = 'anti1/other';
                        if (scenario === 'callback-branch-getter') Object.defineProperty(request, 'branch', { configurable: true, get() { getterCalls += 1; return initialBranch; } });
                        return { created: true, prNumber: 99, headSha, enableAutoMerge: false };
                    },
                });
                const initialFailure = scenario.startsWith('initial-');
                const materializerFailure = scenario.startsWith('materializer-');
                const success = scenario === 'valid';
                assert.equal(getterCalls, 0, scenario);
                assert.equal(result.productionAuthorityGranted, false, scenario);
                assert.equal(materializerCalls, initialFailure ? 0 : 1, scenario);
                assert.equal(prCalls, initialFailure || materializerFailure ? 0 : 1, scenario);
                assert.equal(fs.existsSync(path.join(dir, file)), !(initialFailure || materializerFailure), scenario);
                if (success) {
                    assert.equal(result.ok, true);
                    assert.equal(result.postMaterializerPrContext.valid, true);
                    assert.equal(result.prePrCallbackContext.valid, true);
                    assert.equal(result.postCallbackHeadRevalidation.branchUnchanged, true);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 1);
                } else {
                    assert.equal(result.ok, false, scenario);
                    assert.equal(result.executed, false, scenario);
                    const code = initialFailure ? 'SYNTHETIC_INPUT_UNVERIFIABLE' : materializerFailure ? 'PR_POST_MATERIALIZER_CONTEXT_UNVERIFIABLE' : 'PR_HEAD_MISMATCH';
                    assert.ok(result.reasons.some((r) => r.code === code), scenario);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 0, scenario);
                }
            } finally {
                const realTemp = fs.realpathSync(tmpdir());
                assert.equal(fs.lstatSync(dir).isSymbolicLink(), false);
                const relativeRoot = path.relative(realTemp, fs.realpathSync(dir));
                assert.ok(relativeRoot && !relativeRoot.startsWith('..') && !path.isAbsolute(relativeRoot));
                fs.rmSync(dir, { recursive: true, force: true });
            }
        }
    });

    it('binds synthetic callback inputs to the evaluated detached scope', () => {
        const scenarios = ['unchanged', 'delegation-status', 'delegation-contracts', 'delegation-audit-path', 'request-stage', 'request-contracts', 'request-paths', 'revocations', 'receipt', 'repo-state', 'gate-evidence', 'accessor', 'undefined-removed', 'frozen-args', 'frozen-throw', 'pr-delegation', 'merge-revocation', 'merge-proxy'];
        for (const scenario of scenarios) {
            const { dir, headSha } = makeTempGitRepo('b3-auth-scope-binding-');
            try {
                const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
                const isMerge = ['merge-revocation', 'merge-proxy'].includes(scenario);
                if (isMerge) seedAuditStages(dir, delegation.auditAndRollback.appendOnlyAuditDir, delegation.delegationId, [STAGES[0]]);
                const stage = isMerge ? 'REVIEWED_MERGE' : 'ADOPTION_PR';
                const request = { stage, proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: `anti1/authority-${stage.toLowerCase()}`, contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] };
                const receipts = makeReceipts(stage);
                const gateEvidence = {};
                if (scenario === 'undefined-removed') request.optional = undefined;
                const harness = { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState: isMerge ? { ...repoState, completedStages: ['ADOPTION_PR'] } : repoState };
                const originalDigest = canonicalDigest(delegation);
                const file = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json';
                let prCalls = 0;
                let getterCalls = 0;
                const mutate = () => {
                    if (scenario === 'delegation-status' || scenario === 'pr-delegation') delegation.status = 'REVOKED';
                    if (scenario === 'delegation-contracts') delegation.allowedContractIds.push('UNAUTHORIZED_FAKE');
                    if (scenario === 'delegation-audit-path') delegation.auditAndRollback.appendOnlyAuditDir = 'other-audit';
                    if (scenario === 'request-stage') request.stage = 'PUBLIC_RELEASE';
                    if (scenario === 'request-contracts') request.contractIds.push('UNAUTHORIZED_FAKE');
                    if (scenario === 'request-paths') request.targetPaths = ['unexpected'];
                    if (scenario === 'revocations' || scenario === 'merge-revocation') revocations.revokedDelegationIds.push(delegation.delegationId);
                    if (scenario === 'receipt') receipts.independentVerifier.verdict = 'FAIL';
                    if (scenario === 'repo-state') harness.repoState.gates.testsPassed = false;
                    if (scenario === 'gate-evidence') gateEvidence.unexpected = true;
                    if (scenario === 'accessor') Object.defineProperty(request, 'branch', { configurable: true, enumerable: true, get() { getterCalls++; return 'invalid'; } });
                    if (scenario === 'undefined-removed') delete request.optional;
                };
                const result = executeAuthenticatedStage({ repoRoot: dir, delegation, revocations, actionRequest: request, receipts,
                    nowIso: '2026-11-25T03:01:00Z', mode: 'execute', executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED,
                    writeAudit: true, syntheticTestHarness: harness, gateEvidence,
                    stageMaterializer: (args) => {
                        if (scenario === 'merge-proxy') return new Proxy([], { get() { getterCalls++; throw new Error('must not run'); } });
                        if (scenario === 'frozen-throw') args.delegation.status = 'REVOKED';
                        if (scenario === 'frozen-args') {
                            assert.equal(Object.isFrozen(args.delegation), true);
                            assert.equal(Object.isFrozen(args.actionRequest.contractIds), true);
                            assert.throws(() => { args.delegation.status = 'REVOKED'; }, TypeError);
                            assert.throws(() => args.actionRequest.contractIds.push('UNAUTHORIZED_FAKE'), TypeError);
                        }
                    if (!['pr-delegation', 'merge-revocation'].includes(scenario)) mutate();
                        return isMerge ? [] : [{ path: file, content: 'expected\n' }];
                    },
                    prAdapter: () => { prCalls++; if (scenario === 'pr-delegation') mutate(); return { created: true, prNumber: 99, headSha, enableAutoMerge: false }; },
                    mergeAdapter: () => { if (scenario === 'merge-revocation') mutate(); return { merged: true, mergeCommitSha: headSha }; },
                });
                const success = ['unchanged', 'frozen-args'].includes(scenario);
                assert.equal(getterCalls, 0, scenario);
                assert.equal(result.ok, success, scenario);
                assert.equal(result.executed, success, scenario);
                assert.equal(result.productionAuthorityGranted, false, scenario);
                assert.equal(result.auditArtifact.delegationDigest, originalDigest, scenario);
                if (!success) {
                    const reason = scenario === 'frozen-throw' ? 'MATERIALIZER_CALLBACK_FAILED' : scenario === 'merge-proxy' ? 'MATERIALIZE_BATCH_INVALID' : 'SYNTHETIC_INPUT_DRIFT';
                    assert.ok(result.reasons.some((r) => r.code === reason), scenario);
                    assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: 'docs/engineering/authority-audit-test' }).count, isMerge ? 1 : 0, scenario);
                    if (!['pr-delegation', 'merge-revocation'].includes(scenario)) {
                        assert.equal(prCalls, 0, scenario);
                        assert.equal(fs.existsSync(path.join(dir, file)), false, scenario);
                    }
                }
            } finally {
                const realTemp = fs.realpathSync(tmpdir());
                assert.equal(fs.lstatSync(dir).isSymbolicLink(), false);
                const relativeRoot = path.relative(realTemp, fs.realpathSync(dir));
                assert.ok(relativeRoot && !relativeRoot.startsWith('..') && !path.isAbsolute(relativeRoot));
                fs.rmSync(dir, { recursive: true, force: true });
            }
        }
    });

    it('rejects unsafe initial synthetic scope without invoking callbacks or proxy traps', () => {
        const { dir, headSha } = makeTempGitRepo('b3-auth-unsafe-scope-');
        try {
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);
            let calls = 0;
            let traps = 0;
            for (const kind of ['proxy', 'cycle', 'oversize']) {
                let request = { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha,
                    branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] };
                if (kind === 'proxy') request = new Proxy(request, { ownKeys() { traps++; throw new Error('must not run'); } });
                if (kind === 'cycle') request.cycle = request;
                if (kind === 'oversize') request.extra = 'x'.repeat((1 << 20) + 1);
                const result = executeAuthenticatedStage({ repoRoot: dir, delegation, revocations, actionRequest: request,
                    receipts: makeReceipts('ADOPTION_PR'), nowIso: '2026-11-25T03:01:00Z', mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED, writeAudit: true,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                    stageMaterializer: () => { calls++; return []; }, prAdapter: () => { calls++; return {}; } });
                assert.equal(result.ok, false, kind);
                assert.ok(result.reasons.some((r) => r.code === 'SYNTHETIC_INPUT_UNVERIFIABLE'), kind);
            }
            assert.equal(calls, 0);
            assert.equal(traps, 0);
            assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 0);
        } finally {
            const realTemp = fs.realpathSync(tmpdir());
            assert.equal(fs.lstatSync(dir).isSymbolicLink(), false);
            const relativeRoot = path.relative(realTemp, fs.realpathSync(dir));
            assert.ok(relativeRoot && !relativeRoot.startsWith('..') && !path.isAbsolute(relativeRoot));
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

    it('6. Wave 19 Hardening (A1–A3 & B1–B4): rejects no-op execution, arbitrary live callbacks, empty-allowlist writes, prefix confusion, unauthenticated gates, missing receipt digests, .git writes, and cross-delegation replay', () => {
        const { dir, headSha } = makeTempGitRepo('b3-auth-w19-');
        try {
            const { delegation, revocations, repoState, makeReceipts } = makeSyntheticFixture(headSha);

            // A1: Missing stageMaterializer -> NOOP_EXECUTION_FORBIDDEN (executed: false, lifecycleState: FAILED, no audit written)
            const noopRes = executeAuthenticatedStage({
                repoRoot: dir,
                delegation,
                revocations,
                actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha, branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                receipts: makeReceipts('ADOPTION_PR'),
                nowIso: '2026-11-25T04:00:00Z',
                mode: 'execute',
                executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED,
                writeAudit: true,
                syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
            });
            assert.equal(noopRes.ok, false);
            assert.equal(noopRes.executed, false);
            assert.equal(noopRes.lifecycleState, EXECUTION_LIFECYCLE_STATES.FAILED);
            assert.ok(noopRes.reasons.some((r) => r.code === 'NOOP_EXECUTION_FORBIDDEN'));
            assert.equal(verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir }).count, 0);

            // A2: Arbitrary caller callback in LIVE_PRODUCTION -> HARD_BLOCK
            const arbCb = executeAuthenticatedStage({
                repoRoot: REPO_ROOT,
                delegation,
                revocations,
                actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha },
                receipts: makeReceipts('ADOPTION_PR'),
                nowIso: '2026-11-25T04:01:00Z',
                mode: 'execute',
                executionMode: EXECUTION_MODES.LIVE_PRODUCTION,
                stageMaterializer: () => [],
            });
            assert.equal(arbCb.decisionClass, DECISION_CLASS.HARD_BLOCK);
            assert.equal(arbCb.reasons[0].code, 'LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE');

            // A3: Empty allowlist (REVIEWED_MERGE) rejects any write, and prefix confusion is blocked
            assert.equal(matchesPathRule('docs/planning/adoption/v2/scope.json', 'docs/planning/adoption/v2/'), true);
            assert.equal(matchesPathRule('docs/planning/adoption/v2-evil/scope.json', 'docs/planning/adoption/v2/'), false);
            assert.equal(matchesPathRule('backend/src/knowledge/v3Release/v3Runtime.js.bak', 'backend/src/knowledge/v3Release/v3Runtime.js'), false);
            assert.throws(
                () => executeAuthenticatedStage({
                    repoRoot: dir,
                    delegation,
                    revocations,
                    actionRequest: { stage: 'REVIEWED_MERGE', proposerId: 'anti1-agent', targetHeadSha: headSha, branch: 'anti1/authority-reviewed_merge', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                    receipts: makeReceipts('REVIEWED_MERGE'),
                    nowIso: '2026-11-25T04:02:00Z',
                    mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState: { ...repoState, completedStages: ['ADOPTION_PR'] } },
                    stageMaterializer: () => [{ path: 'README.md', content: 'hacked\n' }],
                }),
                /MATERIALIZE_EMPTY_ALLOWLIST_NO_WRITES/
            );

            // B1: Gate evidence validator rejects self-issued, wrong HEAD, non-zero exitCode, or missing digest
            const validGateBase = { schema: GATE_EVIDENCE_SCHEMA, gateName: 'tests', headSha, exitCode: 0, command: 'node --test', issuerId: 'verifier-agent-1' };
            const validGate = { ...validGateBase, evidenceDigest: canonicalDigest(validGateBase) };
            assert.equal(validateGateEvidenceRecord(validGate, { expectedGateName: 'tests', expectedHeadSha: headSha, proposerId: 'anti1-agent' }).valid, true);
            assert.equal(validateGateEvidenceRecord({ ...validGate, issuerId: 'anti1-agent' }, { expectedGateName: 'tests', expectedHeadSha: headSha, proposerId: 'anti1-agent' }).valid, false);
            assert.equal(validateGateEvidenceRecord({ ...validGate, exitCode: 1 }, { expectedGateName: 'tests', expectedHeadSha: headSha }).valid, false);

            // B2: Missing receiptDigest & revoked receipt digest rejected
            const missingDigestV = validateVerifierReceipt({ schema: INDEPENDENT_VERIFIER_RECEIPT_SCHEMA, verifierId: 'verifier-agent-1', verdict: 'PASS', verifiedHeadSha: headSha });
            assert.equal(missingDigestV.valid, false);
            assert.ok(missingDigestV.problems.includes('MISSING_RECEIPT_DIGEST'));
            const missingDigestE = validateEditorialReceipt({ schema: EDITORIAL_REVIEW_RECEIPT_SCHEMA, reviewerId: 'gemini-4-carbon-high', decision: 'APPROVE', reviewedUnitDigests: ['c'.repeat(64)] });
            assert.equal(missingDigestE.valid, false);
            assert.ok(missingDigestE.problems.includes('MISSING_RECEIPT_DIGEST'));

            // B3: Untrusted local repo without canonical hptbee/b3_tuvi remote -> remoteRepositoryVerified: false
            const untrustedState = deriveTrustedRepoState({ repoRoot: dir, baseRef: 'main', stage: 'ADOPTION_PR' });
            assert.equal(untrustedState.remoteRepositoryVerified, false);
            assert.equal(untrustedState.gates.mergePolicyCompliant, false);

            // B4: .git metadata write rejected & cross-delegation audit replay detected
            assert.throws(
                () => executeAuthenticatedStage({
                    repoRoot: dir,
                    delegation,
                    revocations,
                    actionRequest: { stage: 'ADOPTION_PR', proposerId: 'anti1-agent', targetHeadSha: headSha, branch: 'anti1/authority-adoption_pr', contractIds: ['MDC-SUPBR/1'], decisionKeys: ['MDC-SUPBR/1#SUP-BR'] },
                    receipts: makeReceipts('ADOPTION_PR'),
                    nowIso: '2026-11-25T04:03:00Z',
                    mode: 'execute',
                    executionMode: EXECUTION_MODES.TEST_ONLY_SYNTHETIC_ISOLATED,
                    syntheticTestHarness: { label: 'TEST_ONLY_SYNTHETIC_AUTHORIZATION', repoState },
                    stageMaterializer: () => [{ path: '.git/config', content: '[core]\n' }],
                }),
                /GIT_METADATA_WRITE_FORBIDDEN/
            );

            const auditDirAbs = path.join(dir, delegation.auditAndRollback.appendOnlyAuditDir);
            fs.mkdirSync(auditDirAbs, { recursive: true });
            const foreignPayload = { schema: AUTONOMOUS_AUDIT_RECEIPT_SCHEMA, delegationId: 'OD-DEL-OTHER-99', stage: 'ADOPTION_PR', mode: 'execute', allowed: true, previousAuditDigest: '0'.repeat(64) };
            fs.writeFileSync(
                path.join(auditDirAbs, 'ADOPTION_PR-foreign.audit.v1.json'),
                JSON.stringify({ ...foreignPayload, receiptDigest: canonicalDigest(foreignPayload) }),
                'utf8'
            );
            const crossDel = verifyAppendOnlyAuditChain({ repoRoot: dir, auditDir: delegation.auditAndRollback.appendOnlyAuditDir, expectedDelegationId: delegation.delegationId });
            assert.equal(crossDel.valid, false);
            assert.ok(crossDel.problems.some((p) => p.startsWith('CROSS_DELEGATION_AUDIT_REPLAY')));
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    it('7. Wave 20 Completion (A1–A6): unverified Owner provenance, closed production adapters, strict issuer/repo/scope receipts, real PR/merge postcondition verifiers, and production CLI modes', () => {
        // A1: Git ancestry and a configured remote do not authenticate Owner authorization.
        const liveState = deriveTrustedRepoState({
            repoRoot: REPO_ROOT,
            delegationPath: 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json',
            stage: 'ADOPTION_PR',
        });
        assert.equal(liveState.remoteRepositoryVerified, false);
        assert.equal(liveState.remoteIdentityStatus, 'UNVERIFIED');
        assert.equal(liveState.canonicalRemoteUrlMatches, true);
        assert.equal(liveState.delegationPinnedOnTrustedBase, false);
        assert.deepEqual(liveState.trustedOwnerCommitShas, []);
        assert.equal(liveState.ownerAuthorizationEvidenceStatus, 'UNVERIFIED');

        // A2: createCanonicalProductionAdapter is NOT exported publicly; built-in adapters are branded & frozen
        assert.equal('createCanonicalProductionAdapter' in authorityApi, false);
        const builtIns = getCanonicalProductionAdapters();
        assert.equal(Object.isFrozen(builtIns), true);
        assert.equal(isCanonicalProductionAdapter(builtIns.stageMaterializer), true);
        assert.equal(isCanonicalProductionAdapter(builtIns.prAdapter), true);
        assert.equal(isCanonicalProductionAdapter(builtIns.mergeAdapter), true);
        assert.equal(isCanonicalProductionAdapter(() => []), false);

        // A3: Strict issuer registry + mandatory repository + mandatory verificationScope
        const { dir, headSha } = makeTempGitRepo('b3-auth-w20-');
        try {
            const vBaseNoRepo = {
                schema: INDEPENDENT_VERIFIER_RECEIPT_SCHEMA,
                verifierId: 'verifier-agent-1',
                verdict: 'PASS',
                verifiedHeadSha: headSha,
            };
            const vStrictFail = validateVerifierReceipt(
                { ...vBaseNoRepo, receiptDigest: canonicalDigest(vBaseNoRepo) },
                { strictIssuerRegistry: true, expectedHeadSha: headSha }
            );
            assert.equal(vStrictFail.valid, false);
            assert.ok(vStrictFail.problems.includes('VERIFIER_REGISTRY_MISSING'));
            assert.ok(vStrictFail.problems.includes('REPOSITORY_MISSING_OR_MISMATCH:undefined'));
            assert.ok(vStrictFail.problems.includes('MISSING_VERIFICATION_SCOPE'));

            const vBaseFull = {
                ...vBaseNoRepo,
                repository: CANONICAL_REPOSITORY,
                verificationScope: 'ADOPTION_PR:MDC-SUPBR/1',
            };
            const vStrictPass = validateVerifierReceipt(
                { ...vBaseFull, receiptDigest: canonicalDigest(vBaseFull) },
                { strictIssuerRegistry: true, expectedHeadSha: headSha, registeredVerifiers: ['verifier-agent-1'] }
            );
            assert.equal(vStrictPass.valid, false);
            assert.equal(vStrictPass.provenanceStatus, 'UNVERIFIED');
            assert.ok(vStrictPass.problems.includes('ISSUER_PROVENANCE_UNVERIFIED'));

            const eBaseNoRepo = {
                schema: EDITORIAL_REVIEW_RECEIPT_SCHEMA,
                reviewerId: 'gemini-4-carbon-high',
                decision: 'APPROVE',
                reviewedUnitDigests: ['c'.repeat(64)],
            };
            const eStrictFail = validateEditorialReceipt(
                { ...eBaseNoRepo, receiptDigest: canonicalDigest(eBaseNoRepo) },
                { strictIssuerRegistry: true }
            );
            assert.equal(eStrictFail.valid, false);
            assert.ok(eStrictFail.problems.includes('EDITORIAL_REVIEWER_REGISTRY_MISSING'));
            assert.ok(eStrictFail.problems.includes('REPOSITORY_MISSING_OR_MISMATCH:undefined'));
            const eFull = { ...eBaseNoRepo, repository: CANONICAL_REPOSITORY };
            const eForged = validateEditorialReceipt(
                { ...eFull, receiptDigest: canonicalDigest(eFull) },
                { strictIssuerRegistry: true, registeredEditorialReviewers: ['gemini-4-carbon-high'], expectedUnitDigests: ['c'.repeat(64)] },
            );
            assert.equal(eForged.valid, false);
            assert.ok(eForged.problems.includes('ISSUER_PROVENANCE_UNVERIFIED'));


            const gBase = {
                schema: GATE_EVIDENCE_SCHEMA,
                gateName: 'tests',
                headSha,
                exitCode: 0,
                command: 'node --test',
                issuerId: 'verifier-agent-1',
            };
            const gStrictFail = validateGateEvidenceRecord(
                { ...gBase, evidenceDigest: canonicalDigest(gBase) },
                { expectedGateName: 'tests', expectedHeadSha: headSha, strictIssuerRegistry: true }
            );
            assert.equal(gStrictFail.valid, false);
            assert.ok(gStrictFail.problems.includes('GATE_ISSUER_REGISTRY_MISSING'));
            assert.ok(gStrictFail.problems.includes('GATE_REPOSITORY_MISSING_OR_MISMATCH:undefined'));
            const gFull = { ...gBase, repository: CANONICAL_REPOSITORY };
            const gForged = { ...gFull, evidenceDigest: canonicalDigest(gFull) };
            const gForgedCheck = validateGateEvidenceRecord(gForged, {
                expectedGateName: 'tests', expectedHeadSha: headSha, strictIssuerRegistry: true,
                trustedGateIssuers: ['verifier-agent-1'],
            });
            assert.equal(gForgedCheck.valid, false);
            assert.ok(gForgedCheck.problems.includes('ISSUER_PROVENANCE_UNVERIFIED'));
            const untrustedRegistries = deriveTrustedRepoState({
                repoRoot: dir, baseRef: 'main', gateEvidence: { tests: gForged },
                trustedGateIssuers: ['verifier-agent-1'], registeredVerifiers: ['verifier-agent-1'],
                registeredEditorialReviewers: ['gemini-4-carbon-high'],
            });
            assert.equal(untrustedRegistries.issuerProvenanceStatus, 'UNVERIFIED');
            assert.equal(untrustedRegistries.gates.testsPassed, false);
            assert.deepEqual(untrustedRegistries.registeredVerifiers, []);
            assert.deepEqual(untrustedRegistries.registeredEditorialReviewers, []);
            const synthetic = validateGateEvidenceRecord(gForged, { expectedGateName: 'tests', expectedHeadSha: headSha });
            assert.equal(synthetic.valid, true);
            assert.equal(synthetic.validationScope, 'STRUCTURAL_ONLY');
            assert.equal(synthetic.provenanceStatus, 'UNVERIFIED');


            // A4: Real PR & Merge postcondition verifiers
            const goodPr = verifyGitHubPrPostcondition({
                repoRoot: dir,
                prNumber: 958,
                expectedHeadSha: headSha,
                ghRunner: () => ({
                    number: 958,
                    state: 'OPEN',
                    headRefOid: headSha,
                    headRefName: 'anti1/authority-adoption_pr',
                    baseRefName: 'main',
                    autoMergeRequest: null,
                    url: 'https://github.com/hptbee/b3_tuvi/pull/958',
                }),
            });
            assert.equal(goodPr.valid, true);
            assert.equal(goodPr.enableAutoMerge, false);

            const autoMergePr = verifyGitHubPrPostcondition({
                repoRoot: dir,
                prNumber: 958,
                expectedHeadSha: headSha,
                ghRunner: () => ({
                    number: 958,
                    state: 'OPEN',
                    headRefOid: headSha,
                    headRefName: 'anti1/authority-adoption_pr',
                    baseRefName: 'main',
                    autoMergeRequest: { enabledAt: '2026-11-25T00:00:00Z' },
                }),
            });
            assert.equal(autoMergePr.valid, false);
            assert.ok(autoMergePr.problems.includes('PR_AUTO_MERGE_ENABLED_FORBIDDEN'));

            const goodMerge = verifyGitHubMergePostcondition({
                repoRoot: dir,
                prNumber: 958,
                baseRef: 'main',
                expectedHeadSha: headSha,
                ghRunner: () => ({
                    number: 958,
                    state: 'MERGED',
                    mergeCommit: { oid: headSha },
                    headRefOid: headSha,
                    baseRefName: 'main',
                    autoMergeRequest: null,
                }),
            });
            assert.equal(goodMerge.valid, true);
            assert.equal(goodMerge.ancestorOfBase, true);

            const bogusMerge = verifyGitHubMergePostcondition({
                repoRoot: dir,
                prNumber: 958,
                baseRef: 'main',
                ghRunner: () => ({
                    number: 958,
                    state: 'MERGED',
                    mergeCommit: { oid: 'e'.repeat(40) },
                    headRefOid: headSha,
                    baseRefName: 'main',
                    autoMergeRequest: null,
                }),
            });
            assert.equal(bogusMerge.valid, false);
            assert.ok(bogusMerge.problems.some((p) => p.startsWith('MERGE_COMMIT_NOT_ANCESTOR_OF_BASE')));

            // A5: Production CLI modes (validate, audit, resume, execute fail-closed guards)
            const delPath = 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json';
            const valCli = executeCli(['--mode=validate', `--delegation=${delPath}`, `--repo-root=${REPO_ROOT}`]);
            assert.equal(valCli.exitCode, 0);
            assert.equal(valCli.output.isProposed, true);
            assert.equal(valCli.output.canAutoExecute, false);
            assert.equal(valCli.output.trustedOwnerCommitCount, 0);

            const auditCli = executeCli(['--mode=audit', `--delegation=${delPath}`, `--repo-root=${REPO_ROOT}`]);
            assert.equal(auditCli.exitCode, 1);
            assert.equal(auditCli.output.remoteRepositoryVerified, false);
            assert.equal(auditCli.output.remoteIdentityStatus, 'UNVERIFIED');
            assert.equal(auditCli.output.canonicalRemoteUrlMatches, true);
            assert.equal(auditCli.output.policyAudit.ownerEscalationRequired, true);

            const resumeCli = executeCli(['--mode=resume', '--audit-dir=docs/engineering/authority-audit-empty', `--repo-root=${dir}`]);
            assert.equal(resumeCli.exitCode, 0);
            assert.equal(resumeCli.output.nextPendingStage, 'ADOPTION_PR');

            const tempRevPath = path.join(dir, 'revocations.json');
            fs.writeFileSync(
                tempRevPath,
                JSON.stringify({ schema: OWNER_REVOCATION_SCHEMA, repository: CANONICAL_REPOSITORY, updatedAt: '2026-11-25T00:00:00Z', revokedDelegationIds: [] }),
                'utf8'
            );

            // execute without --confirm-live-production -> HARD_BLOCK
            const noConfirmCli = executeCli([
                '--mode=execute',
                `--delegation=${delPath}`,
                `--revocations=${tempRevPath}`,
                `--repo-root=${REPO_ROOT}`,
            ]);
            assert.equal(noConfirmCli.exitCode, 1);
            assert.equal(noConfirmCli.output.status, 'LIVE_PRODUCTION_CONFIRMATION_REQUIRED');

            // execute with --now -> HARD_BLOCK (clock override forbidden in live execute)
            const clockOverrideCli = executeCli([
                '--mode=execute',
                '--confirm-live-production',
                '--now=2026-11-25T00:00:00Z',
                `--delegation=${delPath}`,
                `--revocations=${tempRevPath}`,
                `--repo-root=${REPO_ROOT}`,
            ]);
            assert.equal(clockOverrideCli.exitCode, 1);
            assert.equal(clockOverrideCli.output.status, 'CLOCK_OVERRIDE_FORBIDDEN_IN_LIVE_EXECUTE');

            // execute with --confirm-live-production against live proposed delegation -> HARD_BLOCK (fail-closed)
            const liveExecFail = executeCli([
                '--mode=execute',
                '--confirm-live-production',
                `--delegation=${delPath}`,
                `--revocations=${tempRevPath}`,
                `--repo-root=${REPO_ROOT}`,
            ]);
            assert.equal(liveExecFail.exitCode, 1);
            assert.equal(liveExecFail.output.productionAuthorityGranted, false);
            assert.equal(liveExecFail.output.decisionClass, DECISION_CLASS.HARD_BLOCK);
            assert.equal(liveExecFail.output.reasons[0].code, 'LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE');
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});
