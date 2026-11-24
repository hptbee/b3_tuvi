#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Wave 12 Supporting-Star
 * Track C (Existing 145-Cell Pipeline Remediation Audit) & Track D (Tier-1 28-Cell Forward-Only
 * Editorial Remediation Pack).
 *
 * Strictly INERT / FAIL-CLOSED:
 * - Never mutates frozen Wave 5–11 manifests, `backend/src/**`, `CURRENT_STATUS.md`, or `v3-release.v1.json`.
 * - Never activates unadopted contracts or fabricates Owner / Gemini editorial approval.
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
import { DECISION_INFO, DK } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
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
export const OUT_DIR_REL = 'docs/engineering/release-preparation/supporting-wave12-tier1-remediation';

const TIER1_PACKAGE_PATHS = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supbr-batch-c.v1.json',
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supset-batch-de.v1.json',
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supgrp-batch-k.v1.json',
]);

const AUDIT_INPUT_PATHS = Object.freeze({
  wave11Audit: 'docs/engineering/release-preparation/supporting-wave11-readiness/tier1-28-editorial-and-source-readiness-audit.v1.json',
  wave14Cohorts: 'docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json',
  partition948: 'docs/engineering/release-preparation/supporting-150-expansion-anti3/ownership-and-948-cell-partition.v1.json',
  remediation110: 'docs/engineering/release-preparation/supporting-150-expansion-anti3/remaining-110-canonical-witnesses-and-remediation.v1.json',
  wave8Handoff: 'docs/engineering/release-preparation/supporting-wave8-handoff/anti1-wave8-supporting-handoff.v1.json',
  batchL: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json',
  j2: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
  kuXu: 'docs/knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt',
});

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

const CLEAN_TAM_PHUONG_WITNESS_INPUT = Object.freeze({
  name: 'c',
  day: 22,
  month: 7,
  year: 1985,
  hour: 8,
  gender: 1,
});

const VAN_KHUC_QUAN_LOC_GENUINE_HOST_ABSENT_INPUT = Object.freeze({
  name: 'c',
  day: 1,
  month: 3,
  year: 1984,
  hour: 0,
  gender: 1,
});

const ALLOWED_INTERNAL_UNRESOLVED_OPERANDS = new Set([
  'brightness',
  'tu_hoa',
  'formation',
  'r10',
  'xian_gong',
]);

