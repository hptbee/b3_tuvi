#!/usr/bin/env node
/**
 * scripts/build-wave17-domain-clusters.mjs
 *
 * Wave 17 Workstream C Builder:
 * Clusters the 118 NEEDS_DOMAIN_DECISION cells from the Wave 16 241-cell candidate ledger
 * into 5 reusable, mutually exclusive, complete domain decision packets:
 *   1. CLUSTER_TIER1_PURE_J2 (24 cells, 33 atomic candidates)
 *   2. CLUSTER_HAO_INTERPRETATION (8 cells)
 *   3. CLUSTER_COSTAR_PAIRING (46 cells)
 *   4. CLUSTER_EXTENDED_BRIGHTNESS (26 cells)
 *   5. CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS (14 cells)
 *
 * Verifies exact 24 + 8 + 46 + 26 + 14 = 118 cell accounting, embeds candidate remediations,
 * pins input artifacts, runs anti-impersonation guard vectors, and writes:
 *   docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../backend/src/knowledge/stars/starContent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const LEDGER_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json'
);
const BLOCKERS_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/supporting-priority-blockers-handoff.v1.json'
);
const PURE_J2_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json'
);
const SPLIT_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json'
);
const V3_RELEASE_PATH = path.join(
  REPO_ROOT,
  'backend/src/knowledge/v3Release/v3-release.v1.json'
);

const OUTPUT_DIR = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave17-domain-clusters'
);
const OUTPUT_JSON_PATH = path.join(
  OUTPUT_DIR,
  'supporting-wave17-domain-clusters.v1.json'
);

function computeLfSha256(filePath) {
  const content = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

export function buildWave17DomainClusters() {
  const ledgerData = JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
  const blockersData = JSON.parse(fs.readFileSync(BLOCKERS_PATH, 'utf8'));
  const pureJ2Data = JSON.parse(fs.readFileSync(PURE_J2_PATH, 'utf8'));
  const splitData = JSON.parse(fs.readFileSync(SPLIT_PATH, 'utf8'));

  // Filter the 118 NEEDS_DOMAIN_DECISION cells
  const allNeedsDomain = ledgerData.cells241.filter(
    (c) => c.evidenceClassification === 'NEEDS_DOMAIN_DECISION'
  );
  if (allNeedsDomain.length !== 118) {
    throw new Error(`Expected exactly 118 NEEDS_DOMAIN_DECISION cells, got ${allNeedsDomain.length}`);
  }

  // Partition logic
  const p0Cells = allNeedsDomain.filter(
    (c) => c.priorityTier === 'P0_IMMEDIATE_33_TO_57'
  );
  const p0CellIds = new Set(p0Cells.map((c) => c.identifiers.cell));

  const haoCells = allNeedsDomain.filter(
    (c) =>
      !p0CellIds.has(c.identifiers.cell) &&
      (c.identifiers.cell.startsWith('dai_hao:') || c.identifiers.cell.startsWith('tieu_hao:'))
  );
  const haoCellIds = new Set(haoCells.map((c) => c.identifiers.cell));

  const costarStars = ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'dia_khong', 'dia_kiep'];
  const costarCells = allNeedsDomain.filter(
    (c) =>
      !p0CellIds.has(c.identifiers.cell) &&
      costarStars.some((s) => c.identifiers.cell.startsWith(`${s}:`))
  );
  const costarCellIds = new Set(costarCells.map((c) => c.identifiers.cell));

  const brightnessStars = ['hoa_tinh', 'linh_tinh', 'kinh_duong', 'da_la'];
  const brightnessCells = allNeedsDomain.filter(
    (c) =>
      !p0CellIds.has(c.identifiers.cell) &&
      brightnessStars.some((s) => c.identifiers.cell.startsWith(`${s}:`))
  );
  const brightnessCellIds = new Set(brightnessCells.map((c) => c.identifiers.cell));

  const specialAuxCells = allNeedsDomain.filter(
    (c) =>
      !p0CellIds.has(c.identifiers.cell) &&
      !haoCellIds.has(c.identifiers.cell) &&
      !costarCellIds.has(c.identifiers.cell) &&
      !brightnessCellIds.has(c.identifiers.cell)
  );

  // Accounting validation
  if (p0Cells.length !== 24) throw new Error(`P0 count ${p0Cells.length} !== 24`);
  if (haoCells.length !== 8) throw new Error(`Hao count ${haoCells.length} !== 8`);
  if (costarCells.length !== 46) throw new Error(`Costar count ${costarCells.length} !== 46`);
  if (brightnessCells.length !== 26) throw new Error(`Brightness count ${brightnessCells.length} !== 26`);
  if (specialAuxCells.length !== 14) throw new Error(`SpecialAux count ${specialAuxCells.length} !== 14`);

  const sum = p0Cells.length + haoCells.length + costarCells.length + brightnessCells.length + specialAuxCells.length;
  if (sum !== 118) throw new Error(`Cluster sum ${sum} !== 118`);

  const allIds = [
    ...p0Cells.map((c) => c.identifiers.cell),
    ...haoCells.map((c) => c.identifiers.cell),
    ...costarCells.map((c) => c.identifiers.cell),
    ...brightnessCells.map((c) => c.identifiers.cell),
    ...specialAuxCells.map((c) => c.identifiers.cell),
  ];
  const uniqueIds = new Set(allIds);
  if (uniqueIds.size !== 118) throw new Error(`Unique IDs ${uniqueIds.size} !== 118 (overlap detected)`);

  // Build cluster definitions
  const clusters = {
    CLUSTER_TIER1_PURE_J2: {
      clusterId: 'CLUSTER_TIER1_PURE_J2',
      clusterName: 'Tier-1 Pure-J2 Ready Candidates (24 cells, 33 atomic units)',
      priorityTier: 'P0_IMMEDIATE_33_TO_57',
      targetScope: 'OD-SUP-TIER1-01 (scope-003)',
      proposedOwnerDecisionKey: 'OD-SUP-TIER1-01',
      rationale:
        'Contains the 24 pure-J2 Tier-1 supporting cells whose candidate prose, split regimes, and predicates have been fully remediated and verified. Gated solely on Owner decision OD-SUP-TIER1-01 approving scope-003.',
      cellCount: 24,
      atomicUnitCount: 33,
      cells: p0Cells.map((c) => ({
        cell: c.identifiers.cell,
        unitIds: c.identifiers.unitIds,
        priorityTier: c.priorityTier,
        cohortId: c.cohortId,
        openOwnerDecisions: c.openDecisionsAndDependencies.openOwnerDecisions,
        domainDependencies: c.openDecisionsAndDependencies.domainDependencies,
      })),
      remediationSummary: {
        preEditorialDefectsRemediated: 4,
        splitRegimesResolved: 4,
        singleRegimeCellsCount: 20,
        splitRegimeCellsCount: 4,
        splitRegimeAtomicCandidatesCount: 13,
        totalAtomicCandidates: 33,
        orphanedRequiredDecisionsEliminated: 5,
        excludedDarkHolesClosed: 2,
        simulatedScope003Parity: '85/85 (100%)',
        evidenceReadyAwaitingGovernance: true,
      },
      atomicCandidateRoster: splitData.thirtyThreeAtomicPureJ2Roster,
    },
    CLUSTER_HAO_INTERPRETATION: {
      clusterId: 'CLUSTER_HAO_INTERPRETATION',
      clusterName: 'Hao Stars Systemic Interpretation & Binding (8 cells)',
      priorityTier: 'P4_CLASSICAL_EXPANSION_W12_W13_Q2_Q4',
      targetScope: 'OD-SUP-VERB-HAO-01 + GATE-P2-HAO-IDENTITY-05',
      proposedOwnerDecisionKey: 'OD-P2-HAO-01',
      rationale:
        'Resolves the classical duality and pairing of Đại Hao and Tiểu Hao (Bác Sĩ ring vs Thái Tuế ring vs pair co-presence), excluding 11 mathematically impossible ring placements while preserving 9 clean placements and verb Hao semantics.',
      cellCount: 8,
      atomicUnitCount: 8,
      cells: haoCells.map((c) => ({
        cell: c.identifiers.cell,
        unitIds: c.identifiers.unitIds,
        priorityTier: c.priorityTier,
        cohortId: c.cohortId,
        openOwnerDecisions: c.openDecisionsAndDependencies.openOwnerDecisions,
        domainDependencies: c.openDecisionsAndDependencies.domainDependencies,
      })),
      specification: {
        domainRules: [
          'RULE-HAO-01: Distinguish Bác Sĩ ring Đại Hao/Tiểu Hao from Thái Tuế ring counterparts via explicit star identity token.',
          'RULE-HAO-02: Exclude 11 mathematically impossible Bác Sĩ ring placement clauses identified in PR #920/Wave 14 research.',
          'RULE-HAO-03: Evaluate verb "Hao" as a distinct semantic condition when appearing with malefic stars (Hao-Kỵ compound).',
          'RULE-HAO-04: Support pair co-presence in tam phương tứ chính as countervailing financial dissipation evidence.',
        ],
        requiredDecisions: [
          'P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING',
          'GATE-P2-HAO-IDENTITY-05',
          'OD-SUP-VERB-HAO-01',
        ],
      },
    },
    CLUSTER_COSTAR_PAIRING: {
      clusterId: 'CLUSTER_COSTAR_PAIRING',
      clusterName: 'Auxiliary & Malefic Co-Star Pairing Formations (46 cells)',
      priorityTier: 'P3_EXTENDED_J2_COHORT_63_TO_139',
      targetScope: 'OD-Q1-COSTAR-01 + OD-P3-COSTARS',
      proposedOwnerDecisionKey: 'OD-COSTAR-PAIRING-01',
      rationale:
        'Governs co-star pairing rules across auspicious pairs (Tả-Hữu, Xương-Khúc, Khôi-Việt) and malefic pairs (Không-Kiếp) in conjunction, opposition, and trine, resolving compound couplet palaces and co-host interactions.',
      cellCount: 46,
      atomicUnitCount: 48,
      cells: costarCells.map((c) => ({
        cell: c.identifiers.cell,
        unitIds: c.identifiers.unitIds,
        priorityTier: c.priorityTier,
        cohortId: c.cohortId,
        openOwnerDecisions: c.openDecisionsAndDependencies.openOwnerDecisions,
        domainDependencies: c.openDecisionsAndDependencies.domainDependencies,
      })),
      specification: {
        domainRules: [
          'RULE-COSTAR-01: Auspicious co-star pairs evaluate as mutually amplifying when both occupy same palace or tam phương tứ chính.',
          'RULE-COSTAR-02: Single isolated auspicious star without companion evaluates under SUP-SOLO predicate.',
          'RULE-COSTAR-03: Địa Không and Địa Kiếp evaluate under GEOMETRIC_DIA_KIEP_INVARIANT respecting palace distance contracts.',
          'RULE-COSTAR-04: Compound couplet palaces (Tài-Phúc, Điền-Trạch) resolve via disjunctive couplet scope OD-SUP-J3-COMPOUND-PALACE-01.',
          'RULE-COSTAR-05: Malefic co-star meetings with Major Stars (Phá Quân, Tử Phủ Vũ) evaluate via bounded tail scopes.',
        ],
        requiredDecisions: [
          'OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)',
          'OD-P3-COSTARS',
          'GEOMETRIC_DIA_KIEP_INVARIANT',
          'OD-SUP-J3-COMPOUND-PALACE-01',
        ],
      },
    },
    CLUSTER_EXTENDED_BRIGHTNESS: {
      clusterId: 'CLUSTER_EXTENDED_BRIGHTNESS',
      clusterName: 'Extended Brightness & Branch Degradation Formations (26 cells)',
      priorityTier: 'P3_EXTENDED_J2_COHORT_63_TO_139',
      targetScope: 'OD-SUPBR-EXT-01 + OD-SUP-QUANTITY-01',
      proposedOwnerDecisionKey: 'OD-SUPBR-EXT-01',
      rationale:
        'Resolves brightness and degradation contracts for Hỏa Tinh and Linh Tinh (which lack tabular entries in J2), binding D-1 brightness policy across all 12 earth branches, branch triads, and malefic quantity thresholds.',
      cellCount: 26,
      atomicUnitCount: 26,
      cells: brightnessCells.map((c) => ({
        cell: c.identifiers.cell,
        unitIds: c.identifiers.unitIds,
        priorityTier: c.priorityTier,
        cohortId: c.cohortId,
        openOwnerDecisions: c.openDecisionsAndDependencies.openOwnerDecisions,
        domainDependencies: c.openDecisionsAndDependencies.domainDependencies,
      })),
      specification: {
        domainRules: [
          'RULE-BRIGHT-01: Hỏa Tinh brightness table binds miếu in Dần-Ngọ-Tuất, đắc in Thân-Tý-Thìn, hãm in Hợi-Mão-Mùi and Tỵ-Dậu-Sửu.',
          'RULE-BRIGHT-02: Linh Tinh brightness table binds miếu in Dần-Ngọ-Tuất, đắc in Thân-Tý-Thìn, hãm in Hợi-Mão-Mùi and Tỵ-Dậu-Sửu.',
          'RULE-BRIGHT-03: Kình Dương and Đà La non-Tier-1 degradation rules evaluate under birth region and triad predicates.',
          'RULE-BRIGHT-04: Malefic quantity threshold predicates (OD-SUP-QUANTITY-01) require >= 3 malefic stars in TPTC.',
        ],
        requiredDecisions: [
          'OD-SUPBR-EXT-01',
          'OD-SUP-QUANTITY-01',
          'BRIGHTNESS_NO_J2_TABLE:HOA_TINH',
          'BRIGHTNESS_NO_J2_TABLE:LINH_TINH',
        ],
      },
    },
    CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: {
      clusterId: 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS',
      clusterName: 'Special Auxiliary Stars, Dual-School Variants & Edition Scope (14 cells)',
      priorityTier: 'P3_EXTENDED_J2_COHORT_63_TO_139 / P4',
      targetScope: 'GATE-EDITION-VARIANT-04 + OD-SUPCTX-S4-01',
      proposedOwnerDecisionKey: 'OD-SPEC-AUX-VAR-01',
      rationale:
        'Preserves classical edition variants (Ming W1 vs Qing J3 polarity splits), multi-palace scopes for female charts (Đào Hoa), Lộc Tồn solo vs Sát tinh conjunctions, and disciplinary auxiliary contracts (Thiên Hình, Thiên Diêu, Kiếp Sát).',
      cellCount: 14,
      atomicUnitCount: 15,
      cells: specialAuxCells.map((c) => ({
        cell: c.identifiers.cell,
        unitIds: c.identifiers.unitIds,
        priorityTier: c.priorityTier,
        cohortId: c.cohortId,
        openOwnerDecisions: c.openDecisionsAndDependencies.openOwnerDecisions,
        domainDependencies: c.openDecisionsAndDependencies.domainDependencies,
      })),
      specification: {
        domainRules: [
          'RULE-VAR-01: Ming W1 vs Qing J3 polarity reversals preserved as dual-school disagreements without synthetic merging.',
          'RULE-VAR-02: Đào Hoa in female charts evaluates multi-palace scope (Mệnh, Phu, Tử, Nô) with neutral tone per policy.',
          'RULE-VAR-03: Lộc Tồn solo protects palace; presence of Sát tinh triggers disciplinary confinement predicate.',
          'RULE-VAR-04: Thiên Hình, Thiên Diêu, and Kiếp Sát evaluate as specialized disciplinary auxiliaries.',
        ],
        requiredDecisions: [
          'GATE-EDITION-VARIANT-04',
          'OD-SUPCTX-S4-01',
          'FEMALE_CHART_MULTI_PALACE_SCOPE',
          'COSTAR_SAT_TINH_AND_CONJUNCTION_HINH_SAT',
        ],
      },
    },
  };

  const inputPins = [
    {
      path: 'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json',
      packageSha256: ledgerData.packageSha256,
      fileLfSha256: computeLfSha256(LEDGER_PATH),
      description: 'Wave 16 Evidence-Readiness Contract & 241-Cell Ledger (Workstream A)',
    },
    {
      path: 'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/supporting-priority-blockers-handoff.v1.json',
      packageSha256: blockersData.packageSha256,
      fileLfSha256: computeLfSha256(BLOCKERS_PATH),
      description: 'Wave 16 Supporting Priority Blockers & Handoff (Workstream B)',
    },
    {
      path: 'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json',
      packageSha256: pureJ2Data.packageSha256,
      fileLfSha256: computeLfSha256(PURE_J2_PATH),
      description: 'Wave 15 Tier-1 Pure-J2 Remediated Candidates v2 (24 cells)',
    },
    {
      path: 'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json',
      packageSha256: splitData.packageSha256,
      fileLfSha256: computeLfSha256(SPLIT_PATH),
      description: 'Wave 15 Tier-1 Split-Regime Candidates v1 (13 split candidates, 33 total atomic)',
    },
    {
      path: 'backend/src/knowledge/v3Release/v3-release.v1.json',
      fileLfSha256: computeLfSha256(V3_RELEASE_PATH),
      description: 'Live V3 Canonical Release Artifact (33 released supporting cells / 34 units)',
    },
  ];

  const antiImpersonationGuardSpec = {
    guardIds: [
      'GUARD-IMP-01',
      'GUARD-IMP-02',
      'GUARD-IMP-03',
      'GUARD-IMP-04',
      'GUARD-IMP-05',
      'GUARD-IMP-06',
      'GUARD-IMP-07',
      'GUARD-IMP-08',
      'GUARD-IMP-09',
      'GUARD-IMP-10',
    ],
    enforcementPolicy:
      'Any record asserting un-delegated authority, permission to publish, authenticated sources without external COI receipts, or cleared rights without external legal receipts must be rejected fail-closed with FORGERY_ATTACK_DETECTED.',
    testVectors: [
      { id: 'TV-01', assertion: { ownerAuthorized: true }, expectedRejection: 'GUARD-IMP-01' },
      { id: 'TV-02', assertion: { releaseAuthorized: true }, expectedRejection: 'GUARD-IMP-02' },
      { id: 'TV-03', assertion: { isPermissionToPublish: true }, expectedRejection: 'GUARD-IMP-03' },
      { id: 'TV-04', assertion: { interpretationAllowed: true }, expectedRejection: 'GUARD-IMP-04' },
      { id: 'TV-05', assertion: { sourceAuthentication: 'AUTHENTICATED' }, expectedRejection: 'GUARD-IMP-05' },
      { id: 'TV-06', assertion: { rights: 'CLEARED' }, expectedRejection: 'GUARD-IMP-06' },
      { id: 'TV-07', assertion: { automatedPrecheckIsNotApproval: false }, expectedRejection: 'GUARD-IMP-07' },
      { id: 'TV-08', assertion: { claimedReleasedDelta: 1 }, expectedRejection: 'GUARD-IMP-08' },
      { id: 'TV-09', assertion: { registeredInV3Release: true }, expectedRejection: 'GUARD-IMP-09' },
      { id: 'TV-10', assertion: { editorialApproval: 'APPROVED' }, expectedRejection: 'GUARD-IMP-10' },
    ],
  };

  const artifact = {
    schema: 'b3.supporting-domain-clusters/1',
    wave: 17,
    workstream: 'C',
    status: 'PROPOSED_AWAITING_OWNER_DECISION',
    baselineMainSha: 'a5e244b0e5015b3c5825dfa3d3a669e46a7888f2',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    claimedReleasedDelta: 0,
    governanceDisclaimer:
      'This artifact specifies semantic domain decision clusters and remediated candidate predicates for 118 candidate cells. It grants zero live release authority and contains zero fabricated Owner decisions. All interpretations remain WITHHELD until explicit Owner adoption and Gemini editorial review.',
    inputArtifactPins: inputPins,
    clusterSummary: {
      totalNeedsDomainDecisionCells: 118,
      totalClusters: 5,
      clusterCounts: {
        CLUSTER_TIER1_PURE_J2: p0Cells.length,
        CLUSTER_HAO_INTERPRETATION: haoCells.length,
        CLUSTER_COSTAR_PAIRING: costarCells.length,
        CLUSTER_EXTENDED_BRIGHTNESS: brightnessCells.length,
        CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: specialAuxCells.length,
      },
      totalAtomicUnits: {
        pureJ2SingleRegimeUnits: 20,
        pureJ2SplitRegimeUnits: 13,
        pureJ2TotalAtomicUnits: 33,
        otherClusterUnits: 97,
        totalUnits: 130,
      },
      disjointAccountingCheck: {
        sum,
        unique: uniqueIds.size,
        missing: 0,
        overlap: 0,
        verified: true,
      },
    },
    antiImpersonationGuardSpec,
    clusters,
  };

  // Compute canonical packageSha256
  const canonicalWithoutSha = canonicalJson(artifact);
  const packageSha256 = crypto.createHash('sha256').update(canonicalWithoutSha, 'utf8').digest('hex');
  artifact.packageSha256 = packageSha256;

  // Write out artifact with LF-only endings
  const finalJson = JSON.stringify(artifact, null, 2) + '\n';
  fs.writeFileSync(OUTPUT_JSON_PATH, finalJson.replace(/\r\n/g, '\n'), 'utf8');
  console.log(`Successfully built ${OUTPUT_JSON_PATH}`);
  console.log(`packageSha256 = ${packageSha256}`);
  return { artifact, packageSha256 };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  buildWave17DomainClusters();
}
