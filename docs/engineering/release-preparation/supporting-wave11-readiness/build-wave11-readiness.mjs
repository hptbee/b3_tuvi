#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Wave 11 Supporting-Star
 * Tier-1 28-cell readiness audit and Stage 4 (`HW-02`/`HW-06`) strictly INERT preparation.
 *
 * Strictly INERT / FAIL-CLOSED:
 * - Never mutates frozen Wave 5/8/10 or Anti-3 manifests.
 * - Never activates unadopted contracts or fabricates Owner / Gemini approval.
 * - Keeps publication: "WITHHELD", registeredInV3Release: false,
 *   interpretationAllowed: false, sourceAuthentication: "UNRESOLVED", rights: "UNRESOLVED".
 * - Writes LF-only UTF-8 files with canonical self-digests (`packageSha256`).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { activeDecisions, inspectAuthority } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { evaluateSemanticCondition, factsForChart } from '../../../../backend/src/knowledge/semantics/condition.js';
import { chartContextOf, makeLeafContext } from '../../../../backend/src/knowledge/semantics/contextualLeaves.js';
import { p2PendingOutcome } from '../../../../backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { rightsWordingIn, validPublicEditorial } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {
  loadPublishedDomainAuthority,
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { createChartCastCache } from '../../../../scripts/release/preflight-supporting-batches.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(MODULE_DIR, '../../../..');
export const OUT_DIR_REL = 'docs/engineering/release-preparation/supporting-wave11-readiness';

const TIER1_PACKAGE_PATHS = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supbr-batch-c.v1.json',
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supset-batch-de.v1.json',
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supgrp-batch-k.v1.json',
]);

const STAGE4_SOURCES = Object.freeze({
  batchE: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json',
  batchK: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json',
  remediation: 'docs/engineering/release-preparation/supporting-150-expansion-anti3/remaining-110-canonical-witnesses-and-remediation.v1.json',
  j3: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
  w1: 'docs/knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt',
  disposition: 'docs/planning/adoption/pending/W1-J4-CORRECTIONS/NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md',
});

const STAGE4_UNIT_SPECS = Object.freeze([
  {
    unitId: 'P2:thien_ma:phu_the:1',
    manifestKey: 'batchE',
    gateId: 'HW-06',
    subgroup: 'DE3_PLATE_GATED_HW06_J3',
    sourceTag: 'TOAN_THU_J3',
    externalPlates: [
      {
        ref: 'stream-b/naj_w1/v2_f0006.jpg',
        sha256Prefix: '470fa0ebc8bfa336',
        expertVerified: false,
        inGitRepo: false,
      },
    ],
    blockingGates: ['MDC-SUPSET/1#SUP-SHA', 'MDC-SUPSET/1#SUP-SISHA', 'MDC-SUPCTX/1#SUP-ZONE', 'NON_J2_LOCATOR_GATED', 'HW-06'],
  },
  {
    unitId: 'P2:thien_ma:phu_the:2',
    manifestKey: 'batchE',
    gateId: 'HW-06',
    subgroup: 'DE3_PLATE_GATED_HW06_W1',
    sourceTag: 'W1_NAJ',
    externalPlates: [
      {
        ref: 'stream-b/naj_w1/v2_f0006.jpg',
        sha256Prefix: '470fa0ebc8bfa336',
        expertVerified: false,
        inGitRepo: false,
      },
    ],
    blockingGates: ['MDC-SUPSET/1#SUP-JI', 'MDC-SUPCTX/1#SUP-ZONE', 'NON_J2_LOCATOR_GATED', 'HW-06'],
  },
  {
    unitId: 'P2:van_khuc:phuc_duc:1',
    manifestKey: 'batchK',
    gateId: 'HW-02',
    subgroup: 'K3_PLATE_AND_W1_SCOPE_GATED_HW02',
    sourceTag: 'W1_NAJ',
    externalPlates: [
      {
        ref: 'stream-b/naj_w1/v2_f0025.jpg',
        sha256Prefix: '63a473e8936c6ead',
        expertVerified: false,
        inGitRepo: false,
      },
      {
        ref: 'crop_v2_f0025_vankhuc.jpg',
        sha256Prefix: 'da48e04738aa590a',
        expertVerified: false,
        inGitRepo: false,
      },
    ],
    blockingGates: [
      'MDC-SUPBR/1#SUP-BR',
      'MDC-SUPSET/1#SUP-JI',
      'W1_V2_F0025_PRIMARY_RESTORATION',
      'W1_BRIGHTNESS_TABLE_CROSS_CHECK',
      'SUPCTX_W1_RESTORATION_SCOPE',
      'HW-02',
    ],
  },
]);