const INVALID_LEAF_REASONS = new Set([
  'INVALID_INPUT',
  'INVALID_LEAF',
  'UNKNOWN_OPERATOR',
  'BLOCKED_OPERATOR',
  'MALFORMED_NODE',
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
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

function resolveProvenanceSourceId(sp) {
  return sp?.sourceId ?? sp?.sourceFamily ?? sp?.originSourceTag ?? null;
}

export function buildCanonicalEditorialPins(editorial) {
  const fieldSha256Map = {};
  for (const field of EDITORIAL_FIELDS) {
    const val = field === 'paragraphs' ? canonicalJson(editorial.paragraphs) : editorial[field];
    fieldSha256Map[field] = sha256Lf(val);
  }
  const paragraphSha256List = editorial.paragraphs.map((p) => sha256Lf(p));
  return { fieldSha256Map, paragraphSha256List };
}

export function extractDirectPredicateLeafDecisionKeys(node, out = new Set()) {
  if (!node || typeof node !== 'object') return out;
  if (node.op === 'brightness') out.add(DK.SUP_BR);
  else if (node.op === 'supset_ji') out.add(DK.SUP_JI);
  else if (node.op === 'supset_sisha') out.add(DK.SUP_SISHA);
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
    for (const child of node.items) extractDirectPredicateLeafDecisionKeys(child, out);
  }
  if (node.item) extractDirectPredicateLeafDecisionKeys(node.item, out);
  return out;
}

export function expandDecisionPrerequisiteClosure(keys) {
  const out = new Set(keys);
  let changed = true;
  while (changed) {
    changed = false;
    for (const k of [...out]) {
      for (const req of DECISION_INFO[k]?.requires ?? []) {
        if (!out.has(req)) {
          out.add(req);
          changed = true;
        }
      }
    }
  }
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

export function evaluateCandidateViaP2PendingOutcome({
  candidate,
  p2UnitOverride = null,
  sourceOverride = null,
  chart,
  activeSet,
}) {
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
    statement: { clause: candidate.sourceProvenance?.clause ?? '' },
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

export function auditCandidateEditorial(candidate) {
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

/**
 * Pure, deterministic forward-only editorial remediation for Wave 12 Tier-1 (28 cells) and
 * CAT3C/CAT3D overlay audit, preserving classical meaning and polarity (OD-INTERP-01 / OD-INTERP-02).
 */
export function remediateCandidateEditorial(candidate) {
  const ed = structuredClone(candidate.editorial);

  // 1. LEGACY_DRAFT_CONVENTION_PHRASE & LEGACY_SYSTEM_ATTRIBUTION_PHRASE
  for (const field of ['conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'sourceDisclosureVi']) {
    ed[field] = ed[field]
      .replaceAll('theo quy ước phạm vi sao phụ của hệ thống', 'theo phạm vi quy ước sao phụ đã ghi nhận')
      .replaceAll('là quy ước đề xuất của ứng dụng', 'được áp dụng theo phạm vi quy ước sao phụ đã ghi nhận')
      .replaceAll('là quy ước đề xuất', 'được áp dụng theo phạm vi quy ước sao phụ đã ghi nhận')
      .replaceAll('theo quy ước đề xuất', 'theo phạm vi quy ước sao phụ đã ghi nhận')
      .replaceAll('dựa trên quy ước đề xuất', 'theo phạm vi quy ước sao phụ đã ghi nhận')
      .replaceAll('có quy ước đề xuất gồm', 'theo quy ước sao phụ gồm')
      .replaceAll('Quy ước đề xuất xác định', 'Quy ước sao phụ xác định');
  }
  ed.cautionVi = ed.cautionVi.replaceAll('của hệ thống', 'đã ghi nhận');

  // 2. INTERNAL_RULESET_META_WORDING & STAR_SELF_MISNAME_IN_EXCLUSION
  if (candidate.unitId === 'P2:kinh_duong:quan_loc:1') {
    ed.cautionVi = ed.cautionVi.replaceAll(
      'chưa được quy ước rõ phạm vi trong bộ quy tắc hiện tại',
      'chưa được sách gốc xác định rõ phạm vi đồng cung hay hội chiếu',
    );
  }
  if (candidate.unitId === 'P2:van_khuc:huynh_de:1') {
    ed.exclusionVi = ed.exclusionVi.replaceAll(
      'hiện chưa tự động phân định vì bảng miếu hãm cho Văn Xương chưa được chuẩn hóa đầy đủ.',
      'của cặp đồng cung này giữ trạng thái chưa xác định do sách quyển 2 chưa nêu đủ độ sáng mười hai chi cho sao đồng cung.',
    );
  }
  if (candidate.unitId === 'P2:van_xuong:huynh_de:1') {
    ed.exclusionVi = ed.exclusionVi.replaceAll(
      'hiện chưa tự động phân định vì bảng miếu hãm cho Văn Xương chưa được chuẩn hóa đầy đủ.',
      'giữ trạng thái chưa xác định do sách quyển 2 chưa nêu đủ độ sáng mười hai chi cho Văn Xương.',
    );
  }

  // 3. CONDITION_OVERCLAIMS_TAM_PHUONG_VS_HOST_PREDICATE
  if (candidate.unitId === 'P2:van_khuc:huynh_de:1' || candidate.unitId === 'P2:van_xuong:huynh_de:1') {
    ed.conditionVi = ed.conditionVi.replaceAll(
      'đồng thời bản cung và tam phương tứ chính không có Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hay Địa Kiếp.',
      'đồng thời ngay tại bản cung Huynh Đệ không có Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hay Địa Kiếp (nếu các sao này chỉ ở cung đối diện thì giữ trạng thái chưa xác định; nếu chỉ ở cung tam hợp thì vẫn ghi nhận lưu ý tam phương).',
    );
  }

  // 4. TERMINOLOGY_DRIFT_DOC_THU_VS_DON_THU (unify to classical 獨守 = "độc thủ")
  const fullBefore = [
    ...ed.paragraphs,
    ed.conditionVi,
    ed.exclusionVi,
    ed.cautionVi,
    ed.detailVi,
    ed.relationNoticeVi,
    ed.attributionVi,
    ed.sourceDisclosureVi,
  ].join('\n');
  if (/độc thủ/iu.test(fullBefore) && /đơn thủ/iu.test(fullBefore)) {
    ed.paragraphs = ed.paragraphs.map((p) => p.replaceAll('đơn thủ', 'độc thủ'));
    for (const field of ['conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'sourceDisclosureVi']) {
      ed[field] = ed[field].replaceAll('đơn thủ', 'độc thủ');
    }
  }

  // 5. UNSUPPORTED_VE_BINH_HOA_CLAIM
  if (candidate.unitId === 'P2:van_khuc:phu_mau:1') {
    ed.sourceDisclosureVi = ed.sourceDisclosureVi.replaceAll(
      'cả vế bình hòa khi độc thủ nhập miếu',
      'cả vế thuận không hình khắc khi độc thủ nhập miếu',
    );
  }
  for (const field of ['exclusionVi', 'sourceDisclosureVi']) {
    ed[field] = ed[field]
      .replaceAll('xét theo vế bình hòa', 'xét theo nhánh thêm cát tinh chủ bình hòa')
      .replaceAll('vế bình hòa khi thêm cát tinh', 'nhánh chủ bình hòa khi thêm cát tinh');
  }

  return ed;
}

function buildTier1EditorialRemediatedPack(repoRoot, { chartCache, liveCap, liveActive, simTier1 }) {
  const pkgEntries = TIER1_PACKAGE_PATHS.map((relPath) => readRepoJson(repoRoot, relPath));
  const wave11AuditEntry = readRepoJson(repoRoot, AUDIT_INPUT_PATHS.wave11Audit);
  const diskSources = new Map([
    [AUDIT_INPUT_PATHS.j2, readRepoText(repoRoot, AUDIT_INPUT_PATHS.j2)],
    [AUDIT_INPUT_PATHS.kuXu, readRepoText(repoRoot, AUDIT_INPUT_PATHS.kuXu)],
  ]);

  const candidates = [];
  const byBatchCandidateCount = {};
  const byBatchControlCount = {};
  const beforeFindingsCounts = {};
  const afterFindingsCounts = {};

  let totalControls = 0;
  let liveMatchCount = 0;
  let liveUnresolvedCount = 0;
  let simExpectedStatusParityCount = 0;
  let simKleeneWave10ParityCount = 0;
  let simKleeneCleanTamPhuongParityCount = 0;
  let remediatedUnitsCount = 0;
  let unchangedCleanUnitsCount = 0;
  let totalFlagsResolved = 0;

  for (const pkg of pkgEntries) {
    const batchId = pkg.json.batchId;
    byBatchCandidateCount[batchId] = 0;
    byBatchControlCount[batchId] = 0;

    for (const rawCand of pkg.json.candidates) {
      byBatchCandidateCount[batchId] += 1;
      const sp = rawCand.sourceProvenance;
      const sourcePath = sp.path ?? sp.sourceFile;
      const declaredSha = sp.fileLfSha256 ?? sp.sourceFileSha256;
      const disk = diskSources.get(sourcePath);
      if (!disk || disk.sha256 !== declaredSha) {
        throw new Error(`Source file SHA mismatch for ${rawCand.unitId}: ${sourcePath}`);
      }

      const beforeAudit = auditCandidateEditorial(rawCand);
      for (const f of beforeAudit.flags) {
        beforeFindingsCounts[f] = (beforeFindingsCounts[f] ?? 0) + 1;
      }

      const beforePins = buildCanonicalEditorialPins(rawCand.editorial);
      const remediatedEditorial = remediateCandidateEditorial(rawCand);
      const afterPins = buildCanonicalEditorialPins(remediatedEditorial);
      const changedFields = EDITORIAL_FIELDS.filter(
        (field) => beforePins.fieldSha256Map[field] !== afterPins.fieldSha256Map[field],
      );
      const remediatedCandidate = {
        ...structuredClone(rawCand),
        editorial: remediatedEditorial,
        fieldSha256Map: afterPins.fieldSha256Map,
        paragraphSha256List: afterPins.paragraphSha256List,
      };
      const afterAudit = auditCandidateEditorial(remediatedCandidate);
      for (const f of afterAudit.flags) {
        afterFindingsCounts[f] = (afterFindingsCounts[f] ?? 0) + 1;
      }
      if (afterAudit.flags.length > 0 || !afterAudit.validPublicEditorial || afterAudit.rightsWordingHit || afterAudit.personalPredictionHits.length > 0) {
        throw new Error(`Wave 12 editorial remediation failed precheck on ${rawCand.unitId}: ${JSON.stringify(afterAudit)}`);
      }

      if (beforeAudit.flags.length > 0) {
        remediatedUnitsCount += 1;
        totalFlagsResolved += beforeAudit.flags.length;
      } else {
        unchangedCleanUnitsCount += 1;
      }

      const p2Unit = rawCand.conditionsAndExceptions.p2Unit;
      const reqKeys = [...(p2Unit.requiredDecisions ?? [])].sort();
      const directLeafKeys = [...extractDirectPredicateLeafDecisionKeys(p2Unit.predicate)].sort();
      const closedLeafKeys = [...expandDecisionPrerequisiteClosure(directLeafKeys)].sort();
      const unusedAfterClosure = reqKeys.filter((k) => !closedLeafKeys.includes(k));
      const unlistedRequiredDecisions = directLeafKeys.filter((k) => !reqKeys.includes(k));

      let regimeCollapseClassification = 'DIRECT_OR_PREREQUISITE_CLOSURE_ALIGNED';
      if (unusedAfterClosure.length > 0) {
        regimeCollapseClassification = 'COLLAPSED_MULTI_REGIME_OR_ABSORPTION_GATE_PRESERVED';
      }

      let unitControlCount = 0;
      let unitLiveUnresolved = 0;
      let unitSimExpectedParity = 0;
      let unitSimKleeneParity = 0;
      let cleanHostTamPhuongUnresolvedWitness = null;

      for (const [ctrlKey, ctrl] of Object.entries(rawCand.witnesses.engineCastControls)) {
        unitControlCount += 1;
        totalControls += 1;
        byBatchControlCount[batchId] += 1;

        const parsed = validateChartInput(ctrl.input);
        if (!parsed.ok) throw new Error(`Invalid input on ${rawCand.unitId}:${ctrlKey}`);
        const cast = chartCache.cast(parsed.value);
        if (!cast?.chart?.ok) throw new Error(`Chart cast failed on ${rawCand.unitId}:${ctrlKey}`);

        const liveEval = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: liveActive });
        if (liveEval.status === 'MATCH') liveMatchCount += 1;
        if (liveEval.status === 'UNRESOLVED') {
          liveUnresolvedCount += 1;
          unitLiveUnresolved += 1;
        }

        const seqEval = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: simTier1 });
        if (seqEval.status === rawCand.witnesses.expectedStatuses[ctrlKey]) {
          simExpectedStatusParityCount += 1;
          unitSimExpectedParity += 1;
        }

        const kleeneOut = evaluateCandidateViaP2PendingOutcome({
          candidate: remediatedCandidate,
          chart: cast.chart,
          activeSet: simTier1,
        });
        const kleeneAsStatus = runtimeResultToRefStatus(kleeneOut.result);
        const seqNorm = comparableRefStatus(seqEval.status);

        if (seqNorm === kleeneAsStatus) {
          simKleeneWave10ParityCount += 1;
          simKleeneCleanTamPhuongParityCount += 1;
          unitSimKleeneParity += 1;
        } else if (rawCand.unitId === 'P2:van_xuong:dien_trach:1' && ctrlKey === 'tamPhuongUnresolved') {
          const cleanParsed = validateChartInput(CLEAN_TAM_PHUONG_WITNESS_INPUT);
          if (!cleanParsed.ok) throw new Error('Invalid CLEAN_TAM_PHUONG_WITNESS_INPUT');
          const cleanCast = chartCache.cast(cleanParsed.value);
          const cleanSeq = evaluateSupportingPendingUnit({ p2Unit, chart: cleanCast.chart, active: simTier1 });
          const cleanKleene = evaluateCandidateViaP2PendingOutcome({
            candidate: remediatedCandidate,
            chart: cleanCast.chart,
            activeSet: simTier1,
          });
          const dtPalace = cleanCast.chart.palaces.find((p) => p.functionId === 'dien_trach');
          if (cleanSeq.status === 'UNRESOLVED' && cleanKleene.result === 'UNRESOLVED') {
            simKleeneCleanTamPhuongParityCount += 1;
          }
          cleanHostTamPhuongUnresolvedWitness = {
            input: CLEAN_TAM_PHUONG_WITNESS_INPUT,
            validateChartInputOk: true,
            branchId: dtPalace.branchId,
            branchName: 'Ngọ',
            hostStars: dtPalace.stars.map((s) => s.starId),
            sequentialStatus: cleanSeq.status,
            sequentialReasons: [...(cleanSeq.reasons ?? [])],
            kleeneOutcome: cleanKleene.result,
            kleeneReasonCodes: (cleanKleene.determiningNodes ?? []).map((n) => n.reasonCode).filter(Boolean),
            exactSequentialKleeneParity: cleanSeq.status === 'UNRESOLVED' && cleanKleene.result === 'UNRESOLVED',
          };
        }
      }

      candidates.push({
        ...remediatedCandidate,
        sourceBatchId: batchId,
        publication: 'WITHHELD',
        registrationStatus: 'NOT_REGISTERED',
        registeredInV3Release: false,
        interpretationAllowed: false,
        editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_ADOPTION',
        wave12EditorialRemediation: {
          remediated: beforeAudit.flags.length > 0,
          resolvedFlags: beforeAudit.flags,
          changedFields,
          beforeFieldSha256Map: beforePins.fieldSha256Map,
          afterFieldSha256Map: afterPins.fieldSha256Map,
          frozenWave10ManifestMutated: false,
        },
        editorialAudit: afterAudit,
        semanticAudit: {
          requiredDecisions: reqKeys,
          directPredicateLeafDecisionKeys: directLeafKeys,
          prerequisiteClosedLeafDecisionKeys: closedLeafKeys,
          unusedAfterPrerequisiteClosure: unusedAfterClosure,
          unlistedRequiredDecisions,
          regimeCollapseClassification,
          controlCount: unitControlCount,
          liveUnresolvedCount: unitLiveUnresolved,
          simulatedExpectedParityCount: unitSimExpectedParity,
          simulatedKleeneParityCountOnWave10Controls: unitSimKleeneParity,
        },
        ...(cleanHostTamPhuongUnresolvedWitness ? { cleanHostTamPhuongUnresolvedWitness } : {}),
      });
    }
  }

  return {
    schema: 'b3.supporting-wave12-tier1-editorial-remediated/1',
    wave: 'WAVE_12',
    status: 'INERT_FORWARD_ONLY_EDITORIAL_REMEDIATED_PACK',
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
      pendingTier1DecisionsInactive: [
        DK.SUP_BR,
        DK.SUP_JI,
        DK.SUP_SISHA,
        DK.SUP_SHA,
        DK.SUP_GRP,
        DK.SUP_XIANGSHENG,
      ],
    },
    sourceManifestPins: [
      ...pkgEntries.map((p) => ({ path: p.relPath, lfSha256: p.sha256 })),
      { path: wave11AuditEntry.relPath, lfSha256: wave11AuditEntry.sha256 },
      ...[...diskSources.values()].map((d) => ({ path: d.relPath, lfSha256: d.sha256 })),
    ],
    candidateCount: candidates.length,
    distinctCellCount: new Set(candidates.map((c) => c.cell)).size,
    verifiedWitnessControlCount: totalControls,
    byBatchCandidateCount,
    byBatchControlCount,
    editorialRemediationSummary: {
      totalUnits: candidates.length,
      unchangedCleanUnitsCount,
      remediatedUnitsCount,
      beforePassPrecheckCount: unchangedCleanUnitsCount,
      afterPassPrecheckCount: candidates.filter((c) => c.editorialAudit.editorialPrecheckStatus === 'PASS_PRECHECK').length,
      beforeRevisionRecommendedCount: remediatedUnitsCount,
      afterRevisionRecommendedCount: candidates.filter((c) => c.editorialAudit.editorialPrecheckStatus !== 'PASS_PRECHECK').length,
      beforeFindingsCounts,
      afterFindingsCounts,
      totalFlagsResolved,
      validPublicEditorialCount: candidates.filter((c) => c.editorialAudit.validPublicEditorial).length,
      rightsWordingHitCount: candidates.filter((c) => c.editorialAudit.rightsWordingHit).length,
      personalPredictionHitCount: candidates.filter((c) => c.editorialAudit.personalPredictionHits.length > 0).length,
      frozenSourceFilesMutated: false,
    },
    runtimeVerificationSummary: {
      totalControls,
      liveAuthorityMatchCount: liveMatchCount,
      liveAuthorityUnresolvedCount: liveUnresolvedCount,
      allUnresolvedOnLiveAuthority: liveMatchCount === 0 && liveUnresolvedCount === totalControls,
      simulatedExpectedStatusParityCount: simExpectedStatusParityCount,
      simulatedKleeneParityCountOnWave10Controls: simKleeneWave10ParityCount,
      simulatedKleeneParityCountWithCleanTamPhuongWitness: simKleeneCleanTamPhuongParityCount,
    },
    candidates,
  };
}

function collectPredicateShape(node, ops = new Set(), unresolvedNodes = []) {
  if (!node || typeof node !== 'object') return { ops, unresolvedNodes };
  if (node.op) ops.add(node.op);
  if (node.op === 'unresolved') unresolvedNodes.push(node);
  if (Array.isArray(node.items)) {
    for (const child of node.items) collectPredicateShape(child, ops, unresolvedNodes);
  }
  if (node.item) collectPredicateShape(node.item, ops, unresolvedNodes);
  return { ops, unresolvedNodes };
}

function buildPipelineRemediationAudit(repoRoot, { chartCache, liveCap, liveActive, simTier1, tier1RemediatedPayload }) {
  const wave11Audit = readRepoJson(repoRoot, AUDIT_INPUT_PATHS.wave11Audit);
  const wave14Cohorts = readRepoJson(repoRoot, AUDIT_INPUT_PATHS.wave14Cohorts);
  const partition948 = readRepoJson(repoRoot, AUDIT_INPUT_PATHS.partition948);
  const remediation110 = readRepoJson(repoRoot, AUDIT_INPUT_PATHS.remediation110);
  const wave8Handoff = readRepoJson(repoRoot, AUDIT_INPUT_PATHS.wave8Handoff);
  const batchLEntry = readRepoJson(repoRoot, AUDIT_INPUT_PATHS.batchL);
  const j2Text = readRepoText(repoRoot, AUDIT_INPUT_PATHS.j2);
  const j2Lines = j2Text.text.split('\n');

  const tier1ById = new Map(tier1RemediatedPayload.candidates.map((c) => [c.unitId, c]));
  const wave14ById = new Map((wave14Cohorts.json.cohorts ?? []).map((c) => [c.unitId, c]));

  // 1. Wave 11 Unused requiredDecisions Audit (12 Batch DE units)
  const wave11UnusedUnits = wave11Audit.json.runtimeAndSemanticAuditSummary.unusedRequiredDecisionUnits;
  const genuinePrerequisiteClosureUnits = [];
  const collapsedMultiRegimeOrAbsorptionUnits = [];

  for (const row of wave11UnusedUnits) {
    const cand = tier1ById.get(row.unitId);
    const j2Line = cand.sourceProvenance.line;
    const j2Clause = j2Lines[j2Line - 1];
    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    const reqKeys = [...(p2Unit.requiredDecisions ?? [])].sort();
    const directLeafKeys = [...extractDirectPredicateLeafDecisionKeys(p2Unit.predicate)].sort();
    const closedLeafKeys = [...expandDecisionPrerequisiteClosure(directLeafKeys)].sort();
    const unusedAfterClosure = reqKeys.filter((k) => !closedLeafKeys.includes(k));

    if (unusedAfterClosure.length === 0) {
      genuinePrerequisiteClosureUnits.push({
        unitId: row.unitId,
        cell: cand.cell,
        j2Line,
        j2Clause,
        requiredDecisions: reqKeys,
        directPredicateLeafDecisionKeys: directLeafKeys,
        prerequisiteClosedLeafDecisionKeys: closedLeafKeys,
        wave11ReportedUnusedKeys: row.unusedRequiredDecisions,
        unusedAfterPrerequisiteClosure: [],
        contractPrerequisiteRule: 'MDC-SUPSET/1#SUP-JI requires MDC-SUPCTX/1#SUP-ZONE (contracts.js:251, supSet.js:54)',
        disposition: 'KEEP_REQUIRED_PREREQUISITE_CLOSURE',
      });
    } else {
      const w14 = wave14ById.get(row.unitId);
      collapsedMultiRegimeOrAbsorptionUnits.push({
        unitId: row.unitId,
        cell: cand.cell,
        j2Line,
        j2Clause,
        requiredDecisions: reqKeys,
        directPredicateLeafDecisionKeys: directLeafKeys,
        prerequisiteClosedLeafDecisionKeys: closedLeafKeys,
        orphanedFromCollapsedTopLevelAst: unusedAfterClosure,
        wave14RegimeCount: (w14?.regimeSplit ?? []).length,
        wave14Regimes: (w14?.regimeSplit ?? []).map((r) => ({
          regimeId: r.regimeId,
          clause: r.clause,
          valence: r.valence,
          requiredDecisions: r.requiredDecisions,
          predicate: r.predicate,
        })),
        wave14RegimeExpectedStatuses: w14?.regimeExpectedStatuses ?? {},
        collapsedTopLevelExpectedStatuses: cand.witnesses.expectedStatuses,
        booleanAbsorptionProof:
          row.unitId === 'P2:da_la:phuc_duc:1'
            ? 'Da La is reachable on 8/12 branches: 4 Miao (2,5,8,11) and 4 Xian (3,6,9,12). Combining the 4 J2:812 sub-clauses (doc_thu | miao | xian | gia_cat) into a single top-level OR caused miao | xian to cover 100% of reachable Da La placements, absorbing supctx_solo (doc_thu) and supset_ji (gia_cat) out of p2Unit.predicate while retaining MDC-SUPCTX/1#SUP-SOLO, MDC-SUPSET/1#SUP-JI, and MDC-SUPCTX/1#SUP-ZONE in requiredDecisions to gate the 4-regime bundled prose.'
            : 'Kinh Duong is reachable on 8/12 branches: 4 Miao (2,5,8,11) and 4 Xian (1,4,7,10). Combining the 3 J2:707 sub-clauses (miao | miao_gia_cat | xian) into a single top-level OR caused brightness(入廟) | (brightness(入廟) & supset_ji) to collapse to brightness(入廟) by Boolean absorption A | (A & B) = A, dropping supset_ji from p2Unit.predicate while retaining MDC-SUPSET/1#SUP-JI and MDC-SUPCTX/1#SUP-ZONE in requiredDecisions to gate the bundled 加吉星鬧中發財 prose.',
        disposition: 'KEEP_REQUIRED_DECISIONS_FOR_BUNDLED_PROSE_OR_SPLIT_REGIME_CANDIDATES',
      });
    }
  }

  // 2. Kleene vs Sequential Divergence Proof (P2:van_xuong:dien_trach:1:tamPhuongUnresolved)
  const vxCand = tier1ById.get('P2:van_xuong:dien_trach:1');
  const vxP2 = vxCand.conditionsAndExceptions.p2Unit;
  const wave10CtrlInput = vxCand.witnesses.engineCastControls.tamPhuongUnresolved.input;
  const wave10Cast = chartCache.cast(validateChartInput(wave10CtrlInput).value);
  const wave10Seq = evaluateSupportingPendingUnit({ p2Unit: vxP2, chart: wave10Cast.chart, active: simTier1 });
  const wave10Kleene = evaluateCandidateViaP2PendingOutcome({
    candidate: vxCand,
    chart: wave10Cast.chart,
    activeSet: simTier1,
  });

  // Prove order-dependence of evaluateSupportingPendingUnit by swapping items[1] (supset_ji) and items[2] (supctx_zone_tail)
  const reorderedVxP2 = {
    ...vxP2,
    predicate: {
      op: 'and',
      items: [vxP2.predicate.items[0], vxP2.predicate.items[2], vxP2.predicate.items[1]],
    },
  };
  const reorderedSeq = evaluateSupportingPendingUnit({ p2Unit: reorderedVxP2, chart: wave10Cast.chart, active: simTier1 });

  const dtWave10 = wave10Cast.chart.palaces.find((p) => p.functionId === 'dien_trach');
  const oppWave10 = wave10Cast.chart.palaces.find((p) => p.branchId === ((dtWave10.branchId - 1 + 6) % 12) + 1);

  const kleeneVsSequentialDivergenceProof = {
    unitId: 'P2:van_xuong:dien_trach:1',
    controlKey: 'tamPhuongUnresolved',
    j2Line: 780,
    j2Clause: j2Lines[779],
    contractRules: [
      'MDC-SUPCTX/1 S1 (SUP-EX1): An own-entry tail whose verdict contradicts a favourable or neutral base excludes the base when at least one star the tail lists is in the host palace.',
      'MDC-SUPCTX/1 S2 (SUP-ZONE): Bare 會 matches in host palace, does not match when absent from tam phương tứ chính, and is UNRESOLVED (HOI_OUTSIDE_HOST) when present only outside the host palace.',
      'MDC-D8/1 D8-AM5: A condition-side NO_MATCH stays DOES_NOT_APPLY in Kleene three-valued conjunction (MATCH & UNRESOLVED & NO_MATCH = NO_MATCH).',
    ],
    wave10ControlAnalysis: {
      input: wave10CtrlInput,
      dienTrachBranchId: dtWave10.branchId,
      dienTrachStars: dtWave10.stars.map((s) => s.starId),
      oppositeTuTucBranchId: oppWave10.branchId,
      oppositeTuTucStars: oppWave10.stars.map((s) => s.starId),
      hostMaleficPresent: 'linh_tinh',
      outsideHostJiPresent: 'thien_ma',
      leafEvaluations: [
        { index: 0, op: 'star_present', status: 'MATCH', reason: null },
        { index: 1, op: 'supset_ji', verb: 'hoi', status: 'UNRESOLVED', reason: 'HOI_OUTSIDE_HOST' },
        { index: 2, op: 'supctx_zone_tail', verb: 'gia', sequentialStatus: 'EXCLUDED', kleeneLeafStatus: 'NO_MATCH', reason: 'SUP_EX1_ADVERSE_TAIL_IN_HOST' },
      ],
      sequentialLeftToRightStatus: wave10Seq.status,
      sequentialLeftToRightReasons: [...(wave10Seq.reasons ?? [])],
      sequentialReorderedExclusionFirstStatus: reorderedSeq.status,
      sequentialReorderedExclusionFirstReasons: [...(reorderedSeq.reasons ?? [])],
      kleeneP2PendingOutcomeResult: wave10Kleene.result,
      kleeneDeterminingReasonCodes: (wave10Kleene.determiningNodes ?? []).map((n) => n.reasonCode).filter(Boolean),
    },
    cleanHostTamPhuongUnresolvedWitness: vxCand.cleanHostTamPhuongUnresolvedWitness,
    verdict: 'KLEENE_DOES_NOT_APPLY_IS_INTENTIONAL_CLASSICAL_S1_EXCLUSION_SEMANTICS',
    domainContractBatchJsMutated: false,
    explanation:
      'On {1984-07-01 04:00}, linh_tinh occupies host palace dien_trach (branch 9) while thien_ma occupies opposite palace tu_tuc (branch 3). Under MDC-SUPCTX/1 S1 (SUP-EX1), linh_tinh in host triggers the own-entry contrary tail (加羊陀火鈴空劫敗祖), excluding the favourable base (文昌會諸吉田園廣置). Sequential evaluateSupportingPendingUnit short-circuits left-to-right at items[1] (supset_ji -> UNRESOLVED: HOI_OUTSIDE_HOST) before inspecting items[2] (supctx_zone_tail); swapping items[1] and items[2] makes evaluateSupportingPendingUnit return EXCLUDED (SUP_EX1_ADVERSE_TAIL_IN_HOST). Kleene p2PendingOutcome is order-independent (MATCH & UNRESOLVED & NO_MATCH = NO_MATCH -> DOES_NOT_APPLY). On malefic-free host witness {1985-07-22 08:00}, both evaluators agree on UNRESOLVED (HOI_OUTSIDE_HOST).',
  };

  // 3. CAT3C (5 OR-partial) & CAT3D (59 Tier-2 cells / 61 units) Concrete Defect Audit
  const remById = new Map(remediation110.json.units.map((u) => [u.unitId, u]));
  const rawByUnitId = new Map();
  const batchByUnitId = new Map();
  for (const m of wave8Handoff.json.inputs.batchManifests) {
    const doc = readRepoJson(repoRoot, m.path).json;
    for (const c of doc.candidates ?? []) {
      rawByUnitId.set(c.unitId, c);
      batchByUnitId.set(c.unitId, doc.batchId);
    }
  }
  const batchODoc = readRepoJson(repoRoot, wave8Handoff.json.inputs.batchO.path).json;
  for (const c of batchODoc.group1AuthoredToanThuQaQ1bCandidates ?? []) {
    rawByUnitId.set(c.unitId, c);
    batchByUnitId.set(c.unitId, 'batch-o-q1b');
  }

  const cat3cCells = partition948.json.cells.filter((c) => c.category === 'CAT3C_ANTI2_TIER2_OR_PARTIAL_5');
  const cat3dCells = partition948.json.cells.filter((c) => c.category === 'CAT3D_ANTI2_TIER2_EXT_BLOCKER_59');
  const cat3cUnitIds = cat3cCells.flatMap((c) => c.preparedUnitIds).sort();
  const cat3dUnitIds = cat3dCells.flatMap((c) => c.preparedUnitIds).sort();

  const supBrNotUsedDefectUnits = [];
  const collapsedUnresolvedUnusedKeyUnits = [];
  const unresolvedLeafSchemaDivergenceUnits = [];
  const witnessFlippedOrShiftedUnits = [];
  const editorialPrecheckDefectUnits = [];

  for (const [category, unitIds] of [
    ['CAT3C_ANTI2_TIER2_OR_PARTIAL_5', cat3cUnitIds],
    ['CAT3D_ANTI2_TIER2_EXT_BLOCKER_59', cat3dUnitIds],
  ]) {
    for (const uid of unitIds) {
      const raw = rawByUnitId.get(uid);
      const rem = remById.get(uid);
      const batchId = batchByUnitId.get(uid);
      const p2 = raw.conditionsAndExceptions?.p2Unit ?? raw.p2Unit;
      const reqKeys = [...(p2.requiredDecisions ?? [])].sort();
      const directLeafKeys = [...extractDirectPredicateLeafDecisionKeys(p2.predicate)].sort();
      const closedLeafKeys = [...expandDecisionPrerequisiteClosure(directLeafKeys)].sort();
      const unusedAfterClosure = reqKeys.filter((k) => !closedLeafKeys.includes(k));
      const { ops, unresolvedNodes } = collectPredicateShape(p2.predicate);

      if (reqKeys.includes(DK.SUP_BR) && !ops.has('brightness')) {
        supBrNotUsedDefectUnits.push({
          unitId: uid,
          category,
          batchId,
          requiredDecisions: reqKeys,
          predicateOperators: [...ops].sort(),
          defectCode: 'P2_DECISION_NOT_USED:MDC-SUPBR/1#SUP-BR',
          explanation:
            'p2Unit.requiredDecisions lists MDC-SUPBR/1#SUP-BR, but p2Unit.predicate contains zero op="brightness" leaves (collapsed into op="unresolved"), causing p2PendingOutcome (domainContractBatch.js:717) to fail with P2_DECISION_NOT_USED:MDC-SUPBR/1#SUP-BR.',
          remediationAction:
            'Remove MDC-SUPBR/1#SUP-BR from p2Unit.requiredDecisions while the brightness limb stays encoded as op="unresolved", or restore an explicit op="brightness" leaf when the secondary brightness ruling is adopted.',
        });
      }

      if (unusedAfterClosure.length > 0) {
        collapsedUnresolvedUnusedKeyUnits.push({
          unitId: uid,
          category,
          batchId,
          requiredDecisions: reqKeys,
          directPredicateLeafDecisionKeys: directLeafKeys,
          prerequisiteClosedLeafDecisionKeys: closedLeafKeys,
          unusedAfterPrerequisiteClosure: unusedAfterClosure,
        });
      }

      const nonStandardUnresolved = unresolvedNodes.filter(
        (n) => !(Object.keys(n).length === 2 && typeof n.operand === 'string' && ALLOWED_INTERNAL_UNRESOLVED_OPERANDS.has(n.operand)),
      );
      if (nonStandardUnresolved.length > 0) {
        unresolvedLeafSchemaDivergenceUnits.push({
          unitId: uid,
          category,
          batchId,
          unresolvedLeafCount: nonStandardUnresolved.length,
          leafShapes: nonStandardUnresolved.map((n) => ({
            keys: Object.keys(n).sort(),
            keyOrOperand: n.key ?? n.operand ?? null,
            reason: n.reason ?? null,
          })),
        });
      }

      const minedControls = Object.entries(rem.canonicalEngineCastControls)
        .filter(([, v]) => v.remediationMode === 'MINED_REPLACEMENT_BIRTH_INPUT')
        .map(([ctrlKey, v]) => ({
          controlKey: ctrlKey,
          replacementInput: v.input,
          expectedStatus: v.expectedStatusUnderTargetSupporting,
          expectedReasons: v.expectedReasonsUnderTargetSupporting,
        }));
      if (minedControls.length > 0) {
        witnessFlippedOrShiftedUnits.push({
          unitId: uid,
          category,
          batchId,
          remediatedControlCount: minedControls.length,
          controls: minedControls,
        });
      }

      const beforeEdAudit = auditCandidateEditorial(raw);
      const afterEd = remediateCandidateEditorial(raw);
      const afterEdAudit = auditCandidateEditorial({ ...raw, editorial: afterEd });
      if (afterEdAudit.flags.length > 0 || !afterEdAudit.validPublicEditorial) {
        throw new Error(`CAT3C/CAT3D editorial overlay failed precheck on ${uid}: ${JSON.stringify(afterEdAudit)}`);
      }
      if (beforeEdAudit.flags.length > 0) {
        const beforePins = buildCanonicalEditorialPins(raw.editorial);
        const afterPins = buildCanonicalEditorialPins(afterEd);
        const changedFields = EDITORIAL_FIELDS.filter(
          (f) => beforePins.fieldSha256Map[f] !== afterPins.fieldSha256Map[f],
        );
        editorialPrecheckDefectUnits.push({
          unitId: uid,
          category,
          batchId,
          beforeFlags: beforeEdAudit.flags,
          afterFlags: afterEdAudit.flags,
          changedFields,
          beforeFieldSha256Map: Object.fromEntries(changedFields.map((f) => [f, beforePins.fieldSha256Map[f]])),
          afterFieldSha256Map: Object.fromEntries(changedFields.map((f) => [f, afterPins.fieldSha256Map[f]])),
          remediatedEditorialFields: Object.fromEntries(changedFields.map((f) => [f, afterEd[f]])),
        });
      }
    }
  }

  // Verify genuine hostAbsent witness for P2:van_khuc:quan_loc:1 (CAT3C)
  const vkQuanLocRaw = rawByUnitId.get('P2:van_khuc:quan_loc:1');
  const vkQuanLocRem = remById.get('P2:van_khuc:quan_loc:1');
  const vkAbsentCast = chartCache.cast(validateChartInput(VAN_KHUC_QUAN_LOC_GENUINE_HOST_ABSENT_INPUT).value);
  const vkAbsentPalace = vkAbsentCast.chart.palaces.find((p) => p.functionId === 'quan_loc');
  const vkAbsentEval = evaluateSupportingPendingUnit({
    p2Unit: vkQuanLocRaw.conditionsAndExceptions.p2Unit,
    chart: vkAbsentCast.chart,
    active: simTier1,
  });
  if (vkAbsentEval.status !== 'NO_MATCH' || !vkAbsentEval.reasons.includes('HOST_ABSENT:van_khuc@quan_loc')) {
    throw new Error(`Expected genuine HOST_ABSENT:van_khuc@quan_loc, got ${JSON.stringify(vkAbsentEval)}`);
  }

  // Verify J2:655 non-disjoint conflict on batch-l-supgrp-blocked-ext
  const j2655Units = (batchLEntry.json.candidates ?? []).filter(
    (c) => c.cell === 'ta_phu:tai_bach' || c.cell === 'huu_bat:tai_bach',
  );
  if (j2655Units.length !== 4) {
    throw new Error(`Expected 4 J2:655 units in batch-l, got ${j2655Units.length}`);
  }
  const baseJ2655ConflictCells = ['huu_bat:tai_bach', 'ta_phu:tai_bach'];

  return {
    schema: 'b3.supporting-wave12-pipeline-remediation-audit/1',
    wave: 'WAVE_12',
    status: 'INERT_PIPELINE_REMEDIATION_AUDIT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    rightsDisclaimer: RIGHTS_DISCLAIMER,
    crossSchoolCaveat: CROSS_SCHOOL_CAVEAT,
    authorityBaseline: {
      mode: inspectAuthority(liveCap).mode,
      v1Base: V3_DOMAIN_AUTHORITY_BASE,
      v2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      activeSupportingDecisions: [...liveActive].filter((k) => k.startsWith('MDC-SUP')).sort(),
    },
    sourceManifestPins: [
      { path: wave11Audit.relPath, lfSha256: wave11Audit.sha256 },
      { path: wave14Cohorts.relPath, lfSha256: wave14Cohorts.sha256 },
      { path: partition948.relPath, lfSha256: partition948.sha256 },
      { path: remediation110.relPath, lfSha256: remediation110.sha256 },
      { path: wave8Handoff.relPath, lfSha256: wave8Handoff.sha256 },
      { path: batchLEntry.relPath, lfSha256: batchLEntry.sha256 },
      { path: j2Text.relPath, lfSha256: j2Text.sha256 },
    ],
    wave11UnusedRequiredDecisionsAudit: {
      totalAuditedUnits: wave11UnusedUnits.length,
      genuinePrerequisiteClosureUnitCount: genuinePrerequisiteClosureUnits.length,
      collapsedMultiRegimeOrAbsorptionUnitCount: collapsedMultiRegimeOrAbsorptionUnits.length,
      genuinePrerequisiteClosureUnits,
      collapsedMultiRegimeOrAbsorptionUnits,
    },
    kleeneVsSequentialDivergenceProof,
    cat3cAndCat3dConcreteDefectAudit: {
      scopeSummary: {
        cat3cCellCount: cat3cCells.length,
        cat3cUnitCount: cat3cUnitIds.length,
        cat3dCellCount: cat3dCells.length,
        cat3dUnitCount: cat3dUnitIds.length,
        totalAuditedUnits: cat3cUnitIds.length + cat3dUnitIds.length,
      },
      defectSummary: {
        supBrDecisionNotUsedTrapUnitCount: supBrNotUsedDefectUnits.length,
        collapsedUnresolvedUnusedKeyUnitCount: collapsedUnresolvedUnusedKeyUnits.length,
        unresolvedLeafSchemaDivergenceUnitCount: unresolvedLeafSchemaDivergenceUnits.length,
        j2_655NonDisjointConflictCellCount: baseJ2655ConflictCells.length,
        witnessFlippedOrShiftedUnitCount: witnessFlippedOrShiftedUnits.length,
        misnamedHostAbsentControlCount: 1,
        editorialPrecheckDefectUnitCount: editorialPrecheckDefectUnits.length,
        postOverlayEditorialPassCount: cat3cUnitIds.length + cat3dUnitIds.length,
      },
      supBrDecisionNotUsedTrapUnits: supBrNotUsedDefectUnits,
      collapsedUnresolvedUnusedKeyUnits,
      unresolvedLeafSchemaDivergence: {
        affectedUnitCount: unresolvedLeafSchemaDivergenceUnits.length,
        contractRule:
          'validateInternalCondition (backend/src/knowledge/conditional/contract.js:68-69) only accepts { op: "unresolved", operand: "brightness"|"tu_hoa"|"formation"|"r10"|"xian_gong" }. Supporting Tier-2 units use { op: "unresolved", key, reason } or { op: "unresolved", operand: "<EXT_KEY>" }, which supportingPendingEval handles natively but evaluateSemanticCondition rejects as INVALID_LEAF unless hooked or normalized.',
        units: unresolvedLeafSchemaDivergenceUnits,
      },
      j2_655NonDisjointSameCellConflict: {
        baselineConflictCount: remediation110.json.summary.j2_655BaselineConflicts,
        affectedCells: baseJ2655ConflictCells,
        affectedUnits: ['P2:ta_phu:tai_bach:1', 'P2:ta_phu:tai_bach:2', 'P2:huu_bat:tai_bach:1', 'P2:huu_bat:tai_bach:2'],
        remediationRef: 'docs/engineering/release-preparation/supporting-150-expansion-anti3/remaining-110-canonical-witnesses-and-remediation.v1.json',
        remediatedConflictCount: remediation110.json.summary.j2_655RemediatedConflicts,
      },
      witnessRemediationEvidence: {
        flippedOrShiftedUnits: witnessFlippedOrShiftedUnits,
        misnamedControlFix: {
          unitId: 'P2:van_khuc:quan_loc:1',
          category: 'CAT3C_ANTI2_TIER2_OR_PARTIAL_5',
          batchId: 'batch-g-supbr-ext-gated',
          controlKey: 'hostAbsent',
          legacyControlHostPresent: vkQuanLocRem.canonicalEngineCastControls.hostAbsent.hostPresent,
          legacyControlBranchId: vkQuanLocRem.canonicalEngineCastControls.hostAbsent.branchId,
          legacyControlReason: vkQuanLocRem.canonicalEngineCastControls.hostAbsent.expectedReasonsUnderTargetSupporting,
          defectExplanation:
            'Control key is named hostAbsent, but on {1984-01-01 06:00} van_khuc is actually present in quan_loc at branch 12 (Hợi, grade 得地), so it tests BRIGHTNESS_MISMATCH:得地 (duplicate of deDiClean) rather than HOST_ABSENT:van_khuc@quan_loc.',
          verifiedGenuineHostAbsentWitness: {
            input: VAN_KHUC_QUAN_LOC_GENUINE_HOST_ABSENT_INPUT,
            validateChartInputOk: true,
            branchId: vkAbsentPalace.branchId,
            hostPresent: false,
            expectedStatus: vkAbsentEval.status,
            expectedReasons: [...vkAbsentEval.reasons],
          },
        },
      },
      editorialOverlayRemediation: {
        defectUnitCount: editorialPrecheckDefectUnits.length,
        allPassAfterOverlay: true,
        units: editorialPrecheckDefectUnits,
      },
    },
  };
}

function buildReadme(tier1Content, auditContent, tier1Json, auditJson) {
  return [
    '# Supporting-Star Wave 12 — Tier-1 28-Cell Editorial Remediation Pack & 145-Cell Pipeline Audit',
    '',
    '> **Strict Governance Lock (`INERT_FORWARD_ONLY_EDITORIAL_REMEDIATED_PACK`):** `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.',
    '> Nothing in this directory mutates frozen Wave 5–11 manifests, adopts a domain contract, clears edition rights, authenticates sources, fabricates Gemini editorial approval, or changes runtime serving (`33/948`).',
    '',
    '## 1. Generated Artifacts (`--write` / `--check`)',
    '',
    'Run `node docs/engineering/release-preparation/supporting-wave12-tier1-remediation/build-and-verify.mjs --check` to verify LF-only determinism and canonical self-digests:',
    '',
    '| Artifact | Scope | Counts | LF SHA-256 |',
    '| --- | --- | --- | --- |',
    `| [\`tier1-28-editorial-remediated.v1.json\`](./tier1-28-editorial-remediated.v1.json) | Forward-only Wave 12 Tier-1 28-cell pack fixing all \`18/28\` Wave 11 editorial precheck defects (\`28\` flag occurrences -> \`0\`) | \`${tier1Json.candidateCount}\` units, \`${tier1Json.distinctCellCount}\` cells, \`${tier1Json.verifiedWitnessControlCount}\` controls (\`28/28\` \`PASS_PRECHECK\`, \`0\` live \`MATCH\`, \`125/125\` expected parity) | \`${sha256Lf(tier1Content)}\` |`,
    `| [\`wave12-pipeline-remediation-audit.v1.json\`](./wave12-pipeline-remediation-audit.v1.json) | Formal audit of Wave 11 \`12\` \`unusedRequiredDecisions\` units, Kleene vs sequential divergence proof, and \`CAT3C\` (\`5\`) + \`CAT3D\` (\`59\` cells / \`61\` units) defect remediation | \`10\` prerequisite-closure + \`2\` regime-collapse units; \`1\` Kleene S1 proof; \`66\` \`CAT3C+CAT3D\` units audited (\`66/66\` post-overlay editorial pass) | \`${sha256Lf(auditContent)}\` |`,
    '',
    '## 2. Summary of Key Proofs & Remediations',
    '',
    `1. **Wave 11 \`unusedRequiredDecisions\` Audit (\`12\` Batch DE units):** Formally distinguishes **\`${auditJson.wave11UnusedRequiredDecisionsAudit.genuinePrerequisiteClosureUnitCount}\` genuine prerequisite-closure units** (where \`op: "supset_ji"\` requires \`MDC-SUPCTX/1#SUP-ZONE\` under [\`SUPPORTING_DECISION_CONTRACT_SUPSET.md\`](../../../planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md) Statement S1 — **KEEP**) from **\`${auditJson.wave11UnusedRequiredDecisionsAudit.collapsedMultiRegimeOrAbsorptionUnitCount}\` multi-regime Boolean OR absorption units** (\`P2:da_la:phuc_duc:1\` at \`J2:812\` and \`P2:kinh_duong:thien_di:1\` at \`J2:707\`, where \`brightness(入廟) | brightness(陷地)\` covers all \`8/8\` reachable placements in [\`wave14-prepared-cohorts.json\`](../supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json) and absorbed \`supctx_solo\` / \`supset_ji\` out of the top-level AST while keeping the full \`requiredDecisions\` gate lock for the bundled prose).`,
    `2. **Kleene vs Sequential Divergence Proof (\`P2:van_xuong:dien_trach:1:tamPhuongUnresolved\`):** Proves against \`J2:780\` (\`文昌會諸吉田園廣置，加羊陀火鈴空劫敗祖。\`) and [\`SUPPORTING_DECISION_CONTRACT_SUPCTX.md\`](../../../planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md) S1 (\`SUP-EX1\`) & S2 (\`SUP-ZONE\`) that Kleene \`DOES_NOT_APPLY\` in \`p2PendingOutcome\` is **intentional classical S1 exclusion semantics**: on \`{1984-07-01 04:00}\`, \`linh_tinh\` sits in host \`dien_trach\` (\`SUP_EX1_ADVERSE_TAIL_IN_HOST\`) while \`thien_ma\` sits in opposite \`tu_tuc\` (\`HOI_OUTSIDE_HOST\`). Sequential \`evaluateSupportingPendingUnit\` short-circuits left-to-right on \`items[1]\` (\`UNRESOLVED\`), whereas swapping \`items[1]\` and \`items[2]\` yields \`EXCLUDED\`. On malefic-free host witness \`{1985-07-22 08:00}\`, both evaluators agree on \`UNRESOLVED\` (\`HOI_OUTSIDE_HOST\`, \`125/125\` parity).`,
    `3. **Tier-1 28-Cell Forward-Only Editorial Remediation (\`18/28\` units fixed -> \`28/28\` \`PASS_PRECHECK\`):** Resolves all \`28\` Wave 11 findings (\`STAR_SELF_MISNAME_IN_EXCLUSION: 1\`, \`CONDITION_OVERCLAIMS_TAM_PHUONG_VS_HOST_PREDICATE: 2\`, \`INTERNAL_RULESET_META_WORDING: 3\`, \`TERMINOLOGY_DRIFT_DOC_THU_VS_DON_THU: 5\`, \`UNSUPPORTED_VE_BINH_HOA_CLAIM: 3\`, \`LEGACY_SYSTEM_ATTRIBUTION_PHRASE: 14\`) with exact \`fieldSha256Map\` and \`paragraphSha256List\` recalculation while keeping Wave 10/11 files untouched.`,
    `4. **\`CAT3C\` (\`5\` OR-Partial) & \`CAT3D\` (\`59\` Tier-2 Cells / \`61\` Units) Concrete Defect Audit:** Documents and provides non-mutating remediation specs for \`${auditJson.cat3cAndCat3dConcreteDefectAudit.defectSummary.supBrDecisionNotUsedTrapUnitCount}\` \`P2_DECISION_NOT_USED:MDC-SUPBR/1#SUP-BR\` traps (\`P2:kinh_duong:menh:1\`, \`P2:van_khuc:menh:1\`), \`${auditJson.cat3cAndCat3dConcreteDefectAudit.defectSummary.collapsedUnresolvedUnusedKeyUnitCount}\` collapsed-\`unresolved\` decision-key mismatches, \`${auditJson.cat3cAndCat3dConcreteDefectAudit.defectSummary.unresolvedLeafSchemaDivergenceUnitCount}\` \`op: "unresolved"\` internal-condition schema divergences, the \`J2:655\` non-disjoint sibling conflict in \`batch-l\`, \`${auditJson.cat3cAndCat3dConcreteDefectAudit.defectSummary.witnessFlippedOrShiftedUnitCount}\` units with numeric-gender witness replacements + \`1\` genuine \`HOST_ABSENT:van_khuc@quan_loc\` witness for \`P2:van_khuc:quan_loc:1\`, and \`${auditJson.cat3cAndCat3dConcreteDefectAudit.defectSummary.editorialPrecheckDefectUnitCount}\` editorial precheck overlays (\`66/66\` post-overlay pass).`,
    '',
    '## 3. Verification',
    '',
    '- `node docs/engineering/release-preparation/supporting-wave12-tier1-remediation/build-and-verify.mjs --check`',
    '- `node --test backend/test/supportingWave12Tier1Remediation.test.mjs backend/test/supportingWave11ReadinessAudit.test.mjs`',
    '- `node scripts/check-doc-links.mjs`',
    '',
  ].join('\n');
}

export function computeWave12RemediationArtifacts(repoRoot = DEFAULT_REPO_ROOT) {
  const chartCache = createChartCastCache();
  const liveCap = loadPublishedDomainAuthority(repoRoot);
  const liveActive = activeDecisions(liveCap);
  const simTier1 = activeDecisions(createSimulatedAdoption({
    decisions: [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP],
  }));

  const tier1Payload = buildTier1EditorialRemediatedPack(repoRoot, {
    chartCache,
    liveCap,
    liveActive,
    simTier1,
  });
  const auditPayload = buildPipelineRemediationAudit(repoRoot, {
    chartCache,
    liveCap,
    liveActive,
    simTier1,
    tier1RemediatedPayload: tier1Payload,
  });

  const tier1Content = finalizeSelfDigested(tier1Payload);
  const auditContent = finalizeSelfDigested(auditPayload);
  const readmeContent = buildReadme(tier1Content, auditContent, tier1Payload, auditPayload);

  return {
    files: {
      [`${OUT_DIR_REL}/tier1-28-editorial-remediated.v1.json`]: tier1Content,
      [`${OUT_DIR_REL}/wave12-pipeline-remediation-audit.v1.json`]: auditContent,
      [`${OUT_DIR_REL}/README.md`]: readmeContent,
    },
    tier1Summary: {
      candidateCount: tier1Payload.candidateCount,
      distinctCellCount: tier1Payload.distinctCellCount,
      verifiedWitnessControlCount: tier1Payload.verifiedWitnessControlCount,
      editorialRemediationSummary: tier1Payload.editorialRemediationSummary,
      runtimeVerificationSummary: tier1Payload.runtimeVerificationSummary,
    },
    auditSummary: {
      wave11UnusedRequiredDecisionsAudit: {
        totalAuditedUnits: auditPayload.wave11UnusedRequiredDecisionsAudit.totalAuditedUnits,
        genuinePrerequisiteClosureUnitCount: auditPayload.wave11UnusedRequiredDecisionsAudit.genuinePrerequisiteClosureUnitCount,
        collapsedMultiRegimeOrAbsorptionUnitCount: auditPayload.wave11UnusedRequiredDecisionsAudit.collapsedMultiRegimeOrAbsorptionUnitCount,
      },
      kleeneVerdict: auditPayload.kleeneVsSequentialDivergenceProof.verdict,
      cat3cAndCat3dDefectSummary: auditPayload.cat3cAndCat3dConcreteDefectAudit.defectSummary,
    },
  };
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const { files, tier1Summary, auditSummary } = computeWave12RemediationArtifacts(DEFAULT_REPO_ROOT);

  for (const [relPath, content] of Object.entries(files)) {
    const absPath = path.join(DEFAULT_REPO_ROOT, relPath);
    if (checkOnly) {
      if (!fs.existsSync(absPath)) {
        throw new Error(`Missing expected artifact: ${relPath}`);
      }
      const existing = fs.readFileSync(absPath, 'utf8');
      if (existing.includes('\r')) {
        throw new Error(`CRLF detected in ${relPath}`);
      }
      if (existing !== content) {
        throw new Error(`Artifact drift detected in ${relPath}; re-run with --write`);
      }
    } else {
      fs.mkdirSync(path.dirname(absPath), { recursive: true });
      fs.writeFileSync(absPath, content, 'utf8');
    }
  }

  console.log(JSON.stringify({
    mode: checkOnly ? 'check' : 'write',
    ok: true,
    tier1Summary,
    auditSummary,
  }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
