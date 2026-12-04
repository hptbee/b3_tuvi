import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { CONTRACTS, specOf } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { ADOPTION_PINS_PATH, activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import {
  V2_GENESIS_PATH,
  V2_GENESIS_SHA256,
  V2_PINS_PATH,
  V2_SCOPE_EXTENSIONS,
  activeDecisionsV2,
  effectiveV2Scope,
  parseV2Genesis,
  parseV2ScopeExtension,
  v2AdoptionPathFor,
} from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import {
  DECISION_CLASS,
  DELEGATION_STATUS,
  EXECUTION_MODES,
  STAGES,
  canonicalDigest,
  evaluateAutonomousAction,
  executeAuthenticatedStage,
} from '../src/knowledge/semantics/autonomousAuthority/index.js';
import { loadThatSat19IsolatedSuccessor } from '../src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js';
import { evaluateAntiPartialCoverageGuard } from '../../docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions/verify.mjs';
import {
  BRIEF_REL,
  MANIFEST_REL,
  verifyWave25ActivationReadiness,
} from '../../docs/engineering/release-preparation/supporting-wave25-activation-readiness/verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const NOW = Date.parse('2026-11-28T00:00:00Z');
const NOW_ISO = '2026-11-28T00:00:00Z';
const LOCAL_LEAK_RE = new RegExp(['[A-Za-z]:\\\\Users\\\\', 'D:' + '\\\\Project\\\\', 'D:' + '/Project/', 'file:' + '//', '\\/Users\\/', '\\.work' + 'trees'].join('|'), 'i');

const lf = (s) => s.replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function createTwoPrScope003Fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-w25-two-pr-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: 'pipe' }).trim();
  const put = (rel, text) => {
    const abs = path.join(dir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, lf(text), 'utf8');
  };
  const read = (rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
  const commit = (msg) => {
    git('add', '-A');
    git('-c', 'commit.gpgsign=false', '-c', 'user.name=Synthetic Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', msg, '--allow-empty');
    return git('rev-parse', 'HEAD');
  };

  git('init', '-q', '-b', 'main');
  for (const c of CONTRACTS) {
    put(c.docPath, fs.readFileSync(path.join(REPO_ROOT, c.docPath), 'utf8'));
    put(specOf(c).path, fs.readFileSync(path.join(REPO_ROOT, specOf(c).path), 'utf8'));
  }
  put(ADOPTION_PINS_PATH, '[]\n');
  put(V2_GENESIS_PATH, fs.readFileSync(path.join(REPO_ROOT, V2_GENESIS_PATH), 'utf8'));
  put(V2_PINS_PATH, '[]\n');
  const genesisSha = commit('genesis');

  // Seed scope-001 + scope-002 + SUPCTX active baseline (mirroring live main)
  const scope1Rel = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json';
  const scope2Rel = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json';
  put(scope1Rel, fs.readFileSync(path.join(REPO_ROOT, scope1Rel), 'utf8'));
  put(scope2Rel, fs.readFileSync(path.join(REPO_ROOT, scope2Rel), 'utf8'));
  const supctxBase = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'docs/planning/adoption/v2/SUPCTX.adoption.v2.json'), 'utf8'));
  const supctxText = `${JSON.stringify({ ...supctxBase, reviewedCommit: genesisSha }, null, 2)}\n`;
  put('docs/planning/adoption/v2/SUPCTX.adoption.v2.json', supctxText);
  put(V2_PINS_PATH, `${JSON.stringify([sha256Lf(supctxText)])}\n`);
  const baselineCommit = commit('baseline scope-001/002 + SUPCTX');
  git('update-ref', 'refs/remotes/origin/main', baselineCommit);

  // Build PR1 payload (scope-003 + SUPBR/SUPSET/SUPGRP adoption records + pins)
  const stagedScope3 = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json'), 'utf8'),
  );
  const scope3Obj = {
    ...stagedScope3,
    ownerInstruction: {
      decisionId: 'OD-SUP-TIER1-01',
      url: 'https://github.com/hptbee/b3_tuvi/issues/999999#issuecomment-123456',
      verbatim: 'Approve OD-SUP-TIER1-01 bounded AUTHORITY_V2.scope-003',
      recordedBy: 'hptbee',
    },
  };
  const scope3Rel = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json';
  const scope3Text = `${JSON.stringify(scope3Obj, null, 2)}\n`;
  const scope3Sha = sha256Lf(scope3Text);
  put(scope3Rel, scope3Text);

  const adoptionFiles = [
    ['MDC-SUPBR/1', 'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json'],
    ['MDC-SUPSET/1', 'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json'],
    ['MDC-SUPGRP/1', 'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json'],
  ];
  const pins = [sha256Lf(supctxText)];
  for (const [cid, stagedRel] of adoptionFiles) {
    const staged = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, stagedRel), 'utf8'));
    const materialized = {
      ...staged,
      status: 'ADOPTED',
      reviewedCommit: baselineCommit,
      owner: { kind: 'owner', login: 'hptbee' },
      ownerStatement: {
        kind: 'github-issue',
        url: 'https://github.com/hptbee/b3_tuvi/issues/999999#issuecomment-123456',
      },
    };
    const txt = `${JSON.stringify(materialized, null, 2)}\n`;
    put(v2AdoptionPathFor(cid), txt);
    pins.push(sha256Lf(txt));
  }
  put(V2_PINS_PATH, `${JSON.stringify(pins, null, 2)}\n`);
  const pr1Commit = commit('PR1: adopt AUTHORITY_V2.scope-003 and Tier-1 supporting contracts');

  return { dir, git, put, read, commit, genesisSha, baselineCommit, pr1Commit, scope3Rel, scope3Sha, scope3Text };
}

