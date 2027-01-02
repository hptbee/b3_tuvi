/**
 * backend/test/cluster94Contracts.test.mjs
 *
 * Production-compatible fail-closed unit tests for:
 *   - backend/src/knowledge/domain/cluster94Contracts.js (94 cluster cells / 96 units / 4 decisions)
 *   - docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/AUTHORITY_V2.scope-004.staged.json
 *   - docs/planning/adoption/pending/OWNER_CONSOLIDATED_NEXT_DECISIONS.md
 *   - Separable Hao (4/11), grounded non-barred (thien_thuong:no_boc, thien_su:tat_ach), and fail-closed guards.
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  CLUSTER94_AUTHORITY_CONTRACTS,
  CLUSTER94_CELL_RECORDS,
  CLUSTER94_CLUSTER_IDS,
  CLUSTER94_CLUSTERS,
  CLUSTER94_CONTRACT_STATUS,
  CLUSTER94_DECISION_KEYS,
  CLUSTER94_EXTENDS_GENESIS_SHA256,
  CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH,
  CLUSTER94_PACKED_ARTIFACT_PATH,
  CLUSTER94_PACKED_ARTIFACT_SHA256,
  CLUSTER94_STAGED_AUTHORITY_PATH,
  CLUSTER94_TOTAL_CELLS,
  CLUSTER94_TOTAL_UNITS,
  CLUSTER94_UNIT_IDS,
  MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS,
  NON_CLUSTER_GROUNDED_SEPARATE_CELLS,
  OD_DOM_CLUSTERS_94_DECISION_ID,
  SEPARABLE_HAO_CELLS,
  WHOLLY_IMPOSSIBLE_HAO_CELLS,
  evaluateCluster94ReleaseEligibility,
  getCluster94CellSpec,
  getCluster94UnitSpec,
  isCluster94AdoptedInAuthority,
  isCluster94Cell,
  isCluster94ScopePinned,
  isCluster94Unit,
} from '../src/knowledge/domain/cluster94Contracts.js';
import {
  activeDecisions,
  decisionLanes,
  inspectAuthority,
} from '../src/knowledge/semantics/domainContracts/authority.js';
import {
  AUTHORITY_V2_LANE,
  V2_GENESIS_PATH,
  V2_GENESIS_SHA256,
  V2_PINS_PATH,
  V2_SCOPE_EXTENSION_SCHEMA,
  V2_SCOPE_EXTENSIONS,
  parseV2Genesis,
  parseV2ScopeExtension,
} from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { ALL_DECISION_KEYS, CONTRACTS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { AI_REVIEWERS_PATH, aiLedgerPath } from '../src/knowledge/stars/aiReleasePolicy.js';
import { readReviewers } from '../src/knowledge/stars/starReleaseGates.js';
import { V3_LIBRARY_ID, recordOf, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), '../..');
const lfSha256 = (text) => crypto.createHash('sha256').update(text.replaceAll('\r\n', '\n'), 'utf8').digest('hex');

function assertLfOnly(relPath) {
  const abs = path.join(REPO_ROOT, relPath);
  const buf = fs.readFileSync(abs);
  assert.equal(buf.includes(0x0d), false, `${relPath} must use LF only (no CR)`);
  assert.equal(buf.at(-1), 0x0a, `${relPath} must end with LF`);
  assert.notEqual(buf.at(-2), 0x0a, `${relPath} must not have double trailing LF`);
  return buf.toString('utf8');
}

describe('Workstream E/F/H/I — OD-DOM-CLUSTERS-94-01 Contracts, Staged Scope-004 & Consolidated Decisions', () => {
  it('enforces LF hygiene, static purity, and CONTRACTS (41) / ALL_DECISION_KEYS (92) registration', () => {
    assertLfOnly('backend/test/cluster94Contracts.test.mjs');
    const modCode = assertLfOnly('backend/src/knowledge/domain/cluster94Contracts.js');
    const stripped = modCode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

    assert.equal(/node:fs|process\s*\.\s*env|child_process|Date\.now\(|new Date\(/.test(stripped), false);
    assert.equal(/simulation/i.test(stripped), false);
    assert.equal(/import\s*\(\s*[^'"\s)]/.test(stripped), false);
    assert.equal(/domainContracts|attestation/.test(stripped), false);

    assert.equal(CONTRACTS.length, 41);
    assert.equal(ALL_DECISION_KEYS.length, 92);
    // Preserve the original 33-contract/77-key inventory boundary. Accepted
    // main 0f96d3ff adds these eight contracts and fifteen decision keys;
    // this does not alter the four Cluster94 decisions or any release gate.
    assert.equal(CONTRACTS[32].id, 'MDC-SCOPE007-FORM/1');
    assert.equal(CONTRACTS.slice(0, 33).reduce((count, c) => count + c.decisions.length, 0), 77);
    assert.deepEqual(CONTRACTS.slice(33).map(c => c.id), [
      'MDC-P2-SCOPE1/1', 'MDC-P2-EX1/1', 'MDC-CO1-NONNET/1', 'MDC-SCOPE009-FORM/1',
      'MDC-LEVELC-MAJOR/2', 'MDC-MENH-RULE-E-NONNET/1', 'MDC-P2BR-DN-EXT/1', 'MDC-CT13-06-J1-SUP/1',
    ]);
    assert.deepEqual(ALL_DECISION_KEYS.slice(77), [
      'MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG',
      'MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL',
      'MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET',
      'MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC',
      'MDC-SCOPE009-FORM/1#S9-PREFACE-BREAKERS',
      'MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON',
      'MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED',
      'MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR',
      'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01',
      'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-PEER-01',
      'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-CLEANROOM-01',
      'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-NEGCTRL-01',
      'MDC-MENH-RULE-E-NONNET/1#OD-MENH-RULE-E-NONNET-01',
      'MDC-P2BR-DN-EXT/1#OD-P2BR-DN-TY-NGO-3PAL-01',
      'MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01',
    ]);
  });

  it('matches od-dom-clusters-94-and-gated-184.v1.json 1:1 across 94 cells, 96 units, 4 clusters, 11 Hao, and grounded non-192 cells', () => {
    const c94Text = fs.readFileSync(path.join(REPO_ROOT, CLUSTER94_PACKED_ARTIFACT_PATH), 'utf8');
    const c94 = JSON.parse(c94Text);
    assert.equal(c94.packageSha256, CLUSTER94_PACKED_ARTIFACT_SHA256);

    const artifact94 = c94.records184.filter((r) => r.inCluster94);
    assert.equal(artifact94.length, 94);
    assert.equal(CLUSTER94_CELL_RECORDS.length, CLUSTER94_TOTAL_CELLS);
    assert.equal(CLUSTER94_TOTAL_CELLS, 94);
    assert.equal(CLUSTER94_UNIT_IDS.length, CLUSTER94_TOTAL_UNITS);
    assert.equal(CLUSTER94_TOTAL_UNITS, 96);
    assert.equal(CLUSTER94_CLUSTER_IDS.length, 4);
    assert.deepEqual(CLUSTER94_DECISION_KEYS, [
      'OD-P2-HAO-01',
      'OD-COSTAR-PAIRING-01',
      'OD-SUPBR-EXT-01',
      'OD-SPEC-AUX-VAR-01',
    ]);

    const byClusterCounts = {};
    const byClusterUnits = {};
    for (const r of artifact94) {
      byClusterCounts[r.clusterId] = (byClusterCounts[r.clusterId] || 0) + 1;
      byClusterUnits[r.clusterId] = (byClusterUnits[r.clusterId] || 0) + r.unitIds.length;

      const spec = getCluster94CellSpec(r.cell);
      assert.ok(spec, `Missing cell ${r.cell}`);
      assert.equal(isCluster94Cell(r.cell), true);
      assert.equal(spec.clusterId, r.clusterId);
      assert.equal(spec.decisionKey, r.clusterDecisionKey);
      assert.deepEqual(spec.unitIds, r.unitIds);
      assert.deepEqual(spec.secondarySubGates, r.post1028RemainingOwnerGates);
      for (const uid of r.unitIds) {
        assert.equal(isCluster94Unit(uid), true);
        assert.equal(getCluster94UnitSpec(uid)?.cell, r.cell);
      }
    }

    assert.deepEqual(byClusterCounts, {
      CLUSTER_HAO_INTERPRETATION: 8,
      CLUSTER_COSTAR_PAIRING: 46,
      CLUSTER_EXTENDED_BRIGHTNESS: 26,
      CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: 14,
    });
    assert.deepEqual(byClusterUnits, {
      CLUSTER_HAO_INTERPRETATION: 8,
      CLUSTER_COSTAR_PAIRING: 48,
      CLUSTER_EXTENDED_BRIGHTNESS: 26,
      CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: 14,
    });
    for (const cid of CLUSTER94_CLUSTER_IDS) {
      assert.equal(CLUSTER94_CLUSTERS[cid].cellCount, byClusterCounts[cid]);
      assert.equal(CLUSTER94_CLUSTERS[cid].unitCount, byClusterUnits[cid]);
    }

    // Separable Hao (4) + Wholly Impossible Hao (7) = 11
    assert.equal(WHOLLY_IMPOSSIBLE_HAO_CELLS.length, 7);
    assert.equal(Object.keys(SEPARABLE_HAO_CELLS).length, 4);
    assert.equal(MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS.length, 11);
    for (const cell of Object.keys(SEPARABLE_HAO_CELLS)) {
      assert.equal(SEPARABLE_HAO_CELLS[cell].silentDeletionProhibited, true);
      assert.ok(SEPARABLE_HAO_CELLS[cell].impossibleClausesDisclosed.length >= 2);
      assert.equal(isCluster94Cell(cell), false);
    }

    // thien_thuong:no_boc & thien_su:tat_ach grounded non-barred separation
    const acq = JSON.parse(
      fs.readFileSync(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-open-source-acquisition-and-recovery/acquisition-and-recovery.v1.json'),
        'utf8',
      ),
    );
    const barred171 = new Set(acq.workstreamG_BarredAndQuarantinedRecovery.barredTanBien171.byStar44.flatMap((x) => x.cells || []));
    for (const [cell, info] of Object.entries(NON_CLUSTER_GROUNDED_SEPARATE_CELLS)) {
      const rec = c94.records184.find((x) => x.cell === cell);
      assert.ok(rec, `Expected ${cell} in records184`);
      assert.equal(rec.inCluster94, false);
      assert.equal(info.inCluster94, false);
      assert.equal(info.notInBarred192, true);
      assert.equal(barred171.has(cell), false);
    }
  });

  it('stages AUTHORITY_V2.scope-004.staged.json matching b3.domain-authority-v2-scope-extension/1 and fails closed while staged', () => {
    const stagedText = assertLfOnly(CLUSTER94_STAGED_AUTHORITY_PATH);
    const staged = JSON.parse(stagedText);

    assert.deepEqual(Object.keys(staged), [
      'schema',
      'lane',
      'purpose',
      'extendsGenesisSha256',
      'ownerInstruction',
      'contracts',
    ]);
    assert.equal(staged.schema, V2_SCOPE_EXTENSION_SCHEMA);
    assert.equal(staged.lane, AUTHORITY_V2_LANE);
    assert.equal(staged.extendsGenesisSha256, V2_GENESIS_SHA256);
    assert.equal(CLUSTER94_EXTENDS_GENESIS_SHA256, V2_GENESIS_SHA256);
    assert.equal(staged.purpose.includes(CLUSTER94_CONTRACT_STATUS), true);
    assert.equal(staged.purpose.includes(OD_DOM_CLUSTERS_94_DECISION_ID), true);
    assert.deepEqual(Object.keys(staged.ownerInstruction), ['decisionId', 'url', 'verbatim', 'recordedBy']);
    assert.deepEqual(staged.contracts, CLUSTER94_AUTHORITY_CONTRACTS);

    // Scope-004 is now pinned in V2_SCOPE_EXTENSIONS and materialized at docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json,
    // while default empty args and staged template still fail closed.
    const liveScope004Text = assertLfOnly(CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH);
    assert.equal(isCluster94ScopePinned(V2_SCOPE_EXTENSIONS), true);
    assert.equal(isCluster94ScopePinned(), false);
    assert.equal(isCluster94ScopePinned(V2_SCOPE_EXTENSIONS.slice(0, 3)), false);
    assert.equal(V2_SCOPE_EXTENSIONS.some((e) => e.path === CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH), true);

    // parseV2ScopeExtension refuses staged template (even if its own SHA is passed) and accepts live scope-004
    const genesis = parseV2Genesis(fs.readFileSync(path.join(REPO_ROOT, V2_GENESIS_PATH), 'utf8'));
    assert.ok(genesis);
    const priorIds = genesis.contracts.map((c) => c.contractId);
    assert.equal(parseV2ScopeExtension(stagedText, lfSha256(stagedText), priorIds), null);
    assert.ok(parseV2ScopeExtension(liveScope004Text, lfSha256(liveScope004Text), [
      ...priorIds,
      'MDC-P2BR/1',
      'MDC-SUPCTX/1',
      'MDC-SUPBR/1',
      'MDC-SUPSET/1',
      'MDC-SUPGRP/1',
    ]));
  });

  it('keeps all 94 cluster cells / 96 units strictly non-serving (WITHHELD) under null, forged, simulated, and owner-flag inputs', () => {
    const forgedV2 = Object.freeze({
      kind: 'b3-domain-contract-authority-v2',
      adopted: true,
      decisions: CLUSTER94_DECISION_KEYS,
    });
    const simCap = createSimulatedAdoption();
    const caps = [null, undefined, {}, 'invalid', forgedV2, simCap];
    const accessors = {
      inspectAuthority,
      decisionLanes,
      activeDecisions,
      scopeExtensions: V2_SCOPE_EXTENSIONS,
    };

    for (const cid of CLUSTER94_CLUSTER_IDS) {
      for (const cap of caps) {
        assert.equal(isCluster94AdoptedInAuthority(cap, cid, accessors), false);
      }
    }

    for (const rec of CLUSTER94_CELL_RECORDS) {
      for (const uid of rec.unitIds) {
        for (const cap of caps) {
          const res = evaluateCluster94ReleaseEligibility({
            cell: rec.cell,
            unitId: uid,
            capability: cap,
            authorityContext: { ownerAuthorized: true },
            authorityAccessors: accessors,
            secondaryGatesCleared: true,
            editorialApproved: true,
          });
          assert.equal(res.allowed, false);
          assert.equal(res.eligible, false);
          assert.equal(res.servingAllowed, false);
          assert.equal(res.ownerAuthorized, false);
          assert.equal(res.status, 'WITHHELD');
          assert.equal(res.contractStatus, CLUSTER94_CONTRACT_STATUS);
          assert.ok(res.reasons.includes('AUTHORITY_V2_SCOPE_004_NOT_PINNED'));
        }
      }
    }

    // Separable & wholly impossible Hao clauses also stay WITHHELD
    for (const impCell of MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS) {
      const res = evaluateCluster94ReleaseEligibility({
        cell: impCell,
        capability: simCap,
        authorityContext: { ownerAuthorized: true },
        secondaryGatesCleared: true,
        editorialApproved: true,
      });
      assert.equal(res.eligible, false);
      assert.equal(res.servingAllowed, false);
      assert.equal(res.status, 'WITHHELD');
      assert.ok(res.reasons.includes('GATE-P2-HAO-IDENTITY-05:MATHEMATICALLY_UNREACHABLE_CLAUSE'));
      if (SEPARABLE_HAO_CELLS[impCell]) {
        assert.equal(res.separableHaoInfo.silentDeletionProhibited, true);
      }
    }

    // Mismatched cell / unitId (including valid cell + unrecognized non-null unitId: C94-GAP-01) fails closed
    const mismatch = evaluateCluster94ReleaseEligibility({
      cell: 'dai_hao:menh',
      unitId: 'P2:tieu_hao:menh:1',
    });
    assert.equal(mismatch.eligible, false);
    assert.equal(mismatch.status, 'UNRESOLVED');
    assert.deepEqual(mismatch.reasons, ['CLUSTER94_CELL_UNIT_MISMATCH']);

    const unrecognizedUnitForValidCell = evaluateCluster94ReleaseEligibility({
      cell: 'dai_hao:menh',
      unitId: 'P2:dai_hao:menh:999',
    });
    assert.equal(unrecognizedUnitForValidCell.eligible, false);
    assert.equal(unrecognizedUnitForValidCell.status, 'UNRESOLVED');
    assert.deepEqual(unrecognizedUnitForValidCell.reasons, ['CLUSTER94_CELL_UNIT_MISMATCH']);

    const unknownCellWithValidUnit = evaluateCluster94ReleaseEligibility({
      cell: 'thien_thuong:no_boc',
      unitId: 'P2:dai_hao:menh:1',
    });
    assert.equal(unknownCellWithValidUnit.eligible, false);
    assert.equal(unknownCellWithValidUnit.status, 'UNRESOLVED');
    assert.deepEqual(unknownCellWithValidUnit.reasons, ['CLUSTER94_CELL_UNIT_MISMATCH']);

    const unknown = evaluateCluster94ReleaseEligibility({ cell: 'thien_thuong:no_boc' });
    assert.equal(unknown.eligible, false);
    assert.equal(unknown.status, 'UNRESOLVED');
    assert.deepEqual(unknown.reasons, ['UNKNOWN_CLUSTER94_TARGET']);
  });

  it('verifies OWNER_CONSOLIDATED_NEXT_DECISIONS.md reconciles OD-REL-02..04, scope-004, MDC-LEVEL-C-DERIVED-PILOT-01, separable Hao, Wanli 1607, and links', () => {
    const docRel = 'docs/planning/adoption/pending/OWNER_CONSOLIDATED_NEXT_DECISIONS.md';
    const doc = assertLfOnly(docRel);
    const broken = checkMarkdownFile(path.join(REPO_ROOT, docRel), REPO_ROOT);
    assert.deepEqual(broken, []);

    for (const requiredToken of [
      'OD-REL-02',
      'OD-REL-03',
      'OD-REL-04',
      'GATE-RIGHTS-IZTRO-01',
      'OD-SRC-TB-01',
      'OD-SUP-KV-01',
      'OD-DOM-CLUSTERS-94-01',
      'AUTHORITY_V2.scope-004.staged.json',
      'MDC-LEVEL-C-DERIVED-PILOT-01',
      'thien_thuong:no_boc',
      'thien_su:tat_ach',
      'EXT_WANLI_XU_DAOZANG_ZWDSS_1607',
      'OD-WANLI-1607-SCHOOL-PROFILE',
    ]) {
      assert.equal(doc.includes(requiredToken), true, `Missing ${requiredToken} in ${docRel}`);
    }
  });

  it('hardens trust boundary: rejects bare booleans, mismatched digests, non-released candidates, unauthorized profiles, unpinned scope-004, and missing secondarySubGates; permits only complete verified evidence', () => {
    const realPinsV2 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, V2_PINS_PATH), 'utf8'));
    const realReviewers = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, AI_REVIEWERS_PATH), 'utf8'));
    const realLedger = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, aiLedgerPath(V3_LIBRARY_ID)), 'utf8'));
    const realReleaseArtifact = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));

    // Scope-004 is pinned in V2_SCOPE_EXTENSIONS: every released Cluster-94 unit in v3-release.v1.json must be backed by an approved digest-bound ledger entry (never released without an approved review), while raw booleans/unpinned probes still fail closed.
    assert.equal(isCluster94ScopePinned(V2_SCOPE_EXTENSIONS), true);
    for (const uid of CLUSTER94_UNIT_IDS) {
      const cid = tokenOf(uid);
      const cand = realReleaseArtifact.candidates.find((c) => c.candidateId === cid);
      const ledgerEntry = realLedger.entries.find((e) => e.starId === cid);
      assert.ok(cand, `Expected candidate ${cid} (${uid}) in release artifact`);
      assert.ok(ledgerEntry, `Expected ledger entry ${cid} (${uid}) in AI release ledger`);
      if (cand.publication === 'released') {
        const latest = ledgerEntry.aiVerification?.at(-1);
        assert.equal(latest?.decision, 'approved', `${uid} must have latest approved decision`);
        assert.equal(latest?.reviewedDigest, ledgerEntry.contentDigest, `${uid} approval must match current digest`);
        assert.equal(cand.contentDigest, ledgerEntry.contentDigest, `${uid} released digest must match ledger`);
      }
    }
    const defaultRuntimeProbe = evaluateCluster94ReleaseEligibility({
      cell: 'da_la:tu_tuc',
      unitId: 'P2:da_la:tu_tuc:1',
      authorityAccessors: {
        inspectAuthority,
        decisionLanes,
        activeDecisions,
        scopeExtensions: V2_SCOPE_EXTENSIONS,
        adoptionPinsV2: realPinsV2,
      },
      ownerAuthorized: true,
      authorityContext: { ownerAuthorized: true },
      secondaryGatesCleared: true,
      editorialApproved: true,
    });
    assert.equal(defaultRuntimeProbe.allowed, false);
    assert.equal(defaultRuntimeProbe.eligible, false);
    assert.equal(defaultRuntimeProbe.servingAllowed, false);
    assert.equal(defaultRuntimeProbe.ownerAuthorized, false);
    assert.equal(defaultRuntimeProbe.status, 'WITHHELD');
    assert.ok(defaultRuntimeProbe.reasons.includes('AUTHORITY_V2_SCOPE_004_NOT_PINNED'));
    assert.ok(defaultRuntimeProbe.reasons.includes('RAW_BOOLEAN_OWNER_AUTHORIZED_WITHOUT_EVIDENCE'));
    assert.ok(defaultRuntimeProbe.reasons.includes('RAW_BOOLEAN_SECONDARY_GATES_WITHOUT_EVIDENCE'));
    assert.ok(defaultRuntimeProbe.reasons.includes('RAW_BOOLEAN_EDITORIAL_APPROVED_WITHOUT_EVIDENCE'));

    // Build a complete, test-scoped (non-hardcoded) adopted capability + pin + secondaryGateEvidence + releaseEvidence fixture
    const targetCell = 'da_la:tu_tuc';
    const targetUnitId = 'P2:da_la:tu_tuc:1';
    const targetSpec = getCluster94CellSpec(targetCell);
    const targetCluster = CLUSTER94_CLUSTERS[targetSpec.clusterId];
    const targetCandidateId = tokenOf(targetUnitId);
    const trustedBaseRev = 'b'.repeat(40);
    const scope004Text = JSON.stringify({
      schema: V2_SCOPE_EXTENSION_SCHEMA,
      lane: AUTHORITY_V2_LANE,
      purpose: 'SYNTHETIC_TEST_FIXTURE for OD-DOM-CLUSTERS-94-01',
      extendsGenesisSha256: V2_GENESIS_SHA256,
      ownerInstruction: {
        decisionId: 'OD-DOM-CLUSTERS-94-01',
        url: 'https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-1',
        verbatim: 'SYNTHETIC TEST FIXTURE',
        recordedBy: 'test fixture',
      },
      contracts: CLUSTER94_AUTHORITY_CONTRACTS,
    }, null, 2) + '\n';
    const scope004Sha = lfSha256(scope004Text);
    const adoptionRecordSha = 'c'.repeat(64);
    const priorScopeExtensions = V2_SCOPE_EXTENSIONS.filter((x) => x.path !== CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH);
    const pinnedScopeExtensions = [
      ...priorScopeExtensions,
      { path: CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH, sha256: scope004Sha, active: true, problems: [] },
    ];
    const testPinsV2 = {
      scopeExtensions: pinnedScopeExtensions,
      [CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH]: scope004Sha,
      recordPins: [...realPinsV2, adoptionRecordSha],
    };

    const syntheticCap = Object.freeze({ kind: 'synthetic-test-only-capability' });
    const activeSet = new Set([
      targetCluster.authorityDecisionKey,
      'MDC-D3/1#L-10',
      'MDC-COSTAR/1#OD-SUP-VERB-HAO-01',
    ]);
    const lanesMap = {
      [targetCluster.authorityDecisionKey]: AUTHORITY_V2_LANE,
      'MDC-D3/1#L-10': AUTHORITY_V2_LANE,
      'MDC-COSTAR/1#OD-SUP-VERB-HAO-01': AUTHORITY_V2_LANE,
    };
    const reportObj = {
      mode: 'OWNER_ADOPTION_V2',
      lane: AUTHORITY_V2_LANE,
      adopted: true,
      simulated: false,
      genesisSha256: V2_GENESIS_SHA256,
      trustedBaseRevision: trustedBaseRev,
      problems: [],
      scopeExtensions: [
        ...priorScopeExtensions.map((x) => ({ ...x, active: true, problems: [] })),
        { path: CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH, sha256: scope004Sha, active: true, problems: [] },
      ],
      contracts: {
        [targetCluster.contractId]: {
          lane: AUTHORITY_V2_LANE,
          adopted: true,
          decisions: [targetCluster.decisionKey],
          problems: [],
        },
      },
      decisions: [...activeSet],
    };
    const testAccessors = {
      inspectAuthority: (c) => (c === syntheticCap ? reportObj : inspectAuthority(c)),
      decisionLanes: (c) => (c === syntheticCap ? lanesMap : decisionLanes(c)),
      activeDecisions: (c) => (c === syntheticCap ? activeSet : activeDecisions(c)),
      scopeExtensions: pinnedScopeExtensions,
      adoptionPinsV2: testPinsV2,
    };
    const testAuthorityContext = {
      trustedBaseRevision: trustedBaseRev,
      scope004Sha256: scope004Sha,
      scope004Text,
      adoptionRecordSha256: adoptionRecordSha,
      capabilitySnapshot: {
        mode: 'OWNER_ADOPTION_V2',
        adopted: true,
        simulated: false,
        trustedBaseRevision: trustedBaseRev,
        genesisSha256: V2_GENESIS_SHA256,
        decisions: [...activeSet],
      },
    };
    const makeSecondaryApproval = (gateId, approvedAt = '2026-12-01T09:00:00Z') => {
      const approvalRecord = {
        gateId,
        status: 'CLEARED',
        approvedBy: 'hptbee',
        approvedAt,
      };
      const recordText = `${JSON.stringify(approvalRecord)}\n`;
      return {
        gateId,
        status: 'CLEARED',
        approvalRecord,
        recordText,
        recordSha256: lfSha256(recordText),
      };
    };
    const testSecondaryGateEvidence = {
      'MDC-D3/1': { gateId: 'MDC-D3/1', status: 'CLEARED', decisionKey: 'MDC-D3/1#L-10' },
      'OD-SUP-QUANTITY-01': makeSecondaryApproval('OD-SUP-QUANTITY-01'),
      'OD-SUP-VERB-HAO-01': makeSecondaryApproval('OD-SUP-VERB-HAO-01'),
    };

    const definition = {
      schema: 'b3.v3-publication-definition/1',
      unitId: targetUnitId,
      scope: 'STAR_PLACEMENT',
      anchors: {
        hostStarId: 'da_la',
        functionPalaceId: 'tu_tuc',
        cohostStarIds: [],
      },
      attributes: {
        valence: 'UNFAVOURABLE',
      },
    };
    const editorialDefinition = {
      candidateVersion: 'v3-test-1',
      editorial: {
        paragraphs: ['Synthetic verified fixture text for Đà La tại Tử Tức.'],
        conditionVi: 'Đà La cư cung Tử Tức.',
        exclusionVi: 'Chưa nêu ngoại lệ.',
        cautionVi: 'Đây là lời luận truyền thống, không phải khẳng định chắc chắn.',
        detailVi: 'Diễn giải kiểm thử đơn vị theo đúng hợp đồng b3-release-policy/3.',
        relationNoticeVi: 'Không gộp nghĩa với sao khác.',
        attributionVi: 'Tử Vi Đẩu Số Toàn Thư (mẫu kiểm thử).',
        sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.',
      },
    };
    const v3Rec = recordOf(definition, editorialDefinition);
    const { publicContent, contentDigest, sourceRevision, editorialVersion } = v3Rec;
    const dimensionsPass = {
      source_fidelity: 'PASS',
      conditional_applicability: 'PASS',
      polarity_preservation: 'PASS',
      vietnamese_accuracy: 'PASS',
      disputes_and_gaps: 'PASS',
      unsupported_assertions: 'PASS',
      provenance_and_rights_constraints: 'PASS',
    };
    const reportPath = `docs/knowledge/releases/${V3_LIBRARY_ID}/ai-reviews/${targetCandidateId}-${contentDigest.slice(0, 12)}.json`;
    const reportJson = {
      schema: 'b3.ai-review-report/1',
      libraryId: V3_LIBRARY_ID,
      starId: targetCandidateId,
      reviewedDigest: contentDigest,
      profileId: 'carbon-high-editorial',
      model: 'gemini-4-carbon-high',
      rubricVersion: 'b3-ai-editorial-rubric/1',
      reviewedAt: '2026-12-01T10:00:00Z',
      decision: 'approved',
      dimensions: Object.fromEntries(
        Object.entries(dimensionsPass).map(([k, verdict]) => [k, { verdict, findings: [] }]),
      ),
      summary: 'Synthetic complete b3-release-policy/3 editorial approval for test fixture.',
      unresolved: { sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
      provenanceEvidence: 'synthetic-session-001',
    };
    const reportText = `${JSON.stringify(reportJson, null, 2)}\n`;
    const reportSha256 = lfSha256(reportText);
    const makeReleaseEvidence = (overrides = {}) => ({
      policy: 'b3-release-policy/3',
      candidate: {
        candidateId: targetCandidateId,
        publication: 'released',
        contentDigest,
        publicContent,
        ...(overrides.candidate ?? {}),
      },
      ledgerEntry: {
        recordId: `${V3_LIBRARY_ID}.${targetCandidateId}`,
        starId: targetCandidateId,
        contentDigest,
        sourceRevision,
        editorialVersion,
        aiVerification: [
          {
            decision: 'approved',
            profileId: 'carbon-high-editorial',
            model: 'gemini-4-carbon-high',
            rubricVersion: 'b3-ai-editorial-rubric/1',
            reviewedAt: '2026-12-01T10:00:00Z',
            reviewedDigest: contentDigest,
            reportPath,
            reportSha256,
            dimensions: dimensionsPass,
          },
        ],
        sourceAuthentication: { status: 'UNRESOLVED' },
        rights: { status: 'UNRESOLVED' },
        ...(overrides.ledgerEntry ?? {}),
      },
      editorialVerification: {
        policy: 'b3-release-policy/3',
        status: 'approved',
        reviewedDigest: contentDigest,
        profileId: 'carbon-high-editorial',
        reviewerModel: 'gemini-4-carbon-high',
        rubricVersion: 'b3-ai-editorial-rubric/1',
        reportPath,
        reportSha256,
        ...(overrides.editorialVerification ?? {}),
      },
      reviewerProfiles: overrides.reviewerProfiles ?? realReviewers.profiles,
      reportText: overrides.reportText !== undefined ? overrides.reportText : reportText,
      ...(overrides.humanReviewers !== undefined ? { humanReviewers: overrides.humanReviewers } : {}),
      ...(overrides.definition !== undefined ? { definition: overrides.definition } : {}),
      ...(overrides.editorialDefinition !== undefined ? { editorialDefinition: overrides.editorialDefinition } : {}),
    });

    const baseValidArgs = {
      cell: targetCell,
      unitId: targetUnitId,
      capability: syntheticCap,
      authorityContext: testAuthorityContext,
      authorityAccessors: testAccessors,
      adoptionPinsV2: testPinsV2,
      secondaryGateEvidence: testSecondaryGateEvidence,
      releaseEvidence: makeReleaseEvidence(),
    };

    // 1) Valid complete evidence succeeds even WITHOUT raw caller booleans
    const okRes = evaluateCluster94ReleaseEligibility(baseValidArgs);
    assert.equal(okRes.allowed, true);
    assert.equal(okRes.eligible, true);
    assert.equal(okRes.servingAllowed, true);
    assert.equal(okRes.ownerAuthorized, true);
    assert.equal(okRes.status, 'ELIGIBLE_UNDER_ADOPTED_SCOPE');
    assert.equal(okRes.contractStatus, 'ADOPTED');
    assert.equal(okRes.candidateId, targetCandidateId);
    assert.equal(okRes.contentDigest, contentDigest);
    assert.deepEqual(okRes.reasons, []);

    // 2) createSimulatedAdoption() MUST FAIL CLOSED even with valid pins + secondaryGateEvidence + releaseEvidence
    const simCap = createSimulatedAdoption();
    const simFail = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      capability: simCap,
      authorityAccessors: {
        ...testAccessors,
        inspectAuthority,
        decisionLanes,
        activeDecisions,
      },
      ownerAuthorized: true,
    });
    assert.equal(simFail.allowed, false);
    assert.equal(simFail.eligible, false);
    assert.equal(simFail.servingAllowed, false);
    assert.equal(simFail.ownerAuthorized, false);

    // 3) Unpinned scope-004 (missing sha256, missing adoptionPinsV2, realPinsV2, or mismatched pin) FAILS CLOSED
    assert.equal(isCluster94ScopePinned([{ path: CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH }]), false);
    assert.equal(isCluster94ScopePinned(pinnedScopeExtensions, realPinsV2), false);
    assert.equal(isCluster94ScopePinned(pinnedScopeExtensions, { [CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH]: '0'.repeat(64) }), false);
    assert.equal(isCluster94AdoptedInAuthority(syntheticCap, targetCluster.clusterId, {
      ...testAccessors,
      adoptionPinsV2: undefined,
    }), false);
    for (const badPins of [
      null,
      realPinsV2,
      { [CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH]: '0'.repeat(64) },
      { [CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH]: 'not-a-sha256' },
    ]) {
      const r = evaluateCluster94ReleaseEligibility({
        ...baseValidArgs,
        adoptionPinsV2: badPins,
        authorityAccessors: { ...testAccessors, adoptionPinsV2: badPins },
      });
      assert.equal(r.allowed, false);
      assert.equal(r.eligible, false);
    }

    // 4) Missing secondarySubGates decision (inactive MDC-D3/1#L-10, missing gate entry, or bare boolean) FAILS CLOSED
    const activeWithoutD3 = new Set([targetCluster.authorityDecisionKey]);
    const noD3Res = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      secondaryGatesCleared: true,
      authorityAccessors: {
        ...testAccessors,
        activeDecisions: () => activeWithoutD3,
      },
    });
    assert.equal(noD3Res.allowed, false);
    assert.equal(noD3Res.eligible, false);
    assert.ok(noD3Res.reasons.includes('SECONDARY_SUB_GATE_DECISION_INACTIVE:MDC-D3/1#L-10'));
    assert.ok(noD3Res.reasons.includes('RAW_BOOLEAN_SECONDARY_GATES_WITHOUT_EVIDENCE'));

    const bareBoolSecRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      secondaryGatesCleared: true,
      secondaryGateEvidence: {
        ...testSecondaryGateEvidence,
        'OD-SUP-QUANTITY-01': true,
      },
    });
    assert.equal(bareBoolSecRes.allowed, false);
    assert.ok(bareBoolSecRes.reasons.includes('SECONDARY_SUB_GATE_UNRESOLVED:OD-SUP-QUANTITY-01'));

    const missingDigestSecRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      secondaryGateEvidence: {
        ...testSecondaryGateEvidence,
        'OD-SUP-VERB-HAO-01': { status: 'CLEARED' },
      },
    });
    assert.equal(missingDigestSecRes.allowed, false);
    assert.ok(missingDigestSecRes.reasons.includes('SECONDARY_SUB_GATE_UNRESOLVED:OD-SUP-VERB-HAO-01'));

    // 5) Mismatched contentDigest (ledger, publicContent, editorialVerification, or reportText) FAILS CLOSED
    const badDigest = '9'.repeat(64);
    for (const badRel of [
      makeReleaseEvidence({ ledgerEntry: { contentDigest: badDigest } }),
      makeReleaseEvidence({ candidate: { contentDigest: badDigest } }),
      makeReleaseEvidence({ candidate: { publicContent: { ...publicContent, paragraphs: ['tampered'] } } }),
      makeReleaseEvidence({ editorialVerification: { reviewedDigest: badDigest } }),
      makeReleaseEvidence({ reportText: reportText.replace('synthetic-session-001', 'tampered-session') }),
    ]) {
      const r = evaluateCluster94ReleaseEligibility({
        ...baseValidArgs,
        editorialApproved: true,
        releaseEvidence: badRel,
      });
      assert.equal(r.allowed, false);
      assert.equal(r.eligible, false);
      assert.ok(r.reasons.includes('RAW_BOOLEAN_EDITORIAL_APPROVED_WITHOUT_EVIDENCE'));
    }

    // 6) Non-released candidate FAILS CLOSED
    for (const pub of ['withheld', 'WITHHELD', 'staged', undefined]) {
      const r = evaluateCluster94ReleaseEligibility({
        ...baseValidArgs,
        editorialApproved: true,
        releaseEvidence: makeReleaseEvidence({ candidate: { publication: pub } }),
      });
      assert.equal(r.allowed, false);
      assert.ok(r.reasons.includes('RELEASE_CANDIDATE_NOT_RELEASED'));
    }

    // 7) Unauthorized reviewer profile / bad model / rejected decision / wrong policy FAILS CLOSED
    const unauthorizedProfileRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      editorialApproved: true,
      releaseEvidence: makeReleaseEvidence({
        reviewerProfiles: [
          {
            profileId: 'carbon-high-editorial',
            kind: 'ai',
            provider: 'google',
            model: 'gemini-4-carbon-high',
            rubricVersion: 'b3-ai-editorial-rubric/1',
            roles: ['ai_editorial_verification'],
            tier: 'default',
            authorized: false,
            registration: {
              basis: 'OWNER_DELEGATION',
              decisionId: 'OD-REV-DEFAULT-AGY-01',
              registeredBy: { kind: 'ai-agent', agent: 'antigravity-argon', model: 'gemini-4-argon-high' },
              registeredAt: '2026-11-17T18:04:00Z',
            },
          },
        ],
      }),
    });
    assert.equal(unauthorizedProfileRes.allowed, false);
    assert.ok(unauthorizedProfileRes.reasons.includes('EDITORIAL_PROFILE_NOT_AUTHORIZED'));

    const unknownModelRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        editorialVerification: { reviewerModel: 'unapproved-model-x' },
      }),
    });
    assert.equal(unknownModelRes.allowed, false);
    assert.ok(unknownModelRes.reasons.includes('EDITORIAL_MODEL_MISMATCH'));

    const emptyProfilesRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({ reviewerProfiles: [] }),
    });
    assert.equal(emptyProfilesRes.allowed, false);
    assert.ok(emptyProfilesRes.reasons.includes('EDITORIAL_PROFILE_UNAUTHORIZED'));

    const rejectedRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      editorialApproved: true,
      releaseEvidence: makeReleaseEvidence({
        editorialVerification: { status: 'rejected' },
      }),
    });
    assert.equal(rejectedRes.allowed, false);
    assert.ok(rejectedRes.reasons.includes('EDITORIAL_APPROVAL_REQUIRED:b3-release-policy/3'));

    // 8) Explicitly passing false on any gate flag fails closed even with valid evidence
    const explicitDenyRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      secondaryGatesCleared: false,
    });
    assert.equal(explicitDenyRes.allowed, false);
    assert.ok(explicitDenyRes.reasons.includes('SECONDARY_GATES_EXPLICITLY_DENIED'));

    // 9) C94-SEC-01: missing/CRLF/incomplete reportText, missing provenanceEvidence/escalationReason, or open HIGH finding FAIL CLOSED
    const noReportTextEv = makeReleaseEvidence();
    delete noReportTextEv.reportText;
    const missingReportTextRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: noReportTextEv,
    });
    assert.equal(missingReportTextRes.allowed, false);
    assert.ok(missingReportTextRes.reasons.includes('EDITORIAL_REPORT_MISSING'));

    const crlfReportText = reportText.replaceAll('\n', '\r\n');
    const crlfReportRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        reportText: crlfReportText,
        ledgerEntry: {
          aiVerification: [{
            ...makeReleaseEvidence().ledgerEntry.aiVerification[0],
            reportSha256: lfSha256(crlfReportText),
          }],
        },
      }),
    });
    assert.equal(crlfReportRes.allowed, false);
    assert.ok(crlfReportRes.reasons.includes('EDITORIAL_REPORT_HASH_MISMATCH'));

    const noProvenanceReport = `${JSON.stringify({ ...reportJson, provenanceEvidence: '   ' }, null, 2)}\n`;
    const noProvenanceRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        reportText: noProvenanceReport,
        ledgerEntry: {
          aiVerification: [{
            ...makeReleaseEvidence().ledgerEntry.aiVerification[0],
            reportSha256: lfSha256(noProvenanceReport),
          }],
        },
      }),
    });
    assert.equal(noProvenanceRes.allowed, false);
    assert.ok(noProvenanceRes.reasons.includes('EDITORIAL_PROVENANCE_EVIDENCE_MISSING'));

    const openHighFindingDims = {
      ...reportJson.dimensions,
      source_fidelity: {
        verdict: 'PASS',
        findings: [{ severity: 'HIGH', text: 'Blocking defect left open under PASS' }],
      },
    };
    const openHighReport = `${JSON.stringify({ ...reportJson, dimensions: openHighFindingDims }, null, 2)}\n`;
    const openHighRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        reportText: openHighReport,
        ledgerEntry: {
          aiVerification: [{
            ...makeReleaseEvidence().ledgerEntry.aiVerification[0],
            reportSha256: lfSha256(openHighReport),
          }],
        },
      }),
    });
    assert.equal(openHighRes.allowed, false);
    assert.ok(openHighRes.reasons.includes('EDITORIAL_REPORT_INCONSISTENT'));

    const escReportNoReason = `${JSON.stringify({
      ...reportJson,
      profileId: 'carbon-medium-escalation',
      model: 'gemini-4-carbon-medium',
    }, null, 2)}\n`;
    const escNoReasonRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        editorialVerification: {
          profileId: 'carbon-medium-escalation',
          reviewerModel: 'gemini-4-carbon-medium',
          reportSha256: lfSha256(escReportNoReason),
        },
        ledgerEntry: {
          aiVerification: [{
            ...makeReleaseEvidence().ledgerEntry.aiVerification[0],
            profileId: 'carbon-medium-escalation',
            model: 'gemini-4-carbon-medium',
            reportSha256: lfSha256(escReportNoReason),
          }],
        },
        reportText: escReportNoReason,
      }),
    });
    assert.equal(escNoReasonRes.allowed, false);
    assert.ok(escNoReasonRes.reasons.includes('EDITORIAL_ESCALATION_REASON_MISSING'));

    // 10) C94-SEC-02: OWNER_RECORD enforces exact BOOTSTRAP_OWNER / authorized human product_owner rule
    const spoofedOwnerRecordRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        reviewerProfiles: [
          {
            profileId: 'carbon-high-editorial',
            kind: 'ai',
            provider: 'google',
            model: 'gemini-4-carbon-high',
            rubricVersion: 'b3-ai-editorial-rubric/1',
            roles: ['ai_editorial_verification'],
            tier: 'default',
            registration: {
              basis: 'OWNER_RECORD',
              addedBy: 'untrusted-attacker',
              registeredAt: '2026-11-17T18:04:00Z',
            },
          },
        ],
      }),
    });
    assert.equal(spoofedOwnerRecordRes.allowed, false);
    assert.ok(spoofedOwnerRecordRes.reasons.includes('EDITORIAL_PROFILE_NOT_AUTHORIZED'));

    const compliantOwnerRecordRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        reviewerProfiles: [
          {
            profileId: 'carbon-high-editorial',
            kind: 'ai',
            provider: 'google',
            model: 'gemini-4-carbon-high',
            rubricVersion: 'b3-ai-editorial-rubric/1',
            roles: ['ai_editorial_verification'],
            tier: 'default',
            registration: {
              basis: 'OWNER_RECORD',
              addedBy: 'hptbee',
              registeredAt: '2026-11-17T18:04:00Z',
            },
          },
        ],
      }),
    });
    assert.equal(compliantOwnerRecordRes.allowed, true);
    assert.equal(compliantOwnerRecordRes.eligible, true);

    // 11) C94-SEC-03: missing publicContent, invalid sourceAuthentication/rights recordedBy, duplicate/trailing JSON, and invalid UTC timestamp FAIL CLOSED
    const noPublicContentEv = makeReleaseEvidence();
    delete noPublicContentEv.candidate.publicContent;
    const noPublicContentRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: noPublicContentEv,
    });
    assert.equal(noPublicContentRes.allowed, false);
    assert.ok(noPublicContentRes.reasons.includes('RELEASE_CANDIDATE_PUBLIC_CONTENT_MISSING'));

    const badRecordedByRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        ledgerEntry: {
          sourceAuthentication: {
            status: 'AUTHENTICATED',
            basis: 'Claimed by non-owner',
            recordedBy: 'non-owner-user',
            recordedAt: '2026-12-01T10:00:00Z',
          },
        },
      }),
    });
    assert.equal(badRecordedByRes.allowed, false);
    assert.ok(badRecordedByRes.reasons.includes('RELEASE_LEDGER_STATUS_UNAUTHORIZED'));

    const duplicateKeyReportText = reportText.replace('"decision": "approved",', '"decision": "rejected",\n  "decision": "approved",');
    const duplicateKeyReportRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        reportText: duplicateKeyReportText,
        ledgerEntry: {
          aiVerification: [{
            ...makeReleaseEvidence().ledgerEntry.aiVerification[0],
            reportSha256: lfSha256(duplicateKeyReportText),
          }],
        },
      }),
    });
    assert.equal(duplicateKeyReportRes.allowed, false);
    assert.ok(duplicateKeyReportRes.reasons.includes('EDITORIAL_REPORT_MALFORMED'));

    const trailingGarbageReportText = `${reportText}TRAILING`;
    const trailingGarbageRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        reportText: trailingGarbageReportText,
        ledgerEntry: {
          aiVerification: [{
            ...makeReleaseEvidence().ledgerEntry.aiVerification[0],
            reportSha256: lfSha256(trailingGarbageReportText),
          }],
        },
      }),
    });
    assert.equal(trailingGarbageRes.allowed, false);
    assert.ok(trailingGarbageRes.reasons.includes('EDITORIAL_REPORT_MALFORMED'));

    const badDateRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        ledgerEntry: {
          aiVerification: [{
            ...makeReleaseEvidence().ledgerEntry.aiVerification[0],
            reviewedAt: '2026-02-30T10:00:00Z',
          }],
        },
      }),
    });
    assert.equal(badDateRes.allowed, false);
    assert.ok(badDateRes.reasons.includes('RELEASE_LEDGER_DECISION_MALFORMED'));

    // 12) C94-SEC-04: caller-supplied authorityContext.adoptionPinsV2 alone cannot satisfy pin gate; weak secondaryGateEvidence FAILS CLOSED
    const contextOnlyPinsRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      adoptionPinsV2: null,
      authorityAccessors: {
        ...testAccessors,
        adoptionPinsV2: null,
      },
      authorityContext: {
        ...testAuthorityContext,
        adoptionPinsV2: testPinsV2,
      },
    });
    assert.equal(contextOnlyPinsRes.allowed, false);
    assert.ok(contextOnlyPinsRes.reasons.includes('AUTHORITY_V2_SCOPE_004_NOT_PINNED'));

    const mismatchedContextPinsRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      authorityContext: {
        ...testAuthorityContext,
        adoptionPinsV2: { [CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH]: '0'.repeat(64) },
      },
    });
    assert.equal(mismatchedContextPinsRes.allowed, false);
    assert.ok(mismatchedContextPinsRes.reasons.includes('AUTHORITY_V2_SCOPE_004_PIN_MISMATCH'));

    const bareShaSecondaryRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      secondaryGatesCleared: true,
      secondaryGateEvidence: {
        ...testSecondaryGateEvidence,
        'OD-SUP-QUANTITY-01': { gateId: 'OD-SUP-QUANTITY-01', status: 'CLEARED', evidenceSha256: 'e'.repeat(64) },
      },
    });
    assert.equal(bareShaSecondaryRes.allowed, false);
    assert.ok(bareShaSecondaryRes.reasons.includes('SECONDARY_SUB_GATE_UNRESOLVED:OD-SUP-QUANTITY-01'));

    const unrelatedKeySecondaryRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      secondaryGatesCleared: true,
      secondaryGateEvidence: {
        ...testSecondaryGateEvidence,
        'OD-SUP-QUANTITY-01': {
          gateId: 'OD-SUP-QUANTITY-01',
          status: 'CLEARED',
          decisionKey: 'MDC-D3/1#L-10',
          recordSha256: 'e'.repeat(64),
        },
      },
    });
    assert.equal(unrelatedKeySecondaryRes.allowed, false);
    assert.ok(unrelatedKeySecondaryRes.reasons.includes('SECONDARY_SUB_GATE_UNRESOLVED:OD-SUP-QUANTITY-01'));

    // 13) C94-F1..F4 regression checks:
    // C94-F1: publicContent-only hash (without v3Content recordOf envelope) FAILS CLOSED; definition+editorialDefinition parity PASSES
    const publicContentOnlyHash = lfSha256(canonicalJson(publicContent));
    const barePcReportText = `${JSON.stringify({ ...reportJson, reviewedDigest: publicContentOnlyHash }, null, 2)}\n`;
    const barePcRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        candidate: { contentDigest: publicContentOnlyHash },
        ledgerEntry: {
          contentDigest: publicContentOnlyHash,
          aiVerification: [{
            ...makeReleaseEvidence().ledgerEntry.aiVerification[0],
            reviewedDigest: publicContentOnlyHash,
            reportPath: `docs/knowledge/releases/${V3_LIBRARY_ID}/ai-reviews/${targetCandidateId}-${publicContentOnlyHash.slice(0, 12)}.json`,
            reportSha256: lfSha256(barePcReportText),
          }],
        },
        editorialVerification: {
          reviewedDigest: publicContentOnlyHash,
          reportPath: `docs/knowledge/releases/${V3_LIBRARY_ID}/ai-reviews/${targetCandidateId}-${publicContentOnlyHash.slice(0, 12)}.json`,
          reportSha256: lfSha256(barePcReportText),
        },
        reportText: barePcReportText,
      }),
    });
    assert.equal(barePcRes.allowed, false);
    assert.ok(barePcRes.reasons.includes('RELEASE_CANDIDATE_DIGEST_MISMATCH'));

    const withDefsRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({ definition, editorialDefinition }),
    });
    assert.equal(withDefsRes.allowed, true);

    // C94-F2 & C94-F3: unmapped sub-gate decisionPinValid requires non-null recordPins, and invalid approvalRecord still fails even with decisionPinValid
    const gatePinKey = 'MDC-SUP-QUANTITY-01/1#OD-SUP-QUANTITY-01';
    const gatePinSha = '7'.repeat(64);
    const gatePinActive = new Set([...activeSet, gatePinKey]);
    const gatePinLanes = { ...lanesMap, [gatePinKey]: AUTHORITY_V2_LANE };
    const pinsWithoutRecordPins = {
      scopeExtensions: pinnedScopeExtensions,
      [CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH]: scope004Sha,
    };
    const missingRecordPinsRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      adoptionPinsV2: pinsWithoutRecordPins,
      authorityAccessors: {
        ...testAccessors,
        adoptionPinsV2: pinsWithoutRecordPins,
        activeDecisions: () => gatePinActive,
        decisionLanes: () => gatePinLanes,
      },
      secondaryGateEvidence: {
        ...testSecondaryGateEvidence,
        'OD-SUP-QUANTITY-01': {
          gateId: 'OD-SUP-QUANTITY-01',
          status: 'CLEARED',
          decisionKey: gatePinKey,
          recordSha256: gatePinSha,
        },
      },
    });
    assert.equal(missingRecordPinsRes.allowed, false);
    assert.ok(missingRecordPinsRes.reasons.includes('SECONDARY_SUB_GATE_UNRESOLVED:OD-SUP-QUANTITY-01'));

    const pinsWithGatePin = {
      ...testPinsV2,
      recordPins: [...testPinsV2.recordPins, gatePinSha],
    };
    const validDecisionPinRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      adoptionPinsV2: pinsWithGatePin,
      authorityAccessors: {
        ...testAccessors,
        adoptionPinsV2: pinsWithGatePin,
        activeDecisions: () => gatePinActive,
        decisionLanes: () => gatePinLanes,
      },
      secondaryGateEvidence: {
        ...testSecondaryGateEvidence,
        'OD-SUP-QUANTITY-01': {
          gateId: 'OD-SUP-QUANTITY-01',
          status: 'CLEARED',
          decisionKey: gatePinKey,
          recordSha256: gatePinSha,
        },
      },
    });
    assert.equal(validDecisionPinRes.allowed, true);

    const poisonedApprovalWithPinRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      adoptionPinsV2: pinsWithGatePin,
      authorityAccessors: {
        ...testAccessors,
        adoptionPinsV2: pinsWithGatePin,
        activeDecisions: () => gatePinActive,
        decisionLanes: () => gatePinLanes,
      },
      secondaryGateEvidence: {
        ...testSecondaryGateEvidence,
        'OD-SUP-QUANTITY-01': {
          gateId: 'OD-SUP-QUANTITY-01',
          status: 'CLEARED',
          decisionKey: gatePinKey,
          recordSha256: gatePinSha,
          approvalRecord: { gateId: 'OD-SUP-QUANTITY-01', status: 'CLEARED', approvedBy: 'attacker', approvedAt: '2026-12-01T09:00:00Z' },
        },
      },
    });
    assert.equal(poisonedApprovalWithPinRes.allowed, false);
    assert.ok(poisonedApprovalWithPinRes.reasons.includes('SECONDARY_SUB_GATE_UNRESOLVED:OD-SUP-QUANTITY-01'));

    // C94-F4: readReviewers() Map entries (with authorized/futureDated keys) work for authorized product_owner and fail for unauthorized Map entries
    const readHumanMap = readReviewers(JSON.stringify({
      schema: 'b3.authorized-reviewers/1',
      reviewers: [
        {
          reviewerId: 'owner-delegate-1',
          displayName: 'Authorized Product Owner',
          githubLogin: 'authorized-po',
          roles: ['product_owner'],
          kind: 'human',
          addedBy: 'hptbee',
          addedAt: '2026-11-01T00:00:00Z',
        },
        {
          reviewerId: 'future-po-2',
          displayName: 'Future Product Owner',
          githubLogin: 'future-po',
          roles: ['product_owner'],
          kind: 'human',
          addedBy: 'hptbee',
          addedAt: '2026-12-05T00:00:00Z',
        },
      ],
    }), Date.parse('2026-12-01T00:00:00Z')).value;

    const authorizedHumanMapRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        humanReviewers: readHumanMap,
        reviewerProfiles: [
          {
            profileId: 'carbon-high-editorial',
            kind: 'ai',
            provider: 'google',
            model: 'gemini-4-carbon-high',
            rubricVersion: 'b3-ai-editorial-rubric/1',
            roles: ['ai_editorial_verification'],
            tier: 'default',
            registration: {
              basis: 'OWNER_RECORD',
              addedBy: 'authorized-po',
              registeredAt: '2026-11-17T18:04:00Z',
            },
          },
        ],
      }),
    });
    assert.equal(authorizedHumanMapRes.allowed, true);

    const futureHumanMapRes = evaluateCluster94ReleaseEligibility({
      ...baseValidArgs,
      releaseEvidence: makeReleaseEvidence({
        humanReviewers: readHumanMap,
        reviewerProfiles: [
          {
            profileId: 'carbon-high-editorial',
            kind: 'ai',
            provider: 'google',
            model: 'gemini-4-carbon-high',
            rubricVersion: 'b3-ai-editorial-rubric/1',
            roles: ['ai_editorial_verification'],
            tier: 'default',
            registration: {
              basis: 'OWNER_RECORD',
              addedBy: 'future-po',
              registeredAt: '2026-11-17T18:04:00Z',
            },
          },
        ],
      }),
    });
    assert.equal(futureHumanMapRes.allowed, false);
    assert.ok(futureHumanMapRes.reasons.includes('EDITORIAL_PROFILE_NOT_AUTHORIZED'));
  });
});