const RIGHTS_BY_SOURCE_ID = Object.freeze({
  TOAN_THU_J2: { rightsEntryId: 'IZ-TRANSCRIPTION', summary: 'iztro MIT vs ©2025 transcription notice conflict unresolved' },
  TOAN_THU_J1_QA: { rightsEntryId: 'WS-CONTRIB', summary: 'Wikisource CC BY-SA 4.0 / GFDL notice & share-alike scope unresolved' },
  TOAN_THU_WIKISOURCE_J1: { rightsEntryId: 'WS-CONTRIB', summary: 'Wikisource CC BY-SA 4.0 / GFDL notice & share-alike scope unresolved' },
  TOAN_THU_J3: { rightsEntryId: 'IZ-TRANSCRIPTION', summary: 'iztro J3 transcription notice unresolved' },
  W1_NAJ: { rightsEntryId: 'NAJ-IMAGES', summary: 'NAJ W1 Ming print plate/transcription rights & attribution unresolved' },
});

function resolveProvenanceSourceId(sp) {
  return sp.sourceId ?? sp.sourceFamily ?? sp.originSourceTag;
}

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

const STAR_VI_NAMES = Object.freeze({
  van_khuc: 'Văn Khúc',
  van_xuong: 'Văn Xương',
});

const RIGHTS_DISCLAIMER = 'Source authentication and edition rights remain UNRESOLVED pending separate release governance; this package prepares verified metadata and witnesses without clearing rights or authenticating sources.';
const CROSS_SCHOOL_CAVEAT = 'Classical attributions (Tử Vi Đẩu Số Toàn Thư Q2/Q1 Q&A/NAJ W1) preserve school disagreements and explicit uncertain leaves; generic Vietnamese school assumptions are never blended in.';

const lf = (s) => s.replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function readRepoText(repoRoot, relPath) {
  const text = lf(fs.readFileSync(path.join(repoRoot, relPath), 'utf8'));
  return { relPath, text, sha256: sha256Lf(text) };
}

function readRepoJson(repoRoot, relPath) {
  const { text, sha256 } = readRepoText(repoRoot, relPath);
  return { relPath, text, sha256, json: JSON.parse(text) };
}

function finalizeSelfDigested(payload) {
  const packageSha256 = sha256Lf(canonicalJson(payload));
  return `${JSON.stringify({ ...payload, packageSha256 }, null, 2)}\n`;
}

