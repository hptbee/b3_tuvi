#!/usr/bin/env node
/**
 * scripts/build-owner-decision-queue.mjs
 *
 * Wave 17 Workstream A/B/D Builder:
 * Builds the comprehensive Owner Decision Queue manifest:
 *   docs/planning/adoption/pending/owner-decision-queue.v1.json
 *
 * Consolidates all pending decisions:
 *   Queue 1 (P0): OD-DEL-TIER1-01 (Tier-1 Autonomous Delegation, 24 cells / 33 units -> 57 released)
 *   Queue 2 (P0): M3:menh:that_sat:19 (Mệnh 14/14 Major Stars Completion via isolated loader)
 *   Queue 3 (P1): Supporting Domain Clusters (OD-P2-HAO-01, OD-COSTAR-PAIRING-01, OD-SUPBR-EXT-01, OD-SPEC-AUX-VAR-01, 118 cells)
 *   Queue 4 (P3): Final 12 Non-Mệnh Chính Tinh Cells (CHINHTINH-FINAL-13)
 *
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
      description: 'Tier-1 Supporting-Star Bounded Owner Delegation Proposal',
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
      id: 'PIN-THAT-SAT-19',
      path: 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json',
      fileLfSha256: computeLfSha256(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json')
      ),
      description: 'Thất Sát 19 Isolated Successor Loader Handoff',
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
      description: 'Wave 17 Supporting-Star 5 Domain Decision Clusters (118 cells)',
    },
    {
      id: 'PIN-FINAL-13',
      path: 'docs/planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json',
      fileLfSha256: computeLfSha256(
        path.join(REPO_ROOT, 'docs/planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json')
      ),
      description: 'Chính Tinh Final-13 Decision Package Ledger',
    },
    {
      id: 'PIN-V3-RELEASE',
      path: 'backend/src/knowledge/v3Release/v3-release.v1.json',
      fileLfSha256: computeLfSha256(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json')),
      description: 'Canonical V3 Release Artifact Baseline (33 supporting cells / 34 units)',
    },
  ];

  const queueItems = [
    {
      queueId: 'QUEUE_1_TIER1_DELEGATION',
      priority: 'P0_IMMEDIATE',
      decisionKey: 'OD-DEL-TIER1-01',
      title: 'Tier-1 Supporting-Star Bounded Autonomous Authority Delegation',
      targetScope: 'scope-003',
      status: 'AWAITING_OWNER_DECISION',
      impact: {
        supportingReleasedCellsDelta: '+24 (advances from 33 to 57 / 948 cells)',
        supportingReleasedUnitsDelta: '+33 atomic units (20 single-regime + 13 split-regime)',
        distinctStarsAdvancement: 'Advances supporting star coverage from 33 to 42 / 79 stars',
        riskProfile: 'Zero (pure-J2 classical text, all defects remediated, Kleene-order hardened)',
      },
      specPath: 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json',
      memoPath: 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OWNER_DELEGATION_PROPOSAL_TIER1.md',
      approvalCommentSnippet: 'Approved: OD-DEL-TIER1-01 (scope-003 Tier-1 supporting delegation). Proceed with governed release.',
    },
    {
      queueId: 'QUEUE_2_THAT_SAT_19',
      priority: 'P0_IMMEDIATE',
      decisionKey: 'M3:menh:that_sat:19',
      title: 'Mệnh Major Star Coverage Completion (14/14) via Isolated That Sat 19 Loader',
      targetScope: 'M3:menh:that_sat:19',
      status: 'AWAITING_OWNER_DECISION',
      impact: {
        menhMajorStarCoverage: 'Completes 14/14 major stars at Mệnh palace (100% coverage)',
        chinhTinhReleasedUnitsDelta: '+1 unit (promotes M3:menh:that_sat:19 from WITHHELD to RELEASED)',
        isolationGuarantee: 'Preserves 0/237 released V3 units from digest drift via wave2ThatSat19IsolatedSuccessor.js',
      },
      specPath: 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json',
      memoPath: 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/OWNER_AND_EDITORIAL_HANDOFF.md',
      approvalCommentSnippet: 'Approved: M3:menh:that_sat:19 isolated loader promotion. Proceed with governed release.',
    },
    {
      queueId: 'QUEUE_3_DOMAIN_CLUSTERS',
      priority: 'P1_NEAR_TERM',
      decisionKey: 'OD-DOM-CLUSTERS-ALL-01',
      title: 'Wave 17 Supporting-Star 5 Semantic Domain Decision Clusters (118 Cells)',
      targetScope: 'OD-P2-HAO-01, OD-COSTAR-PAIRING-01, OD-SUPBR-EXT-01, OD-SPEC-AUX-VAR-01',
      status: 'AWAITING_OWNER_DECISION',
      impact: {
        candidateCellsUnblocked: '118 candidate cells across 19 stars',
        subClusters: [
          { key: 'OD-P2-HAO-01', name: 'Hao Interpretation & Bác Sĩ Ring Binding', cells: 8 },
          { key: 'OD-COSTAR-PAIRING-01', name: 'Auspicious & Malefic Co-Star Pairing Formations', cells: 46 },
          { key: 'OD-SUPBR-EXT-01', name: 'Hỏa Tinh & Linh Tinh 12-Branch Brightness Tables', cells: 26 },
          { key: 'OD-SPEC-AUX-VAR-01', name: 'Special Auxiliaries, Female Scopes & Edition Variants', cells: 14 },
        ],
      },
      specPath: 'docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json',
      memoPath: 'docs/engineering/release-preparation/supporting-wave17-domain-clusters/README.md',
      approvalCommentSnippet: 'Approved: OD-DOM-CLUSTERS-ALL-01 (adopt 4 remaining supporting domain decision clusters).',
    },
    {
      queueId: 'QUEUE_4_FINAL_12_CHINHTINH',
      priority: 'P3_CLASSICAL_RESEARCH',
      decisionKey: 'OD-CT13-FINAL-12',
      title: 'Chính Tinh Final 12 Non-Mệnh Cells Research & Decision Package',
      targetScope: 'OD-CT13-01..OD-CT13-06 (12 non-Mệnh cells)',
      status: 'AWAITING_OWNER_DECISION',
      impact: {
        chinhTinhNonMenhCoverage: 'Advances non-Mệnh major star coverage from 142 to 154 / 154 cells (100% complete)',
      },
      specPath: 'docs/planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json',
      memoPath: 'docs/planning/adoption/pending/CHINHTINH-FINAL-13/OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md',
      approvalCommentSnippet: 'Approved: OD-CT13-FINAL-12 (adopt 12 non-Mệnh Chính Tinh decisions).',
    },
  ];

  const manifest = {
    schema: 'b3.owner-decision-queue/1',
    wave: 17,
    status: 'PROPOSED_AWAITING_OWNER_DECISION',
    baselineMainSha: 'e13b43c9c99fc3006aa23bf14492b93af56c77c5',
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    governanceDisclaimer:
      'This queue manifest organizes all pending Owner decision packages in priority order. Zero decisions are adopted automatically. All items require an explicit, authentic Owner comment on a GitHub PR or issue.',
    inputArtifactPins: pins,
    summary: {
      totalQueues: queueItems.length,
      p0ImmediateItems: 2,
      p1NearTermItems: 1,
      p3ResearchItems: 1,
      totalCandidateCellsCovered: 155, // 24 Tier1 + 1 ThatSat19 + 118 Clusters + 12 Final13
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
