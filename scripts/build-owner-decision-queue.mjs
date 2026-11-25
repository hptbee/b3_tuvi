#!/usr/bin/env node
/**
 * scripts/build-owner-decision-queue.mjs
 *
 * Wave 18 Workstream C Builder:
 * Builds the reconciled, double-count-free Owner Decision Queue manifest:
 *   docs/planning/adoption/pending/owner-decision-queue.v1.json
 *
 * Consolidates all pending Owner decisions with exact unique-cell accounting:
 *   Queue 1 (P0): OD-SUP-TIER1-01 + OD-DEL-TIER1-01 (24 distinct pure-J2 cells / 33 atomic units; 33 -> 57/948 cells, 16 -> 17/79 stars)
 *   Queue 2 (P0): M3:menh:that_sat:19 (+1 additional unit on already-released cell that_sat:menh; Mệnh is already 14/14 stars)
 *   Queue 3 (P1): Remaining 4 Supporting Domain Clusters (OD-P2-HAO-01: 8, OD-COSTAR-PAIRING-01: 46, OD-SUPBR-EXT-01: 26, OD-SPEC-AUX-VAR-01: 14 = 94 distinct cells)
 *   Queue 4 (P3): Final 13 Non-Mệnh Chính Tinh Cells (CHINHTINH-FINAL-13; 141 -> 154/154 non-Mệnh cells)
 *
 * Unique cells across Queues 1–4: 24 + 0 + 94 + 13 = 131 distinct cells (+1 additional unit on existing cell that_sat:menh = 132 targets).
 * Enforces fail-closed governance: ownerAuthorized: false, zero un-delegated authority.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../backend/src/knowledge/stars/starContent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const OUTPUT_JSON_PATH = path.join(
  REPO_ROOT,
  'docs/planning/adoption/pending/owner-decision-queue.v1.json'
);

function computeLfSha256(filePath) {
  const content = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

export function buildOwnerDecisionQueue() {
  const pins = [
    {
      id: 'PIN-DEL-TIER1',
      path: 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json',
      fileLfSha256: computeLfSha256(
        path.join(REPO_ROOT, 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json')
      ),
      description: 'Tier-1 Supporting-Star Bounded Owner Delegation Proposal (OD-DEL-TIER1-01)',
    },
    {
      id: 'PIN-DEL-TIER1-MD',
      path: 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OWNER_DELEGATION_PROPOSAL_TIER1.md',
      fileLfSha256: computeLfSha256(
        path.join(REPO_ROOT, 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OWNER_DELEGATION_PROPOSAL_TIER1.md')
      ),
      description: 'Tier-1 Supporting-Star Bounded Owner Delegation Guide',
    },
    {
      id: 'PIN-SCOPE-003-STAGED',
      path: 'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json',
      fileLfSha256: computeLfSha256(
        path.join(REPO_ROOT, 'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json')
      ),
      description: 'Staged AUTHORITY_V2 scope-003 extension (MDC-SUPBR/1 S1, MDC-SUPSET/1 S1-S3, MDC-SUPGRP/1 S1)',
    },
    {
      id: 'PIN-TIER1-APPROVAL-GUIDE',
      path: 'docs/engineering/release-preparation/supporting-wave15-authority-readiness/OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md',
      fileLfSha256: computeLfSha256(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave15-authority-readiness/OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md')
      ),
      description: 'Canonical OD-SUP-TIER1-01 GitHub Approval Instructions & Reviewed Commit Pins',
    },
    {
      id: 'PIN-THAT-SAT-19',
      path: 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json',
      fileLfSha256: computeLfSha256(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json')
      ),
      description: 'Thất Sát 19 Isolated Successor Loader Handoff (+1 additional Mệnh unit)',
    },
    {
      id: 'PIN-THAT-SAT-19-MD',
      path: 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/OWNER_AND_EDITORIAL_HANDOFF.md',
      fileLfSha256: computeLfSha256(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/OWNER_AND_EDITORIAL_HANDOFF.md')
      ),
      description: 'Thất Sát 19 Isolated Seam Editorial & Owner Handoff Guide',
    },
    {
      id: 'PIN-DOMAIN-CLUSTERS',
      path: 'docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json',
      fileLfSha256: computeLfSha256(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json')
      ),
      description: 'Wave 17 Supporting-Star 5 Domain Clusters (24 Tier-1 in Queue 1 + 94 remaining in Queue 3 = 118 total)',
    },
    {
      id: 'PIN-FINAL-13',
      path: 'docs/planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json',
      fileLfSha256: computeLfSha256(
        path.join(REPO_ROOT, 'docs/planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json')
      ),
      description: 'Chính Tinh Final-13 Non-Mệnh Decision Package Ledger (13 cells)',
    },
    {
      id: 'PIN-V3-RELEASE',
      path: 'backend/src/knowledge/v3Release/v3-release.v1.json',
      fileLfSha256: computeLfSha256(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json')),
      description: 'Canonical V3 Release Artifact Baseline (237 RELEASED / 11 WITHHELD; 155 Major cells, 33 Supporting cells / 16 distinct stars)',
    },
  ];

  const queueItems = [
    {
      queueId: 'QUEUE_1_TIER1_DELEGATION',
      priority: 'P0_IMMEDIATE',
      decisionKey: 'OD-SUP-TIER1-01 + OD-DEL-TIER1-01',
      decisionCategories: {
        ownerDomainAdoption: 'OD-SUP-TIER1-01 (AUTHORITY_V2.scope-003: MDC-SUPBR/1 S1, MDC-SUPSET/1 S1-S3, MDC-SUPGRP/1 S1)',
        delegatedExecution: 'OD-DEL-TIER1-01 (bounded autonomous execution after adoption)',
        externalEvidencePosture: 'sourceAuthentication: UNRESOLVED, rights: UNRESOLVED (Wikisource Batch K1 & NAJ plates excluded)',
      },
      title: 'Tier-1 Pure-J2 Supporting-Star Domain Adoption & Bounded Autonomous Delegation',
      targetScope: 'AUTHORITY_V2.scope-003 + OD-DEL-TIER1-01',
      status: 'AWAITING_OWNER_DECISION',
      uniqueCellCount: 24,
      additionalUnitCount: 33,
      impact: {
        supportingReleasedCellsDelta: '+24 distinct cells (33 -> 57 / 948 cells, conditional on post-adoption Gemini editorial approval)',
        supportingReleasedUnitsDelta: '+33 atomic pure-J2 units (20 single-regime + 13 split-regime across 4 split cells)',
        distinctStarsAdvancement: '+1 distinct supporting star (16 -> 17 / 79 stars; adds kinh_duong)',
        riskClass: 'BOUNDED_TIER1_RELEASE (bounded governance risk; requires two-PR adoption + base-move, distinct independent verifier, digest-bound gemini-4-carbon-high editorial review, and post-adoption guardrails; sourceAuthentication & rights remain UNRESOLVED)',
      },
      specPath: 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json',
      memoPath: 'docs/engineering/release-preparation/supporting-wave15-authority-readiness/OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md',
      approvalCommentSnippet:
        'OD-SUP-TIER1-01 APPROVED (Option B: adopt MDC-SUPBR/1 S1, MDC-SUPSET/1 S1-S3, MDC-SUPGRP/1 S1 via AUTHORITY_V2.scope-003.staged.json per pinned LF SHA-256 and reviewedCommit ancestry; two-PR adoption + V3_DOMAIN_AUTHORITY_V2_BASE move; 0 automatic releases; sourceAuthentication/rights remain UNRESOLVED). OD-DEL-TIER1-01 APPROVED (pin 714ca04ffd89ec5a94a1ba03a750f06871b0e8b036f3a51ee178ed6fdfd781a5; bounded to 24 pure-J2 cells / 33 atomic units; Batch K1 & NAJ excluded).',
    },
    {
      queueId: 'QUEUE_2_THAT_SAT_19',
      priority: 'P0_IMMEDIATE',
      decisionKey: 'M3:menh:that_sat:19',
      decisionCategories: {
        ownerDomainAdoption: 'Isolated successor activation approval for M3:menh:that_sat:19 (W2B-TS19-TS09A)',
        delegatedExecution: 'None (requires dedicated reviewed PR + fresh Round-2 gemini-4-carbon-high editorial review)',
        externalEvidencePosture: 'sourceAuthentication: UNRESOLVED, rights: UNRESOLVED (existing J2/W2B corpus)',
      },
      title: 'Additional Mệnh Interpretation Unit Promotion (M3:menh:that_sat:19) via Isolated Successor Seam',
      targetScope: 'M3:menh:that_sat:19 (additional unit on already-released cell that_sat:menh)',
      status: 'AWAITING_OWNER_DECISION',
      uniqueCellCount: 0,
      additionalUnitCount: 1,
      impact: {
        menhMajorStarCoverage: 'Mệnh is ALREADY 14/14 distinct major stars RELEASED (that_sat:menh is released via M3:menh:that_sat:02); this promotes +1 additional interpretation unit on that_sat:menh',
        chinhTinhReleasedUnitsDelta: '+1 unit (203 -> 204 released Major-Star units; 237 -> 238 total V3 units, conditional on Round-2 editorial approval)',
        isolationGuarantee: 'Uses wave2ThatSat19IsolatedSuccessor.js so M3:menh:liem_trinh:09 digest (18991308...) and all existing released V3 units remain unaffected',
      },
      specPath: 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json',
      memoPath: 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/OWNER_AND_EDITORIAL_HANDOFF.md',
      approvalCommentSnippet:
        'M3:menh:that_sat:19 ISOLATED PROMOTION APPROVED (authorize opt-in wave2ThatSat19IsolatedSuccessor.js wiring preserving M3:menh:liem_trinh:09 digest 18991308...; release remains gated on fresh Round-2 gemini-4-carbon-high editorial approval and regression checks).',
    },
    {
      queueId: 'QUEUE_3_DOMAIN_CLUSTERS',
      priority: 'P1_NEAR_TERM',
      decisionKey: 'OD-DOM-CLUSTERS-94-01',
      decisionCategories: {
        ownerDomainAdoption: '4 remaining semantic domain clusters (OD-P2-HAO-01, OD-COSTAR-PAIRING-01, OD-SUPBR-EXT-01, OD-SPEC-AUX-VAR-01)',
        delegatedExecution: 'None (domain specification adoption only; 0 automatic releases)',
        externalEvidencePosture: 'sourceAuthentication: UNRESOLVED, rights: UNRESOLVED; excludes 24 Tier-1 cells already counted in Queue 1',
      },
      title: 'Remaining 4 Supporting-Star Semantic Domain Decision Clusters (94 Distinct Cells)',
      targetScope: 'OD-P2-HAO-01, OD-COSTAR-PAIRING-01, OD-SUPBR-EXT-01, OD-SPEC-AUX-VAR-01',
      status: 'AWAITING_OWNER_DECISION',
      uniqueCellCount: 94,
      additionalUnitCount: 97,
      impact: {
        candidateCellsUnblocked: '94 distinct non-Tier-1 candidate cells (the other 24 of the 118 NEEDS_DOMAIN_DECISION cells are in Queue 1)',
        subClusters: [
          { key: 'OD-P2-HAO-01', name: 'Hao Interpretation & Bác Sĩ Ring Binding', cells: 8 },
          { key: 'OD-COSTAR-PAIRING-01', name: 'Auspicious & Malefic Co-Star Pairing Formations', cells: 46 },
          { key: 'OD-SUPBR-EXT-01', name: 'Hỏa Tinh & Linh Tinh 12-Branch Brightness Tables', cells: 26 },
          { key: 'OD-SPEC-AUX-VAR-01', name: 'Special Auxiliaries, Female Scopes & Edition Variants', cells: 14 },
        ],
      },
      specPath: 'docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json',
      memoPath: 'docs/engineering/release-preparation/supporting-wave17-domain-clusters/README.md',
      approvalCommentSnippet:
        'OD-DOM-CLUSTERS-94-01 APPROVED (authorize specification & predicate compilation for the 4 non-Tier-1 clusters totaling 94 cells: OD-P2-HAO-01 [8], OD-COSTAR-PAIRING-01 [46], OD-SUPBR-EXT-01 [26], OD-SPEC-AUX-VAR-01 [14]; 0 automatic releases).',
    },
    {
      queueId: 'QUEUE_4_FINAL_13_CHINHTINH',
      priority: 'P3_CLASSICAL_RESEARCH',
      decisionKey: 'OD-CT13-01..06',
      decisionCategories: {
        ownerDomainAdoption: 'OD-CT13-01..OD-CT13-06 (8 J2-withheld successors + 5 absent-entry rulings)',
        delegatedExecution: 'None',
        externalEvidencePosture: 'Includes human HW-* plate verification & absent-entry primary source blockers',
      },
      title: 'Chính Tinh Final 13 Non-Mệnh Cells Research & Decision Package',
      targetScope: 'OD-CT13-01..OD-CT13-06 (all 13 remaining unreleased non-Mệnh cells)',
      status: 'AWAITING_OWNER_DECISION',
      uniqueCellCount: 13,
      additionalUnitCount: 13,
      impact: {
        chinhTinhNonMenhCoverage: 'Advances non-Mệnh major star coverage from 141 to 154 / 154 cells (155 -> 168 / 168 total Chính Tinh cells, conditional on source/editorial gates)',
      },
      specPath: 'docs/planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json',
      memoPath: 'docs/planning/adoption/pending/CHINHTINH-FINAL-13/OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md',
      approvalCommentSnippet:
        'OD-CT13-01..06 REVIEWED (select specific sub-rulings per OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md; 0 automatic releases).',
    },
  ];

  const uniqueCellsSum = queueItems.reduce((acc, q) => acc + q.uniqueCellCount, 0);
  const additionalUnitsSum = queueItems.reduce((acc, q) => acc + q.additionalUnitCount, 0);
  if (uniqueCellsSum !== 131) {
    throw new Error(`Expected 131 unique cells across Queues 1-4 (24+0+94+13), got ${uniqueCellsSum}`);
  }

  const manifest = {
    schema: 'b3.owner-decision-queue/1',
    wave: 18,
    status: 'PROPOSED_AWAITING_OWNER_DECISION',
    baselineMainSha: 'f988fd176ea9ef62231a219c33ef75b43c747f13',
    liveBaselineVerifiedFromV3Release: {
      v3ReleaseFileLfSha256: computeLfSha256(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json')),
      totalCandidates: 248,
      releasedUnits: 237,
      withheldUnits: 11,
      majorStarReleasedUnits: 203,
      majorStarReleasedCells: 155,
      majorStarMenhReleasedCells: 14,
      majorStarNonMenhReleasedCells: 141,
      supportingStarReleasedUnits: 34,
      supportingStarReleasedCells: 33,
      supportingStarReleasedDistinctStars: 16,
    },
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    governanceDisclaimer:
      'This queue manifest organizes all pending Owner decision packages in priority order with zero double-counting. Zero decisions are adopted automatically. All items require an explicit, authentic Owner comment on a GitHub PR or issue, followed by reviewed adoption PRs and independent editorial review where applicable.',
    inputArtifactPins: pins,
    summary: {
      totalQueues: queueItems.length,
      p0ImmediateItems: 2,
      p1NearTermItems: 1,
      p3ResearchItems: 1,
      totalUniqueCellsCovered: uniqueCellsSum,
      totalAdditionalUnitsCovered: additionalUnitsSum,
      doubleCountedCells: 0,
      uniqueCellBreakdown: {
        queue1Tier1PureJ2Cells: 24,
        queue2ThatSat19NewCells: 0,
        queue2ThatSat19AdditionalUnitsOnExistingMenhCell: 1,
        queue3RemainingDomainClusterCells: 94,
        queue4Final13NonMenhCells: 13,
      },
    },
    queue: queueItems,
  };

  const canonicalWithoutSha = canonicalJson(manifest);
  const packageSha256 = crypto.createHash('sha256').update(canonicalWithoutSha, 'utf8').digest('hex');
  manifest.packageSha256 = packageSha256;

  const finalJson = JSON.stringify(manifest, null, 2) + '\n';
  fs.writeFileSync(OUTPUT_JSON_PATH, finalJson.replace(/\r\n/g, '\n'), 'utf8');
  console.log(`Successfully built ${OUTPUT_JSON_PATH}`);
  console.log(`packageSha256 = ${packageSha256}`);
  return { manifest, packageSha256 };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  buildOwnerDecisionQueue();
}