function cleanStage4DraftCautionVi(text) {
  return text
    .replaceAll('là quy ước đề xuất của ứng dụng', 'được áp dụng theo phạm vi quy ước sao phụ đã ghi nhận')
    .replaceAll('là quy ước đề xuất', 'được áp dụng theo phạm vi quy ước sao phụ đã ghi nhận');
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

function extractPredicateLeafDecisionKeys(node, out = new Set()) {
  if (!node || typeof node !== 'object') return out;
  if (node.op === 'brightness') out.add(DK.SUP_BR);
  else if (node.op === 'supset_ji') out.add(DK.SUP_JI);
  else if (node.op === 'supset_sha') {
    out.add(DK.SUP_SHA);
    out.add(DK.SUP_SISHA);
  } else if (node.op === 'supgrp_cohost') out.add(DK.SUP_GRP);
  else if (node.op === 'supctx_zone_tail') {
    out.add(DK.SUP_ZONE);
    if (node.mode !== 'adverse_only') out.add(DK.SUP_EX1);
  } else if (node.op === 'supctx_solo') out.add(DK.SUP_SOLO);
  else if (node.op === 'supctx_xiangsheng') out.add(DK.SUP_XIANGSHENG);
  if (Array.isArray(node.items)) {
    for (const child of node.items) extractPredicateLeafDecisionKeys(child, out);
  }
  if (node.item) extractPredicateLeafDecisionKeys(node.item, out);
  return out;
}

function kleeneAnd(statuses) {
  if (statuses.includes('NO_MATCH')) return 'NO_MATCH';
  if (statuses.includes('UNRESOLVED')) return 'UNRESOLVED';
  return 'MATCH';
}

function kleeneOr(statuses) {
  if (statuses.includes('MATCH')) return 'MATCH';
  if (statuses.includes('UNRESOLVED')) return 'UNRESOLVED';
  return 'NO_MATCH';
}

const INVALID_LEAF_REASONS = new Set(['INVALID_INPUT', 'INVALID_LEAF', 'UNKNOWN_OPERATOR', 'BLOCKED_OPERATOR', 'MALFORMED_NODE']);

function evaluateCandidateViaP2PendingOutcome({ candidate, p2UnitOverride = null, sourceOverride = null, chart, activeSet }) {
  const p2Unit = p2UnitOverride ?? candidate.conditionsAndExceptions.p2Unit;
  const required = [...(p2Unit.requiredDecisions ?? [])].sort();
  const unit = {
    unitId: candidate.unitId,
    starId: candidate.starId,
    source: sourceOverride ?? resolveProvenanceSourceId(candidate.sourceProvenance),
    anchors: {
      stars: [{ starId: candidate.starId, role: 'host' }],
      palace: { functionPalaceId: candidate.palace },
    },
    condition: p2Unit.predicate,
    exclusion: null,
    statement: { clause: candidate.sourceProvenance.clause },
  };
  const ctx = {
    active: new Set(activeSet),
    mode: 'SIMULATED_ADOPTION_TEST_ONLY',
    calendarCertainty: 'COMPUTED',
    inventory: { complete: true },
    castingProblem: () => null,
    d1Hook: null,
    natalStem: chart?.lunar?.canIndex ?? 0,
    chart,
  };
  const facts = factsForChart(chart);
  const leafCtx = makeLeafContext(chartContextOf(chart));
  const env = { normalized: { palaces: chart.palaces } };

  const evalAst = (leafHook) => {
    const determiningNodes = [];
    const unresolved = [];
    let invalid = false;
    const visit = (node, side, pathStr) => {
      if (!node) return 'NO_MATCH';
      if (node.op === 'and') return kleeneAnd(node.items.map((c, idx) => visit(c, side, `${pathStr}.items[${idx}]`)));
      if (node.op === 'or') return kleeneOr(node.items.map((c, idx) => visit(c, side, `${pathStr}.items[${idx}]`)));
      if (node.op === 'not') {
        const inner = visit(node.item, side, `${pathStr}.item`);
        return inner === 'MATCH' ? 'NO_MATCH' : inner === 'NO_MATCH' ? 'MATCH' : 'UNRESOLVED';
      }
      const hooked = leafHook ? leafHook(node, side, pathStr, env) : undefined;
      if (hooked) {
        const reasons = hooked.detail?.reasons ?? [];
        const row = { side, path: pathStr, op: node.op, status: hooked.status, reasonCode: reasons[0] ?? null, contract: hooked.detail };
        determiningNodes.push(row);
        if (hooked.status === 'UNRESOLVED') unresolved.push(row);
        return hooked.status;
      }
      const builtIn = evaluateSemanticCondition(node, facts, leafCtx.ctx);
      const reasonCode = builtIn.unresolved?.[0]?.reason ?? null;
      if (builtIn.unresolved?.some((r) => INVALID_LEAF_REASONS.has(r.reason))) invalid = true;
      const row = { side, path: pathStr, op: node.op, status: builtIn.status, reasonCode };
      determiningNodes.push(row);
      if (builtIn.status === 'UNRESOLVED') unresolved.push(row);
      return builtIn.status;
    };
    const cond = visit(unit.condition, 'condition', '$');
    const result = invalid ? 'NOT_EVALUABLE' : cond === 'NO_MATCH' ? 'DOES_NOT_APPLY' : cond === 'UNRESOLVED' ? 'UNRESOLVED' : 'APPLIES';
    const determinate = result === 'APPLIES' || result === 'DOES_NOT_APPLY';
    return {
      result,
      errors: [],
      determiningNodes,
      unresolved,
      maskedUnresolved: [],
      domainOverlay: {
        interpretationAllowed: false,
        downgradeWouldApply: determinate,
        wave: 5,
        encodeStatus: 'READY_PENDING_DECISION',
        authorityError: determinate ? { path: '/provenance/blockers', code: `P2_DECISION_PENDING:${required.join(',')}` } : null,
      },
    };
  };

  return p2PendingOutcome({ unit, pendingDecisions: required }, ctx, {
    baseline: () => ({
      result: 'UNRESOLVED',
      errors: [{ path: '/provenance/blockers', code: `P2_DECISION_PENDING:${required.join(',')}` }],
      determiningNodes: [],
      unresolved: [],
      maskedUnresolved: [],
    }),
    overlay: (leafHook) => evalAst(leafHook),
  });
}

function runtimeResultToRefStatus(result) {
  if (result === 'APPLIES_UNDER_CONVENTION' || result === 'APPLIES') return 'MATCH';
  if (result === 'DOES_NOT_APPLY' || result === 'EXCLUDED') return 'NO_MATCH';
  return 'UNRESOLVED';
}

function comparableRefStatus(refStatus) {
  return refStatus === 'EXCLUDED' ? 'NO_MATCH' : refStatus;
}

function auditCandidateEditorial(candidate) {
  const ed = candidate.editorial;
  const editorialWithPublicNames = { ...ed, sourceExplanationVi: ed.detailVi };
  const publicEditorialPass = validPublicEditorial(ed);
  const rightsWordingHit = rightsWordingIn(editorialWithPublicNames);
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
  const predHits = personalPredictionHits(fullText);

  const flags = [];
  if (!publicEditorialPass) flags.push('INVALID_PUBLIC_EDITORIAL_TEXT');
  if (rightsWordingHit) flags.push('PUBLIC_RIGHTS_WORDING_DETECTED');
  if (predHits.length) flags.push('PERSONAL_PREDICTION_HIT');
  if (/quy ước đề xuất/iu.test(fullText)) flags.push('LEGACY_DRAFT_CONVENTION_PHRASE');
  if (/của hệ thống/iu.test(ed.cautionVi)) flags.push('LEGACY_SYSTEM_ATTRIBUTION_PHRASE');
  if (/trong bộ quy tắc hiện tại|chưa được chuẩn hóa/iu.test(fullText)) flags.push('INTERNAL_RULESET_META_WORDING');
  if (/[\u4e00-\u9fff]/u.test(fullText)) flags.push('HAN_CHARS_IN_PUBLIC_PROSE');
  if (candidate.starId === 'van_khuc' && ed.exclusionVi.includes(STAR_VI_NAMES.van_xuong)) {
    flags.push('STAR_SELF_MISNAME_IN_EXCLUSION');
  }
  if (/độc thủ/iu.test(fullText) && /đơn thủ/iu.test(fullText)) flags.push('TERMINOLOGY_DRIFT_DOC_THU_VS_DON_THU');
  if (/vế bình hòa/iu.test(fullText)) flags.push('UNSUPPORTED_VE_BINH_HOA_CLAIM');
  if (candidate.starId === 'van_khuc' || candidate.starId === 'van_xuong') {
    if (candidate.palace === 'huynh_de' && /tam phương tứ chính không có/iu.test(ed.conditionVi)) {
      flags.push('CONDITION_OVERCLAIMS_TAM_PHUONG_VS_HOST_PREDICATE');
    }
  }

  return {
    validPublicEditorial: publicEditorialPass,
    rightsWordingHit,
    personalPredictionHits: predHits,
    flags,
    editorialPrecheckStatus: flags.length === 0 ? 'PASS_PRECHECK' : 'REVISION_RECOMMENDED_BEFORE_GEMINI_SUBMISSION',
    officialGeminiReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_ADOPTION',
  };
}

function buildTier1AuditArtifact(repoRoot, { chartCache, liveCap, liveActive, simTier1 }) {
  const pkgEntries = TIER1_PACKAGE_PATHS.map((relPath) => readRepoJson(repoRoot, relPath));
  const diskSources = new Map([
    ['docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', readRepoText(repoRoot, 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt')],
    ['docs/knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt', readRepoText(repoRoot, 'docs/knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt')],
  ]);

  const units = [];
  const byBatchControlCount = {};
  const byRightsEntry = {};
  const kleeneDivergences = [];
  const unusedKeyUnits = [];
  const unlistedKeyUnits = [];
  const findingsCounts = {};

  let totalControls = 0;
  let liveMatchCount = 0;
  let liveUnresolvedCount = 0;
  let simExactParityCount = 0;

  for (const pkg of pkgEntries) {
    byBatchControlCount[pkg.json.batchId] = 0;
    for (const c of pkg.json.candidates) {
      const sp = c.sourceProvenance;
      const sourceId = resolveProvenanceSourceId(sp);
      const sourcePath = sp.path ?? sp.sourceFile;
      const declaredSha = sp.fileLfSha256 ?? sp.sourceFileSha256;
      const disk = diskSources.get(sourcePath);
      if (!disk || disk.sha256 !== declaredSha) {
        throw new Error(`Source file SHA mismatch for ${c.unitId}: ${sourcePath}`);
      }
      const rightsMeta = RIGHTS_BY_SOURCE_ID[sourceId];
      if (!rightsMeta) throw new Error(`Unknown Tier-1 sourceId ${sourceId} on ${c.unitId}`);
      byRightsEntry[rightsMeta.rightsEntryId] = (byRightsEntry[rightsMeta.rightsEntryId] ?? 0) + 1;

      const p2Unit = c.conditionsAndExceptions.p2Unit;
      const reqKeys = [...(p2Unit.requiredDecisions ?? [])].sort();
      const leafKeys = [...extractPredicateLeafDecisionKeys(p2Unit.predicate)].sort();
      const unusedRequiredDecisions = reqKeys.filter((k) => !leafKeys.includes(k));
      const unlistedRequiredDecisions = leafKeys.filter((k) => !reqKeys.includes(k));
      if (unusedRequiredDecisions.length) {
        unusedKeyUnits.push({
          unitId: c.unitId,
          batchId: pkg.json.batchId,
          unusedRequiredDecisions,
          predicateLeafDecisionKeys: leafKeys,
        });
      }
      if (unlistedRequiredDecisions.length) {
        unlistedKeyUnits.push({ unitId: c.unitId, unlistedRequiredDecisions });
      }

      const unitDivergences = [];
      let unitControlCount = 0;
      let unitLiveUnresolved = 0;
      let unitSimParity = 0;

      for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.engineCastControls)) {
        unitControlCount += 1;
        totalControls += 1;
        byBatchControlCount[pkg.json.batchId] += 1;
        const parsed = validateChartInput(ctrl.input);
        if (!parsed.ok) throw new Error(`Invalid input on ${c.unitId}:${ctrlKey}`);
        const cast = chartCache.cast(parsed.value);
        if (!cast?.chart?.ok) throw new Error(`Chart cast failed on ${c.unitId}:${ctrlKey}`);

        const liveEval = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: liveActive });
        if (liveEval.status === 'MATCH') liveMatchCount += 1;
        if (liveEval.status === 'UNRESOLVED') {
          liveUnresolvedCount += 1;
          unitLiveUnresolved += 1;
        }

        const seqEval = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: simTier1 });
        const kleeneOut = evaluateCandidateViaP2PendingOutcome({ candidate: c, chart: cast.chart, activeSet: simTier1 });
        const kleeneAsStatus = runtimeResultToRefStatus(kleeneOut.result);
        const seqNorm = comparableRefStatus(seqEval.status);

        if (seqNorm === kleeneAsStatus) {
          simExactParityCount += 1;
          unitSimParity += 1;
        } else {
          const div = {
            unitId: c.unitId,
            controlKey: ctrlKey,
            sequentialStatus: seqEval.status,
            kleeneOutcome: kleeneOut.result,
            kleeneReasonCodes: (kleeneOut.determiningNodes ?? []).map((n) => n.reasonCode).filter(Boolean),
          };
          unitDivergences.push(div);
          kleeneDivergences.push(div);
        }
      }

      const editorialAudit = auditCandidateEditorial(c);
      for (const flag of editorialAudit.flags) {
        findingsCounts[flag] = (findingsCounts[flag] ?? 0) + 1;
      }

      units.push({
        unitId: c.unitId,
        cell: c.cell,
        starId: c.starId,
        palace: c.palace,
        batchId: pkg.json.batchId,
        tier1Subgroup: c.tier1Subgroup,
        sourceAudit: {
          sourceId,
          sourcePath,
          verifiedDiskLfSha256: disk.sha256,
          rightsEntryId: rightsMeta.rightsEntryId,
          rightsConflictSummary: rightsMeta.summary,
          authenticatedSourceEvidence: false,
          reproducibleTranscription: true,
          policyEligibleUponAdoption: true,
          unresolvedSourceAuthenticity: true,
          unresolvedRightsOrLicensing: true,
          independentEditorialApproval: false,
        },
        semanticAudit: {
          requiredDecisions: reqKeys,
          predicateLeafDecisionKeys: leafKeys,
          unusedRequiredDecisions,
          unlistedRequiredDecisions,
          controlCount: unitControlCount,
          liveUnresolvedCount: unitLiveUnresolved,
          simulatedParityCount: unitSimParity,
          kleeneDivergences: unitDivergences,
        },
        editorialAudit,
      });
    }
  }

  return {
    schema: 'b3.supporting-wave11-readiness-audit/1',
    wave: 'WAVE_11',
    status: 'INERT_AUDIT_AND_PRECHECK_ONLY',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_ADOPTION',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    rightsDisclaimer: RIGHTS_DISCLAIMER,
    crossSchoolCaveat: CROSS_SCHOOL_CAVEAT,
    authorityBaseline: {
      mode: inspectAuthority(liveCap).mode,
      v1Base: V3_DOMAIN_AUTHORITY_BASE,
      v2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      activeSupportingDecisions: [...liveActive].filter((k) => k.startsWith('MDC-SUP')).sort(),
      pendingTier1DecisionsInactive: [DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP, DK.SUP_XIANGSHENG],
    },
    sourceManifestPins: [
      ...pkgEntries.map((p) => ({ path: p.relPath, lfSha256: p.sha256 })),
      ...[...diskSources.values()].map((d) => ({ path: d.relPath, lfSha256: d.sha256 })),
    ],
    sixWaySourceRightsSummary: {
      totalCells: units.length,
      authenticatedSourceEvidence: 0,
      reproducibleTranscriptionOnDisk: units.length,
      policyEligibleUponAdoption: units.length,
      unresolvedSourceAuthenticity: units.length,
      unresolvedRightsOrLicensing: units.length,
      independentEditorialApproval: 0,
      byRightsEntry,
    },
    runtimeAndSemanticAuditSummary: {
      totalCandidates: units.length,
      totalControls,
      byBatchControlCount,
      liveAuthorityMatchCount: liveMatchCount,
      liveAuthorityUnresolvedCount: liveUnresolvedCount,
      simulatedExactParityCount: simExactParityCount,
      simulatedKleeneDivergenceCount: kleeneDivergences.length,
      simulatedKleeneDivergences: kleeneDivergences,
      unusedRequiredDecisionUnitCount: unusedKeyUnits.length,
      unusedRequiredDecisionUnits: unusedKeyUnits,
      unlistedRequiredDecisionUnitCount: unlistedKeyUnits.length,
    },
    editorialPrecheckSummary: {
      totalUnits: units.length,
      passPrecheckCount: units.filter((u) => u.editorialAudit.editorialPrecheckStatus === 'PASS_PRECHECK').length,
      revisionRecommendedCount: units.filter((u) => u.editorialAudit.editorialPrecheckStatus !== 'PASS_PRECHECK').length,
      validPublicEditorialCount: units.filter((u) => u.editorialAudit.validPublicEditorial).length,
      rightsWordingHitCount: units.filter((u) => u.editorialAudit.rightsWordingHit).length,
      personalPredictionHitCount: units.filter((u) => u.editorialAudit.personalPredictionHits.length > 0).length,
      findingsCounts,
    },
    units,
  };
}