describe('Wave 25 Tier-1 Activation Readiness, Two-PR Adoption & Delegation Negative Controls (D01-D10, E04-E07)', () => {
  it('passes verifyWave25ActivationReadiness, LF-only, zero local leaks, and INERT/WITHHELD invariants', () => {
    const selfBuf = fs.readFileSync(__filename);
    assert.equal(selfBuf.includes(0x0d), false);
    assert.equal(selfBuf.at(-1), 0x0a);
    assert.equal(LOCAL_LEAK_RE.test(selfBuf.toString('utf8')), false);

    const res = verifyWave25ActivationReadiness({ write: false });
    assert.equal(res.ok, true);
    assert.equal(res.tier1Cells24, 24);
    assert.equal(res.atomicUnits33, 33);
    assert.equal(res.singleUnits20, 20);
    assert.equal(res.splitUnits13, 13);
    assert.equal(res.antiPartialGuards4, 4);
    assert.equal(res.conditionalCeiling, '33->57');
    assert.equal(res.liemTrinh09Drift, 0);
    assert.equal(res.ct13Contextual5VsNoNew8, '5/8');
    assert.equal(res.w21BackupsIsolated5, 5);

    const manifest = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, MANIFEST_REL), 'utf8'));
    assert.equal(manifest.status, 'INERT');
    assert.equal(manifest.publication, 'WITHHELD');
    assert.equal(manifest.ownerAuthorized, false);
    assert.equal(manifest.releaseAuthorized, false);
    assert.equal(manifest.claimedReleasedDelta, 0);
    assert.equal(manifest.sourceAuthentication, 'UNRESOLVED');
    assert.equal(manifest.rights, 'UNRESOLVED');

    const brief = fs.readFileSync(path.join(REPO_ROOT, BRIEF_REL), 'utf8');
    assert.equal(brief.includes(manifest.packageSha256), true);
  });

  it('validates two-PR adoption/base-move in isolated git fixtures including stale base, digest tamper, and scope escalation', (t) => {
    const f = createTwoPrScope003Fixture(t);
    const genesis = parseV2Genesis(f.read(V2_GENESIS_PATH));
    const pinsWithScope3 = [
      ...V2_SCOPE_EXTENSIONS.slice(0, 2),
      { path: f.scope3Rel, sha256: f.scope3Sha },
    ];

    // Stale base (PR1 committed on HEAD, trustedBase still at pre-PR1 baselineCommit): scope-003 stays INACTIVE
    const staleBase = makeTrustedBaseV2({ repoRoot: f.dir, revision: f.baselineCommit });
    const staleScope = effectiveV2Scope({
      genesis,
      pins: pinsWithScope3,
      readHead: f.read,
      readBase: (p) => staleBase.readText(p),
      historyProblems: (p, sha) => staleBase.scopeExtensionHistoryProblems(p, sha),
    });
    assert.equal(staleScope.extensions.at(-1).active, false);
    assert.equal(staleScope.extensions.at(-1).problems.includes('V2_SCOPE_EXTENSION_NOT_ON_TRUSTED_BASE'), true);
    assert.equal(staleScope.scope.some((c) => c.contractId === 'MDC-SUPBR/1'), false);

    // PR2 base move: trustedBase advances to PR1 commit -> scope-003 becomes ACTIVE cleanly
    f.git('update-ref', 'refs/remotes/origin/main', f.pr1Commit);
    const movedBase = makeTrustedBaseV2({ repoRoot: f.dir, revision: f.pr1Commit });
    const activeScope = effectiveV2Scope({
      genesis,
      pins: pinsWithScope3,
      readHead: f.read,
      readBase: (p) => movedBase.readText(p),
      historyProblems: (p, sha) => movedBase.scopeExtensionHistoryProblems(p, sha),
    });
    assert.equal(activeScope.extensions.at(-1).active, true);
    assert.deepEqual(activeScope.extensions.at(-1).problems, []);
    assert.equal(activeScope.scope.some((c) => c.contractId === 'MDC-SUPBR/1'), true);
    assert.equal(activeScope.scope.some((c) => c.contractId === 'MDC-SUPSET/1'), true);
    assert.equal(activeScope.scope.some((c) => c.contractId === 'MDC-SUPGRP/1'), true);

    // Negative control: digest tamper on scope-003 fails closed
    const tamperedText = f.scope3Text.replace('Approve OD-SUP-TIER1-01', 'Tampered OD-SUP-TIER1-01');
    assert.equal(parseV2ScopeExtension(tamperedText, f.scope3Sha, ['MDC-D1-D6/1', 'MDC-D3/1', 'MDC-P2SETS/1', 'MDC-P2BR/1', 'MDC-SUPCTX/1']), null);
    f.put(f.scope3Rel, tamperedText);
    const tamperedScope = effectiveV2Scope({
      genesis,
      pins: pinsWithScope3,
      readHead: f.read,
      readBase: (p) => movedBase.readText(p),
      historyProblems: (p, sha) => movedBase.scopeExtensionHistoryProblems(p, sha),
    });
    assert.equal(tamperedScope.extensions.at(-1).active, false);
    assert.equal(tamperedScope.extensions.at(-1).problems.includes('V2_SCOPE_EXTENSION_INVALID'), true);

    // Negative control: scope escalation (adding unapproved contract or prior contract into scope-003) rejected
    const escalated = `${JSON.stringify({
      ...JSON.parse(f.scope3Text),
      contracts: [
        ...JSON.parse(f.scope3Text).contracts,
        { contractId: 'MDC-D2/1', decisions: ['D2-STRUCT'] },
      ],
    }, null, 2)}\n`;
    assert.equal(parseV2ScopeExtension(escalated, sha256Lf(escalated), ['MDC-D1-D6/1', 'MDC-D3/1', 'MDC-P2SETS/1', 'MDC-P2BR/1', 'MDC-SUPCTX/1', 'MDC-SUPBR/1']), null);

    // Live loader activates only pinned scope-001/002 contracts (SUPCTX) until authorityV2.js adds scope-003
    const v1Cap = loadDomainContractAuthority(f.dir, NOW).capability;
    const loadedV2 = loadDomainContractAuthorityV2(f.dir, NOW, { trustedBase: movedBase, v1Capability: v1Cap });
    const liveKeys = activeDecisionsV2(loadedV2.capability);
    assert.equal(liveKeys.has('MDC-SUPCTX/1#SUP-EX1'), true);
    assert.equal(liveKeys.has('MDC-SUPBR/1#SUP-BR'), false);
  });

  it('enforces OD-DEL-TIER1-01 negative controls (wrong signer/channel, tamper, scope escalation, expiry, revocation, stale base) & LIVE_PRODUCTION guard', () => {
    const proposal = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json'), 'utf8'),
    );
    const activeDelegation = {
      ...proposal,
      status: DELEGATION_STATUS.ACTIVE,
      owner: {
        ...proposal.owner,
        authorizationRef: 'https://github.com/hptbee/b3_tuvi/issues/999999#issuecomment-123456',
        recordedCommitSha: 'b'.repeat(40),
      },
    };
    const activeDigest = canonicalDigest(activeDelegation);
    const headSha = proposal.reviewedConstraints.baseMainSha;
    const branchName = 'anti1/synthetic-tier1-test';
    const cleanRepoState = {
      repository: 'hptbee/b3_tuvi',
      acceptedBaseSha: headSha,
      currentMainSha: headSha,
      currentHeadSha: headSha,
      acceptedBaseIsAncestorOfCurrentMain: true,
      v2BaseSha: '048371b397227c5c585fb26be3c106e1a71eddd7',
      authorizationSource: 'COMMITTED_OWNER_DECISION_RECORD',
      delegationPinnedOnTrustedBase: true,
      pinnedDelegationDigests: { [activeDelegation.delegationId]: activeDigest },
      trustedOwnerCommitShas: [activeDelegation.owner.recordedCommitSha],
      registeredVerifiers: ['carbon-medium-verifier'],
      branchProtectionPreserved: true,
      autoMergeEnabled: false,
      ciChecksPassed: true,
    };
    const emptyRevocations = {
      schema: 'b3.owner-authority-revocations/1',
      revokedDelegationIds: [],
      revokedCommitShas: [],
      entries: [],
    };
    const validAdoptReq = {
      stage: 'ADOPTION_PR',
      proposerId: 'anti1-codex',
      branch: branchName,
      targetHeadSha: headSha,
      contractIds: ['MDC-SUPBR/1'],
      decisionKeys: ['MDC-SUPBR/1#SUP-BR'],
      artifactTypes: ['AUTHORITY_V2_ADOPTION_RECORD'],
      touchedPaths: ['docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json'],
      unitCount: 0,
      cellIds: [],
      observedDigests: {
        'AUTHORITY_V2.scope-003.staged.json': proposal.reviewedConstraints.scopeExtensionDigests['AUTHORITY_V2.scope-003.staged.json'].lfSha256,
      },
    };
    const validReceipts = {
      independentVerifier: {
        schema: 'b3.independent-verifier-receipt/1',
        stage: 'ADOPTION_PR',
        verifierId: 'carbon-medium-verifier',
        proposerId: 'anti1-codex',
        verdict: 'PASS',
        verifiedHeadSha: headSha,
        branch: branchName,
        repository: 'hptbee/b3_tuvi',
        verifiedAt: NOW_ISO,
      },
    };

    // 1. Live unapproved proposal fails closed
    const liveEval = evaluateAutonomousAction({
      delegation: proposal,
      revocations: emptyRevocations,
      actionRequest: validAdoptReq,
      repoState: cleanRepoState,
      receipts: validReceipts,
      nowIso: NOW_ISO,
    });
    assert.equal(liveEval.decisionClass, DECISION_CLASS.HARD_BLOCK);
    assert.equal(liveEval.reasons.some((r) => r.code === 'DELEGATION_NOT_OWNER_APPROVED'), true);

    // 1b. Synthetic active delegation baseline permits ADOPTION_PR
    const activeBaseline = evaluateAutonomousAction({
      delegation: activeDelegation,
      revocations: emptyRevocations,
      actionRequest: validAdoptReq,
      repoState: cleanRepoState,
      receipts: validReceipts,
      nowIso: NOW_ISO,
    });
    assert.equal(activeBaseline.decisionClass, DECISION_CLASS.AUTO_EXECUTE, JSON.stringify(activeBaseline.reasons));

    // 2. Wrong signer / untrusted channel
    const wrongChannel = evaluateAutonomousAction({
      delegation: activeDelegation,
      revocations: emptyRevocations,
      actionRequest: validAdoptReq,
      repoState: { ...cleanRepoState, authorizationSource: 'PR_DESCRIPTION' },
      receipts: validReceipts,
      nowIso: NOW_ISO,
    });
    assert.equal(wrongChannel.decisionClass, DECISION_CLASS.HARD_BLOCK);
    assert.equal(wrongChannel.reasons.some((r) => r.code === 'UNTRUSTED_AUTHORIZATION_CHANNEL'), true);

    // 3. Digest tamper
    const tamperedDigest = evaluateAutonomousAction({
      delegation: activeDelegation,
      revocations: emptyRevocations,
      actionRequest: {
        ...validAdoptReq,
        observedDigests: { 'AUTHORITY_V2.scope-003.staged.json': '0'.repeat(64) },
      },
      repoState: cleanRepoState,
      receipts: validReceipts,
      nowIso: NOW_ISO,
    });
    assert.equal(tamperedDigest.decisionClass, DECISION_CLASS.HARD_BLOCK);
    assert.equal(tamperedDigest.reasons.some((r) => r.code === 'TAMPERED_REVIEWED_DIGEST'), true);

    // 4. Scope escalation (SUP-XIANGSHENG)
    const scopeEsc = evaluateAutonomousAction({
      delegation: activeDelegation,
      revocations: emptyRevocations,
      actionRequest: {
        ...validAdoptReq,
        contractIds: ['MDC-SUPCTX/1'],
        decisionKeys: ['MDC-SUPCTX/1#SUP-XIANGSHENG'],
      },
      repoState: cleanRepoState,
      receipts: validReceipts,
      nowIso: NOW_ISO,
    });
    assert.equal(scopeEsc.decisionClass, DECISION_CLASS.OWNER_REQUIRED);

    // 5. Expired delegation
    const expired = evaluateAutonomousAction({
      delegation: activeDelegation,
      revocations: emptyRevocations,
      actionRequest: validAdoptReq,
      repoState: cleanRepoState,
      receipts: validReceipts,
      nowIso: '2027-01-01T00:00:00Z',
    });
    assert.equal(expired.decisionClass, DECISION_CLASS.HARD_BLOCK);
    assert.equal(expired.reasons.some((r) => r.code === 'DELEGATION_EXPIRED'), true);

    // 6. Revoked delegation
    const revoked = evaluateAutonomousAction({
      delegation: activeDelegation,
      revocations: {
        schema: 'b3.owner-authority-revocations/1',
        revokedDelegationIds: ['OD-DEL-TIER1-01'],
        revokedCommitShas: [],
        entries: [{ delegationId: 'OD-DEL-TIER1-01', revokedAt: NOW_ISO, reason: 'Synthetic revocation test' }],
      },
      actionRequest: validAdoptReq,
      repoState: cleanRepoState,
      receipts: validReceipts,
      nowIso: NOW_ISO,
    });
    assert.equal(revoked.decisionClass, DECISION_CLASS.HARD_BLOCK);
    assert.equal(revoked.reasons.some((r) => r.code === 'DELEGATION_REVOKED'), true);

    // 7. Stale base / TOCTOU mismatch during REVIEWED_MERGE
    const staleHead = evaluateAutonomousAction({
      delegation: activeDelegation,
      revocations: emptyRevocations,
      actionRequest: {
        ...validAdoptReq,
        stage: 'REVIEWED_MERGE',
        targetHeadSha: 'c'.repeat(40),
      },
      repoState: { ...cleanRepoState, completedStages: ['ADOPTION_PR'] },
      receipts: {
        independentVerifier: {
          ...validReceipts.independentVerifier,
          stage: 'REVIEWED_MERGE',
        },
      },
      nowIso: NOW_ISO,
    });
    assert.equal(staleHead.decisionClass, DECISION_CLASS.HARD_BLOCK);
    assert.equal(staleHead.reasons.some((r) => r.code === 'TOCTOU_HEAD_SHA_MISMATCH'), true);

    // 8. LIVE_PRODUCTION adapter remains hard-blocked (manual PRs do not need OD-DEL-TIER1-01)
    const liveProdRes = executeAuthenticatedStage({
      mode: 'execute',
      executionMode: EXECUTION_MODES.LIVE_PRODUCTION,
      stage: 'ADOPTION_PR',
      delegation: activeDelegation,
      revocations: emptyRevocations,
      actionRequest: validAdoptReq,
      repoState: cleanRepoState,
      receipts: validReceipts,
      nowIso: NOW_ISO,
    });
    assert.equal(liveProdRes.ok, false);
    assert.equal(liveProdRes.executed, false);
    assert.equal(liveProdRes.decisionClass, DECISION_CLASS.HARD_BLOCK);
    assert.equal(liveProdRes.reasons.some((r) => r.code === 'LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE'), true);
  });

  it('rejects partial split-regime activation across all 4 bundled cells and verifies isolated 33->57 progression + E04-E07', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, MANIFEST_REL), 'utf8'));
    assert.equal(manifest.antiPartialCoverageGuards.length, 4);

    for (const guard of manifest.antiPartialCoverageGuards) {
      const n = guard.siblingUnitIds.length;
      const partialRes = evaluateAntiPartialCoverageGuard({
        cell: guard.cell,
        siblingUnitIds: guard.siblingUnitIds,
        approvedUnitIds: guard.siblingUnitIds.slice(0, n - 1),
        activeDecisionsSet: new Set(guard.cellCoherenceGateDecisions),
        cellCoherenceGateDecisions: guard.cellCoherenceGateDecisions,
      });
      assert.equal(partialRes.fullCellCoverageAllowed, false, `${guard.cell} must reject partial siblings`);
      assert.equal(partialRes.partialCellClaimRejected, true);
      assert.equal(partialRes.guardStatus, 'PARTIAL_COVERAGE_REJECTED_BY_GUARD');

      const fullRes = evaluateAntiPartialCoverageGuard({
        cell: guard.cell,
        siblingUnitIds: guard.siblingUnitIds,
        approvedUnitIds: guard.siblingUnitIds,
        activeDecisionsSet: new Set(guard.cellCoherenceGateDecisions),
        cellCoherenceGateDecisions: guard.cellCoherenceGateDecisions,
      });
      assert.equal(fullRes.fullCellCoverageAllowed, true, `${guard.cell} should allow complete sibling bundle`);
      assert.equal(fullRes.partialCellClaimRejected, false);
    }

    // Isolated 33 -> 41 -> 55 -> 57 in-memory simulation
    const simCap = createSimulatedAdoption({
      decisions: [
        'MDC-SUPCTX/1#SUP-EX1',
        'MDC-SUPCTX/1#SUP-SOLO',
        'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPSET/1#SUP-JI',
        'MDC-SUPSET/1#SUP-SISHA',
        'MDC-SUPSET/1#SUP-SHA',
        'MDC-SUPGRP/1#SUP-GRP',
      ],
    });
    assert.equal(activeDecisions(simCap).size, 8);
    assert.equal(manifest.governedBatchPlan.batches.map((b) => `${b.cellProgression.fromCells}->${b.cellProgression.toCells}`).join(','), '33->41,41->55,55->57');

    // E04-E07 verification
    const isolatedTs = loadThatSat19IsolatedSuccessor(REPO_ROOT);
    assert.ok(isolatedTs);
    assert.equal(manifest.workstreamEMajorResidualsAndW21Backups.thatSat19Validation.releasedDigestDriftCount, 0);
    assert.equal(
      manifest.workstreamEMajorResidualsAndW21Backups.thatSat19Validation.revisions32CandidateContentDigest,
      '2fff637ebaad0e170834cdc7e5b3f2f9d83a97766d3490ae8ee3b1e5900b6616',
    );
    assert.equal(manifest.workstreamEMajorResidualsAndW21Backups.ct13OwnerPrioritization.groupBNewlyContextualized5.length, 5);
    assert.equal(manifest.workstreamEMajorResidualsAndW21Backups.ct13OwnerPrioritization.groupALackingNewPrimary8.length, 8);
    for (const c of manifest.workstreamEMajorResidualsAndW21Backups.ct13OwnerPrioritization.groupBNewlyContextualized5) {
      assert.equal(c.palaceSpecificSupportOverclaimed, false);
    }
    assert.equal(manifest.workstreamEMajorResidualsAndW21Backups.w21Released5AlternativeIsolation.totalRecords, 5);
    assert.equal(manifest.workstreamEMajorResidualsAndW21Backups.w21Released5AlternativeIsolation.replacementSpecsAuthorized, 0);
  });
});
