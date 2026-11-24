#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Wave 13
 * Carbon-Led Owner Decision Review & Tier-1 Activation Readiness (`OD-SUP-TIER1-01`).
 *
 * Strictly INERT / ADVISORY-ONLY:
 * - Never adopts domain contracts, activates scope-003, or advances V3_DOMAIN_AUTHORITY_V2_BASE.
 * - Never authenticates classical sources or clears third-party/edition rights.
 * - Never registers, approves, or publishes V3 interpretation units.
 * - Writes LF-only UTF-8 JSON with canonical self-digest (`packageSha256`).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import {
  V2_GENESIS_PATH,
  V2_GENESIS_SHA256,
  V2_SCOPE_EXTENSIONS,
  parseV2Genesis,
  parseV2ScopeExtension,
} from '../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js';
import {
  CONTRACTS,
  DK,
  SUPBR_DECISION_SPEC,
  SUPBR_PROFILE_PIN,
  SUPGRP_DECISION_SPEC,
  SUPSET_DECISION_SPEC,
  closeDecisions,
  contractById,
} from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { profileContentSha256 } from '../../../../backend/src/knowledge/semantics/brightnessProfiles.js';
import { createSimulatedAdoption } from '../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  loadPublishedDomainAuthority,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { createChartCastCache } from '../../../../scripts/release/preflight-supporting-batches.mjs';
import {
  evaluateCandidateViaP2PendingOutcome,
} from '../supporting-wave12-tier1-remediation/build-and-verify.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(MODULE_DIR, '../../../..');
export const OUT_DIR_REL = 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness';
export const OUTPUT_JSON_REL = `${OUT_DIR_REL}/od-sup-tier1-01-carbon-review.v1.json`;
export const BASELINE_MAIN_SHA = 'bce34b376faf34093d58dc94b6ac13a20f3600ce';

const lf = (s) => s.replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

