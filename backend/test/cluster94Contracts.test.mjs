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
  V2_SCOPE_EXTENSION_SCHEMA,
  V2_SCOPE_EXTENSIONS,
  parseV2Genesis,
  parseV2ScopeExtension,
} from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { ALL_DECISION_KEYS, CONTRACTS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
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
  it('enforces LF hygiene, static purity, and non-mutation of CONTRACTS (13) / ALL_DECISION_KEYS (34)', () => {
    assertLfOnly('backend/test/cluster94Contracts.test.mjs');
    const modCode = assertLfOnly('backend/src/knowledge/domain/cluster94Contracts.js');
    const stripped = modCode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

    assert.equal(/node:fs|process\s*\.\s*env|child_process|Date\.now\(|new Date\(/.test(stripped), false);
    assert.equal(/simulation/i.test(stripped), false);
    assert.equal(/import\s*\(\s*[^'"\s)]/.test(stripped), false);
    assert.equal(/domainContracts|attestation/.test(stripped), false);

    assert.equal(CONTRACTS.length, 13);
    assert.equal(ALL_DECISION_KEYS.length, 34);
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

    // Must NOT be pinned in V2_SCOPE_EXTENSIONS or live docs/planning/adoption/v2/
    assert.equal(isCluster94ScopePinned(V2_SCOPE_EXTENSIONS), false);
    assert.equal(isCluster94ScopePinned(), false);
    assert.equal(V2_SCOPE_EXTENSIONS.some((e) => e.path === CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH), false);
    assert.equal(fs.existsSync(path.join(REPO_ROOT, CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH)), false);

    // parseV2ScopeExtension refuses staged template (even if its own SHA is passed)
    const genesis = parseV2Genesis(fs.readFileSync(path.join(REPO_ROOT, V2_GENESIS_PATH), 'utf8'));
    assert.ok(genesis);
    const priorIds = genesis.contracts.map((c) => c.contractId);
    assert.equal(parseV2ScopeExtension(stagedText, lfSha256(stagedText), priorIds), null);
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
});