function buildStage4Package(repoRoot, { chartCache, liveActive, simTier1 }) {
  const manifests = {};
  for (const [k, relPath] of Object.entries(STAGE4_SOURCES)) {
    manifests[k] = k === 'batchE' || k === 'batchK' || k === 'remediation'
      ? readRepoJson(repoRoot, relPath)
      : readRepoText(repoRoot, relPath);
  }
  const remById = new Map(manifests.remediation.json.units.map((u) => [u.unitId, u]));
  const rawByManifest = {
    batchE: new Map(manifests.batchE.json.candidates.map((c) => [c.unitId, c])),
    batchK: new Map(manifests.batchK.json.candidates.map((c) => [c.unitId, c])),
  };

  const candidates = [];
  let totalControls = 0;
  let liveMatchCount = 0;
  let liveUnresolvedCount = 0;
  let cleanedDraftCount = 0;

  for (const spec of STAGE4_UNIT_SPECS) {
    const raw = structuredClone(rawByManifest[spec.manifestKey].get(spec.unitId));
    const remUnit = remById.get(spec.unitId);
    if (!raw || !remUnit) throw new Error(`Missing Stage 4 source or remediation entry for ${spec.unitId}`);

    const legacyCaution = raw.editorial.cautionVi;
    const needsOverlay = /quy ước đề xuất/iu.test(legacyCaution);
    const cleanedCaution = needsOverlay ? cleanStage4DraftCautionVi(legacyCaution) : legacyCaution;
    if (/quy ước đề xuất|của hệ thống|của ứng dụng/iu.test(cleanedCaution)) {
      throw new Error(`Stage 4 cautionVi cleanup guard failed on ${spec.unitId}`);
    }
    if (needsOverlay) cleanedDraftCount += 1;

    const editorial = { ...raw.editorial, cautionVi: cleanedCaution };
    const { fieldSha256Map, paragraphSha256List } = buildCanonicalEditorialPins(editorial);
    const p2Unit = raw.conditionsAndExceptions.p2Unit;
    const ctrls = remUnit.canonicalEngineCastControls;
    const ctrlNames = Object.keys(ctrls).sort();
    const liveByControl = {};
    const simulatedByControl = {};
    const normalizedControls = {};
    let vanKhucFallbackVsExplicit = null;

    for (const ctrlKey of ctrlNames) {
      totalControls += 1;
      const srcCtrl = ctrls[ctrlKey];
      const parsed = validateChartInput(srcCtrl.input);
      if (!parsed.ok) throw new Error(`Stage 4 invalid input on ${spec.unitId}:${ctrlKey}`);
      const cast = chartCache.cast(parsed.value);
      if (!cast?.chart?.ok) throw new Error(`Stage 4 chart cast failed on ${spec.unitId}:${ctrlKey}`);

      const liveEval = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: liveActive });
      if (liveEval.status === 'MATCH') liveMatchCount += 1;
      if (liveEval.status === 'UNRESOLVED') liveUnresolvedCount += 1;
      liveByControl[ctrlKey] = { status: liveEval.status, reasons: liveEval.reasons ?? [] };

      const explicitSourceEval = evaluateSupportingPendingUnit({
        p2Unit: { ...p2Unit, source: spec.sourceTag },
        chart: cast.chart,
        active: simTier1,
      });
      const defaultSourceEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart: cast.chart,
        active: simTier1,
      });
      simulatedByControl[ctrlKey] = {
        withExplicitSource: { source: spec.sourceTag, status: explicitSourceEval.status, reasons: explicitSourceEval.reasons ?? [] },
        withoutExplicitSource: { fallbackSourceIfOmitted: 'J2', status: defaultSourceEval.status, reasons: defaultSourceEval.reasons ?? [] },
      };

      if (spec.unitId === 'P2:van_khuc:phuc_duc:1' && ctrlKey === 'positive') {
        vanKhucFallbackVsExplicit = {
          controlKey: ctrlKey,
          withoutExplicitSourceStatus: defaultSourceEval.status,
          withoutExplicitSourceWarning: 'p2Unit omits .source/.locator/.binding so supportingPendingEval defaults unitForBr to J2.',
          withExplicitW1NajStatus: explicitSourceEval.status,
          withExplicitW1NajReasons: explicitSourceEval.reasons ?? [],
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

    candidates.push({
      ...raw,
      stage4Subgroup: spec.subgroup,
      gateId: spec.gateId,
      publication: 'WITHHELD',
      registrationStatus: 'NOT_REGISTERED',
      registeredInV3Release: false,
      interpretationAllowed: false,
      editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_AND_PLATE_GATES',
      expertVerified: false,
      blockingGates: spec.blockingGates,
      externalPlates: spec.externalPlates,
      rightsDisclaimer: RIGHTS_DISCLAIMER,
      crossSchoolCaveat: CROSS_SCHOOL_CAVEAT,
      sourceProvenance: {
        ...raw.sourceProvenance,
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
      },
      editorial,
      fieldSha256Map,
      paragraphSha256List,
      ...(needsOverlay
        ? {
            additiveEditorialOverlay: {
              applied: true,
              field: 'cautionVi',
              note: 'Wave 11 additive normalization removing legacy draft convention wording without touching frozen batch-e.',
              legacyCautionViSha256: sha256Lf(legacyCaution),
              cleanedCautionViSha256: sha256Lf(cleanedCaution),
              legacyPreservedInSourceManifest: true,
            },
          }
        : {}),
      ...(vanKhucFallbackVsExplicit ? { w1BrightnessFallbackLockAudit: vanKhucFallbackVsExplicit } : {}),
      editorialAudit: auditCandidateEditorial({ ...raw, editorial }),
      witnesses: {
        sourceRemediationArtifact: STAGE4_SOURCES.remediation,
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
      simulatedEvaluationWithLocks: simulatedByControl,
    });
  }

  return {
    schema: 'b3.supporting-wave11-stage4-prep/1',
    batchId: 'tier1d-plate-gated-hw02-hw06',
    stage: 4,
    status: 'HUMAN_PLATE_AND_SCOPE_BLOCKED',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_AND_PLATE_GATES',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    rightsDisclaimer: RIGHTS_DISCLAIMER,
    crossSchoolCaveat: CROSS_SCHOOL_CAVEAT,
    authorityBaseline: {
      v1Base: V3_DOMAIN_AUTHORITY_BASE,
      v2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      activeSupportingDecisions: [...liveActive].filter((k) => k.startsWith('MDC-SUP')).sort(),
    },
    sourceManifestPins: Object.values(manifests).map((m) => ({ path: m.relPath, lfSha256: m.sha256 })),
    additiveEditorialOverlaySummary: {
      draftPhraseRemoved: 'LEGACY_DRAFT_CONVENTION_PHRASE_CLEANED',
      cleanedUnitsCount: cleanedDraftCount,
      frozenSourceFilesMutated: false,
    },
    candidateCount: candidates.length,
    distinctCellCount: new Set(candidates.map((c) => c.cell)).size,
    verifiedWitnessControlCount: totalControls,
    liveAuthoritySummary: {
      liveMatchCount,
      liveUnresolvedCount,
      allUnresolvedOnLiveAuthority: liveMatchCount === 0 && liveUnresolvedCount === totalControls,
    },
    candidates,
  };
}

function buildReadme(auditContent, stage4Content, auditJson, stage4Json) {
  return [
    '# Supporting-Star Wave 11 — Tier-1 Readiness Audit & Stage 4 (`HW-02`/`HW-06`) Inert Prep',
    '',
    '> **Strict Governance Lock (`INERT_PREPARED_RELEASE_PACKS`):** `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`.',
    '> Nothing in this directory adopts a domain contract, clears edition rights, authenticates sources, approves editorial prose, or advances runtime serving beyond `33/948`.',
    '',
    '## 1. Generated Artifacts (`--write` / `--check`)',
    '',
    'Run `node docs/engineering/release-preparation/supporting-wave11-readiness/build-wave11-readiness.mjs --check` to verify LF-only determinism and self-digests:',
    '',
    '| Artifact | Scope | Counts | LF SHA-256 |',
    '| --- | --- | --- | --- |',
    `| [\`tier1-28-editorial-and-source-readiness-audit.v1.json\`](./tier1-28-editorial-and-source-readiness-audit.v1.json) | 28 Wave 10 clean Tier-1 cells (6-way source/rights, key alignment, Kleene vs sequential parity, Wave 7.6 editorial precheck) | \`${auditJson.sixWaySourceRightsSummary.totalCells}\` cells, \`${auditJson.runtimeAndSemanticAuditSummary.totalControls}\` controls (\`0\` live \`MATCH\`, \`${auditJson.runtimeAndSemanticAuditSummary.simulatedExactParityCount}/${auditJson.runtimeAndSemanticAuditSummary.totalControls}\` simulated parity) | \`${sha256Lf(auditContent)}\` |`,
    `| [\`tier1d-plate-gated-hw02-hw06.v1.json\`](./tier1d-plate-gated-hw02-hw06.v1.json) | Stage 4 plate/scope-gated cells (\`HW-06\` Thiên Mã Phu Thê \`:1,:2\` + \`HW-02\` Văn Khúc Phúc Đức \`:1\`) | \`${stage4Json.candidateCount}\` units, \`${stage4Json.distinctCellCount}\` cells, \`${stage4Json.verifiedWitnessControlCount}\` controls (\`0\` live \`MATCH\`, \`expertVerified: false\`) | \`${sha256Lf(stage4Content)}\` |`,
    '',
    '## 2. Key Audit & Lock Findings',
    '',
    `1. **6-Way Source & Rights Status (\`28\` Tier-1 cells):** \`0/28\` authenticated, \`${auditJson.sixWaySourceRightsSummary.reproducibleTranscriptionOnDisk}/28\` reproducible transcription on disk, \`${auditJson.sixWaySourceRightsSummary.policyEligibleUponAdoption}/28\` conditional policy-eligible upon contract adoption, \`28/28\` unresolved authenticity/rights (\`${auditJson.sixWaySourceRightsSummary.byRightsEntry['IZ-TRANSCRIPTION']}\` \`IZ-TRANSCRIPTION\`, \`${auditJson.sixWaySourceRightsSummary.byRightsEntry['WS-CONTRIB']}\` \`WS-CONTRIB\`), \`0/28\` Gemini editorial approval.`,
    `2. **Predicate vs \`requiredDecisions\` & Kleene Parity:** \`${auditJson.runtimeAndSemanticAuditSummary.unusedRequiredDecisionUnitCount}\` Batch DE units carry unused keys in \`requiredDecisions\` (notably \`P2:da_la:phuc_duc:1\` and \`P2:kinh_duong:thien_di:1\` retaining \`MDC-SUPSET/1#SUP-JI\` after collapsing \`supset_ji\`); \`0\` unlisted keys. Across \`125\` controls, live \`AUTHORITY_V2\` stays \`0/125\` \`MATCH\`, simulated parity is \`124/125\`, and \`P2:van_xuong:dien_trach:1:tamPhuongUnresolved\` diverges intentionally (\`evaluateSupportingPendingUnit\` \`UNRESOLVED\` vs Kleene \`DOES_NOT_APPLY\`).`,
    `3. **Stage 4 \`HW-02\` / \`HW-06\` Gate Locks:** \`P2:thien_ma:phu_the:1,:2\` clean legacy \`"quy ước đề xuất"\` phrasing additively while keeping \`v2_f0006.jpg\` (\`470fa0ebc8bfa336\`) + \`NON_J2_LOCATOR_GATED\` locked; \`P2:van_khuc:phuc_duc:1\` keeps \`v2_f0025.jpg\` (\`63a473e8936c6ead\`, crop \`da48e04738aa590a\`) + \`W1_BRIGHTNESS_TABLE_CROSS_CHECK\` locked (explicit \`source: 'W1_NAJ'\` fails closed \`UNRESOLVED: PROFILE_NOT_BOUND\`). See [\`NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md\`](../../../planning/adoption/pending/W1-J4-CORRECTIONS/NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md) and [\`OWNER_DECISION_PACKAGE_TIER1_AND_EXTENDED.md\`](../supporting-wave10-tier1-readiness/OWNER_DECISION_PACKAGE_TIER1_AND_EXTENDED.md).`,
    '',
    '## 3. Verification',
    '',
    '- `node docs/engineering/release-preparation/supporting-wave11-readiness/build-wave11-readiness.mjs --check`',
    '- `node --test backend/test/supportingWave11ReadinessAudit.test.mjs`',
    '',
  ].join('\n');
}

export function computeWave11ReadinessArtifacts(repoRoot = DEFAULT_REPO_ROOT) {
  const chartCache = createChartCastCache();
  const liveCap = loadPublishedDomainAuthority(repoRoot);
  const liveActive = activeDecisions(liveCap);
  const simTier1 = activeDecisions(createSimulatedAdoption({
    decisions: [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP],
  }));

  const auditPayload = buildTier1AuditArtifact(repoRoot, { chartCache, liveCap, liveActive, simTier1 });
  const stage4Payload = buildStage4Package(repoRoot, { chartCache, liveActive, simTier1 });
  const auditContent = finalizeSelfDigested(auditPayload);
  const stage4Content = finalizeSelfDigested(stage4Payload);
  const readmeContent = buildReadme(auditContent, stage4Content, auditPayload, stage4Payload);

  return {
    files: {
      [`${OUT_DIR_REL}/tier1-28-editorial-and-source-readiness-audit.v1.json`]: auditContent,
      [`${OUT_DIR_REL}/tier1d-plate-gated-hw02-hw06.v1.json`]: stage4Content,
      [`${OUT_DIR_REL}/README.md`]: readmeContent,
    },
    auditSummary: {
      sixWaySourceRightsSummary: auditPayload.sixWaySourceRightsSummary,
      runtimeAndSemanticAuditSummary: auditPayload.runtimeAndSemanticAuditSummary,
      editorialPrecheckSummary: auditPayload.editorialPrecheckSummary,
    },
    stage4Summary: {
      candidateCount: stage4Payload.candidateCount,
      distinctCellCount: stage4Payload.distinctCellCount,
      verifiedWitnessControlCount: stage4Payload.verifiedWitnessControlCount,
      liveAuthoritySummary: stage4Payload.liveAuthoritySummary,
    },
  };
}

function main() {
  const args = process.argv.slice(2);
  if (args.length !== 1 || (args[0] !== '--write' && args[0] !== '--check')) {
    console.error('Usage: node build-wave11-readiness.mjs [--write | --check]');
    process.exit(1);
  }
  const { files } = computeWave11ReadinessArtifacts(DEFAULT_REPO_ROOT);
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
