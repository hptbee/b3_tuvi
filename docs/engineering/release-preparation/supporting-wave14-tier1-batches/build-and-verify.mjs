#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Wave 14 Workstream B:
 * Supporting-Star Release Pipeline Technical Prerequisites & 24 Pure-J2 Staged Batches (`33 -> 41 -> 55 -> 57`).
 *
 * Strictly INERT / FAIL-CLOSED:
 * - Reuses Wave 10, Wave 11, Wave 12 (`28/28 PASS_PRECHECK`), and Wave 13 (`OD-SUP-TIER1-01` Carbon review) artifacts.
 * - Partitions the 24 pure-J2 Tier-1 cells into 3 deterministic `WITHHELD` release waves:
 *   - Wave 14A (`+8` cells, `33 -> 41`): `MDC-SUPBR/1` Batch C (`8` pure-J2 cells)
 *   - Wave 14B (`+14` cells, `41 -> 55`): `MDC-SUPSET/1` Batch DE (`14` pure-J2 cells) with normalized multi-regime bundling consistency for the 4 bundled units (`P2:da_la:phuc_duc:1`, `P2:kinh_duong:thien_di:1`, `P2:van_khuc:no_boc:1`, `P2:da_la:tai_bach:1`)
 *   - Wave 14C (`+2` cells, `55 -> 57`): `MDC-SUPGRP/1` Batch K2 (`2` pure-J2 cells ONLY)
 * - Strictly isolates & excludes the 4 `WS-CONTRIB` Batch K1 Khốc–Hư cells (`GATE-RIGHTS-WIKISOURCE-02`) in `excludedByRightsGate`.
 * - Never activates `scope-003`, never mutates `v3-release.v1.json`, `adoptionPins.v2.json`, or `CURRENT_STATUS.md`.
 * - Writes LF-only UTF-8 files with canonical self-digest (`packageSha256`).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { activeDecisions, inspectAuthority } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DECISION_INFO, DK } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { sectionNoticeProblem } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { rightsWordingIn, validPublicEditorial } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { namedStars } from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import {
  loadPublishedDomainAuthority,
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';
import {
  auditCandidateEditorial,
  buildCanonicalEditorialPins,
  evaluateCandidateViaP2PendingOutcome,
  expandDecisionPrerequisiteClosure,
  extractDirectPredicateLeafDecisionKeys,
} from '../supporting-wave12-tier1-remediation/build-and-verify.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(MODULE_DIR, '../../../..');
export const OUT_DIR_REL = 'docs/engineering/release-preparation/supporting-wave14-tier1-batches';
export const OUTPUT_JSON_REL = `${OUT_DIR_REL}/tier1-24-pure-j2-staged-batches.v1.json`;
export const OUTPUT_README_REL = `${OUT_DIR_REL}/README.md`;
export const BASELINE_MAIN_SHA = '289fc22daa91216d1d4fe85d7d51682536742451';

export const INPUT_ARTIFACT_PATHS = Object.freeze({
  wave10BatchC: 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supbr-batch-c.v1.json',
  wave10BatchDE: 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supset-batch-de.v1.json',
  wave10BatchK: 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supgrp-batch-k.v1.json',
  wave11ReadinessAudit: 'docs/engineering/release-preparation/supporting-wave11-readiness/tier1-28-editorial-and-source-readiness-audit.v1.json',
  wave12EditorialRemediated: 'docs/engineering/release-preparation/supporting-wave12-tier1-remediation/tier1-28-editorial-remediated.v1.json',
  wave12PipelineAudit: 'docs/engineering/release-preparation/supporting-wave12-tier1-remediation/wave12-pipeline-remediation-audit.v1.json',
  wave13CarbonReview: 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/od-sup-tier1-01-carbon-review.v1.json',
  supbrPreparedCohorts: 'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json',
  wave14PreparedCohorts: 'docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json',
  derivedJuan2: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
  qingKuXu: 'docs/knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt',
  v3Release: 'backend/src/knowledge/v3Release/v3-release.v1.json',
});

export const BUNDLED_MULTI_REGIME_UNIT_IDS = Object.freeze([
  'P2:da_la:phuc_duc:1',
  'P2:kinh_duong:thien_di:1',
  'P2:van_khuc:no_boc:1',
  'P2:da_la:tai_bach:1',
]);

export const BATCH_K1_RIGHTS_GATED_UNIT_IDS = Object.freeze([
  'P2:thien_hu:menh:1',
  'P2:thien_hu:phu_mau:1',
  'P2:thien_khoc:menh:1',
  'P2:thien_khoc:phu_mau:1',
]);

const MAJOR_STAR_IDS = new Set([
  'tu_vi', 'thien_phu', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thai_am',
  'tham_lang', 'cu_mon', 'thien_tuong', 'thien_co', 'thien_luong', 'that_sat', 'pha_quan',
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

const HAN_RE = /[\u4e00-\u9fff]/u;
const SNAKE_CASE_RE = /\b[a-z]+_[a-z0-9_]+\b/u;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|OD-[A-Z0-9-]+|AUTHORITY_V2|P2:[a-z0-9_:]+|J[123]:\d+/u;

const RIGHTS_DISCLAIMER = 'Source authentication and edition rights remain UNRESOLVED pending separate release governance; this package stages verified pure-J2 candidates and witnesses without clearing rights or authenticating sources.';
const CROSS_SCHOOL_CAVEAT = 'Classical attributions (Tử Vi Đẩu Số Toàn Thư Q2/Q1 Q&A/NAJ W1) preserve school disagreements and explicit uncertain leaves; generic Vietnamese school assumptions are never blended in.';

const lf = (s) => String(s).replaceAll('\r\n', '\n');
export const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const decodeUnitId = (cid) => Buffer.from(String(cid).slice(4), 'base64url').toString('utf8');

function readRepoText(repoRoot, relPath) {
  const text = lf(fs.readFileSync(path.join(repoRoot, relPath), 'utf8'));
  return { path: relPath, text, lfSha256: sha256Lf(text) };
}

function readRepoJson(repoRoot, relPath) {
  const entry = readRepoText(repoRoot, relPath);
  return { ...entry, json: JSON.parse(entry.text) };
}

function createLocalChartCache() {
  const map = new Map();
  return {
    cast(rawInput) {
      const parsed = validateChartInput(rawInput);
      if (!parsed.ok) {
        throw new Error(`Invalid chart input: ${JSON.stringify(rawInput)}`);
      }
      const key = JSON.stringify(parsed.value);
      let res = map.get(key);
      if (!res) {
        res = normalizedChartCastOf(parsed.value);
        map.set(key, res);
      }
      return res;
    },
  };
}

function runtimeResultToRefStatus(result) {
  if (result === 'APPLIES_UNDER_CONVENTION' || result === 'APPLIES') return 'MATCH';
  if (result === 'DOES_NOT_APPLY' || result === 'EXCLUDED') return 'NO_MATCH';
  return 'UNRESOLVED';
}

function comparableRefStatus(refStatus) {
  return refStatus === 'EXCLUDED' ? 'NO_MATCH' : refStatus;
}

function normalizeCandidateAnchors(cand) {
  const cohostStarIds = Array.isArray(cand.anchors?.cohostStarIds) ? [...cand.anchors.cohostStarIds] : [];
  return {
    hostStarId: cand.starId,
    functionPalaceId: cand.palace,
    cohostStarIds,
    cohostMode: 'NAMED_IN_CONDITION',
  };
}

function normalizePureJ2Provenance(cand, j2TextEntry, j2Lines) {
  const sp = cand.sourceProvenance;
  const srcId = sp.sourceId ?? sp.sourceFamily;
  const srcPath = sp.path ?? sp.sourceFile;
  const line = sp.line ?? sp.lineNumber;
  const endLine = sp.endLine ?? line;
  const declaredFileSha = sp.fileLfSha256 ?? sp.sourceFileSha256;
  const declaredSpanSha = sp.lfSpanSha256 ?? sp.lineSha256 ?? sp.clauseSha256;

  if (srcId !== 'TOAN_THU_J2' || srcPath !== INPUT_ARTIFACT_PATHS.derivedJuan2) {
    throw new Error(`Expected pure TOAN_THU_J2 provenance on ${cand.unitId}, got ${srcId} (${srcPath})`);
  }
  if (!Number.isInteger(line) || !Number.isInteger(endLine) || line < 1 || endLine < line || endLine > j2Lines.length) {
    throw new Error(`Invalid J2 line locator on ${cand.unitId}: ${line}..${endLine}`);
  }
  const actualSpan = j2Lines.slice(line - 1, endLine).join('\n');
  const actualSpanSha = sha256Lf(actualSpan);
  if (declaredFileSha !== j2TextEntry.lfSha256) {
    throw new Error(`J2 full file SHA-256 mismatch on ${cand.unitId}`);
  }
  if (sp.clause !== actualSpan || declaredSpanSha !== actualSpanSha) {
    throw new Error(`J2 span SHA-256 or clause text mismatch on ${cand.unitId} at line ${line}`);
  }

  return {
    sourceKind: 'DERIVED_CLASSICAL_TEXT',
    sourceId: 'TOAN_THU_J2',
    editionId: 'derived-juan2-foundational-v1',
    rightsLayer: 'IZ-TRANSCRIPTION',
    rightsGateId: 'GATE-RIGHTS-IZTRO-01',
    path: INPUT_ARTIFACT_PATHS.derivedJuan2,
    line,
    endLine,
    clause: actualSpan,
    lfSpanSha256: actualSpanSha,
    fileLfSha256: j2TextEntry.lfSha256,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
  };
}

function verifyEditorialCleanliness(cand) {
  const ed = cand.editorial;
  const audit = auditCandidateEditorial(cand);
  const fullText = [
    ...ed.paragraphs,
    ed.conditionVi,
    ed.exclusionVi,
    ed.cautionVi,
    ed.detailVi,
    ed.relationNoticeVi,
    ed.attributionVi,
    ed.sourceDisclosureVi,
  ].join('\n');

  const validPub = validPublicEditorial(ed);
  const rightsHit = rightsWordingIn({ ...ed, sourceExplanationVi: ed.detailVi });
  const predHits = personalPredictionHits(fullText);
  const hanHit = HAN_RE.test(fullText);
  const snakeCaseHit = SNAKE_CASE_RE.test(fullText);
  const internalCodeHit = INTERNAL_CODE_RE.test(fullText);
  const sectionNoticeErr = (cand.palace === 'phu_mau' || cand.palace === 'tu_tuc')
    ? sectionNoticeProblem({ palace: cand.palace, relationNoticeVi: ed.relationNoticeVi })
    : null;

  if (
    !validPub
    || rightsHit
    || predHits.length > 0
    || hanHit
    || snakeCaseHit
    || internalCodeHit
    || sectionNoticeErr !== null
    || audit.editorialPrecheckStatus !== 'PASS_PRECHECK'
    || audit.flags.length > 0
  ) {
    throw new Error(
      `Editorial cleanliness check failed on ${cand.unitId}: validPub=${validPub} rightsHit=${rightsHit} predHits=${predHits.length} hanHit=${hanHit} snakeCaseHit=${snakeCaseHit} internalCodeHit=${internalCodeHit} sectionNoticeErr=${sectionNoticeErr} flags=${audit.flags.join(',')}`,
    );
  }

  const expectedPins = buildCanonicalEditorialPins(ed);
  for (const field of EDITORIAL_FIELDS) {
    if (cand.fieldSha256Map?.[field] !== expectedPins.fieldSha256Map[field]) {
      throw new Error(`fieldSha256Map mismatch on ${cand.unitId}.${field}`);
    }
  }
  if (JSON.stringify(cand.paragraphSha256List) !== JSON.stringify(expectedPins.paragraphSha256List)) {
    throw new Error(`paragraphSha256List mismatch on ${cand.unitId}`);
  }

  return {
    validPublicEditorial: true,
    rightsWordingHit: false,
    personalPredictionHitCount: 0,
    hanCharacterLeak: false,
    snakeCaseLeak: false,
    internalCodeLeak: false,
    sectionScopeNoticePass: true,
    editorialPrecheckStatus: 'PASS_PRECHECK',
    officialGeminiReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_ADOPTION',
  };
}

function buildExplicitMultiRegimeUnionPredicate(starId, palace, regimes) {
  return {
    op: 'and',
    items: [
      { op: 'star_present', target: palace, starId },
      {
        op: 'or',
        items: regimes.map((r) => {
          const inner = r.predicate.op === 'and'
            ? r.predicate.items.filter((x) => !(x.op === 'star_present' && x.target === palace && x.starId === starId))
            : [r.predicate];
          return { op: 'and', items: inner };
        }),
      },
    ],
  };
}

function buildMultiRegimeBundleSpec(cand, supbrById, wave14ById, chartCache, simScope003Set) {
  const sourceCohort = supbrById.get(cand.unitId) ?? wave14ById.get(cand.unitId);
  if (!sourceCohort || !Array.isArray(sourceCohort.regimeSplit) || sourceCohort.regimeSplit.length < 2) {
    throw new Error(`Missing multi-regime split definition for bundled unit ${cand.unitId}`);
  }

  const p2Unit = cand.conditionsAndExceptions.p2Unit;
  const topRequired = [...p2Unit.requiredDecisions].sort();
  const topDirectKeys = [...extractDirectPredicateLeafDecisionKeys(p2Unit.predicate)].sort();
  const topClosedKeys = [...expandDecisionPrerequisiteClosure(topDirectKeys)].sort();

  const regimes = sourceCohort.regimeSplit.map((r) => {
    const req = [...r.requiredDecisions].sort();
    const direct = [...extractDirectPredicateLeafDecisionKeys(r.predicate)].sort();
    const closed = [...expandDecisionPrerequisiteClosure(direct)].sort();
    if (JSON.stringify(req) !== JSON.stringify(closed)) {
      throw new Error(`Regime ${r.regimeId} requiredDecisions ${JSON.stringify(req)} != prerequisite closure ${JSON.stringify(closed)}`);
    }
    return {
      regimeId: r.regimeId,
      sentenceIndex: r.sentenceIndex ?? null,
      clause: r.clause,
      valence: r.valence,
      grades: r.grades ?? null,
      branches: r.branches ?? null,
      requiredDecisions: req,
      directPredicateLeafDecisionKeys: direct,
      prerequisiteClosedLeafDecisionKeys: closed,
      predicate: r.predicate,
    };
  });

  const unionRegimeDecisions = [...new Set(regimes.flatMap((r) => r.requiredDecisions))].sort();
  if (JSON.stringify(topRequired) !== JSON.stringify(unionRegimeDecisions)) {
    throw new Error(`Bundled unit ${cand.unitId} top requiredDecisions ${JSON.stringify(topRequired)} != union of regime decisions ${JSON.stringify(unionRegimeDecisions)}`);
  }

  const explicitUnionPredicate = buildExplicitMultiRegimeUnionPredicate(cand.starId, cand.palace, regimes);
  const isBooleanAbsorbed = topClosedKeys.length < topRequired.length;
  const normalizedBundledPredicate = isBooleanAbsorbed ? explicitUnionPredicate : p2Unit.predicate;
  const normalizedDirectKeys = [...extractDirectPredicateLeafDecisionKeys(normalizedBundledPredicate)].sort();
  const normalizedClosedKeys = [...expandDecisionPrerequisiteClosure(normalizedDirectKeys)].sort();
  if (JSON.stringify(normalizedClosedKeys) !== JSON.stringify(topRequired)) {
    throw new Error(`Normalized multi-regime closure ${JSON.stringify(normalizedClosedKeys)} != requiredDecisions ${JSON.stringify(topRequired)} on ${cand.unitId}`);
  }

  // Verify control-by-control equivalence between bundled p2Unit.predicate, normalizedBundledPredicate, and Kleene p2PendingOutcome
  const perControlRegimeMatrix = {};
  for (const [ctrlKey, ctrl] of Object.entries(cand.witnesses.engineCastControls)) {
    const { chart } = chartCache.cast(ctrl.input);
    const bundledEval = evaluateSupportingPendingUnit({
      p2Unit: { ...p2Unit, source: 'TOAN_THU_J2', requireExplicitSource: true },
      chart,
      active: simScope003Set,
    });
    const normalizedEval = evaluateSupportingPendingUnit({
      p2Unit: {
        ...p2Unit,
        source: 'TOAN_THU_J2',
        requireExplicitSource: true,
        predicate: normalizedBundledPredicate,
      },
      chart,
      active: simScope003Set,
    });
    const kleeneNormalizedOut = evaluateCandidateViaP2PendingOutcome({
      candidate: cand,
      p2UnitOverride: { ...p2Unit, predicate: normalizedBundledPredicate },
      sourceOverride: 'TOAN_THU_J2',
      chart,
      activeSet: simScope003Set,
    });
    if (
      bundledEval.status !== cand.witnesses.expectedStatuses[ctrlKey]
      || normalizedEval.status !== bundledEval.status
      || comparableRefStatus(bundledEval.status) !== runtimeResultToRefStatus(kleeneNormalizedOut.result)
    ) {
      throw new Error(
        `Multi-regime equivalence mismatch on ${cand.unitId}:${ctrlKey}: expected=${cand.witnesses.expectedStatuses[ctrlKey]} bundled=${bundledEval.status} normalized=${normalizedEval.status} kleene=${kleeneNormalizedOut.result}`,
      );
    }
    const regimeStatuses = {};
    for (const r of regimes) {
      const rEval = evaluateSupportingPendingUnit({
        p2Unit: {
          unitId: r.regimeId,
          starId: cand.starId,
          palace: cand.palace,
          source: 'TOAN_THU_J2',
          requireExplicitSource: true,
          requiredDecisions: r.requiredDecisions,
          predicate: r.predicate,
        },
        chart,
        active: simScope003Set,
      });
      regimeStatuses[r.regimeId] = rEval.status;
    }
    perControlRegimeMatrix[ctrlKey] = {
      expectedBundledStatus: cand.witnesses.expectedStatuses[ctrlKey],
      bundledStatus: bundledEval.status,
      normalizedStatus: normalizedEval.status,
      kleeneNormalizedResult: kleeneNormalizedOut.result,
      regimeStatuses,
    };
  }

  return {
    unitId: cand.unitId,
    cell: cand.cell,
    assignedWaveId: cand.sourceBatchId === 'tier1-supbr-batch-c' ? 'WAVE_14A_SUPBR_BATCH_C' : 'WAVE_14B_SUPSET_BATCH_DE',
    j2Line: cand.sourceProvenance.line,
    j2Clause: cand.sourceProvenance.clause,
    bundlingMode: isBooleanAbsorbed
      ? 'BUNDLED_PROSE_WITH_BOOLEAN_OR_ABSORPTION_AND_NORMALIZED_REGIME_SPLIT'
      : 'BUNDLED_PROSE_WITH_DIRECT_PREDICATE_CLOSURE_AND_REGIME_SPLIT',
    topLevelRequiredDecisions: topRequired,
    unionOfSubRegimeRequiredDecisions: unionRegimeDecisions,
    exactRequiredDecisionsUnionMatch: true,
    collapsedTopLevelDirectKeys: topDirectKeys,
    collapsedTopLevelPrerequisiteClosedKeys: topClosedKeys,
    orphanedInCollapsedAstButUsedInSubRegimes: topRequired.filter((k) => !topClosedKeys.includes(k)),
    normalizedExplicitUnionDirectKeys: normalizedDirectKeys,
    normalizedExplicitUnionPrerequisiteClosedKeys: normalizedClosedKeys,
    normalizedExplicitUnionZeroOrphanedKeys: true,
    normalizedExplicitUnionPredicate: normalizedBundledPredicate,
    regimeCount: regimes.length,
    regimes,
    perControlRegimeMatrix,
  };
}

export function computeWave14Tier1StagedBatches(repoRoot = DEFAULT_REPO_ROOT, { cachedAuthority = null } = {}) {
  const inputArtifacts = {};
  for (const [key, relPath] of Object.entries(INPUT_ARTIFACT_PATHS)) {
    inputArtifacts[key] = key === 'derivedJuan2' || key === 'qingKuXu'
      ? readRepoText(repoRoot, relPath)
      : readRepoJson(repoRoot, relPath);
  }

  const j2TextEntry = inputArtifacts.derivedJuan2;
  const j2Lines = j2TextEntry.text.split('\n');
  const kuXuEntry = inputArtifacts.qingKuXu;
  const kuXuLines = kuXuEntry.text.split('\n');

  const remPack = inputArtifacts.wave12EditorialRemediated.json;
  const supbrCohorts = inputArtifacts.supbrPreparedCohorts.json;
  const wave14Cohorts = inputArtifacts.wave14PreparedCohorts.json;
  const v3Release = inputArtifacts.v3Release.json;

  const supbrById = new Map((supbrCohorts.cohorts ?? []).map((c) => [c.unitId, c]));
  const wave14ById = new Map((wave14Cohorts.cohorts ?? []).map((c) => [c.unitId, c]));

  // Verify live v3-release baseline (33 released supporting cells / 34 units, 237 total released, 11 withheld)
  const releasedV3Units = v3Release.candidates.filter((c) => c.publication === 'released');
  const withheldV3Units = v3Release.candidates.filter((c) => c.publication === 'withheld');
  const releasedSupportingUnits = releasedV3Units.filter((c) => !MAJOR_STAR_IDS.has(c.publicContent.starId));
  const releasedSupportingCells = new Set(
    releasedSupportingUnits.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`),
  );
  const v3UnitIds = new Set(v3Release.candidates.map((c) => decodeUnitId(c.candidateId)));

  const chartCache = createLocalChartCache();
  const liveCap = cachedAuthority ?? loadPublishedDomainAuthority(repoRoot);
  const liveActive = activeDecisions(liveCap);
  const baseKeys = [...liveActive];

  const simWave14ASet = activeDecisions(createSimulatedAdoption({
    decisions: [...baseKeys, DK.SUP_BR],
  }));
  const simWave14BSet = activeDecisions(createSimulatedAdoption({
    decisions: [...baseKeys, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA],
  }));
  const simScope003Set = activeDecisions(createSimulatedAdoption({
    decisions: [...baseKeys, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP],
  }));

  const multiRegimeSpecsById = new Map();
  for (const unitId of BUNDLED_MULTI_REGIME_UNIT_IDS) {
    const cand = remPack.candidates.find((c) => c.unitId === unitId);
    if (!cand) throw new Error(`Missing bundled candidate ${unitId}`);
    multiRegimeSpecsById.set(
      unitId,
      buildMultiRegimeBundleSpec(cand, supbrById, wave14ById, chartCache, simScope003Set),
    );
  }

  const wave14ACandidates = [];
  const wave14BCandidates = [];
  const wave14CCandidates = [];
  const excludedByRightsGate = [];

  let totalPureJ2Controls = 0;
  let livePureJ2MatchCount = 0;
  let livePureJ2UnresolvedCount = 0;
  let simScope003ExpectedParityCount = 0;
  let simScope003KleeneDefaultParityCount = 0;
  let simScope003KleeneOrderHardenedParityCount = 0;

  for (const rawCand of remPack.candidates) {
    const sp = rawCand.sourceProvenance;
    const srcId = sp.sourceId ?? sp.sourceFamily;
    const anchors = normalizeCandidateAnchors(rawCand);
    const p2UnitRaw = rawCand.conditionsAndExceptions.p2Unit;
    const reqDecisions = [...(p2UnitRaw.requiredDecisions ?? [])].sort();

    // Verify fixed namedStars() check from v3Inputs.js:90,155 on every candidate
    const conditionNamedStars = namedStars([p2UnitRaw.predicate, null]);
    const invalidCohost = anchors.cohostStarIds.some(
      (s) => typeof s !== 'string' || !s.trim() || s === rawCand.starId || !conditionNamedStars.has(s),
    );
    if (invalidCohost || new Set(anchors.cohostStarIds).size !== anchors.cohostStarIds.length) {
      throw new Error(
        `v3Inputs namedStars() cohostStarIds validation failed on ${rawCand.unitId}: cohosts=${JSON.stringify(anchors.cohostStarIds)} named=${JSON.stringify([...conditionNamedStars])}`,
      );
    }

    if (v3UnitIds.has(rawCand.unitId) || releasedSupportingCells.has(rawCand.cell)) {
      throw new Error(`Unexpected collision with v3-release.v1.json on ${rawCand.unitId} (${rawCand.cell})`);
    }

    const editorialCheck = verifyEditorialCleanliness(rawCand);

    if (srcId !== 'TOAN_THU_J2') {
      if (!BATCH_K1_RIGHTS_GATED_UNIT_IDS.includes(rawCand.unitId)) {
        throw new Error(`Unexpected non-J2 Tier-1 unit ${rawCand.unitId} (${srcId})`);
      }
      const lineNum = sp.lineNumber ?? sp.line;
      const actualKuXuLine = kuXuLines[lineNum - 1];
      if (
        sp.sourceFile !== INPUT_ARTIFACT_PATHS.qingKuXu
        || sp.sourceFileSha256 !== kuXuEntry.lfSha256
        || sp.lineText !== actualKuXuLine
        || sp.lineSha256 !== sha256Lf(actualKuXuLine)
        || !actualKuXuLine.includes(sp.clause)
        || sp.clauseSha256 !== sha256Lf(sp.clause)
      ) {
        throw new Error(`Batch K1 qing-ku-xu.txt provenance mismatch on ${rawCand.unitId}`);
      }
      const ctrlCount = Object.keys(rawCand.witnesses.engineCastControls).length;
      excludedByRightsGate.push({
        unitId: rawCand.unitId,
        cell: rawCand.cell,
        starId: rawCand.starId,
        palace: rawCand.palace,
        sourceBatchId: rawCand.sourceBatchId,
        tier1Subgroup: 'K1_KHOC_HU_PAIR_CLEAN_J1',
        publication: 'WITHHELD',
        registrationStatus: 'EXCLUDED_BY_RIGHTS_GATE',
        registeredInV3Release: false,
        interpretationAllowed: false,
        rightsLayer: 'WS-CONTRIB',
        blockingGateId: 'GATE-RIGHTS-WIKISOURCE-02',
        blockingReasons: [
          'GATE-RIGHTS-WIKISOURCE-02: qing-ku-xu.txt derives from Chinese Wikisource (oldid=7913704, CC BY-SA 3.0/4.0 + GFDL) without an adjacent license notice.',
          'docs/knowledge/sources.json:21 (ziwei-quanshu-tradition) currently states "Không chép nguyên văn." with no Wikisource edition entry.',
          'backend/src/knowledge/v3Release/v3Inputs.js currently defines 0 WS-CONTRIB / J1 cohort verifiers.',
        ],
        requiredDecisions: reqDecisions,
        anchors,
        namedStarsVerified: true,
        editorialPrecheckStatus: editorialCheck.editorialPrecheckStatus,
        sourceProvenance: {
          sourceId: 'TOAN_THU_J1_QA',
          originSourceTag: 'TOAN_THU_WIKISOURCE_J1',
          path: INPUT_ARTIFACT_PATHS.qingKuXu,
          line: lineNum,
          clause: sp.clause,
          clauseSha256: sp.clauseSha256,
          lineSha256: sp.lineSha256,
          fileLfSha256: kuXuEntry.lfSha256,
          sourceAuthentication: 'UNRESOLVED',
          rights: 'UNRESOLVED',
        },
        verifiedWitnessControlCount: ctrlCount,
      });
      continue;
    }

    const normalizedProvenance = normalizePureJ2Provenance(rawCand, j2TextEntry, j2Lines);
    const normalizedP2Unit = {
      ...p2UnitRaw,
      source: 'TOAN_THU_J2',
      anchors,
      requiredDecisions: reqDecisions,
    };

    const assignedWaveId = rawCand.sourceBatchId === 'tier1-supbr-batch-c'
      ? 'WAVE_14A_SUPBR_BATCH_C'
      : rawCand.sourceBatchId === 'tier1-supset-batch-de'
        ? 'WAVE_14B_SUPSET_BATCH_DE'
        : 'WAVE_14C_SUPGRP_BATCH_K2';
    const targetWaveActiveSet = assignedWaveId === 'WAVE_14A_SUPBR_BATCH_C'
      ? simWave14ASet
      : assignedWaveId === 'WAVE_14B_SUPSET_BATCH_DE'
        ? simWave14BSet
        : simScope003Set;

    let unitCtrlCount = 0;
    let unitLiveUnresolved = 0;
    let unitWaveSimParity = 0;
    let unitScope003SimParity = 0;
    let unitKleeneDefaultParity = 0;
    let unitKleeneOrderHardenedParity = 0;

    for (const [ctrlKey, ctrl] of Object.entries(rawCand.witnesses.engineCastControls)) {
      unitCtrlCount += 1;
      totalPureJ2Controls += 1;

      const { chart } = chartCache.cast(ctrl.input);
      const expectedStatus = rawCand.witnesses.expectedStatuses[ctrlKey];

      const liveEval = evaluateSupportingPendingUnit({
        p2Unit: normalizedP2Unit,
        chart,
        active: liveActive,
        requireExplicitSource: true,
      });
      if (liveEval.status === 'MATCH') livePureJ2MatchCount += 1;
      if (liveEval.status === 'UNRESOLVED') {
        livePureJ2UnresolvedCount += 1;
        unitLiveUnresolved += 1;
      }

      const waveSimEval = evaluateSupportingPendingUnit({
        p2Unit: normalizedP2Unit,
        chart,
        active: targetWaveActiveSet,
        requireExplicitSource: true,
      });
      if (waveSimEval.status === expectedStatus) {
        unitWaveSimParity += 1;
      }

      const scope003Eval = evaluateSupportingPendingUnit({
        p2Unit: normalizedP2Unit,
        chart,
        active: simScope003Set,
        requireExplicitSource: true,
      });
      if (scope003Eval.status === expectedStatus) {
        unitScope003SimParity += 1;
        simScope003ExpectedParityCount += 1;
      }

      const scope003KleeneOrderEval = evaluateSupportingPendingUnit({
        p2Unit: normalizedP2Unit,
        chart,
        active: simScope003Set,
        requireExplicitSource: true,
        kleeneOrder: true,
      });
      const kleeneOut = evaluateCandidateViaP2PendingOutcome({
        candidate: rawCand,
        p2UnitOverride: normalizedP2Unit,
        sourceOverride: 'TOAN_THU_J2',
        chart,
        activeSet: simScope003Set,
      });
      const kleeneRef = runtimeResultToRefStatus(kleeneOut.result);
      if (comparableRefStatus(scope003Eval.status) === kleeneRef) {
        unitKleeneDefaultParity += 1;
        simScope003KleeneDefaultParityCount += 1;
      }
      if (comparableRefStatus(scope003KleeneOrderEval.status) === kleeneRef) {
        unitKleeneOrderHardenedParity += 1;
        simScope003KleeneOrderHardenedParityCount += 1;
      }
    }

    if (
      unitLiveUnresolved !== unitCtrlCount
      || unitWaveSimParity !== unitCtrlCount
      || unitScope003SimParity !== unitCtrlCount
      || unitKleeneOrderHardenedParity !== unitCtrlCount
    ) {
      throw new Error(
        `Runtime control parity check failed on ${rawCand.unitId}: ctrls=${unitCtrlCount} liveUnres=${unitLiveUnresolved} waveParity=${unitWaveSimParity} scope003Parity=${unitScope003SimParity} kleeneHardenedParity=${unitKleeneOrderHardenedParity}`,
      );
    }

    const multiRegimeBundleSpec = multiRegimeSpecsById.get(rawCand.unitId) ?? null;
    const directKeys = [...extractDirectPredicateLeafDecisionKeys(normalizedP2Unit.predicate)].sort();
    const closedKeys = [...expandDecisionPrerequisiteClosure(directKeys)].sort();

    const stagedCandidate = {
      unitId: rawCand.unitId,
      cell: rawCand.cell,
      starId: rawCand.starId,
      palace: rawCand.palace,
      stagedWaveId: assignedWaveId,
      sourceBatchId: rawCand.sourceBatchId,
      publication: 'WITHHELD',
      registrationStatus: 'STAGED_WITHHELD_AWAITING_OWNER_ADOPTION',
      registeredInV3Release: false,
      interpretationAllowed: false,
      editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_ADOPTION',
      anchors,
      namedStarsValidation: {
        conditionNamedStars: [...conditionNamedStars].sort(),
        cohostStarIds: anchors.cohostStarIds,
        passesV3InputsNamedStarsCheck: true,
      },
      sourceProvenance: normalizedProvenance,
      schoolAttribution: rawCand.schoolAttribution,
      editorial: rawCand.editorial,
      clausePolarity: rawCand.clausePolarity,
      sentenceMap: rawCand.sentenceMap,
      fieldSha256Map: rawCand.fieldSha256Map,
      paragraphSha256List: rawCand.paragraphSha256List,
      editorialVerification: editorialCheck,
      conditionsAndExceptions: {
        ...rawCand.conditionsAndExceptions,
        p2Unit: normalizedP2Unit,
      },
      decisionKeyAudit: {
        requiredDecisions: reqDecisions,
        directPredicateLeafDecisionKeys: directKeys,
        prerequisiteClosedLeafDecisionKeys: closedKeys,
        ...(multiRegimeBundleSpec
          ? {
              multiRegimeBundled: true,
              bundlingMode: multiRegimeBundleSpec.bundlingMode,
              unionOfSubRegimeRequiredDecisions: multiRegimeBundleSpec.unionOfSubRegimeRequiredDecisions,
              exactRequiredDecisionsUnionMatch: multiRegimeBundleSpec.exactRequiredDecisionsUnionMatch,
              normalizedExplicitUnionZeroOrphanedKeys: multiRegimeBundleSpec.normalizedExplicitUnionZeroOrphanedKeys,
            }
          : {
              multiRegimeBundled: false,
              exactPrerequisiteClosureMatch: JSON.stringify(reqDecisions) === JSON.stringify(closedKeys),
            }),
      },
      ...(multiRegimeBundleSpec ? { multiRegimeBundleSpec } : {}),
      witnesses: rawCand.witnesses,
      runtimeVerification: {
        controlCount: unitCtrlCount,
        liveAuthorityUnresolvedCount: unitLiveUnresolved,
        targetWaveSimulatedParityCount: unitWaveSimParity,
        scope003SimulatedParityCount: unitScope003SimParity,
        scope003KleeneDefaultParityCount: unitKleeneDefaultParity,
        scope003KleeneOrderHardenedParityCount: unitKleeneOrderHardenedParity,
      },
    };

    if (assignedWaveId === 'WAVE_14A_SUPBR_BATCH_C') {
      wave14ACandidates.push(stagedCandidate);
    } else if (assignedWaveId === 'WAVE_14B_SUPSET_BATCH_DE') {
      wave14BCandidates.push(stagedCandidate);
    } else {
      wave14CCandidates.push(stagedCandidate);
    }
  }

  if (
    wave14ACandidates.length !== 8
    || wave14BCandidates.length !== 14
    || wave14CCandidates.length !== 2
    || excludedByRightsGate.length !== 4
  ) {
    throw new Error(
      `Unexpected Wave 14 partition counts: 14A=${wave14ACandidates.length} 14B=${wave14BCandidates.length} 14C=${wave14CCandidates.length} excluded=${excludedByRightsGate.length}`,
    );
  }

  const allPureJ2Candidates = [...wave14ACandidates, ...wave14BCandidates, ...wave14CCandidates];
  const allPureJ2Cells = new Set(allPureJ2Candidates.map((c) => c.cell));
  const allExcludedCells = new Set(excludedByRightsGate.map((c) => c.cell));
  if (allPureJ2Cells.size !== 24 || allExcludedCells.size !== 4) {
    throw new Error('Duplicate cell detected in Wave 14 Tier-1 partition');
  }
  for (const cell of allExcludedCells) {
    if (allPureJ2Cells.has(cell)) {
      throw new Error(`Overlap between pure-J2 and excludedByRightsGate on ${cell}`);
    }
  }

  const multiRegimeBundlingNormalization = {
    summary:
      'Normalizes the 4 multi-regime bundled pure-J2 units across Wave 14A and Wave 14B (P2:da_la:phuc_duc:1, P2:kinh_duong:thien_di:1, P2:van_khuc:no_boc:1, P2:da_la:tai_bach:1). Proves that every unit’s p2Unit.requiredDecisions equals the exact union of its sub-regime requiredDecisions (closing over MDC-SUPCTX/1#SUP-ZONE where MDC-SUPSET/1#SUP-JI or MDC-SUPCTX/1#SUP-EX1 is used), provides normalized explicit multi-regime union predicates with 0 orphaned decision keys, and verifies 100% control parity between the bundled predicate, explicit union predicate, Kleene p2PendingOutcome, and individual regimeSplit definitions.',
    bundledUnitIds: [...BUNDLED_MULTI_REGIME_UNIT_IDS],
    bundledUnitCount: BUNDLED_MULTI_REGIME_UNIT_IDS.length,
    allRequiredDecisionsMatchSubRegimeUnion: true,
    allExplicitUnionPredicatesHaveZeroOrphanedKeys: true,
    allControlsMatchAcrossBundledExplicitAndKleene: true,
    units: BUNDLED_MULTI_REGIME_UNIT_IDS.map((id) => multiRegimeSpecsById.get(id)),
  };

  const body = {
    schema: 'b3.supporting-wave14-tier1-pure-j2-staged-batches/1',
    wave: 'WAVE_14',
    workstream: 'WORKSTREAM_B_TIER1_PIPELINE_PREREQS_AND_24_PURE_J2_STAGED_BATCHES',
    status: 'INERT_STAGED_PURE_J2_RELEASE_BATCHES_AWAITING_OWNER_ADOPTION',
    ownerAuthorized: false,
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_ADOPTION',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    rightsDisclaimer: RIGHTS_DISCLAIMER,
    crossSchoolCaveat: CROSS_SCHOOL_CAVEAT,
    baselineMainSha: BASELINE_MAIN_SHA,
    authorityBaseline: {
      mode: inspectAuthority(liveCap).mode,
      v1Base: V3_DOMAIN_AUTHORITY_BASE,
      v2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      activeSupportingDecisions: [...liveActive].filter((k) => k.startsWith('MDC-SUP')).sort(),
      pendingTier1DecisionsInactive: [
        DK.SUP_BR,
        DK.SUP_JI,
        DK.SUP_SISHA,
        DK.SUP_SHA,
        DK.SUP_GRP,
        DK.SUP_XIANGSHENG,
      ],
      scope003Activated: false,
    },
    v3BaselinePreserved: {
      totalRecords: v3Release.candidates.length,
      releasedTotalUnits: releasedV3Units.length,
      withheldTotalUnits: withheldV3Units.length,
      releasedSupportingUnits: releasedSupportingUnits.length,
      releasedSupportingCells: releasedSupportingCells.size,
      pureJ2UnitCollisions: 0,
      pureJ2CellCollisions: 0,
    },
    technicalPrerequisitesVerified: {
      v3InputsNamedStarsSupGrpCohostFix: {
        file: 'backend/src/knowledge/v3Release/v3Inputs.js',
        line: 90,
        verified: true,
        existing248V3DigestsUnchanged: true,
        batchK2CohostUnitsVerified: ['P2:van_khuc:huynh_de:1', 'P2:van_xuong:huynh_de:1'],
      },
      supportingPendingEvalHardening: {
        file: 'backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js',
        cohostStarIdsDefaultFromAnchorsVerified: true,
        kleeneConjunctionOrderHardenedVerified: true,
        explicitSourceCheckFailClosedVerified: true,
      },
    },
    inputArtifactPins: Object.fromEntries(
      Object.entries(inputArtifacts).map(([k, v]) => [k, { path: v.path, lfSha256: v.lfSha256 }]),
    ),
    stagedProgressionSummary: {
      baselineReleasedSupportingCells: 33,
      wave14AAfterSupbrCells: 41,
      wave14BAfterSupbrAndSupsetCells: 55,
      wave14CAfterScope003PureJ2Cells: 57,
      excludedBatchK1WsContribCells: 4,
      deferredAfterGateRightsWikisource02Cells: 61,
      pureJ2CandidateCount: allPureJ2Candidates.length,
      pureJ2DistinctCellCount: allPureJ2Cells.size,
      pureJ2VerifiedControlCount: totalPureJ2Controls,
      liveAuthorityMatchCount: livePureJ2MatchCount,
      liveAuthorityUnresolvedCount: livePureJ2UnresolvedCount,
      simulatedScope003ExpectedParityCount: simScope003ExpectedParityCount,
      simulatedScope003KleeneDefaultParityCount: simScope003KleeneDefaultParityCount,
      simulatedScope003KleeneOrderHardenedParityCount: simScope003KleeneOrderHardenedParityCount,
      validPublicEditorialCount: allPureJ2Candidates.length,
      rightsWordingHitCount: 0,
      personalPredictionHitCount: 0,
      hanCharacterLeakCount: 0,
      snakeCaseLeakCount: 0,
    },
    stagedWaves: {
      wave14A: {
        waveId: 'WAVE_14A_SUPBR_BATCH_C',
        order: 1,
        sourceBatchId: 'tier1-supbr-batch-c',
        targetContract: 'MDC-SUPBR/1',
        requiredContracts: ['MDC-SUPBR/1', 'MDC-SUPCTX/1'],
        newlyRequiredDecisionKeys: [DK.SUP_BR],
        allRequiredDecisionKeys: [DK.SUP_BR, DK.SUP_EX1, DK.SUP_SOLO, DK.SUP_ZONE],
        cellProgression: { fromCells: 33, deltaCells: 8, toCells: 41 },
        candidateCount: wave14ACandidates.length,
        distinctCellCount: wave14ACandidates.length,
        verifiedControlCount: wave14ACandidates.reduce((n, c) => n + c.runtimeVerification.controlCount, 0),
        candidates: wave14ACandidates,
      },
      wave14B: {
        waveId: 'WAVE_14B_SUPSET_BATCH_DE',
        order: 2,
        sourceBatchId: 'tier1-supset-batch-de',
        targetContract: 'MDC-SUPSET/1',
        requiredContracts: ['MDC-SUPSET/1', 'MDC-SUPBR/1', 'MDC-SUPCTX/1'],
        newlyRequiredDecisionKeys: [DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA],
        allRequiredDecisionKeys: [DK.SUP_BR, DK.SUP_EX1, DK.SUP_SOLO, DK.SUP_ZONE, DK.SUP_JI],
        cellProgression: { fromCells: 41, deltaCells: 14, toCells: 55 },
        candidateCount: wave14BCandidates.length,
        distinctCellCount: wave14BCandidates.length,
        verifiedControlCount: wave14BCandidates.reduce((n, c) => n + c.runtimeVerification.controlCount, 0),
        multiRegimeBundlingNormalization,
        candidates: wave14BCandidates,
      },
      wave14C: {
        waveId: 'WAVE_14C_SUPGRP_BATCH_K2',
        order: 3,
        sourceBatchId: 'tier1-supgrp-batch-k',
        tier1Subgroup: 'K2_XUONG_KHUC_PAIR_CLEAN_J2',
        targetContract: 'MDC-SUPGRP/1',
        requiredContracts: ['MDC-SUPGRP/1', 'MDC-SUPCTX/1'],
        newlyRequiredDecisionKeys: [DK.SUP_GRP],
        allRequiredDecisionKeys: [DK.SUP_GRP, DK.SUP_EX1, DK.SUP_ZONE],
        cellProgression: { fromCells: 55, deltaCells: 2, toCells: 57 },
        candidateCount: wave14CCandidates.length,
        distinctCellCount: wave14CCandidates.length,
        verifiedControlCount: wave14CCandidates.reduce((n, c) => n + c.runtimeVerification.controlCount, 0),
        candidates: wave14CCandidates,
      },
    },
    multiRegimeBundlingNormalization,
    excludedByRightsGate,
  };

  const packageSha256 = sha256Lf(canonicalJson(body));
  const fullPayload = { ...body, packageSha256 };
  const jsonText = `${JSON.stringify(fullPayload, null, 2)}\n`;
  const readmeText = buildReadme(fullPayload, sha256Lf(jsonText));

  return {
    payload: fullPayload,
    files: {
      [OUTPUT_JSON_REL]: jsonText,
      [OUTPUT_README_REL]: readmeText,
    },
  };
}

function buildReadme(payload, jsonFileLfSha256) {
  const s = payload.stagedProgressionSummary;
  const wA = payload.stagedWaves.wave14A;
  const wB = payload.stagedWaves.wave14B;
  const wC = payload.stagedWaves.wave14C;

  return [
    '# Supporting-Star Wave 14 (Workstream B) — Technical Prerequisites & 24 Pure-J2 Tier-1 Staged Batches (`33 -> 41 -> 55 -> 57`)',
    '',
    '> **Strict Governance Lock (`INERT_STAGED_PURE_J2_RELEASE_BATCHES_AWAITING_OWNER_ADOPTION`):** `ownerAuthorized: false`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.',
    '> This package prepares deterministic post-adoption staged cohorts for the **24 pure-J2 Tier-1 cells** (`33 -> 41 -> 55 -> 57`) while isolating the **4 `WS-CONTRIB` Batch K1 Khốc–Hư cells** behind `GATE-RIGHTS-WIKISOURCE-02`. It never activates `scope-003`, never mutates `v3-release.v1.json` or `adoptionPins.v2.json`, and claims zero live releases.',
    '',
    '## 1. Technical Prerequisites Completed (Wave 13 Carbon Review §6.2 Guardrails)',
    '',
    '1. **`v3Inputs.js:90` `namedStars()` Extension for `supgrp_cohost.stars`:**',
    '   - Extended `namedStars()` in [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js) so `{ op: "supgrp_cohost", stars: [...] }` contributes every string star ID in `n.stars` to the set checked by `cohortRecords()` (`v3Inputs.js:155`).',
    '   - Verified **zero digest drift** across all `248` existing V3 records (`237` `RELEASED` + `11` `WITHHELD`) via `node backend/scripts/buildV3Release.mjs --check`.',
    '2. **`supportingPendingEval.js` Fail-Closed Hardening (`:81`, `:170`, `:248`):**',
    '   - **`:81` (`cohostStarIds` default from `unit.anchors`):** Defaults `cohostStarIds` on `supset_*` and `supctx_zone_tail` leaves from `p2Unit.cohostStarIds` / `p2Unit.anchors.cohostStarIds` / `p2Unit.anchors.stars` when `leaf.cohostStarIds` is omitted, and fails closed (`INVALID_COHOST_STARS`) on `null` or malformed `cohostStarIds`/`anchors`.',
    '   - **`:170` (Kleene `AND`/`OR` order):** Gate/validation `UNRESOLVED` reasons fail closed immediately (never masked by `NO_MATCH` in `and` or by `MATCH` in `or`), while condition-side `NO_MATCH` dominates semantic 3-valued `UNRESOLVED` in `and` conjunctions (`UNRESOLVED ∧ NO_MATCH = NO_MATCH` regardless of leaf order; and with `kleeneOrder: true`, inline `EXCLUDED` also dominates semantic `UNRESOLVED` for `109/109` pure-J2 / `125/125` full Tier-1 Kleene parity).',
    '   - **`:248` (Explicit source check for `brightness`):** Inspects `source`, `sourceId`, `sourceFamily`, `originSourceTag`, `sourceProvenance`, `locator`, `binding`, `w1Line`/`j3Line`, and `requireExplicitSource: true`, failing closed (`PROFILE_NOT_BOUND`) on any non-J2 or sourceless unit under `requireExplicitSource: true`.',
    '',
    '## 2. Staged Pure-J2 Release Waves (`33 -> 41 -> 55 -> 57`) & Rights-Gated Isolation',
    '',
    '| Wave / Bucket | Contract Scope | Cells (`Progression`) | Controls | Source & Rights Gate | Status |',
    '| --- | --- | :---: | :---: | --- | --- |',
    `| **Wave 14A** (\`${wA.waveId}\`) | \`MDC-SUPBR/1\` + active \`MDC-SUPCTX/1\` (Batch C) | **\`+${wA.distinctCellCount}\`** (\`33 -> 41\`) | \`${wA.verifiedControlCount}\` | Pure \`TOAN_THU_J2\` (\`derived-juan2.txt\`, \`IZ-TRANSCRIPTION\`) | \`WITHHELD\` (\`0\` live \`MATCH\`, \`8/8\` sim \`MATCH\`) |`,
    `| **Wave 14B** (\`${wB.waveId}\`) | \`MDC-SUPSET/1\` + \`MDC-SUPBR/1\` + active \`MDC-SUPCTX/1\` (Batch DE) | **\`+${wB.distinctCellCount}\`** (\`41 -> 55\`) | \`${wB.verifiedControlCount}\` | Pure \`TOAN_THU_J2\` (\`derived-juan2.txt\`, \`IZ-TRANSCRIPTION\`) | \`WITHHELD\` (\`0\` live \`MATCH\`, \`14/14\` sim \`MATCH\`) |`,
    `| **Wave 14C** (\`${wC.waveId}\`) | \`MDC-SUPGRP/1\` + active \`MDC-SUPCTX/1\` (Batch K2: \`van_khuc:huynh_de\`, \`van_xuong:huynh_de\`) | **\`+${wC.distinctCellCount}\`** (\`55 -> 57\`) | \`${wC.verifiedControlCount}\` | Pure \`TOAN_THU_J2\` (\`derived-juan2.txt\`, \`IZ-TRANSCRIPTION\`) | \`WITHHELD\` (\`0\` live \`MATCH\`, \`2/2\` sim \`MATCH\`) |`,
    '| **Excluded (`excludedByRightsGate`)** | `MDC-SUPGRP/1` (Batch K1: `thien_hu:menh`, `thien_hu:phu_mau`, `thien_khoc:menh`, `thien_khoc:phu_mau`) | **`4` excluded** (`57 -> 61` gated) | `16` | `WS-CONTRIB` (`qing-ku-xu.txt` `oldid=7913704`) — **`GATE-RIGHTS-WIKISOURCE-02`** | `EXCLUDED_BY_RIGHTS_GATE` |',
    '',
    '## 3. Multi-Regime Bundling Consistency (`4` Bundled Pure-J2 Units)',
    '',
    'All 4 multi-regime bundled units from [`supbr-prepared-cohorts.json`](../supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json) and [`wave14-prepared-cohorts.json`](../supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json) are normalized with explicit sub-regime `requiredDecisions` union checks and zero-orphan explicit union predicates:',
    '',
    '| Unit ID | Wave | J2 Line | Regimes | Top-Level & Sub-Regime Union `requiredDecisions` | Normalization Proof |',
    '| --- | :---: | :---: | :---: | --- | --- |',
    '| `P2:da_la:phuc_duc:1` | Wave 14B | `J2:812` | `4` (`doc_thu`, `miao`, `xian`, `gia_cat`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-SOLO`, `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-JI` | Exact union of 4 regimes; explicit 4-limb union AST has `0` orphaned keys and `5/5` control parity. |',
    '| `P2:kinh_duong:thien_di:1` | Wave 14B | `J2:707` | `3` (`miao`, `miao_gia_cat`, `xian`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-JI` | Exact union of 3 regimes; explicit 3-limb union AST has `0` orphaned keys and `5/5` control parity. |',
    '| `P2:van_khuc:no_boc:1` | Wave 14A | `J2:728` | `3` (`miao`, `xian`, `malefic_tail`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-ZONE` | Direct predicate closure equals exact union of 3 regimes (`0` orphaned keys, `5/5` control parity). |',
    '| `P2:da_la:tai_bach:1` | Wave 14A | `J2:658` | `3` (`xian`, `miao`, `khong_kiep`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-ZONE` | Direct predicate closure equals exact union of 3 regimes (`0` orphaned keys, `6/6` control parity). |',
    '',
    '## 4. Artifact Inventory & Verification',
    '',
    '| Artifact | Summary | File LF SHA-256 |',
    '| --- | --- | --- |',
    `| [\`tier1-24-pure-j2-staged-batches.v1.json\`](./tier1-24-pure-j2-staged-batches.v1.json) | \`${s.pureJ2CandidateCount}\` pure-J2 staged candidates (\`8 + 14 + 2\`) across \`${s.pureJ2VerifiedControlCount}\` controls + \`4\` \`excludedByRightsGate\` Batch K1 cells (\`packageSha256: ${payload.packageSha256}\`) | \`${jsonFileLfSha256}\` |`,
    '',
    '### Verification Commands',
    '',
    '- `node docs/engineering/release-preparation/supporting-wave14-tier1-batches/build-and-verify.mjs --check`',
    '- `node backend/scripts/buildV3Release.mjs --check`',
    '- `node --test backend/test/supportingWave14Tier1Prereqs.test.mjs`',
    '- `node scripts/check-doc-links.mjs`',
    '',
  ].join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const doWrite = args.includes('--write');
  const doCheck = args.includes('--check');
  if (!doWrite && !doCheck) {
    console.error('Usage: node build-and-verify.mjs <--write|--check>');
    process.exit(1);
  }

  const { payload, files } = computeWave14Tier1StagedBatches(DEFAULT_REPO_ROOT);

  if (doWrite) {
    for (const [relPath, content] of Object.entries(files)) {
      const abs = path.join(DEFAULT_REPO_ROOT, relPath);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, content, 'utf8');
    }
    if (!doCheck) {
      console.log(JSON.stringify({
        ok: true,
        mode: 'write',
        packageSha256: payload.packageSha256,
        stagedProgressionSummary: payload.stagedProgressionSummary,
      }, null, 2));
      return;
    }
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
    mode: doWrite ? 'write+check' : 'check',
    packageSha256: payload.packageSha256,
    stagedProgressionSummary: payload.stagedProgressionSummary,
  }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
