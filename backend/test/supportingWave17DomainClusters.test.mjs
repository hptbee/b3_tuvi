/**
 * backend/test/supportingWave17DomainClusters.test.mjs
 *
 * Test suite for Wave 17 Workstream C:
 *   - Semantic domain decision clustering (118 cells across 5 clusters)
 *   - Candidate predicate remediation integration (24 cells, 33 atomic units)
 *   - Deterministic verification and anti-impersonation security guards
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  evaluateClusterReadiness,
  FIVE_DOMAIN_CLUSTERS,
  TOTAL_CLUSTERED_CELLS,
} from '../../docs/engineering/release-preparation/supporting-wave17-domain-clusters/domainClustersContract.mjs';
import {
  CONTRACT_JSON_PATH,
  README_PATH,
  SPEC_MD_PATH,
  verifyWave17DomainClusters,
} from '../../docs/engineering/release-preparation/supporting-wave17-domain-clusters/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Wave 17 Workstream C — Supporting-Star Domain Clusters & Candidate Remediation', () => {
  it('passes deterministic LF, path-hygiene, link, 5-pin, anti-impersonation, and 118-cell accounting checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false, 'Test file must not have CR');
    assert.equal(rawSelf.at(-1), 0x0a, 'Test file must end with LF');
    assert.notEqual(rawSelf.at(-2), 0x0a, 'Test file must not have double trailing LF');

    const res = verifyWave17DomainClusters();
    assert.equal(res.ok, true);
    assert.equal(res.pinsChecked, 5);
    assert.equal(res.cellsClustered, TOTAL_CLUSTERED_CELLS);
    assert.equal(res.forgedAttacksRejected, 10);
    assert.deepEqual(res.clusterCounts, {
      CLUSTER_TIER1_PURE_J2: 24,
      CLUSTER_HAO_INTERPRETATION: 8,
      CLUSTER_COSTAR_PAIRING: 46,
      CLUSTER_EXTENDED_BRIGHTNESS: 26,
      CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: 14,
    });
  });

  it('pins exact packageSha256 and governance locks in companion docs', () => {
    const contract = JSON.parse(fs.readFileSync(CONTRACT_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const spec = fs.readFileSync(SPEC_MD_PATH, 'utf8');

    assert.equal(readme.includes(contract.packageSha256), true);
    assert.equal(spec.includes(contract.packageSha256), true);
    assert.equal(readme.includes('isPermissionToPublish: false'), true);
    assert.equal(spec.includes('PROPOSED_AWAITING_OWNER_DECISION'), true);
  });

  it('evaluates cluster readiness fail-closed under un-delegated authority context', () => {
    for (const clusterId of FIVE_DOMAIN_CLUSTERS) {
      const evaluation = evaluateClusterReadiness(clusterId);
      assert.equal(evaluation.authorized, false);
      assert.equal(evaluation.status, 'AWAITING_OWNER_DECISION');
    }

    // In simulated active delegation mode:
    const activeEval = evaluateClusterReadiness('CLUSTER_TIER1_PURE_J2', {
      simulateActiveDelegation: true,
    });
    assert.equal(activeEval.authorized, true);
    assert.equal(activeEval.status, 'DOMAIN_DECISION_ADOPTED');
  });

  it('verifies Tier-1 Pure-J2 candidate remediation integration across all 33 atomic units', () => {
    const contract = JSON.parse(fs.readFileSync(CONTRACT_JSON_PATH, 'utf8'));
    const tier1 = contract.clusters.CLUSTER_TIER1_PURE_J2;

    assert.equal(tier1.cellCount, 24);
    assert.equal(tier1.atomicUnitCount, 33);
    assert.equal(tier1.atomicCandidateRoster.length, 33);

    const singleRegime = tier1.atomicCandidateRoster.filter(
      (c) => c.regimeKind === 'SINGLE_REGIME_UNIT'
    );
    const splitRegime = tier1.atomicCandidateRoster.filter(
      (c) => c.regimeKind === 'SPLIT_REGIME_CANDIDATE'
    );
    assert.equal(singleRegime.length, 20);
    assert.equal(splitRegime.length, 13);

    assert.equal(tier1.remediationSummary.preEditorialDefectsRemediated, 4);
    assert.equal(tier1.remediationSummary.splitRegimesResolved, 4);
    assert.equal(tier1.remediationSummary.orphanedRequiredDecisionsEliminated, 5);
    assert.equal(tier1.remediationSummary.excludedDarkHolesClosed, 2);
  });
});
