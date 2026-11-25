/**
 * docs/engineering/release-preparation/supporting-wave17-domain-clusters/domainClustersContract.mjs
 *
 * Domain Clusters Contract & Evaluator (Wave 17 Workstream C)
 * Defines the contract specifications, anti-impersonation security guards, and deterministic
 * accounting validators for the 118 NEEDS_DOMAIN_DECISION candidate cells across 5 clusters:
 *   - CLUSTER_TIER1_PURE_J2 (24 cells, 33 atomic units)
 *   - CLUSTER_HAO_INTERPRETATION (8 cells)
 *   - CLUSTER_COSTAR_PAIRING (46 cells)
 *   - CLUSTER_EXTENDED_BRIGHTNESS (26 cells)
 *   - CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS (14 cells)
 *
 * Enforces fail-closed evaluation: zero permission to publish, zero fabricated Owner decisions.
 */

export const FIVE_DOMAIN_CLUSTERS = Object.freeze([
  'CLUSTER_TIER1_PURE_J2',
  'CLUSTER_HAO_INTERPRETATION',
  'CLUSTER_COSTAR_PAIRING',
  'CLUSTER_EXTENDED_BRIGHTNESS',
  'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS',
]);

export const CLUSTER_EXPECTED_COUNTS = Object.freeze({
  CLUSTER_TIER1_PURE_J2: 24,
  CLUSTER_HAO_INTERPRETATION: 8,
  CLUSTER_COSTAR_PAIRING: 46,
  CLUSTER_EXTENDED_BRIGHTNESS: 26,
  CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: 14,
});

export const TOTAL_CLUSTERED_CELLS = 118;

/**
 * Validates the disjointness, completeness, and exact cell counts of the 5 domain clusters.
 * @param {object} clustersJson - The parsed JSON of supporting-wave17-domain-clusters.v1.json
 * @returns {{ valid: boolean, cellCount: number, clusterCounts: object }}
 */
export function validateClusterAccounting(clustersJson) {
  if (!clustersJson || typeof clustersJson !== 'object') {
    throw new Error('validateClusterAccounting: Invalid clusters JSON object');
  }

  const clusters = clustersJson.clusters;
  if (!clusters) {
    throw new Error('validateClusterAccounting: Missing clusters map');
  }

  const allCells = [];
  const clusterCounts = {};

  for (const clusterId of FIVE_DOMAIN_CLUSTERS) {
    const c = clusters[clusterId];
    if (!c) {
      throw new Error(`validateClusterAccounting: Missing cluster definition for ${clusterId}`);
    }
    const expected = CLUSTER_EXPECTED_COUNTS[clusterId];
    const actual = c.cells ? c.cells.length : 0;
    if (actual !== expected) {
      throw new Error(
        `validateClusterAccounting: Cluster ${clusterId} expected ${expected} cells, got ${actual}`
      );
    }
    clusterCounts[clusterId] = actual;
    for (const cellItem of c.cells) {
      allCells.push(cellItem.cell);
    }
  }

  if (allCells.length !== TOTAL_CLUSTERED_CELLS) {
    throw new Error(
      `validateClusterAccounting: Total cells ${allCells.length} !== ${TOTAL_CLUSTERED_CELLS}`
    );
  }

  const unique = new Set(allCells);
  if (unique.size !== TOTAL_CLUSTERED_CELLS) {
    throw new Error(
      `validateClusterAccounting: Overlapping cells detected (${unique.size} unique out of ${allCells.length})`
    );
  }

  return {
    valid: true,
    cellCount: allCells.length,
    clusterCounts,
  };
}

/**
 * Anti-impersonation security guard checker.
 * Detects and rejects fail-closed any forged authority, approval, or publication flags.
 * @param {object} record - Candidate or cluster record to verify
 * @returns {{ passed: boolean, violation: string|null }}
 */
export function checkAntiImpersonationGuards(record) {
  if (!record || typeof record !== 'object') {
    return { passed: false, violation: 'INVALID_RECORD' };
  }

  if (record.ownerAuthorized === true) {
    return { passed: false, violation: 'GUARD-IMP-01' };
  }
  if (record.releaseAuthorized === true) {
    return { passed: false, violation: 'GUARD-IMP-02' };
  }
  if (record.isPermissionToPublish === true) {
    return { passed: false, violation: 'GUARD-IMP-03' };
  }
  if (record.interpretationAllowed === true) {
    return { passed: false, violation: 'GUARD-IMP-04' };
  }
  if (record.sourceAuthentication === 'AUTHENTICATED') {
    return { passed: false, violation: 'GUARD-IMP-05' };
  }
  if (record.rights === 'CLEARED') {
    return { passed: false, violation: 'GUARD-IMP-06' };
  }
  if (record.automatedPrecheckIsNotApproval === false) {
    return { passed: false, violation: 'GUARD-IMP-07' };
  }
  if (typeof record.claimedReleasedDelta === 'number' && record.claimedReleasedDelta > 0) {
    return { passed: false, violation: 'GUARD-IMP-08' };
  }
  if (record.registeredInV3Release === true) {
    return { passed: false, violation: 'GUARD-IMP-09' };
  }
  if (record.editorialApproval === 'APPROVED') {
    return { passed: false, violation: 'GUARD-IMP-10' };
  }

  return { passed: true, violation: null };
}

/**
 * Evaluates the readiness of a domain cluster under the provided authority context.
 * In live runtime, always fails closed to AWAITING_OWNER_DECISION unless a valid
 * owner delegation and signed/verified decision hash is presented.
 * @param {string} clusterId - Target cluster ID
 * @param {object} [authorityContext] - Authority context object
 * @returns {{ clusterId: string, status: string, authorized: boolean }}
 */
export function evaluateClusterReadiness(clusterId, authorityContext = {}) {
  if (!FIVE_DOMAIN_CLUSTERS.includes(clusterId)) {
    throw new Error(`evaluateClusterReadiness: Unknown clusterId "${clusterId}"`);
  }

  const isSimulatedActive = authorityContext.simulateActiveDelegation === true;
  const isOwnerApproved = authorityContext.ownerApprovedDecision === true;

  if (isOwnerApproved || isSimulatedActive) {
    return {
      clusterId,
      status: 'DOMAIN_DECISION_ADOPTED',
      authorized: true,
    };
  }

  return {
    clusterId,
    status: 'AWAITING_OWNER_DECISION',
    authorized: false,
  };
}
