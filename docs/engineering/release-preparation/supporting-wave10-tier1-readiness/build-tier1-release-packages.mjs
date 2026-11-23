#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Wave 10 Tier-1
 * Supporting-Star readiness packages and the topologically corrected 178-cell roadmap.
 *
 * Strictly INERT / FAIL-CLOSED:
 * - Never mutates frozen Wave 5/6/7/8 or Anti-3 manifests.
 * - Never activates unadopted contracts or fabricates Owner approval.
 * - Keeps publication: "WITHHELD", registeredInV3Release: false,
 *   interpretationAllowed: false, sourceAuthentication: "UNRESOLVED", rights: "UNRESOLVED".
 * - Writes LF-only UTF-8 files with canonical self-digests (`packageSha256`).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { CONTRACTS, DK, specOf } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  loadPublishedDomainAuthority,
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { auditSupporting150Inventory } from '../../../../scripts/qa/audit-supporting-150-inventory.mjs';
import { buildSupporting150OwnerPath } from '../../../../scripts/qa/supporting-150-owner-path.mjs';
import { createChartCastCache } from '../../../../scripts/release/preflight-supporting-batches.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(MODULE_DIR, '../../../..');
export const OUT_DIR_REL = 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness';

const BATCH_PATHS = Object.freeze({
  batchC: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json',
  batchD: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-d-supset-ready-1/batch.v1.json',
  batchE: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json',
  batchK: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json',
});
const REMEDIATION_PATH = 'docs/engineering/release-preparation/supporting-150-expansion-anti3/remaining-110-canonical-witnesses-and-remediation.v1.json';
const OPTIMIZER_PATH = 'docs/engineering/release-preparation/supporting-150-expansion-anti3/owner-decision-efficiency-150.v1.json';
const D7_SPEC_PATH = 'docs/planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json';
const STAGED_SCOPES = Object.freeze({
  scope003: 'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json',
  supsetExtension: 'docs/planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json',
  supgrpExtension: 'docs/planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json',
});

const PLATE_GATED_UNIT_IDS = Object.freeze([
  'P2:thien_ma:phu_the:1',
  'P2:thien_ma:phu_the:2',
  'P2:van_khuc:phuc_duc:1',
]);

const EDITORIAL_FIELDS = Object.freeze([
  'paragraphs',
  'conditionVi',
  'exclusionVi',
  'cautionVi',
  'detailVi',
  'relationNoticeVi',
  'attributionVi',
  'sourceDisclosureVi',
]);

const RIGHTS_DISCLAIMER = 'Source authentication and edition rights remain UNRESOLVED pending separate release governance; this package prepares verified metadata and witnesses without clearing rights or authenticating sources.';
const CROSS_SCHOOL_CAVEAT = 'Classical attributions (Tử Vi Đẩu Số Toàn Thư Q2/Q1 Q&A/NAJ W1) preserve school disagreements and explicit uncertain leaves; generic Vietnamese school assumptions are never blended in.';

const lf = (s) => s.replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function readRepoJson(repoRoot, relPath) {
  const text = lf(fs.readFileSync(path.join(repoRoot, relPath), 'utf8'));
  return { relPath, text, sha256: sha256Lf(text), json: JSON.parse(text) };
}

function cleanCautionViDraftPhrase(text) {
  let out = text
    .replaceAll('là quy ước đề xuất của ứng dụng', 'được áp dụng theo quy ước phạm vi sao phụ của hệ thống')
    .replaceAll('là quy ước đề xuất', 'được áp dụng theo quy ước phạm vi sao phụ của hệ thống');
  return out;
}

function buildCanonicalEditorialPins(editorial) {
  const fieldSha256Map = {};
  for (const field of EDITORIAL_FIELDS) {
    const val = field === 'paragraphs' ? canonicalJson(editorial.paragraphs) : editorial[field];
    fieldSha256Map[field] = sha256Lf(val);
  }
  const paragraphSha256List = editorial.paragraphs.map((p) => sha256Lf(p));
  return { fieldSha256Map, paragraphSha256List };
}