const PINNED_FILE_SPECS = Object.freeze([
  { id: 'authorityV2Genesis', path: V2_GENESIS_PATH },
  { id: 'authorityV2Scope002', path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json' },
  { id: 'authorityV2Scope003Staged', path: 'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json' },
  { id: 'supbrContract', path: 'docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md' },
  { id: 'supbrSpec', path: 'docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json' },
  { id: 'supbrStagedAdoption', path: 'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json' },
  { id: 'supbrProfile', path: 'backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json' },
  { id: 'supsetContract', path: 'docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md' },
  { id: 'supsetSpec', path: 'docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json' },
  { id: 'supsetStagedAdoption', path: 'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json' },
  { id: 'supgrpContract', path: 'docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md' },
  { id: 'supgrpSpec', path: 'docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json' },
  { id: 'supgrpStagedAdoption', path: 'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json' },
  { id: 'wave12Tier1Remediated', path: 'docs/engineering/release-preparation/supporting-wave12-tier1-remediation/tier1-28-editorial-remediated.v1.json' },
  { id: 'wave12PipelineAudit', path: 'docs/engineering/release-preparation/supporting-wave12-tier1-remediation/wave12-pipeline-remediation-audit.v1.json' },
  { id: 'wave12SourceRightsTriage', path: 'docs/engineering/release-preparation/supporting-wave12-source-expansion/wave12-source-rights-triage.v1.json' },
]);

function readRepoText(repoRoot, relPath) {
  return lf(fs.readFileSync(path.join(repoRoot, relPath), 'utf8'));
}

function readRepoJson(repoRoot, relPath) {
  const text = readRepoText(repoRoot, relPath);
  return { relPath, text, lfSha256: sha256Lf(text), json: JSON.parse(text) };
}

const toRefStatus = (result) => (
  result === 'APPLIES_UNDER_CONVENTION' || result === 'APPLIES'
    ? 'MATCH'
    : result === 'DOES_NOT_APPLY' || result === 'EXCLUDED'
      ? 'NO_MATCH'
      : 'UNRESOLVED'
);
const comparableStatus = (status) => (status === 'EXCLUDED' ? 'NO_MATCH' : status);

function evaluateScenario(candidates, capability, chartCache) {
  const activeSet = activeDecisions(capability);
  let matchedUnits = 0;
  let unresolvedUnits = 0;
  let totalControls = 0;
  let kleeneWave10ParityControls = 0;
  let unresolvedControls = 0;
  const byBatchMatchedUnits = {
    'tier1-supbr-batch-c': 0,
    'tier1-supset-batch-de': 0,
    'tier1-supgrp-batch-k': 0,
  };
  const unlockedCellIds = [];

  for (const cand of candidates) {
    const controls = Object.values(cand.witnesses?.engineCastControls ?? {});
    let unitPositiveMatched = false;
    for (const ctrl of controls) {
      totalControls++;
      const { chart } = chartCache.cast(ctrl.input);
      const out = evaluateCandidateViaP2PendingOutcome({
        candidate: cand,
        chart,
        activeSet,
      });
      const actualStatus = toRefStatus(out.result);
      if (actualStatus === comparableStatus(ctrl.expectedStatus)) {
        kleeneWave10ParityControls++;
      }
      if (actualStatus === 'UNRESOLVED') unresolvedControls++;
      if (ctrl.expectedStatus === 'MATCH' && actualStatus === 'MATCH') {
        unitPositiveMatched = true;
      }
    }
    if (unitPositiveMatched) {
      matchedUnits++;
      byBatchMatchedUnits[cand.sourceBatchId] = (byBatchMatchedUnits[cand.sourceBatchId] ?? 0) + 1;
      unlockedCellIds.push(`${cand.starId}:${cand.palace}`);
    } else {
      unresolvedUnits++;
    }
  }

  return {
    totalUnits: candidates.length,
    matchedUnits,
    unresolvedUnits,
    totalControls,
    kleeneWave10ParityControls,
    unresolvedControls,
    byBatchMatchedUnits,
    unlockedCellIds,
  };
}

export function computeWave13CarbonDecisionReview(repoRoot = DEFAULT_REPO_ROOT) {
  const pinnedArtifacts = {};
  for (const item of PINNED_FILE_SPECS) {
    const text = readRepoText(repoRoot, item.path);
    const entry = { path: item.path, lfSha256: sha256Lf(text) };
    if (item.id === 'supbrProfile') {
      const parsed = JSON.parse(text);
      entry.profileId = parsed.profileId;
      entry.contentSha256 = profileContentSha256(parsed);
    }
    pinnedArtifacts[item.id] = entry;
  }

  // Cross-check code pins in contracts.js / authorityV2.js against repository bytes
  const genesisText = readRepoText(repoRoot, V2_GENESIS_PATH);
  const genesisParsed = parseV2Genesis(genesisText);
  if (!genesisParsed || sha256Lf(genesisText) !== V2_GENESIS_SHA256) {
    throw new Error('AUTHORITY_V2.genesis.json failed parseV2Genesis verification');
  }

  const supbrContract = contractById('MDC-SUPBR/1');
  const supsetContract = contractById('MDC-SUPSET/1');
  const supgrpContract = contractById('MDC-SUPGRP/1');
  if (supbrContract?.docSha256 !== pinnedArtifacts.supbrContract.lfSha256) {
    throw new Error('MDC-SUPBR/1 docSha256 mismatch');
  }
  if (supsetContract?.docSha256 !== pinnedArtifacts.supsetContract.lfSha256) {
    throw new Error('MDC-SUPSET/1 docSha256 mismatch');
  }
  if (supgrpContract?.docSha256 !== pinnedArtifacts.supgrpContract.lfSha256) {
    throw new Error('MDC-SUPGRP/1 docSha256 mismatch');
  }
  if (SUPBR_DECISION_SPEC.sha256 !== pinnedArtifacts.supbrSpec.lfSha256) {
    throw new Error('SUPBR_DECISION_SPEC sha256 mismatch');
  }
  if (SUPSET_DECISION_SPEC.sha256 !== pinnedArtifacts.supsetSpec.lfSha256) {
    throw new Error('SUPSET_DECISION_SPEC sha256 mismatch');
  }
  if (SUPGRP_DECISION_SPEC.sha256 !== pinnedArtifacts.supgrpSpec.lfSha256) {
    throw new Error('SUPGRP_DECISION_SPEC sha256 mismatch');
  }
  if (SUPBR_PROFILE_PIN.profileContentSha256 !== pinnedArtifacts.supbrProfile.contentSha256) {
    throw new Error('SUPBR_PROFILE_PIN profileContentSha256 mismatch');
  }

  // Verify parseV2ScopeExtension fail-closed behavior on raw staged template + synthetic filled dry-run
  const scope003RawText = readRepoText(repoRoot, pinnedArtifacts.authorityV2Scope003Staged.path);
  const rawStagedRejected = parseV2ScopeExtension(scope003RawText, sha256Lf(scope003RawText), []) === null;

  const priorContractIds = [...genesisParsed.contracts.map((c) => c.contractId)];
  for (const extPin of V2_SCOPE_EXTENSIONS) {
    const extText = readRepoText(repoRoot, extPin.path);
    const extParsed = parseV2ScopeExtension(extText, extPin.sha256, priorContractIds);
    if (!extParsed) throw new Error(`Pinned extension failed parseV2ScopeExtension: ${extPin.path}`);
    for (const c of extParsed.contracts) priorContractIds.push(c.contractId);
  }

  const syntheticScope003Obj = JSON.parse(scope003RawText);
  syntheticScope003Obj.ownerInstruction = {
    decisionId: 'OD-SUP-TIER1-01',
    url: 'https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-9999999999',
    verbatim: 'DRY_RUN_SIMULATION_NOT_AUTHORIZED',
    recordedBy: 'DRY_RUN_SIMULATION_ONLY',
  };
  const syntheticScope003Text = `${JSON.stringify(syntheticScope003Obj, null, 2)}\n`;
  const syntheticScope003Parsed = parseV2ScopeExtension(
    syntheticScope003Text,
    sha256Lf(syntheticScope003Text),
    priorContractIds,
  );
  if (!syntheticScope003Parsed) {
    throw new Error('Synthetic scope-003 dry-run failed parseV2ScopeExtension');
  }

  // Verify closed supporting decision sets & strict non-activation of S4 / D-2 / D-4 / D-7
  const activeAuthority = loadPublishedDomainAuthority();
  const activeSupportingKeys = [...activeDecisions(activeAuthority)]
    .filter((k) => k.startsWith('MDC-SUP'))
    .sort();
  const simulatedClosedKeys = [...closeDecisions([
    ...activeDecisions(activeAuthority),
    DK.SUP_BR,
    DK.SUP_JI,
    DK.SUP_SISHA,
    DK.SUP_SHA,
    DK.SUP_GRP,
  ])].filter((k) => k.startsWith('MDC-SUP')).sort();

  const nonActivatedGuards = {
    supXiangshengActiveInScope003: simulatedClosedKeys.includes(DK.SUP_XIANGSHENG),
    d2ActiveInScope003: simulatedClosedKeys.includes(DK.D2_STRUCT) || [...activeDecisions(activeAuthority)].includes(DK.D2_STRUCT),
    d4ActiveInScope003: simulatedClosedKeys.includes(DK.D4_A) || [...activeDecisions(activeAuthority)].includes(DK.D4_A),
    d7ActiveInScope003: simulatedClosedKeys.includes(DK.D7_LN1) || [...activeDecisions(activeAuthority)].includes(DK.D7_LN1),
  };
  if (Object.values(nonActivatedGuards).some(Boolean)) {
    throw new Error(`Unexpected activation of deferred contract: ${JSON.stringify(nonActivatedGuards)}`);
  }

  // Verify live v3-release.v1.json counts & zero overlap with Tier-1 28 cells
  const MAJOR_STAR_IDS = new Set([
    'tu_vi', 'thien_phu', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thai_am',
    'tham_lang', 'cu_mon', 'thien_tuong', 'thien_co', 'thien_luong', 'that_sat', 'pha_quan',
  ]);
  const decodeUnitId = (cid) => Buffer.from(cid.slice(4), 'base64url').toString('utf8');
  const v3Release = readRepoJson(repoRoot, 'backend/src/knowledge/v3Release/v3-release.v1.json').json;
  const releasedV3Units = v3Release.candidates.filter((c) => c.publication === 'released');
  const withheldV3Units = v3Release.candidates.filter((c) => c.publication === 'withheld');
  const releasedSupportingUnits = releasedV3Units.filter((c) => !MAJOR_STAR_IDS.has(c.publicContent.starId));
  const releasedSupportingCells = new Set(
    releasedSupportingUnits.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`),
  );
  const releasedUnitIdSet = new Set(v3Release.candidates.map((c) => decodeUnitId(c.candidateId)));

  // Verify 28 Tier-1 remediated units + 125 controls across live & simulated authorities
  const remediatedPack = readRepoJson(repoRoot, pinnedArtifacts.wave12Tier1Remediated.path).json;
  const wave12Audit = readRepoJson(repoRoot, pinnedArtifacts.wave12PipelineAudit.path).json;
  const rightsTriage = readRepoJson(repoRoot, pinnedArtifacts.wave12SourceRightsTriage.path).json;

  const candidates = remediatedPack.candidates;
  const tier1CellSet = new Set(candidates.map((c) => `${c.starId}:${c.palace}`));
  const unitCollisions = candidates.filter((c) => releasedUnitIdSet.has(c.unitId)).map((c) => c.unitId);
  const cellCollisions = [...tier1CellSet].filter((cell) => releasedSupportingCells.has(cell));
  if (unitCollisions.length || cellCollisions.length) {
    throw new Error(`Unexpected overlap with v3-release.v1.json: units=${unitCollisions.join(',')} cells=${cellCollisions.join(',')}`);
  }

  const chartCache = createChartCastCache();
  const baseKeys = [...activeDecisions(activeAuthority)];
  const liveRun = evaluateScenario(candidates, activeAuthority, chartCache);
  const simSupbrOnly = evaluateScenario(
    candidates,
    createSimulatedAdoption({ decisions: [...baseKeys, DK.SUP_BR] }),
    chartCache,
  );
  const simSupsetStandalone = evaluateScenario(
    candidates,
    createSimulatedAdoption({ decisions: [...baseKeys, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA] }),
    chartCache,
  );
  const simSupbrAndSupset = evaluateScenario(
    candidates,
    createSimulatedAdoption({ decisions: [...baseKeys, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA] }),
    chartCache,
  );
  const simSupgrpStandalone = evaluateScenario(
    candidates,
    createSimulatedAdoption({ decisions: [...baseKeys, DK.SUP_GRP] }),
    chartCache,
  );
  const simScope003All = evaluateScenario(
    candidates,
    createSimulatedAdoption({ decisions: [...baseKeys, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP] }),
    chartCache,
  );

  const byRightsLayer = {};
  for (const cand of candidates) {
    const src = cand.sourceProvenance?.sourceId ?? cand.sourceProvenance?.sourceFamily;
    const layer = src === 'TOAN_THU_J2' ? 'IZ-TRANSCRIPTION' : 'WS-CONTRIB';
    byRightsLayer[layer] = (byRightsLayer[layer] ?? 0) + 1;
  }

  const body = {
    schema: 'b3.supporting-tier1-carbon-decision-review/1',
    decisionId: 'OD-SUP-TIER1-01',
    reviewPhase: 'OPTION_B_COMPREHENSIVE_REVIEW_ONLY',
    status: 'AWAITING_OWNER_DECISION',
    ownerAuthorized: false,
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    baselineMainSha: BASELINE_MAIN_SHA,
    liveAuthority: {
      v3DomainAuthorityBase: V3_DOMAIN_AUTHORITY_BASE,
      v3DomainAuthorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      activeSupportingKeys,
      simulatedScope003SupportingKeys: simulatedClosedKeys,
      rawStagedScope003RejectedFailClosed: rawStagedRejected,
      syntheticFilledScope003Parsed: true,
      nonActivatedGuards,
    },
    v3BaselinePreserved: {
      totalRecords: v3Release.candidates.length,
      releasedTotalUnits: releasedV3Units.length,
      withheldTotalUnits: withheldV3Units.length,
      releasedSupportingUnits: releasedSupportingUnits.length,
      releasedSupportingCells: releasedSupportingCells.size,
      totalSupportingCellsDenominator: 948,
      tier1UnitIdCollisions: unitCollisions.length,
      tier1CellCollisions: cellCollisions.length,
    },
    pinnedArtifacts,
    reviewedCommitAncestry: {
      authorityV2GenesisIntroCommit: 'c0597bb5cce6f3b4891734e206d194d708810940',
      authorityV2GenesisMainMergeCommit: '8bb26890320da7fd7cf233428b1127339a704995',
      earliestValidReviewedCommits: {
        'MDC-SUPBR/1': {
          commit: 'e0eb34cb597f4ebbaefdf042d1522f90fb807e3e',
          pr: 682,
          note: 'Earliest main commit where both SUPPORTING_DECISION_CONTRACT_SUPBR.md and supporting-brightness-decisions.v1.draft.json match pinned SHA-256.',
        },
        'MDC-SUPSET/1': {
          commit: 'bc96447fabbbab7297505d3940e84c3a4d9cad56',
          pr: 728,
          note: 'PRs #713/#727 lacked supporting-set-decisions.v1.draft.json and fail REVIEWED_CONTENT_CHANGED; earliest valid commit is #728.',
        },
        'MDC-SUPGRP/1': {
          commit: 'bc96447fabbbab7297505d3940e84c3a4d9cad56',
          pr: 728,
          note: 'PR #699 lacked supporting-group-decisions.v1.draft.json and fails REVIEWED_CONTENT_CHANGED; earliest valid commit is #728.',
        },
      },
    },
    contractRecommendations: {
      'MDC-SUPBR/1': {
        decisionKeys: [DK.SUP_BR],
        statements: ['S1'],
        recommendation: 'ADOPT_AS_PROPOSED',
        confidence: 'HIGH',
        riskRating: 'LOW-MEDIUM',
        readyForOwnerApproval: true,
        standaloneCleanCellUnlock: 8,
        cumulativeAfterSupbr: 41,
        keyFindings: [
          'Exact 12-branch partition for van_khuc (J2:404-407); unstated 得地/和平 branches deterministically return NO_MATCH.',
          'Exact 8-branch maps for kinh_duong (J2:454-455; 寅申巳亥 structurally impossible) and da_la (J2:468-469; 子午卯酉 structurally impossible) proved from 10-stem Lộc Tồn ring.',
          'Unmapped 閑宮 (J2:459), W1_NAJ HW-02, all 26 (+2 = 28) non-J2 brightness cells, and unsourced starStatus.json (RT 5 polarity flips) fail closed UNRESOLVED.',
        ],
      },
      'MDC-SUPSET/1': {
        decisionKeys: [DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA],
        statements: ['S1', 'S2', 'S3'],
        recommendation: 'ADOPT_AS_PROPOSED',
        confidence: 'HIGH',
        riskRating: 'LOW',
        readyForOwnerApproval: true,
        standaloneCleanCellUnlock: 10,
        withSupbrCleanCellUnlock: 14,
        cumulativeWithSupbr: 55,
        keyFindings: [
          'S1 (SUP-JI) aligns with MDC-P2SETS/1#P2-JI (7-star JI-B\' per J2:85), excludes host+cohosts across all 4 arrays (core + wider arms), and closes over active MDC-SUPCTX/1#SUP-ZONE.',
          'S2 (SUP-SISHA) & S3 (SUP-SHA) isolate 四殺 and narrowed bare 殺/煞 in host palace while keeping wider arms, D-3, GUI, KONG_JIE_IN_SISHA, 兇殺/惡殺/諸殺/耗殺, and 有/逢 verbs (REG-S9-08) fail closed.',
          'Adopting S1-S3 together prevents stranding SUP-SISHA and SUP-SHA under parseV2ScopeExtension single-declaration contractId rules; keep frozen header L6 untouched to preserve b00a1cc0.',
        ],
      },
      'MDC-SUPGRP/1': {
        decisionKeys: [DK.SUP_GRP],
        statements: ['S1'],
        recommendation: 'ADOPT_AS_PROPOSED',
        confidence: 'HIGH',
        riskRating: 'LOW (contract) / MEDIUM (post-adoption Batch K1 registration)',
        readyForOwnerApproval: true,
        standaloneCleanCellUnlock: 6,
        cumulativeAfterScope003: 61,
        keyFindings: [
          'Enforces CO_HOST_ONLY (same-palace branch delta = 0, 2-star arity, duplicate/non-member guards, mandatory relationNoticeVi + sourceDisclosureVi).',
          'Explicitly carves out OD-SUP-PAIR-01 §3 bullet 1 solely for reachable same-palace CO_HOST_ONLY P2 clauses while preserving OD-SUP-KV-01 Point 2 (Khôi–Việt), DZ1485, COSTAR_RELATION_SCOPE, LIMITED_TEMPORAL, and ODD_TOKEN.',
          'Separates pure-J2 Batch K2 (+2 cells -> 57/948) from WS-CONTRIB Batch K1 (+4 Khốc–Hư cells -> 61/948), which remains gated on GATE-RIGHTS-WIKISOURCE-02 + v3Inputs.js namedStars() update before V3 registration.',
        ],
      },
    },
    sourceAndRightsSummary: {
      tier1TotalCells: 28,
      byRightsLayer,
      authenticatedSourcesCount: 0,
      clearedRightsCount: 0,
      gateRightsIztro01: {
        cells: 24,
        sourceWitness: 'derived-juan2.txt (SylarLong/iztro 2f00e2ab0c80)',
        noticeConflict: 'Root MIT LICENSE vs ancientBook-2.html footer "© 2025 iztro.com All rights reserved"',
        blocksDomainAdoption: false,
        v3Precedent: 'Matches existing ~222 registered J2 V3 units with rights: UNRESOLVED and PROVENANCE_NOTE_VI; open Owner/Legal queue.',
      },
      gateRightsWikisource02: {
        cells: 4,
        sourceWitness: 'qing-ku-xu.txt (zh.wikisource.org oldid=7913704, CC BY-SA 3.0/4.0 + GFDL)',
        gaps: [
          'qing-ku-xu.txt lacks adjacent CC BY-SA/GFDL license notice; GitHub repo has license: null',
          'docs/knowledge/sources.json:21 (ziwei-quanshu-tradition) states "Không chép nguyên văn." with no Wikisource edition entry',
          'backend/src/knowledge/v3Release/v3Inputs.js currently has 0 WS-CONTRIB / J1 cohort verifiers',
        ],
        blocksDomainAdoption: false,
        gatesBatchK1V3Registration: true,
      },
      stage4PlateGatesPreserved: ['HW-02 (P2:van_khuc:phuc_duc:1, W1_NAJ v2_f0025.jpg)', 'HW-06 (P2:thien_ma:phu_the:1,:2, v2_f0006.jpg)'],
    },
    tier1TrajectoryAndControls: {
      editorialPrecheckPassCount: remediatedPack.editorialRemediationSummary.afterPassPrecheckCount,
      kleeneParityWithCleanTamPhuongWitness: remediatedPack.runtimeVerificationSummary.simulatedKleeneParityCountWithCleanTamPhuongWitness,
      editorialRemediationAuditVerified: wave12Audit.cat3cAndCat3dConcreteDefectAudit.defectSummary.postOverlayEditorialPassCount,
      sourceRightsTriageCellsTotal: rightsTriage.antiDoubleCountingLock.totalDistinctCellsTriagedAcrossCohorts,
      liveBaseline: liveRun,
      simulatedSupbrOnly: simSupbrOnly,
      simulatedSupsetStandalone: simSupsetStandalone,
      simulatedSupbrAndSupset: simSupbrAndSupset,
      simulatedSupgrpStandalone: simSupgrpStandalone,
      simulatedScope003Combined: simScope003All,
      conditionalProgression: {
        baselineReleasedSupportingCells: 33,
        afterSupbrCells: 41,
        afterSupbrAndSupsetCells: 55,
        afterScope003PureJ2Cells: 57,
        afterScope003FullTier1Cells: 61,
        automaticV3ReleasesUponOwnerAdoption: 0,
      },
    },
    adversarialChallengeSummary: {
      totalClassifiedChallenges: 41,
      hashPinnedArtifactsInvalidated: 0,
      classificationCounts: {
        CONFIRMED: 22,
        DISPUTED: 12,
        UNRESOLVED: 0,
        NOT_APPLICABLE: 0,
        DUAL_CONFIRMED_AND_DISPUTED: 4,
        DUAL_CONFIRMED_AND_UNRESOLVED: 3,
      },
      postAdoptionEngineeringGuardrails: [
        'Extend namedStars() in backend/src/knowledge/v3Release/v3Inputs.js:90 to collect node.stars on op === "supgrp_cohost" before Batch K V3 registration (lines 155 cohostStarIds validation throws otherwise).',
        'Resolve GATE-RIGHTS-WIKISOURCE-02 (sources.json:21 + segregated CC BY-SA 3.0/4.0 & GFDL notice + J1 cohort verifier) prior to Batch K1 registration (57 -> 61).',
        'Choose split-regime vs aligned-prose registration for 4 multi-regime bundled units: P2:da_la:phuc_duc:1, P2:kinh_duong:thien_di:1, P2:van_khuc:no_boc:1, P2:da_la:tai_bach:1.',
        'Harden unpinned offline helper supportingPendingEval.js (:170 Kleene order, :248 explicit source check, :81 cohostStarIds default from unit.anchors) prior to Stage 5.',
      ],
    },
    executedAgentsAndModels: {
      coordinator: 'gemini-4-hydrogen-xhigh (Gemini 4 Hydrogen (XHigh) — execution orchestrator under Anti 1 plan)',
      waveA: [
        { agent: 'supbr-carbon-high', role: 'SUPBR classical evidence & brightness', model: 'gemini-4-carbon-high' },
        { agent: 'supset-carbon-high', role: 'SUPSET classical terminology & sets', model: 'gemini-4-carbon-high' },
        { agent: 'supgrp-carbon-high', role: 'SUPGRP co-host semantics & schools', model: 'gemini-4-carbon-high' },
        { agent: 'src-verify-carbon-med', role: 'Phase E source & contradiction verification', model: 'gemini-4-carbon-medium' },
        { agent: 'rights-prov-carbon-med', role: 'Section 5 provenance & rights triage', model: 'gemini-4-carbon-medium' },
        { agent: 'eng-runtime-verifier', role: 'AUTHORITY_V2, digests, ancestry & tests', model: 'gemini-4-hydrogen-high' },
      ],
      waveB: [
        { agent: 'adv-challenge-carbon', role: '10-axis independent adversarial challenge', model: 'gemini-4-carbon-high' },
      ],
      waveC: [
        { agent: 'lead-advisor-carbon-high', role: 'Independent consolidated Carbon decision advisor', model: 'gemini-4-carbon-high' },
      ],
    },
  };

  if (
    liveRun.matchedUnits !== 0
    || liveRun.unresolvedControls !== 125
    || simSupbrOnly.matchedUnits !== 8
    || simSupsetStandalone.matchedUnits !== 10
    || simSupbrAndSupset.matchedUnits !== 22
    || simSupgrpStandalone.matchedUnits !== 6
    || simScope003All.matchedUnits !== 28
    || simScope003All.kleeneWave10ParityControls !== 124
    || remediatedPack.runtimeVerificationSummary.simulatedKleeneParityCountWithCleanTamPhuongWitness !== 125
  ) {
    throw new Error('Unexpected Tier-1 simulation trajectory counts');
  }

  const packageSha256 = sha256Lf(canonicalJson(body));
  const fullPayload = { ...body, packageSha256 };
  const jsonText = `${JSON.stringify(fullPayload, null, 2)}\n`;
  return { payload: fullPayload, files: { [OUTPUT_JSON_REL]: jsonText } };
}

function main() {
  const args = process.argv.slice(2);
  const mode = args.includes('--write') ? 'write' : args.includes('--check') ? 'check' : null;
  if (!mode) {
    console.error('Usage: node build-carbon-decision-review.mjs <--write|--check>');
    process.exit(1);
  }
  const { payload, files } = computeWave13CarbonDecisionReview(DEFAULT_REPO_ROOT);
  if (mode === 'write') {
    for (const [relPath, text] of Object.entries(files)) {
      fs.writeFileSync(path.join(DEFAULT_REPO_ROOT, relPath), text, 'utf8');
    }
    console.log(JSON.stringify({
      ok: true,
      mode: 'write',
      file: OUTPUT_JSON_REL,
      packageSha256: payload.packageSha256,
      baselineMainSha: payload.baselineMainSha,
    }));
    return;
  }
  for (const [relPath, expected] of Object.entries(files)) {
    const abs = path.join(DEFAULT_REPO_ROOT, relPath);
    if (!fs.existsSync(abs)) {
      console.error(`MISSING: ${relPath}`);
      process.exit(1);
    }
    const actual = fs.readFileSync(abs, 'utf8');
    if (actual.includes('\r')) {
      console.error(`CRLF_DETECTED: ${relPath}`);
      process.exit(1);
    }
    if (actual !== expected) {
      console.error(`DRIFT_DETECTED: ${relPath}`);
      process.exit(1);
    }
  }
  console.log(JSON.stringify({
    ok: true,
    mode: 'check',
    file: OUTPUT_JSON_REL,
    packageSha256: payload.packageSha256,
    baselineMainSha: payload.baselineMainSha,
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