function attachCanonicalWitnessesAndEval({
  rawCandidate,
  remUnit,
  subgroup,
  editorialOverlayApplied,
  editorialOverlayNote,
  legacyCautionVi,
  chartCache,
  liveActive,
  simActiveMap,
}) {
  const cloned = structuredClone(rawCandidate);
  const remCtrls = remUnit?.canonicalEngineCastControls;
  if (!remCtrls || typeof remCtrls !== 'object' || Object.keys(remCtrls).length === 0) {
    throw new Error(`Missing canonical numeric witnesses in remaining-110 for ${cloned.unitId}`);
  }

  let modifiedEditorial = cloned.editorial;
  let additiveEditorialOverlay = null;
  if (editorialOverlayApplied) {
    const cleanedCaution = cleanCautionViDraftPhrase(cloned.editorial.cautionVi);
    if (/quy ước đề xuất/i.test(cleanedCaution)) {
      throw new Error(`Draft phrase cleanup failed on ${cloned.unitId}`);
    }
    modifiedEditorial = { ...cloned.editorial, cautionVi: cleanedCaution };
    additiveEditorialOverlay = {
      applied: true,
      field: 'cautionVi',
      note: editorialOverlayNote,
      legacyCautionViSha256: sha256Lf(legacyCautionVi),
      cleanedCautionViSha256: sha256Lf(cleanedCaution),
      legacyPreservedInSourceManifest: true,
    };
  }

  const { fieldSha256Map, paragraphSha256List } = buildCanonicalEditorialPins(modifiedEditorial);
  const p2Unit = cloned.conditionsAndExceptions?.p2Unit ?? cloned.p2Unit;
  const normalizedControls = {};
  const controlNames = Object.keys(remCtrls).sort();
  const liveByControl = {};
  const simulatedByScenario = {};
  for (const scenarioName of Object.keys(simActiveMap)) {
    simulatedByScenario[scenarioName] = {};
  }

  for (const ctrlKey of controlNames) {
    const srcCtrl = remCtrls[ctrlKey];
    const parsed = validateChartInput(srcCtrl.input);
    if (!parsed.ok || ![1, -1].includes(srcCtrl.input?.gender)) {
      throw new Error(`Control ${cloned.unitId}:${ctrlKey} failed validateChartInput`);
    }
    const cast = chartCache.cast(parsed.value);
    if (!cast?.chart?.ok) {
      throw new Error(`Control ${cloned.unitId}:${ctrlKey} failed chart cast`);
    }
    const liveEval = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: liveActive });
    liveByControl[ctrlKey] = {
      status: liveEval.status,
      reasons: liveEval.reasons ?? [],
    };
    for (const [scenarioName, activeSet] of Object.entries(simActiveMap)) {
      const simEval = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: activeSet });
      simulatedByScenario[scenarioName][ctrlKey] = {
        status: simEval.status,
        reasons: simEval.reasons ?? [],
      };
    }

    normalizedControls[ctrlKey] = {
      input: srcCtrl.input,
      validateChartInputOk: true,
      calculationIdentity: srcCtrl.calculationIdentity,
      branchId: srcCtrl.branchId,
      branchName: srcCtrl.branchName,
      hostPresent: srcCtrl.hostPresent,
      expectedStatus: srcCtrl.expectedStatusUnderTargetSupporting,
      expectedReasons: srcCtrl.expectedReasonsUnderTargetSupporting,
      remediationMode: srcCtrl.remediationMode,
    };
  }

  const sourceProvenance = {
    ...cloned.sourceProvenance,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
  };

  const out = {
    ...cloned,
    tier1Subgroup: subgroup,
    publication: 'WITHHELD',
    registrationStatus: 'NOT_REGISTERED',
    registeredInV3Release: false,
    interpretationAllowed: false,
    editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_ADOPTION',
    rightsDisclaimer: RIGHTS_DISCLAIMER,
    crossSchoolCaveat: CROSS_SCHOOL_CAVEAT,
    sourceProvenance,
    editorial: modifiedEditorial,
    fieldSha256Map,
    paragraphSha256List,
    ...(additiveEditorialOverlay ? { additiveEditorialOverlay } : {}),
    witnesses: {
      sourceRemediationArtifact: REMEDIATION_PATH,
      candidateDigestSha256InRemediation: remUnit.candidateDigestSha256,
      engineCastControls: normalizedControls,
      expectedStatuses: remUnit.expectedStatuses,
    },
    preAdoptionEvaluation: {
      authorityMode: 'LIVE_AUTHORITY_V2_CLOSED_FOR_PENDING',
      trustedBaseRevisionV2: V3_DOMAIN_AUTHORITY_V2_BASE,
      allUnresolved: Object.values(liveByControl).every((r) => r.status === 'UNRESOLVED'),
      positiveMatchCount: Object.values(liveByControl).filter((r) => r.status === 'MATCH').length,
      byControl: liveByControl,
    },
    simulatedPostAdoptionEvaluation: {
      simulatedOnly: true,
      authorityGranted: false,
      scenarios: simulatedByScenario,
    },
  };

  return { candidate: out, controlCount: controlNames.length };
}

function summarizeActivationDiff(candidates, scenarioKeys) {
  const byScenario = {};
  for (const sKey of scenarioKeys) {
    let unlockedPositiveCells = 0;
    let unresolvedUnits = 0;
    for (const c of candidates) {
      const simCtrls = Object.values(c.simulatedPostAdoptionEvaluation.scenarios[sKey]);
      if (simCtrls.some((r) => r.status === 'MATCH')) unlockedPositiveCells += 1;
      if (simCtrls.some((r) => r.status === 'UNRESOLVED')) unresolvedUnits += 1;
    }
    byScenario[sKey] = {
      simulatedOnly: true,
      authorityGranted: false,
      positiveMatchUnitCount: unlockedPositiveCells,
      unitsWithRemainingUnresolvedControl: unresolvedUnits,
    };
  }
  return {
    preAdoptionLiveAuthority: {
      trustedBaseRevisionV2: V3_DOMAIN_AUTHORITY_V2_BASE,
      positiveMatchUnitCount: candidates.filter((c) => c.preAdoptionEvaluation.positiveMatchCount > 0).length,
      allUnitsFailClosedUnresolved: candidates.every((c) => c.preAdoptionEvaluation.allUnresolved),
    },
    simulatedScenarios: byScenario,
  };
}

function finalizeSelfDigested(payload) {
  const packageSha256 = sha256Lf(canonicalJson(payload));
  return `${JSON.stringify({ ...payload, packageSha256 }, null, 2)}\n`;
}

function buildStagedScopeHashes(repoRoot) {
  const out = {};
  for (const [k, relPath] of Object.entries(STAGED_SCOPES)) {
    out[k] = { path: relPath, lfSha256: readRepoJson(repoRoot, relPath).sha256 };
  }
  return out;
}

function buildPendingContractHashes(repoRoot) {
  const targetContracts = ['MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1', 'MDC-SUPCTX/1'];
  const entries = {};
  for (const cid of targetContracts) {
    const c = CONTRACTS.find((x) => x.id === cid);
    const sp = specOf(c);
    entries[cid] = {
      docPath: c.docPath,
      docLfSha256: sha256Lf(fs.readFileSync(path.join(repoRoot, c.docPath), 'utf8')),
      specId: sp.id,
      specPath: sp.path,
      specLfSha256: sha256Lf(fs.readFileSync(path.join(repoRoot, sp.path), 'utf8')),
    };
  }
  return entries;
}

export function computeWave10Tier1Artifacts(repoRoot = DEFAULT_REPO_ROOT) {
  const chartCache = createChartCastCache();
  const authority = loadPublishedDomainAuthority(repoRoot);
  const liveActive = activeDecisions(authority);

  const batchC = readRepoJson(repoRoot, BATCH_PATHS.batchC);
  const batchD = readRepoJson(repoRoot, BATCH_PATHS.batchD);
  const batchE = readRepoJson(repoRoot, BATCH_PATHS.batchE);
  const batchK = readRepoJson(repoRoot, BATCH_PATHS.batchK);
  const rem = readRepoJson(repoRoot, REMEDIATION_PATH);
  const opt = readRepoJson(repoRoot, OPTIMIZER_PATH);
  const d7Spec = readRepoJson(repoRoot, D7_SPEC_PATH);

  const remById = new Map(rem.json.units.map((u) => [u.unitId, u]));
  const simCap = (keys) => activeDecisions(createSimulatedAdoption({ decisions: keys }));
  const liveArr = [...liveActive];

  // --- Package 1: tier1-supbr-batch-c.v1.json (8 clean cells, 33 -> 41) ---
  const simSupBrOnly = simCap([...liveArr, DK.SUP_BR]);
  const cCandidates = [];
  let cControls = 0;
  for (const raw of batchC.json.candidates) {
    const res = attachCanonicalWitnessesAndEval({
      rawCandidate: raw,
      remUnit: remById.get(raw.unitId),
      subgroup: 'C_SUPBR_CLEAN_J2',
      editorialOverlayApplied: false,
      chartCache,
      liveActive,
      simActiveMap: { withSupBrAdopted: simSupBrOnly },
    });
    cCandidates.push(res.candidate);
    cControls += res.controlCount;
  }
  const tier1SupBrPayload = {
    schema: 'b3.supporting-wave5-release-batch/1',
    wave10PackageSchema: 'b3.supporting-wave10-tier1-package/1',
    batchId: 'tier1-supbr-batch-c',
    tier: 'TIER_1_IMMEDIATE_POST_ADOPTION',
    status: 'PENDING_OWNER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_ADOPTION',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    rightsDisclaimer: RIGHTS_DISCLAIMER,
    crossSchoolCaveat: CROSS_SCHOOL_CAVEAT,
    authorityBaseline: {
      v1Base: V3_DOMAIN_AUTHORITY_BASE,
      v2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      activeSupportingDecisions: liveArr.filter((k) => k.startsWith('MDC-SUP')).sort(),
    },
    requiredContracts: ['MDC-SUPBR/1', 'MDC-SUPCTX/1'],
    requiredDecisionKeys: ['MDC-SUPBR/1#SUP-BR', 'MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-SOLO', 'MDC-SUPCTX/1#SUP-ZONE'],
    newlyRequiredDecisionKeys: ['MDC-SUPBR/1#SUP-BR'],
    targetCoverageProjection: { currentReleasedCells: 33, netNewCellsOnFullAdoptionAndReview: 8, projectedCells: 41 },
    sourceManifestPins: [{ path: batchC.relPath, lfSha256: batchC.sha256 }, { path: rem.relPath, lfSha256: rem.sha256 }],
    candidateCount: cCandidates.length,
    distinctCellCount: new Set(cCandidates.map((c) => c.cell)).size,
    verifiedWitnessControlCount: cControls,
    activationDiffSummary: summarizeActivationDiff(cCandidates, ['withSupBrAdopted']),
    candidates: cCandidates,
  };

  // --- Package 2: tier1-supset-batch-de.v1.json (14 pure-J2 clean cells: DE-1 10 + DE-2 4; DE-3 separated) ---
  const simSupsetNoSupBr = simCap([...liveArr, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA]);
  const simSupsetAndSupBr = simCap([...liveArr, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA]);
  const deCleanRaw = [
    ...batchD.json.candidates.map((c) => ({ subgroup: 'DE1_SUPSET_ONLY_CLEAN_J2', raw: c })),
    ...batchE.json.candidates
      .filter((c) => !PLATE_GATED_UNIT_IDS.includes(c.unitId))
      .map((c) => ({
        subgroup: (c.conditionsAndExceptions?.p2Unit?.requiredDecisions ?? []).includes(DK.SUP_BR)
          ? 'DE2_TRIO_SUPSET_AND_SUPBR_CLEAN_J2'
          : 'DE1_SUPSET_ONLY_CLEAN_J2',
        raw: c,
      })),
  ];
  const deCandidates = [];
  let deControls = 0;
  let deCleanedOverlayCount = 0;
  for (const { subgroup, raw } of deCleanRaw) {
    const legacyCaution = raw.editorial.cautionVi;
    const overlayNeeded = /quy ước đề xuất/i.test(legacyCaution);
    if (overlayNeeded) deCleanedOverlayCount += 1;
    const res = attachCanonicalWitnessesAndEval({
      rawCandidate: raw,
      remUnit: remById.get(raw.unitId),
      subgroup,
      editorialOverlayApplied: overlayNeeded,
      editorialOverlayNote: 'Additive Wave 10 editorial normalization cleaning legacy draft-convention phrasing in cautionVi per editorial QA policy without mutating frozen Wave 5 batch JSONs.',
      legacyCautionVi: legacyCaution,
      chartCache,
      liveActive,
      simActiveMap: {
        standaloneWithoutSupBr: simSupsetNoSupBr,
        withSupBrAndSupSetAdopted: simSupsetAndSupBr,
      },
    });
    deCandidates.push(res.candidate);
    deControls += res.controlCount;
  }
  const separatedDe3 = batchE.json.candidates
    .filter((c) => c.cell === 'thien_ma:phu_the')
    .map((c) => ({
      unitId: c.unitId,
      cell: c.cell,
      subgroup: 'DE3_PLATE_GATED_EXCLUDED_FROM_CLEAN_PACKAGE',
      gateReasons: ['NAJ_W1_HUMAN_PLATE_HW06_V2_F0006', ...(c.conditionsAndExceptions?.p2Unit?.requiredDecisions ?? [])],
      sourceManifest: batchE.relPath,
    }));

  const tier1SupSetPayload = {
    schema: 'b3.supporting-wave5-release-batch/1',
    wave10PackageSchema: 'b3.supporting-wave10-tier1-package/1',
    batchId: 'tier1-supset-batch-de',
    tier: 'TIER_1_IMMEDIATE_POST_ADOPTION',
    status: 'PENDING_OWNER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_ADOPTION',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    rightsDisclaimer: RIGHTS_DISCLAIMER,
    crossSchoolCaveat: CROSS_SCHOOL_CAVEAT,
    authorityBaseline: {
      v1Base: V3_DOMAIN_AUTHORITY_BASE,
      v2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      activeSupportingDecisions: liveArr.filter((k) => k.startsWith('MDC-SUP')).sort(),
    },
    requiredContracts: ['MDC-SUPSET/1', 'MDC-SUPCTX/1', 'MDC-SUPBR/1'],
    requiredDecisionKeys: [
      'MDC-SUPSET/1#SUP-JI',
      'MDC-SUPCTX/1#SUP-ZONE',
      'MDC-SUPCTX/1#SUP-EX1',
      'MDC-SUPCTX/1#SUP-SOLO',
      'MDC-SUPBR/1#SUP-BR',
    ],
    newlyRequiredDecisionKeys: ['MDC-SUPSET/1#SUP-JI', 'MDC-SUPBR/1#SUP-BR'],
    subgroupBreakdown: {
      DE1_SUPSET_ONLY_CLEAN_J2: deCandidates.filter((c) => c.tier1Subgroup === 'DE1_SUPSET_ONLY_CLEAN_J2').length,
      DE2_TRIO_SUPSET_AND_SUPBR_CLEAN_J2: deCandidates.filter((c) => c.tier1Subgroup === 'DE2_TRIO_SUPSET_AND_SUPBR_CLEAN_J2').length,
      DE3_PLATE_GATED_EXCLUDED_COUNT: separatedDe3.length,
    },
    additiveEditorialOverlaySummary: {
      draftPhraseRemoved: 'LEGACY_DRAFT_CONVENTION_PHRASE_CLEANED',
      cleanedUnitsCount: deCleanedOverlayCount,
      frozenSourceFilesMutated: false,
    },
    targetCoverageProjection: {
      standaloneWithoutSupBr: { netNewCells: 10, projectedFrom33: 43 },
      withSupBrAlreadyAdopted: { netNewCells: 14, projectedFrom41: 55 },
    },
    sourceManifestPins: [
      { path: batchD.relPath, lfSha256: batchD.sha256 },
      { path: batchE.relPath, lfSha256: batchE.sha256 },
      { path: rem.relPath, lfSha256: rem.sha256 },
    ],
    separatedPlateGatedUnits: separatedDe3,
    candidateCount: deCandidates.length,
    distinctCellCount: new Set(deCandidates.map((c) => c.cell)).size,
    verifiedWitnessControlCount: deControls,
    activationDiffSummary: summarizeActivationDiff(deCandidates, ['standaloneWithoutSupBr', 'withSupBrAndSupSetAdopted']),
    candidates: deCandidates,
  };

  // --- Package 3: tier1-supgrp-batch-k.v1.json (6 clean cells: K1 4 Khốc-Hư + K2 2 Xương-Khúc; K3 separated) ---
  const simSupGrpOnly = simCap([...liveArr, DK.SUP_GRP]);
  const kCleanRaw = batchK.json.candidates.filter((c) => !PLATE_GATED_UNIT_IDS.includes(c.unitId));
  const kCandidates = [];
  let kControls = 0;
  for (const raw of kCleanRaw) {
    const subgroup = (raw.starId === 'thien_khoc' || raw.starId === 'thien_hu')
      ? 'K1_KHOC_HU_PAIR_CLEAN_J1'
      : 'K2_XUONG_KHUC_PAIR_CLEAN_J2';
    const res = attachCanonicalWitnessesAndEval({
      rawCandidate: raw,
      remUnit: remById.get(raw.unitId),
      subgroup,
      editorialOverlayApplied: false,
      chartCache,
      liveActive,
      simActiveMap: { withSupGrpAdopted: simSupGrpOnly },
    });
    kCandidates.push(res.candidate);
    kControls += res.controlCount;
  }
  const separatedK3 = batchK.json.candidates
    .filter((c) => c.unitId === 'P2:van_khuc:phuc_duc:1')
    .map((c) => ({
      unitId: c.unitId,
      cell: c.cell,
      subgroup: 'K3_W1_PLATE_AND_RESTORATION_SCOPE_GATED_EXCLUDED',
      gateReasons: [
        'NAJ_W1_HUMAN_PLATE_HW02_V2_F0025',
        ...(c.conditionsAndExceptions?.extraRegistrationBlockers ?? []),
        ...(c.conditionsAndExceptions?.p2Unit?.requiredDecisions ?? []),
      ],
      sourceManifest: batchK.relPath,
    }));

  const tier1SupGrpPayload = {
    schema: 'b3.supporting-wave5-release-batch/1',
    wave10PackageSchema: 'b3.supporting-wave10-tier1-package/1',
    batchId: 'tier1-supgrp-batch-k',
    tier: 'TIER_1_IMMEDIATE_POST_ADOPTION',
    status: 'PENDING_OWNER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_ADOPTION',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    rightsDisclaimer: RIGHTS_DISCLAIMER,
    crossSchoolCaveat: CROSS_SCHOOL_CAVEAT,
    authorityBaseline: {
      v1Base: V3_DOMAIN_AUTHORITY_BASE,
      v2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      activeSupportingDecisions: liveArr.filter((k) => k.startsWith('MDC-SUP')).sort(),
    },
    requiredContracts: ['MDC-SUPGRP/1', 'MDC-SUPCTX/1'],
    requiredDecisionKeys: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-ZONE'],
    newlyRequiredDecisionKeys: ['MDC-SUPGRP/1#SUP-GRP'],
    subgroupBreakdown: {
      K1_KHOC_HU_PAIR_CLEAN_J1: kCandidates.filter((c) => c.tier1Subgroup === 'K1_KHOC_HU_PAIR_CLEAN_J1').length,
      K2_XUONG_KHUC_PAIR_CLEAN_J2: kCandidates.filter((c) => c.tier1Subgroup === 'K2_XUONG_KHUC_PAIR_CLEAN_J2').length,
      K3_W1_PLATE_GATED_EXCLUDED_COUNT: separatedK3.length,
    },
    targetCoverageProjection: {
      standaloneNetNewCells: 6,
      projectedAfterSupBrAndSupSet: 61,
    },
    sourceManifestPins: [{ path: batchK.relPath, lfSha256: batchK.sha256 }, { path: rem.relPath, lfSha256: rem.sha256 }],
    separatedPlateGatedUnits: separatedK3,
    candidateCount: kCandidates.length,
    distinctCellCount: new Set(kCandidates.map((c) => c.cell)).size,
    verifiedWitnessControlCount: kControls,
    activationDiffSummary: summarizeActivationDiff(kCandidates, ['withSupGrpAdopted']),
    candidates: kCandidates,
  };

  // --- Package 4: supporting-150-corrected-roadmap.v1.json ---
  const inventory = auditSupporting150Inventory();
  const ownerPath = buildSupporting150OwnerPath();
  if (!inventory.ok) throw new Error(`Inventory integrity check failed: ${JSON.stringify(inventory.errors)}`);

  const stageByNum = new Map(ownerPath.stages.map((s) => [s.stage, s]));
  const stagedScopes = buildStagedScopeHashes(repoRoot);
  const contractHashes = buildPendingContractHashes(repoRoot);

  // Build topologically corrected sequence (`33 -> 41 -> 55 -> 61 -> 63 -> 127 -> 138 -> 150 -> 160 -> 170 -> 178`):
  const correctedStages = [
    {
      correctedOrder: 1,
      optimizerLegacyStageNumber: 1,
      name: 'Tier 1A: MDC-SUPBR/1 Clean J2 Brightness Wave (Batch C)',
      netNewCells: 8,
      cumulativeCells: 41,
      cells: stageByNum.get(1).cells.map((c) => c.cell),
      requiredDecisions: ['MDC-SUPBR/1#SUP-BR'],
      plateOrExtendedBlockers: [],
      turnkeyBatchPackage: `${OUT_DIR_REL}/tier1-supbr-batch-c.v1.json`,
      stagedScopeTemplate: stagedScopes.scope003.path,
      topologicalNotes: 'Uses already-pinned supbr-j2-wave3 v1 profile; zero human plate gates.',
      governanceStateCounts: {
        TECHNICALLY_PREPARED: 8,
        AUTHORITY_BLOCKED: 8,
        SOURCE_OR_RIGHTS_BLOCKED: 8,
        REVIEW_BLOCKED: 8,
        REGISTRATION_READY: 0,
        RELEASED: 0,
        RUNTIME_AUTHORIZED: 0,
        SERVED: 0,
      },
    },
    {
      correctedOrder: 2,
      optimizerLegacyStageNumber: 3,
      name: 'Tier 1B: MDC-SUPSET/1 Pure-J2 Clean Wave (Batches D + E clean DE-1/DE-2)',
      netNewCells: 14,
      cumulativeCells: 55,
      standaloneWithoutPriorSupBrNetNewCells: 10,
      cells: stageByNum.get(3).cells.map((c) => c.cell),
      requiredDecisions: ['MDC-SUPSET/1#SUP-JI', 'MDC-SUPBR/1#SUP-BR'],
      plateOrExtendedBlockers: [],
      turnkeyBatchPackage: `${OUT_DIR_REL}/tier1-supset-batch-de.v1.json`,
      stagedScopeTemplate: stagedScopes.scope003.path,
      topologicalNotes: 'Fixes optimizer Stage 2 topological inversion: pure-J2 Batch D/E has 0 plate gates and unlocks 10 DE-1 cells standalone or all 14 (DE-1 + DE-2) once SUP-BR is active, BEFORE HW-02/HW-06.',
      governanceStateCounts: {
        TECHNICALLY_PREPARED: 14,
        AUTHORITY_BLOCKED: 14,
        SOURCE_OR_RIGHTS_BLOCKED: 14,
        REVIEW_BLOCKED: 14,
        REGISTRATION_READY: 0,
        RELEASED: 0,
        RUNTIME_AUTHORIZED: 0,
        SERVED: 0,
      },
    },
    {
      correctedOrder: 3,
      optimizerLegacyStageNumber: 4,
      name: 'Tier 1C: MDC-SUPGRP/1 Clean Pair Wave (Batch K K1/K2)',
      netNewCells: 6,
      cumulativeCells: 61,
      cells: stageByNum.get(4).cells.map((c) => c.cell),
      requiredDecisions: ['MDC-SUPGRP/1#SUP-GRP'],
      plateOrExtendedBlockers: [],
      turnkeyBatchPackage: `${OUT_DIR_REL}/tier1-supgrp-batch-k.v1.json`,
      stagedScopeTemplate: stagedScopes.scope003.path,
      topologicalNotes: 'Independent of SUPBR and SUPSET; yields +6 clean cells (K1 Khốc-Hư + K2 Xương-Khúc). Matches owner-path Option 1 conditionalCeiling = 61 (28 recordedSourcePolicyEligible additions).',
      governanceStateCounts: {
        TECHNICALLY_PREPARED: 6,
        AUTHORITY_BLOCKED: 6,
        SOURCE_OR_RIGHTS_BLOCKED: 6,
        REVIEW_BLOCKED: 6,
        REGISTRATION_READY: 0,
        RELEASED: 0,
        RUNTIME_AUTHORIZED: 0,
        SERVED: 0,
      },
    },
    {
      correctedOrder: 4,
      optimizerLegacyStageNumber: 2,
      name: 'Tier 1D: NAJ W1 Human Plate Verification & W1 Scope (`HW-02`, `HW-06`: DE-3 & K3)',
      netNewCells: 2,
      cumulativeCells: 63,
      cells: stageByNum.get(2).cells.map((c) => c.cell),
      requiredDecisions: ['MDC-SUPSET/1#SUP-JI', 'MDC-SUPSET/1#SUP-SISHA', 'MDC-SUPSET/1#SUP-SHA', 'MDC-SUPBR/1#SUP-BR'],
      plateOrExtendedBlockers: [
        'NON_J2_LOCATOR_GATED',
        'SUPCTX_W1_RESTORATION_SCOPE',
        'W1_BRIGHTNESS_TABLE_CROSS_CHECK',
        'W1_V2_F0025_PRIMARY_RESTORATION',
      ],
      turnkeyBatchPackage: null,
      stagedScopeTemplate: null,
      topologicalNotes: 'Requires BOTH Tier-1 domain decisions (SUPSET + SUPBR) AND human paleographic verification of NAJ W1 plates HW-02 (v2_f0025) & HW-06 (v2_f0006) plus W1 restoration scope rulings.',
      governanceStateCounts: {
        TECHNICALLY_PREPARED: 2,
        AUTHORITY_BLOCKED: 2,
        SOURCE_OR_RIGHTS_BLOCKED: 2,
        REVIEW_BLOCKED: 2,
        REGISTRATION_READY: 0,
        RELEASED: 0,
        RUNTIME_AUTHORIZED: 0,
        SERVED: 0,
      },
    },
    {
      correctedOrder: 5,
      optimizerLegacyStageNumber: 5,
      name: 'Extended Blockers Wave (Batches F–J, L, M partial, N, O + `SUP-XIANGSHENG` & Q1b)',
      netNewCells: 64,
      cumulativeCells: 127,
      cells: stageByNum.get(5).cells.map((c) => c.cell),
      requiredDecisions: [
        'MDC-SUPCTX/1#SUP-XIANGSHENG',
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPGRP/1#SUP-GRP',
        'MDC-SUPSET/1#SUP-JI',
        'MDC-SUPSET/1#SUP-SISHA',
        'MDC-SUPSET/1#SUP-SHA',
      ],
      plateOrExtendedBlockers: stageByNum.get(5).recordedExtendedBlockersAcrossAlternatives,
      turnkeyBatchPackage: null,
      stagedScopeTemplate: null,
      topologicalNotes: 'Includes MDC-SUPCTX/1#SUP-XIANGSHENG (blocked by AUTHORITY_V2 scope-002 duplicate-contract rule in parseV2ScopeExtension unless Option A MDC-SUPCTX-S4/1 or Option B loader amendment is adopted) plus OD-SUPBR-EXT-01, OD-SUP-VERB-HAO-01, OD-SUP-THAN-01#Q1a/#Q1b, OD-P3-COSTARS, and OD-SUP-J3-COMPOUND-PALACE-01.',
      governanceStateCounts: {
        TECHNICALLY_PREPARED: 64,
        AUTHORITY_BLOCKED: 64,
        SOURCE_OR_RIGHTS_BLOCKED: 64,
        REVIEW_BLOCKED: 64,
        REGISTRATION_READY: 0,
        RELEASED: 0,
        RUNTIME_AUTHORIZED: 0,
        SERVED: 0,
      },
    },
    {
      correctedOrder: 6,
      optimizerLegacyStageNumber: 6,
      name: 'Temporal Đẩu Quân Wave (`MDC-D7/1#D7-LN1` + `DAU-QUAN-NATAL-VS-ANNUAL` + `OD-SRC-TB-01` audit)',
      netNewCells: 11,
      cumulativeCells: 138,
      cells: stageByNum.get(6).cells.map((c) => c.cell),
      requiredDecisions: ['MDC-D7/1#D7-LN1', 'MDC-SUPSET/1#SUP-JI', 'MDC-SUPSET/1#SUP-SISHA', 'MDC-SUPSET/1#SUP-SHA'],
      plateOrExtendedBlockers: stageByNum.get(6).recordedExtendedBlockersAcrossAlternatives,
      turnkeyBatchPackage: null,
      stagedScopeTemplate: null,
      d7Ln1NonUnlockLock: d7Spec.json.d7Ln1NonUnlockLock,
      topologicalNotes: 'd7Ln1NonUnlockLock: adopting MDC-D7/1#D7-LN1 alone unlocks 0/11 cells; unlocking requires separate DAU-QUAN-NATAL-VS-ANNUAL temporal transit boundary + NGUYET_HAN governance + OD-SRC-TB-01 handling on P2:dau_quan:quan_loc:1 SA-09 Group 2.',
      governanceStateCounts: {
        TECHNICALLY_PREPARED: 11,
        AUTHORITY_BLOCKED: 11,
        SOURCE_OR_RIGHTS_BLOCKED: 11,
        REVIEW_BLOCKED: 11,
        REGISTRATION_READY: 0,
        RELEASED: 0,
        RUNTIME_AUTHORIZED: 0,
        SERVED: 0,
      },
    },
    {
      correctedOrder: 7,
      optimizerLegacyStageNumber: 7,
      name: 'Anti 3 Batch Q1: Địa Không / Địa Kiếp J2 Co-Host Wave (Reaches 150/948 Target)',
      netNewCells: 12,
      cumulativeCells: 150,
      cells: stageByNum.get(7).cells.map((c) => c.cell),
      requiredDecisions: ['MDC-SUPGRP/1#SUP-GRP'],
      plateOrExtendedBlockers: ['COSTAR_MAJOR_AND_TAIL_SCOPE'],
      turnkeyBatchPackage: null,
      stagedScopeTemplate: null,
      topologicalNotes: 'Canonical numeric witnesses & fail-closed AST merged in #874 and #882; requires MDC-SUPGRP/1 plus new contract/spec for COSTAR_MAJOR_AND_TAIL_SCOPE.',
      governanceStateCounts: {
        TECHNICALLY_PREPARED: 12,
        AUTHORITY_BLOCKED: 12,
        SOURCE_OR_RIGHTS_BLOCKED: 12,
        REVIEW_BLOCKED: 12,
        REGISTRATION_READY: 0,
        RELEASED: 0,
        RUNTIME_AUTHORIZED: 0,
        SERVED: 0,
      },
    },
    {
      correctedOrder: 8,
      optimizerLegacyStageNumber: 8,
      name: 'Anti 3 Batch Q2: J2/J3 Co-Star, Tài Trạch, Brightness & Temporal Wave',
      netNewCells: 10,
      cumulativeCells: 160,
      cells: stageByNum.get(8).cells.map((c) => c.cell),
      requiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPSET/1#SUP-JI', 'MDC-SUPSET/1#SUP-SISHA', 'MDC-SUPSET/1#SUP-SHA'],
      plateOrExtendedBlockers: stageByNum.get(8).recordedExtendedBlockersAcrossAlternatives,
      turnkeyBatchPackage: null,
      stagedScopeTemplate: null,
      topologicalNotes: 'Reserve +10 cells beyond 150; requires J3 compound-palace & non-J2 brightness rulings.',
      governanceStateCounts: {
        TECHNICALLY_PREPARED: 10,
        AUTHORITY_BLOCKED: 10,
        SOURCE_OR_RIGHTS_BLOCKED: 10,
        REVIEW_BLOCKED: 10,
        REGISTRATION_READY: 0,
        RELEASED: 0,
        RUNTIME_AUTHORIZED: 0,
        SERVED: 0,
      },
    },
    {
      correctedOrder: 9,
      optimizerLegacyStageNumber: 9,
      name: 'Anti 3 Batch Q3: NAJ W1 Juan 5a / Tong Yuan / Gu Sui Fu Classical Wave',
      netNewCells: 10,
      cumulativeCells: 170,
      cells: stageByNum.get(9).cells.map((c) => c.cell),
      requiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPSET/1#SUP-SISHA', 'MDC-SUPSET/1#SUP-SHA'],
      plateOrExtendedBlockers: stageByNum.get(9).recordedExtendedBlockersAcrossAlternatives,
      turnkeyBatchPackage: null,
      stagedScopeTemplate: null,
      topologicalNotes: 'Reserve +20 cells beyond 150; preserves Quan Phủ ring split (quan_phu_1ee7 vs quan_phu_f9).',
      governanceStateCounts: {
        TECHNICALLY_PREPARED: 10,
        AUTHORITY_BLOCKED: 10,
        SOURCE_OR_RIGHTS_BLOCKED: 10,
        REVIEW_BLOCKED: 10,
        REGISTRATION_READY: 0,
        RELEASED: 0,
        RUNTIME_AUTHORIZED: 0,
        SERVED: 0,
      },
    },
    {
      correctedOrder: 10,
      optimizerLegacyStageNumber: 10,
      name: 'Anti 3 Batch Q4: J1 / WS1 / WS2 / W1 & Fixed-Seat Wave (178 Pipeline Ceiling)',
      netNewCells: 8,
      cumulativeCells: 178,
      cells: stageByNum.get(10).cells.map((c) => c.cell),
      requiredDecisions: ['MDC-SUPSET/1#SUP-SISHA', 'MDC-SUPSET/1#SUP-SHA'],
      plateOrExtendedBlockers: stageByNum.get(10).recordedExtendedBlockersAcrossAlternatives,
      turnkeyBatchPackage: null,
      stagedScopeTemplate: null,
      topologicalNotes: 'Completes the 178-cell pipeline (+28 reserve above 150), including WS1 thien_ma:menh and fixed-seat thien_su:tat_ach / thien_thuong:no_boc.',
      governanceStateCounts: {
        TECHNICALLY_PREPARED: 8,
        AUTHORITY_BLOCKED: 8,
        SOURCE_OR_RIGHTS_BLOCKED: 8,
        REVIEW_BLOCKED: 8,
        REGISTRATION_READY: 0,
        RELEASED: 0,
        RUNTIME_AUTHORIZED: 0,
        SERVED: 0,
      },
    },
  ];

  const pipelineGovernanceTotals = {
    RELEASED_BASELINE_CELLS: 33,
    TECHNICALLY_PREPARED: 178,
    AUTHORITY_BLOCKED: 145,
    SOURCE_OR_RIGHTS_BLOCKED: 145,
    REVIEW_BLOCKED: 145,
    REGISTRATION_READY: 0,
    RELEASED: 33,
    RUNTIME_AUTHORIZED: 33,
    SERVED: 33,
  };

  const roadmapPayload = {
    schema: 'b3.supporting-wave10-corrected-roadmap/1',
    status: 'INERT_PLANNING_AND_READINESS_LEDGER',
    publication: 'WITHHELD',
    promotionAuthorized: false,
    authorityContext: {
      v1Base: V3_DOMAIN_AUTHORITY_BASE,
      v2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      activeSupportingDecisions: liveArr.filter((k) => k.startsWith('MDC-SUP')).sort(),
      inactiveTier1Keys: [DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP],
      deadlockedScope002Key: DK.SUP_XIANGSHENG,
    },
    reconciledOwnerPathSummary: {
      ownerPathSchema: ownerPath.schema,
      recordedSourcePolicyEligibleTier1Cells: ownerPath.options[0].recordedSourcePolicyEligibleCellCount,
      tier1ConditionalCeiling: ownerPath.options[0].conditionalCeiling,
      pipelineCeiling: inventory.pipelineCells,
      releasedSupportingCells: inventory.releasedCells,
      netNewPreparedAndPlannedCells: inventory.anti2NetNewCells + inventory.anti3NetNewCells,
    },
    topologicalCorrectionsOverOptimizerV1: [
      {
        id: 'TOPO-FIX-01-STAGE2-SUPSET',
        finding: 'owner-decision-efficiency-150.v1.json ordered Stage 2 (HW-02/HW-06 plates -> 43) before Stage 3 (MDC-SUPSET/1), omitting that both thien_ma:phu_the and van_khuc:phuc_duc depend on MDC-SUPSET/1#SUP-JI (and van_khuc:phuc_duc also requires SUP-BR + W1 scope).',
        correction: 'Order clean pure-J2 Tier-1 packages (SUPBR 33->41, SUPSET 41->55 [+10 standalone without SUPBR], SUPGRP 55->61) cleanly before HW-02/HW-06 plate verification (61->63).',
      },
      {
        id: 'TOPO-FIX-02-S4-XIANGSHENG-DEADLOCK',
        finding: 'AUTHORITY_V2.scope-002.json already registered contractId "MDC-SUPCTX/1" with ["SUP-EX1","SUP-ZONE","SUP-SOLO"] (omitting SUP-XIANGSHENG). In backend/src/knowledge/semantics/domainContracts/authorityV2.js, parseV2ScopeExtension() rejects duplicate contractIds across extensions and only one immutable v2 adoption record path exists per contractId.',
        correction: 'Staged scope-003.staged.json strictly omits MDC-SUPCTX/1 so Tier-1 contracts (SUPBR, SUPSET, SUPGRP) are cleanly adoptable today; SUP-XIANGSHENG requires either a new contract ID (Option A: MDC-SUPCTX-S4/1) or an Owner-authorized loader widening amendment (Option B).',
      },
      {
        id: 'TOPO-FIX-03-D7-LN1-NON-UNLOCK',
        finding: 'Per DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json (d7Ln1NonUnlockLock), MDC-D7/1#D7-LN1 unlocks only the LUU_THAI_TUE viewing-year pointer and unlocks 0/11 Batch P4 Dau Quan cells without separate DAU-QUAN-NATAL-VS-ANNUAL, NGUYET_HAN, and P2:dau_quan:quan_loc:1 OD-SRC-TB-01 resolution.',
        correction: 'Documented explicitly alongside Stage 6 (127->138) with dual classical J2:764 vs Tan Bien T1-3.51 boundary.',
      },
    ],
    stagedScopeTemplates: stagedScopes,
    pendingContractDigests: contractHashes,
    missingExtendedBlockerSpecs: {
      COSTAR_MAJOR_AND_TAIL_SCOPE: { stage: 7, cellsAffected: 12, status: 'SPEC_MISSING_AWAITING_CONTRACT', notes: 'Anti 3 Batch Q1 (138 -> 150); predicates currently fail closed with unresolved leaf.' },
      SUPCTX_W1_RESTORATION_SCOPE: { stage: 4, cellsAffected: 1, status: 'PLATE_AND_SCOPE_BLOCKED', unitIds: ['P2:van_khuc:phuc_duc:1'], notes: 'Enforced in explainCandidateReleaseQa via nestedRegistrationBlockers.' },
      W1_BRIGHTNESS_TABLE_CROSS_CHECK: { stage: 4, cellsAffected: 1, status: 'PLATE_AND_SCOPE_BLOCKED', unitIds: ['P2:van_khuc:phuc_duc:1'] },
      W1_V2_F0025_PRIMARY_RESTORATION: { stage: 4, cellsAffected: 1, status: 'HUMAN_PLATE_HW02_REQUIRED', unitIds: ['P2:van_khuc:phuc_duc:1'] },
      NON_J2_LOCATOR_GATED: { stage: 4, cellsAffected: 2, status: 'HUMAN_PLATE_HW06_REQUIRED', unitIds: ['P2:thien_ma:phu_the:1', 'P2:thien_ma:phu_the:2'] },
      SUPCTX_S4_XIANGSHENG_SCOPE: { stage: 5, cellsAffected: 'part of 64 extended cells', status: 'ARCHITECTURAL_SCOPE002_DEADLOCK', options: ['Option A: MDC-SUPCTX-S4/1', 'Option B: AUTHORITY_V2 additive widening'] },
      D7_LN1_NON_UNLOCK_AND_DAU_QUAN_ANNUAL: { stage: 6, cellsAffected: 11, status: 'SEPARATE_TEMPORAL_CONTRACT_REQUIRED', d7SpecPath: D7_SPEC_PATH, d7SpecLfSha256: d7Spec.sha256 },
      OD_SRC_TB_01_SA09_GROUP2: { stage: 6, cellsAffected: 1, status: 'TAN_BIEN_LOCAL_REPRODUCTION_BOUNDARY', unitIds: ['P2:dau_quan:quan_loc:1'], notes: 'Toàn Thư J2:764 temporal vs Tân Biên T1-3.51 metadata-only separation.' },
      WAVE8_AND_Q2_Q4_RESIDUAL_SPECS: {
        stage: '5,8,9,10',
        cellsAffected: 92,
        status: 'CONTRACT_SPEC_AND_RULING_PENDING',
        referencedPendingDocs: [
          'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json',
          'docs/planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/README.md',
        ],
      },
    },
    pipelineGovernanceTotals,
    stages: correctedStages,
  };

  return {
    files: {
      [`${OUT_DIR_REL}/tier1-supbr-batch-c.v1.json`]: finalizeSelfDigested(tier1SupBrPayload),
      [`${OUT_DIR_REL}/tier1-supset-batch-de.v1.json`]: finalizeSelfDigested(tier1SupSetPayload),
      [`${OUT_DIR_REL}/tier1-supgrp-batch-k.v1.json`]: finalizeSelfDigested(tier1SupGrpPayload),
      [`${OUT_DIR_REL}/supporting-150-corrected-roadmap.v1.json`]: finalizeSelfDigested(roadmapPayload),
    },
    optimizerSha256: opt.sha256,
  };
}

function main() {
  const args = process.argv.slice(2);
  if (args.length !== 1 || (args[0] !== '--write' && args[0] !== '--check')) {
    console.error('Usage: node build-tier1-release-packages.mjs [--write | --check]');
    process.exit(1);
  }
  const { files } = computeWave10Tier1Artifacts(DEFAULT_REPO_ROOT);
  const mode = args[0];

  if (mode === '--write') {
    for (const [relPath, content] of Object.entries(files)) {
      const abs = path.join(DEFAULT_REPO_ROOT, relPath);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, content, 'utf8');
      console.log(`WROTE ${relPath} (lfSha256=${sha256Lf(content)})`);
    }
    return;
  }

  let drift = false;
  for (const [relPath, expected] of Object.entries(files)) {
    const abs = path.join(DEFAULT_REPO_ROOT, relPath);
    if (!fs.existsSync(abs)) {
      console.error(`MISSING: ${relPath}`);
      drift = true;
      continue;
    }
    const raw = fs.readFileSync(abs, 'utf8');
    if (raw.includes('\r')) {
      console.error(`CRLF_DETECTED: ${relPath}`);
      drift = true;
    }
    if (lf(raw) !== expected) {
      console.error(`DRIFT_DETECTED: ${relPath}`);
      drift = true;
    } else {
      console.log(`OK ${relPath} (lfSha256=${sha256Lf(expected)})`);
    }
  }
  if (drift) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
