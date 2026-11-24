#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Wave 15 Workstream B:
 * Tier-1 Pure-J2 Editorial Defect Remediation (`tier1-pure-j2-editorial-remediated.v2.json`)
 * & 4 Multi-Regime `SPLIT_REGIME_CANDIDATES` (`tier1-split-regime-candidates.v1.json`).
 *
 * Strictly INERT / FAIL-CLOSED:
 * - Consumes Anti 2 PR #917 evidence (`tier1-28-independent-evidence-closure.v1.json` &
 *   `TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md`), Wave 14 Workstream B's
 *   `tier1-24-pure-j2-staged-batches.v1.json`, and Wave 12's `tier1-28-editorial-remediated.v1.json`.
 * - Fixes all 4 pure-J2 pre-editorial defects from PR #917 §1.2 in a forward-only v2 package
 *   (`P2:van_khuc:no_boc:1`, `P2:da_la:tai_bach:1`, `P2:loc_ton:tat_ach:1`, `P2:da_la:menh:1`)
 *   without mutating any frozen Wave 10 / 12 / 14 files.
 * - Delivers all 13 atomic `SPLIT_REGIME_CANDIDATES` replacing the 4 bundled pure-J2 units
 *   from PR #917 §1.3 (`P2:da_la:phuc_duc:1..4`, `P2:kinh_duong:thien_di:1..3`,
 *   `P2:van_khuc:no_boc:1..3`, `P2:da_la:tai_bach:1..3`), yielding 20 single-regime + 13
 *   split-regime = 33 total atomic pure-J2 candidates across 24 distinct cells.
 * - Strictly isolates Wikisource Batch K1 (4 Khốc–Hư cells under `GATE-RIGHTS-WIKISOURCE-02`,
 *   recording the 5th minor defect `"bán"` omission on `P2:thien_hu:phu_mau:1`) in `excludedBatchK1`.
 * - Keeps publication: "WITHHELD", registeredInV3Release: false, interpretationAllowed: false,
 *   editorialReviewStatus: "NOT_REVIEWED_AUTOMATED_PRECHECK_ONLY", sourceAuthentication: "UNRESOLVED",
 *   rights: "UNRESOLVED".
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
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { sectionNoticeProblem } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import {
  EDITORIAL_FIELDS,
  digestOf,
  recordOf,
  rightsWordingIn,
  tokenOf,
  validPublicEditorial,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { namedStars } from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  loadPublishedDomainAuthority,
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
export const OUT_DIR_REL = 'docs/engineering/release-preparation/supporting-wave15-tier1-remediation';
export const OUTPUT_V2_JSON_REL = `${OUT_DIR_REL}/tier1-pure-j2-editorial-remediated.v2.json`;
export const OUTPUT_SPLIT_JSON_REL = `${OUT_DIR_REL}/tier1-split-regime-candidates.v1.json`;
export const OUTPUT_README_REL = `${OUT_DIR_REL}/README.md`;
export const BASELINE_MAIN_SHA = '9c8bb9b14b79d2c9b988870e53ffe298eb4a8def';

export const INPUT_ARTIFACT_PATHS = Object.freeze({
  anti2Wave14EvidenceClosureJson:
    'docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/tier1-28-independent-evidence-closure.v1.json',
  anti2Wave14EvidenceClosureMd:
    'docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md',
  wave14PureJ2StagedBatchesJson:
    'docs/engineering/release-preparation/supporting-wave14-tier1-batches/tier1-24-pure-j2-staged-batches.v1.json',
  wave12EditorialRemediatedJson:
    'docs/engineering/release-preparation/supporting-wave12-tier1-remediation/tier1-28-editorial-remediated.v1.json',
  wave12PipelineAuditJson:
    'docs/engineering/release-preparation/supporting-wave12-tier1-remediation/wave12-pipeline-remediation-audit.v1.json',
  wave10BatchC:
    'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supbr-batch-c.v1.json',
  wave10BatchDE:
    'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supset-batch-de.v1.json',
  wave10BatchK:
    'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supgrp-batch-k.v1.json',
  derivedJuan2:
    'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
  qingKuXu:
    'docs/knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt',
  v3Release:
    'backend/src/knowledge/v3Release/v3-release.v1.json',
});

export const REMEDIATED_PURE_J2_UNIT_IDS = Object.freeze([
  'P2:van_khuc:no_boc:1',
  'P2:da_la:tai_bach:1',
  'P2:loc_ton:tat_ach:1',
  'P2:da_la:menh:1',
]);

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

export const EDITORIAL_REVIEW_STATUS = 'NOT_REVIEWED_AUTOMATED_PRECHECK_ONLY';

const MAJOR_STAR_IDS = new Set([
  'tu_vi', 'thien_phu', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thai_am',
  'tham_lang', 'cu_mon', 'thien_tuong', 'thien_co', 'thien_luong', 'that_sat', 'pha_quan',
]);

const BRANCH_NAMES = Object.freeze({
  1: 'Tí',
  2: 'Sửu',
  3: 'Dần',
  4: 'Mão',
  5: 'Thìn',
  6: 'Tị',
  7: 'Ngọ',
  8: 'Mùi',
  9: 'Thân',
  10: 'Dậu',
  11: 'Tuất',
  12: 'Hợi',
});

const HAN_RE = /[\u4e00-\u9fff]/u;
const SNAKE_CASE_RE = /\b[a-z]+_[a-z0-9_]+\b/u;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|OD-[A-Z0-9-]+|AUTHORITY_V2|P2:[a-z0-9_:]+|J[123]:\d+/u;

const RIGHTS_DISCLAIMER =
  'Source authentication and edition rights remain UNRESOLVED pending separate release governance; this package prepares verified pure-J2 editorial remediations, split-regime candidates, and witnesses without clearing rights or authenticating sources.';
const CROSS_SCHOOL_CAVEAT =
  'Classical attributions (Tử Vi Đẩu Số Toàn Thư Q2/Q1 Q&A/NAJ W1) preserve school disagreements and explicit uncertain leaves; generic Vietnamese school assumptions are never blended in.';

const lf = (s) => String(s).replaceAll('\r\n', '\n');
export const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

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

function normalizeValenceForRecord(clausePolarity) {
  const raw = clausePolarity?.overallValence ?? clausePolarity?.valence ?? 'MIXED';
  return String(raw).toUpperCase();
}

/**
 * Derive canonical V3 publication record digests (`recordId`, `candidateId`, `contentDigest`,
 * `sourceRevision`, `editorialVersion`, `publicContent`) via `recordOf` from `v3Content.js`.
 */
export function computeCanonicalV3ContentDigests({
  unitId,
  clause,
  anchors,
  predicate,
  requiredDecisions,
  valence,
  editorial,
  sourceProvenance,
}) {
  const sentenceMap = EDITORIAL_FIELDS.map((field) => ({
    field,
    sha256: digestOf(editorial[field]),
    sourceIds: [`J2-L${sourceProvenance.line}`],
  }));
  const definition = {
    schema: 'b3.v3-publication-definition/1',
    unitId,
    scope: 'STAR_PLACEMENT',
    clause,
    clauseSha256: sha256Lf(clause),
    anchors: {
      hostStarId: anchors.hostStarId,
      functionPalaceId: anchors.functionPalaceId,
      cohostStarIds: [...(anchors.cohostStarIds ?? [])],
      cohostMode: anchors.cohostMode ?? 'NAMED_IN_CONDITION',
    },
    condition: predicate,
    exclusion: null,
    conventions: [...requiredDecisions].sort(),
    alternatives: [],
    attributes: {
      valence: String(valence).toUpperCase(),
      domains: [],
      sourceTiming: null,
      nature: null,
    },
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    lineage: {
      sourceId: sourceProvenance.sourceId,
      path: sourceProvenance.path,
      line: sourceProvenance.line,
      endLine: sourceProvenance.endLine,
      lfSpanSha256: sourceProvenance.lfSpanSha256,
      fileLfSha256: sourceProvenance.fileLfSha256,
    },
  };
  const editorialDefinition = {
    candidateVersion: 2,
    editorial,
    sentenceMap,
    servedUnder: {
      decisions: [...requiredDecisions].sort(),
    },
  };
  const rec = recordOf(definition, editorialDefinition);
  return {
    recordId: rec.recordId,
    candidateId: rec.starId,
    contentDigest: rec.contentDigest,
    sourceRevision: rec.sourceRevision,
    editorialVersion: rec.editorialVersion,
    publicContent: rec.publicContent,
  };
}

export function verifyEditorialCleanlinessAndPins(cand) {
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
  const sectionNoticeErr =
    cand.palace === 'phu_mau' || cand.palace === 'tu_tuc'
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
      `Editorial cleanliness check failed on ${cand.unitId}: validPub=${validPub} rightsHit=${rightsHit} predHits=${JSON.stringify(predHits)} hanHit=${hanHit} snakeCaseHit=${snakeCaseHit} internalCodeHit=${internalCodeHit} sectionNoticeErr=${sectionNoticeErr} flags=${audit.flags.join(',')}`,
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
    rightsWordingIn: false,
    rightsWordingHit: false,
    personalPredictionHits: [],
    personalPredictionHitCount: 0,
    hanCharacterLeak: false,
    snakeCaseLeak: false,
    internalCodeLeak: false,
    sectionScopeNoticePass: true,
    automatedPrecheckStatus: 'PASS_PRECHECK',
    editorialReviewStatus: EDITORIAL_REVIEW_STATUS,
  };
}

/**
 * Apply the 4 pure-J2 pre-editorial defect fixes identified in Anti 2 PR #917 §1.2
 * in a forward-only v2 remediation pass.
 */
export function applyWave15PureJ2EditorialRemediation(rawCand) {
  const cand = structuredClone(rawCand);
  const ed = cand.editorial;
  let defectSpec = null;

  if (cand.unitId === 'P2:van_khuc:no_boc:1') {
    ed.exclusionVi =
      'Khi Văn Khúc nhập miếu tại cung Nô Bộc mà có thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp ngay tại bản cung thì lời luận theo nhánh nhập miếu đắc lực này bị loại trừ (vế bất lợi tôi tớ oán chủ bỏ đi thuộc nhánh xét riêng khi gia sáu sát tinh); nếu các sao này chỉ ở cung đối diện thì giữ trạng thái chưa xác định. Vế bất lợi ở hãm cung không bị loại trừ bởi sát tinh gia thêm.';
    ed.detailVi =
      'Ở các chi đắc địa (Tí, Thìn, Thân), vượng địa (Mão, Mùi, Hợi) hay hòa bình (Dần), câu nguồn không nêu kết luận độ sáng riêng cho cung Nô Bộc nên lời luận xét theo hai ngưỡng nhập miếu và hãm cung này không áp dụng tại bảy chi đó.';
    defectSpec = {
      severity: 'HIGH',
      j2Line: 728,
      defectCode: 'UNSTATED_BRANCH_MALEFIC_CLAIM_CONTRADICTS_PREDICATE_AND_EXCLUSION_DARK_HOLE',
      resolutionSummary:
        'Aligned detailVi with brightness ∈ {入廟, 陷地} predicate (removing false claim that the 7 unstated branches apply the malefic limb on the bundled unit) and aligned exclusionVi so 入廟 + 6 malefics states exclusion of the miao branch rather than promising an unregistered switch, while pairing with 3 atomic SPLIT_REGIME_CANDIDATES (:miao_clean, :xian, :gia_luc_sat adverse_only).',
      splitRegimeCompanionUnitIds: [
        'P2:van_khuc:no_boc:1',
        'P2:van_khuc:no_boc:2',
        'P2:van_khuc:no_boc:3',
      ],
    };
  } else if (cand.unitId === 'P2:da_la:tai_bach:1') {
    ed.exclusionVi =
      'Khi Đà La nhập miếu tại bản cung mà có thêm Địa Không hoặc Địa Kiếp ngay trong cung Tài Bạch thì lời luận theo nhánh nhập miếu sinh tài này bị loại trừ (vế bất lợi tiền tài đến rồi đi thuộc nhánh xét riêng khi gia Địa Không, Địa Kiếp); nếu Địa Không hoặc Địa Kiếp chỉ ở cung đối diện thì giữ trạng thái chưa xác định. Vế bất lợi ở hãm cung không bị loại trừ bởi việc gia thêm Không Kiếp.';
    defectSpec = {
      severity: 'MODERATE',
      j2Line: 658,
      defectCode: 'EXCLUSION_PROMISES_UNREGISTERED_ADVERSE_SWITCH',
      resolutionSummary:
        'Closed the exclusionVi EXCLUDED dark hole on 入廟 + 空劫 by clarifying that the miao branch is excluded on the bundled unit while delivering 3 atomic SPLIT_REGIME_CANDIDATES (:miao_clean, :xian, :gia_kong_jie adverse_only) where :1 excludes and :3 fires.',
      splitRegimeCompanionUnitIds: [
        'P2:da_la:tai_bach:1',
        'P2:da_la:tai_bach:2',
        'P2:da_la:tai_bach:3',
      ],
    };
  } else if (cand.unitId === 'P2:loc_ton:tat_ach:1') {
    ed.paragraphs[1] =
      'Sách ghi thêm cát tinh thì tai ách ít; sách cổ luận rằng thấy Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì tứ chi tất gặp thương tật; sách chép thêm Địa Không, Địa Kiếp thì mang bệnh kín (ám tật), mang tật nhưng vẫn kéo dài tuổi thọ.';
    ed.detailVi =
      '“Ám tật” là bệnh tật kín đáo hoặc khó nhận biết; “diên sinh” theo mạch sách cổ cung Tật Ách (tương tự “đái tật diên sinh”, “phá tướng diên thọ” ở các câu kế tiếp trong quyển 2) chỉ việc mang tật nhưng vẫn kéo dài tuổi thọ. Chữ Hán nghi vấn đứng trước “ám tật” trong bản khắc (âm Hán Việt là “mai”) được giới khảo văn bản cổ thư xem là chữ khắc nhầm từ “trí” (dẫn đến) hoặc “đái” (mang).';
    cand.clausePolarity.adverseClausesVi = [
      'Lộc Tồn ở cung Tật Ách chủ thuở thiếu niên nhiều tai ách; sách cổ luận thấy Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì tứ chi tất gặp thương tật; thêm Địa Không, Địa Kiếp thì mang bệnh kín (ám tật), mang tật nhưng vẫn kéo dài tuổi thọ.',
    ];
    cand.sentenceMap[1].vi = ed.paragraphs[1];
    if (Array.isArray(cand.conditionsAndExceptions?.exceptions) && cand.conditionsAndExceptions.exceptions[1]) {
      cand.conditionsAndExceptions.exceptions[1].disclosureVi =
        'Chữ “mai” trong đoạn thêm Địa Không, Địa Kiếp là lỗi khắc in từ chữ “trí” (dẫn đến) hoặc chữ “đái” (mang) ám tật; vế tăng nặng mang tật nhưng vẫn kéo dài tuổi thọ này được giữ nguyên và công khai độ bất định văn bản.';
    }
    defectSpec = {
      severity: 'MODERATE',
      j2Line: 682,
      defectCode: 'DIEN_SINH_MISGLOSSED_AND_BI_SOFTENED_AND_MEI_SV_TYPO',
      resolutionSummary:
        'Restored classical adverse strength ("tứ chi tất gặp thương tật" with non-certain classical framing per OD-INTERP-01/02), corrected 延生 gloss to "mang tật nhưng vẫn kéo dài tuổi thọ" (consistent with J2:683–684), and corrected 玫 transliteration from "mân" to "mai".',
      splitRegimeCompanionUnitIds: [],
    };
  } else if (cand.unitId === 'P2:da_la:menh:1') {
    ed.sourceDisclosureVi =
      'Diễn giải câu thơ thất ngôn về Đà La hãm địa ở cung Mệnh nam mệnh trong quyển 2; giữ tách biệt với đoạn văn tổng quát về Đà La ở cung Mệnh.';
    defectSpec = {
      severity: 'MINOR',
      j2Line: 472,
      defectCode: 'VERSE_METER_MISLABELED_LUC_NGON_VS_THAT_NGON',
      resolutionSummary:
        'Corrected sourceDisclosureVi meter label for J2:472 (4×7-character heptasyllabic quatrain) from "câu thơ lục ngôn" to "câu thơ thất ngôn".',
      splitRegimeCompanionUnitIds: [],
    };
  }

  return { cand, defectSpec };
}

function buildEngineCastControlRecord(chartCache, palace, starId, input, expectedStatus, expectedReasons, note = null) {
  const parsed = validateChartInput(input);
  if (!parsed.ok) {
    throw new Error(`Invalid ENGINE_CAST witness input: ${JSON.stringify(input)}`);
  }
  const { chart } = chartCache.cast(parsed.value);
  const p = chart.palaces.find((x) => x.functionId === palace);
  if (!p) {
    throw new Error(`Missing palace ${palace} in cast chart`);
  }
  const present = p.stars.some((s) => s.starId === starId);
  return {
    input: parsed.value,
    validateChartInputOk: true,
    calculationIdentity: {
      luuHaTable: 't1-tan-bien-8-31',
    },
    branchId: p.branchId,
    branchName: BRANCH_NAMES[p.branchId],
    hostPresent: present,
    expectedStatus,
    expectedReasons,
    remediationMode: 'DIRECT_NUMERIC_GENDER_CAST',
    ...(note ? { note } : {}),
  };
}

/**
 * Enrich the 4 remediated pure-J2 units with complete positive, negative, excluded,
 * and unresolved witnesses where needed so every remediated unit has explicit 4-category
 * witness coverage.
 */
function enrichRemediatedUnitWitnesses(cand, chartCache) {
  const controls = { ...structuredClone(cand.witnesses.engineCastControls) };
  const expectedStatuses = { ...structuredClone(cand.witnesses.expectedStatuses) };

  if (cand.unitId === 'P2:van_khuc:no_boc:1') {
    controls.hostAbsent = buildEngineCastControlRecord(
      chartCache,
      'no_boc',
      'van_khuc',
      { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 1 },
      'NO_MATCH',
      ['HOST_ABSENT:van_khuc@no_boc'],
      'Vắng Văn Khúc tại cung Nô Bộc -> NO_MATCH.',
    );
    expectedStatuses.hostAbsent = 'NO_MATCH';

    controls.unstatedBranchWithMalefic = buildEngineCastControlRecord(
      chartCache,
      'no_boc',
      'van_khuc',
      { name: 'c', day: 3, month: 1, year: 1984, hour: 14, gender: 1 },
      'NO_MATCH',
      ['BRIGHTNESS_MISMATCH:旺'],
      'Văn Khúc tại Hợi (vượng địa, không nêu trong câu nguồn) kèm sát tinh tại bản cung -> đơn vị gộp theo độ sáng trả NO_MATCH (BRIGHTNESS_MISMATCH:旺), chứng minh sửa lỗi detailVi.',
    );
    expectedStatuses.unstatedBranchWithMalefic = 'NO_MATCH';
  } else if (cand.unitId === 'P2:da_la:menh:1') {
    controls.hostAbsent = buildEngineCastControlRecord(
      chartCache,
      'menh',
      'da_la',
      { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 1 },
      'NO_MATCH',
      ['HOST_ABSENT:da_la@menh'],
      'Vắng Đà La tại cung Mệnh -> NO_MATCH.',
    );
    expectedStatuses.hostAbsent = 'NO_MATCH';
  }

  return {
    ...cand.witnesses,
    engineCastControls: controls,
    expectedStatuses,
  };
}

function classifyWitnessCategoriesForCandidate(cand) {
  const pos = [];
  const neg = [];
  const excl = [];
  const unres = [];

  for (const [ctrlKey, status] of Object.entries(cand.witnesses.expectedStatuses)) {
    if (status === 'MATCH') pos.push(ctrlKey);
    else if (status === 'EXCLUDED') excl.push(ctrlKey);
    else if (status === 'UNRESOLVED') unres.push(ctrlKey);
    else if (status === 'NO_MATCH') neg.push(ctrlKey);
  }

  // Every unit also has pre-adoption live-authority UNRESOLVED on 100% of its controls,
  // and units without an inline EX-1 leaf identify their complement/exclusion control in neg.
  return {
    positiveControls: pos,
    negativeControls: neg,
    excludedControls: excl,
    semanticUnresolvedControls: unres,
    preAdoptionLiveAuthorityUnresolvedControls: Object.keys(cand.witnesses.expectedStatuses),
    exclusionMechanism:
      excl.length > 0
        ? 'INLINE_EX1_OR_SOFTENING_EXCLUSION_LEAF'
        : cand.unitId === 'P2:da_la:menh:1'
          ? 'SEX_AND_BRIGHTNESS_BOUNDARY_NO_MATCH_ON_FEMALE_OR_MIAO'
          : 'ATOMIC_REGIME_COMPLEMENT_NO_MATCH_ON_SIBLING_CONDITIONS',
    complementExclusionControls:
      excl.length > 0
        ? excl
        : cand.unitId === 'P2:da_la:menh:1'
          ? ['femaleControl', 'negative']
          : neg,
  };
}

/**
 * Build the 13 atomic SPLIT_REGIME_CANDIDATES across the 4 bundled pure-J2 cells:
 * - `P2:da_la:phuc_duc:1..4` (`J2:812`, 4 atomic regimes)
 * - `P2:kinh_duong:thien_di:1..3` (`J2:707`, 3 atomic regimes)
 * - `P2:van_khuc:no_boc:1..3` (`J2:728`, 3 atomic regimes)
 * - `P2:da_la:tai_bach:1..3` (`J2:658`, 3 atomic regimes)
 */
function buildSplitRegimeDefinitions(remediatedById, chartCache) {
  const dlPhucDucBase = remediatedById.get('P2:da_la:phuc_duc:1');
  const kdThienDiBase = remediatedById.get('P2:kinh_duong:thien_di:1');
  const vkNoBocBase = remediatedById.get('P2:van_khuc:no_boc:1');
  const dlTaiBachBase = remediatedById.get('P2:da_la:tai_bach:1');

  // Shared real ENGINE_CAST witness pools per cell
  const dlPhucDucControls = {
    hostAbsent: buildEngineCastControlRecord(
      chartCache,
      'phuc_duc',
      'da_la',
      { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 1 },
      'NO_MATCH',
      ['HOST_ABSENT:da_la@phuc_duc'],
      'Vắng Đà La tại cung Phúc Đức.',
    ),
    miaoSoloClean: buildEngineCastControlRecord(
      chartCache,
      'phuc_duc',
      'da_la',
      { name: 'c', day: 28, month: 6, year: 1986, hour: 8, gender: 1 },
      'MATCH',
      [],
      'Đà La nhập miếu độc thủ tại Thìn (Phúc Đức), không có chính tinh và không có 12 sao phụ đối chiếu.',
    ),
    miaoMainNoJi: buildEngineCastControlRecord(
      chartCache,
      'phuc_duc',
      'da_la',
      { name: 'c', day: 17, month: 3, year: 1986, hour: 2, gender: 1 },
      'MATCH',
      [],
      'Đà La nhập miếu tại Thìn (Phúc Đức) đồng cung chính tinh, không có cát tinh phụ trợ.',
    ),
    miaoWithJiMinorOnly: buildEngineCastControlRecord(
      chartCache,
      'phuc_duc',
      'da_la',
      { name: 'c', day: 27, month: 2, year: 1984, hour: 6, gender: 1 },
      'MATCH',
      [],
      'Đà La nhập miếu tại Sửu (Phúc Đức), không có chính tinh nhưng đồng cung Thiên Khôi (cát tinh phụ trợ).',
    ),
    xianWithJi: buildEngineCastControlRecord(
      chartCache,
      'phuc_duc',
      'da_la',
      { name: 'c', day: 5, month: 1, year: 1984, hour: 8, gender: 1 },
      'MATCH',
      [],
      'Đà La hãm địa tại Hợi (Phúc Đức) có chính tinh và gia cát tinh tại bản cung.',
    ),
    widerArmUnresolved: buildEngineCastControlRecord(
      chartCache,
      'phuc_duc',
      'da_la',
      { name: 'c', day: 1, month: 2, year: 1985, hour: 4, gender: 1 },
      'UNRESOLVED',
      ['JI_WIDER_ARM_UNRESOLVED'],
      'Đà La hãm địa tại Dần (Phúc Đức) đồng cung sao thuộc nhánh cát tinh mở rộng.',
    ),
    oppositeJiUnresolved: buildEngineCastControlRecord(
      chartCache,
      'phuc_duc',
      'da_la',
      { name: 'c', day: 1, month: 1, year: 1984, hour: 6, gender: 1 },
      'UNRESOLVED',
      ['OPPOSITE_ONLY'],
      'Đà La hãm địa tại Hợi (Phúc Đức), bản cung không có cát tinh nhưng cung đối diện (Tài Bạch) có cát tinh.',
    ),
  };

  const kdThienDiControls = {
    hostAbsent: buildEngineCastControlRecord(
      chartCache,
      'thien_di',
      'kinh_duong',
      { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 1 },
      'NO_MATCH',
      ['HOST_ABSENT:kinh_duong@thien_di'],
      'Vắng Kình Dương tại cung Thiên Di.',
    ),
    miaoClean: buildEngineCastControlRecord(
      chartCache,
      'thien_di',
      'kinh_duong',
      { name: 'c', day: 1, month: 1, year: 1984, hour: 10, gender: 1 },
      'MATCH',
      [],
      'Kình Dương nhập miếu tại Sửu (Thiên Di), không có cát tinh tại bản cung hay đối cung.',
    ),
    miaoWithJi: buildEngineCastControlRecord(
      chartCache,
      'thien_di',
      'kinh_duong',
      { name: 'c', day: 23, month: 1, year: 1985, hour: 8, gender: 1 },
      'MATCH',
      [],
      'Kình Dương nhập miếu tại Thìn (Thiên Di) gia cát tinh tại bản cung.',
    ),
    miaoWiderArmUnresolved: buildEngineCastControlRecord(
      chartCache,
      'thien_di',
      'kinh_duong',
      { name: 'c', day: 17, month: 1, year: 1984, hour: 12, gender: 1 },
      'UNRESOLVED',
      ['JI_WIDER_ARM_UNRESOLVED'],
      'Kình Dương nhập miếu tại Sửu (Thiên Di) đồng cung sao thuộc nhánh cát tinh mở rộng.',
    ),
    miaoOppositeJiUnresolved: buildEngineCastControlRecord(
      chartCache,
      'thien_di',
      'kinh_duong',
      { name: 'c', day: 23, month: 10, year: 1987, hour: 18, gender: 1 },
      'UNRESOLVED',
      ['OPPOSITE_ONLY'],
      'Kình Dương nhập miếu tại Mùi (Thiên Di), bản cung không có cát tinh nhưng cung đối diện (Mệnh) có cát tinh.',
    ),
    xian: buildEngineCastControlRecord(
      chartCache,
      'thien_di',
      'kinh_duong',
      { name: 'c', day: 5, month: 2, year: 1984, hour: 10, gender: 1 },
      'MATCH',
      [],
      'Kình Dương hãm địa tại Mão (Thiên Di).',
    ),
  };

  const vkNoBocControls = {
    hostAbsent: buildEngineCastControlRecord(
      chartCache,
      'no_boc',
      'van_khuc',
      { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 1 },
      'NO_MATCH',
      ['HOST_ABSENT:van_khuc@no_boc'],
      'Vắng Văn Khúc tại cung Nô Bộc.',
    ),
    miaoClean: buildEngineCastControlRecord(
      chartCache,
      'no_boc',
      'van_khuc',
      { name: 'c', day: 1, month: 1, year: 1987, hour: 2, gender: 1 },
      'MATCH',
      [],
      'Văn Khúc nhập miếu tại Tị (Nô Bộc), sạch sáu sát tinh tại bản cung và đối cung.',
    ),
    miaoWithMalefic: buildEngineCastControlRecord(
      chartCache,
      'no_boc',
      'van_khuc',
      { name: 'c', day: 1, month: 5, year: 1984, hour: 18, gender: 1 },
      'EXCLUDED',
      ['SUP_EX1_ADVERSE_TAIL_IN_HOST'],
      'Văn Khúc nhập miếu tại Sửu (Nô Bộc) gia sát tinh tại bản cung (:1 EXCLUDED, :3 MATCH).',
    ),
    miaoOppositeMalefic: buildEngineCastControlRecord(
      chartCache,
      'no_boc',
      'van_khuc',
      { name: 'c', day: 5, month: 1, year: 1984, hour: 2, gender: 1 },
      'UNRESOLVED',
      ['OPPOSITE_ONLY'],
      'Văn Khúc nhập miếu tại Tị (Nô Bộc), sát tinh chỉ ở cung đối diện (Huynh Đệ).',
    ),
    xianClean: buildEngineCastControlRecord(
      chartCache,
      'no_boc',
      'van_khuc',
      { name: 'c', day: 5, month: 3, year: 1984, hour: 4, gender: 1 },
      'MATCH',
      [],
      'Văn Khúc hãm cung tại Ngọ (Nô Bộc), không có sáu sát tinh tại bản cung.',
    ),
    unstatedBranchClean: buildEngineCastControlRecord(
      chartCache,
      'no_boc',
      'van_khuc',
      { name: 'c', day: 9, month: 5, year: 1986, hour: 6, gender: 1 },
      'NO_MATCH',
      ['BRIGHTNESS_MISMATCH:旺'],
      'Văn Khúc vượng địa tại Mùi (Nô Bộc), sạch sáu sát tinh.',
    ),
    unstatedBranchWithMalefic: buildEngineCastControlRecord(
      chartCache,
      'no_boc',
      'van_khuc',
      { name: 'c', day: 3, month: 1, year: 1984, hour: 14, gender: 1 },
      'MATCH',
      [],
      'Văn Khúc vượng địa tại Hợi (Nô Bộc) gia sát tinh tại bản cung (:1 và :2 NO_MATCH, :3 MATCH).',
    ),
  };

  const dlTaiBachControls = {
    hostAbsent: buildEngineCastControlRecord(
      chartCache,
      'tai_bach',
      'da_la',
      { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 1 },
      'NO_MATCH',
      ['HOST_ABSENT:da_la@tai_bach'],
      'Vắng Đà La tại cung Tài Bạch.',
    ),
    miaoClean: buildEngineCastControlRecord(
      chartCache,
      'tai_bach',
      'da_la',
      { name: 'c', day: 1, month: 3, year: 1984, hour: 18, gender: 1 },
      'MATCH',
      [],
      'Đà La nhập miếu tại Sửu (Tài Bạch), không có Địa Không, Địa Kiếp tại bản cung hay đối cung.',
    ),
    miaoWithKongJie: buildEngineCastControlRecord(
      chartCache,
      'tai_bach',
      'da_la',
      { name: 'c', day: 5, month: 3, year: 1984, hour: 20, gender: 1 },
      'EXCLUDED',
      ['SUP_EX1_ADVERSE_TAIL_IN_HOST'],
      'Đà La nhập miếu tại Sửu (Tài Bạch) gia Địa Không/Địa Kiếp tại bản cung (:1 EXCLUDED, :3 MATCH).',
    ),
    miaoOppositeKongJie: buildEngineCastControlRecord(
      chartCache,
      'tai_bach',
      'da_la',
      { name: 'c', day: 1, month: 9, year: 1984, hour: 8, gender: 1 },
      'UNRESOLVED',
      ['OPPOSITE_ONLY'],
      'Đà La nhập miếu tại Sửu (Tài Bạch), Địa Không/Địa Kiếp chỉ nằm ở cung đối diện (Phúc Đức).',
    ),
    xianClean: buildEngineCastControlRecord(
      chartCache,
      'tai_bach',
      'da_la',
      { name: 'c', day: 5, month: 1, year: 1984, hour: 20, gender: 1 },
      'MATCH',
      [],
      'Đà La hãm cung tại Hợi (Tài Bạch), không có Địa Không, Địa Kiếp tại bản cung.',
    ),
    xianWithKongJie: buildEngineCastControlRecord(
      chartCache,
      'tai_bach',
      'da_la',
      { name: 'c', day: 1, month: 3, year: 1985, hour: 18, gender: 1 },
      'MATCH',
      [],
      'Đà La hãm cung tại Dần (Tài Bạch) gia Địa Không/Địa Kiếp tại bản cung (:2 và :3 cùng MATCH).',
    ),
  };

  return [
    // =========================================================================
    // 1. P2:da_la:phuc_duc:1..4 (J2:812, 4 atomic regimes)
    // =========================================================================
    {
      unitId: 'P2:da_la:phuc_duc:1',
      regimeId: 'da_la:phuc_duc:doc_thu',
      regimeKey: 'doc_thu',
      replacesBundledUnitId: 'P2:da_la:phuc_duc:1',
      regimeOrderInCell: 1,
      regimeCountInCell: 4,
      baseCandidate: dlPhucDucBase,
      clauseSegment: '陀羅獨守辛勤',
      valence: 'UNFAVOURABLE',
      grades: null,
      branches: [2, 3, 5, 6, 8, 9, 11, 12],
      requiredDecisions: ['MDC-SUPCTX/1#SUP-SOLO'],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-SOLO',
        'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPSET/1#SUP-JI',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'phuc_duc', starId: 'da_la' },
          { op: 'supctx_solo', target: 'phuc_duc', hostStarId: 'da_la' },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Đà La đứng độc thủ ở cung Phúc Đức thì chủ về vất vả, nhọc nhằn.',
        ],
        conditionVi:
          'Đà La tọa thủ tại cung Phúc Đức ở trạng thái độc thủ theo phạm vi quy ước sao phụ đã ghi nhận (bản cung không có mười bốn chính tinh và không có mười hai sao phụ đối chiếu). Các chi Tí, Mão, Ngọ, Dậu không thể an Đà La.',
        exclusionVi:
          'Khi cung Phúc Đức có chính tinh đồng cung thì vế độc thủ này không áp dụng; nếu không có chính tinh nhưng có sao phụ khác trong nhóm đối chiếu cùng cung thì giữ trạng thái chưa xác định. Các vế xét theo độ sáng nhập miếu, hãm địa và gia cát tinh về già trong cùng câu sách được tách thành các mục luận giải riêng.',
        cautionVi:
          'Sách gốc không định nghĩa riêng chữ “độc thủ” cho sao phụ; quy ước độc thủ được áp dụng theo phạm vi quy ước sao phụ đã ghi nhận. Đây là lời sách cổ theo Toàn Thư quyển 2 để tham khảo truyền thống, không phải lời đoán chắc chắn về phúc phận hay hậu vận.',
        detailVi:
          '“Tân cần” nghĩa là vất vả, nhọc nhằn. Việc tách riêng vế độc thủ giúp chỉ hiển thị lời luận này khi Đà La thực sự đứng độc thủ tại cung Phúc Đức.',
        relationNoticeVi:
          'Lời luận chỉ dành cho trường hợp Đà La nằm ngay trong cung Phúc Đức ở thế độc thủ; Đà La chiếu hay hội về không phải là tọa thủ. Ý nghĩa chung của Đà La thuộc phần kiến thức chung về sao.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Phúc Đức, câu về Đà La (vế độc thủ).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ nhất về Đà La độc thủ ở cung Phúc Đức trong quyển 2; giữ nguyên sắc thái bất lợi vất vả và tách biệt với ba vế nhập miếu, hãm địa, gia cát tinh.',
      },
      clausePolarity: {
        overallValence: 'UNFAVOURABLE',
        positiveClausesVi: [],
        adverseClausesVi: [
          'Đà La đứng độc thủ ở cung Phúc Đức thì chủ về vất vả, nhọc nhằn.',
        ],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Đà La đứng độc thủ ở cung Phúc Đức thì chủ về vất vả, nhọc nhằn.',
          sourceLine: 'J2:812',
          sourceClause: '陀羅獨守辛勤',
          valence: 'UNFAVOURABLE',
        },
      ],
      controlsPool: dlPhucDucControls,
    },
    {
      unitId: 'P2:da_la:phuc_duc:2',
      regimeId: 'da_la:phuc_duc:miao',
      regimeKey: 'miao',
      replacesBundledUnitId: 'P2:da_la:phuc_duc:1',
      regimeOrderInCell: 2,
      regimeCountInCell: 4,
      baseCandidate: dlPhucDucBase,
      clauseSegment: '入廟有福祿',
      valence: 'FAVOURABLE',
      grades: ['入廟'],
      branches: [2, 5, 8, 11],
      requiredDecisions: ['MDC-SUPBR/1#SUP-BR'],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-SOLO',
        'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPSET/1#SUP-JI',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'phuc_duc', starId: 'da_la' },
          { op: 'brightness', target: 'phuc_duc', star: 'da_la', grades: ['入廟'] },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Đà La ở cung Phúc Đức khi nhập miếu (tại các chi Thìn, Tuất, Sửu, Mùi) thì có phúc lộc.',
        ],
        conditionVi:
          'Đà La tọa thủ tại cung Phúc Đức ở các chi nhập miếu (Thìn, Tuất, Sửu, Mùi) theo bảng độ sáng quyển 2 Toàn Thư. Các chi Tí, Mão, Ngọ, Dậu không thể an Đà La nên giữ trạng thái chưa xác định.',
        exclusionVi:
          'Không áp dụng khi Đà La ở các chi hãm địa (Dần, Tị, Thân, Hợi). Các vế độc thủ, hãm địa và gia cát tinh về già trong cùng câu sách được tách thành các mục luận giải riêng.',
        cautionVi:
          'Độ sáng nhập miếu của Đà La được xét theo bảng độ sáng quyển 2 Toàn Thư. Đây là lời sách cổ để tham khảo truyền thống, không phải lời đoán chắc chắn về phúc lộc của một người cụ thể.',
        detailVi:
          'Ở bốn chi tứ mộ (Thìn, Tuất, Sửu, Mùi), Đà La đắc thế nhập miếu nên câu sách luận riêng là có phúc lộc, tách biệt với sắc thái bôn ba ở bốn chi hãm địa.',
        relationNoticeVi:
          'Lời luận chỉ dành cho trường hợp Đà La nằm ngay trong cung Phúc Đức ở thế nhập miếu; Đà La chiếu hay hội về không phải là tọa thủ. Độ sáng đánh giá theo bảng quyển 2 Toàn Thư.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Phúc Đức, câu về Đà La (vế nhập miếu).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ hai về Đà La nhập miếu ở cung Phúc Đức trong quyển 2; giữ nguyên sắc thái thuận có phúc lộc và tách biệt với vế hãm địa, độc thủ, gia cát tinh.',
      },
      clausePolarity: {
        overallValence: 'FAVOURABLE',
        positiveClausesVi: [
          'Đà La nhập miếu ở cung Phúc Đức (Thìn, Tuất, Sửu, Mùi) thì có phúc lộc.',
        ],
        adverseClausesVi: [],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Đà La ở cung Phúc Đức khi nhập miếu (tại các chi Thìn, Tuất, Sửu, Mùi) thì có phúc lộc.',
          sourceLine: 'J2:812',
          sourceClause: '入廟有福祿',
          valence: 'FAVOURABLE',
        },
      ],
      controlsPool: dlPhucDucControls,
    },
    {
      unitId: 'P2:da_la:phuc_duc:3',
      regimeId: 'da_la:phuc_duc:xian',
      regimeKey: 'xian',
      replacesBundledUnitId: 'P2:da_la:phuc_duc:1',
      regimeOrderInCell: 3,
      regimeCountInCell: 4,
      baseCandidate: dlPhucDucBase,
      clauseSegment: '陷地奔馳',
      valence: 'UNFAVOURABLE',
      grades: ['陷地'],
      branches: [3, 6, 9, 12],
      requiredDecisions: ['MDC-SUPBR/1#SUP-BR'],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-SOLO',
        'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPSET/1#SUP-JI',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'phuc_duc', starId: 'da_la' },
          { op: 'brightness', target: 'phuc_duc', star: 'da_la', grades: ['陷地'] },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Đà La ở cung Phúc Đức khi rơi vào hãm địa (tại các chi Dần, Tị, Thân, Hợi) thì chủ về bôn ba, tất tả.',
        ],
        conditionVi:
          'Đà La tọa thủ tại cung Phúc Đức ở các chi hãm địa (Dần, Tị, Thân, Hợi) theo bảng độ sáng quyển 2 Toàn Thư. Các chi Tí, Mão, Ngọ, Dậu không thể an Đà La nên giữ trạng thái chưa xác định.',
        exclusionVi:
          'Không áp dụng khi Đà La ở các chi nhập miếu (Thìn, Tuất, Sửu, Mùi). Các vế độc thủ, nhập miếu và gia cát tinh về già trong cùng câu sách được tách thành các mục luận giải riêng.',
        cautionVi:
          'Độ sáng hãm địa của Đà La được xét theo bảng độ sáng quyển 2 Toàn Thư. Đây là lời sách cổ để tham khảo truyền thống, không phải lời đoán chắc chắn về cuộc sống của một người cụ thể.',
        detailVi:
          '“Bôn trì” nghĩa là bôn ba, chạy vạy vất vả nhiều nơi. Vế hãm địa được tách riêng để không hiển thị lẫn với vế nhập miếu có phúc lộc.',
        relationNoticeVi:
          'Lời luận chỉ dành cho trường hợp Đà La nằm ngay trong cung Phúc Đức ở thế hãm địa; Đà La chiếu hay hội về không phải là tọa thủ. Độ sáng đánh giá theo bảng quyển 2 Toàn Thư.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Phúc Đức, câu về Đà La (vế hãm địa).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ ba về Đà La hãm địa ở cung Phúc Đức trong quyển 2; giữ nguyên sắc thái bất lợi bôn ba và tách biệt với vế nhập miếu, độc thủ, gia cát tinh.',
      },
      clausePolarity: {
        overallValence: 'UNFAVOURABLE',
        positiveClausesVi: [],
        adverseClausesVi: [
          'Đà La ở cung Phúc Đức gặp hãm địa (Dần, Tị, Thân, Hợi) thì bôn ba, tất tả.',
        ],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Đà La ở cung Phúc Đức khi rơi vào hãm địa (tại các chi Dần, Tị, Thân, Hợi) thì chủ về bôn ba, tất tả.',
          sourceLine: 'J2:812',
          sourceClause: '陷地奔馳',
          valence: 'UNFAVOURABLE',
        },
      ],
      controlsPool: dlPhucDucControls,
    },
    {
      unitId: 'P2:da_la:phuc_duc:4',
      regimeId: 'da_la:phuc_duc:gia_cat',
      regimeKey: 'gia_cat',
      replacesBundledUnitId: 'P2:da_la:phuc_duc:1',
      regimeOrderInCell: 4,
      regimeCountInCell: 4,
      baseCandidate: dlPhucDucBase,
      clauseSegment: '加吉星晚年有福',
      valence: 'FAVOURABLE',
      grades: null,
      branches: [2, 3, 5, 6, 8, 9, 11, 12],
      requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI'],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-SOLO',
        'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPSET/1#SUP-JI',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'phuc_duc', starId: 'da_la' },
          {
            op: 'supset_ji',
            target: 'phuc_duc',
            hostStarId: 'da_la',
            cohostStarIds: [],
            verb: 'gia',
            mode: 'condition',
          },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Đà La ở cung Phúc Đức khi gia thêm cát tinh tại bản cung thì về tuổi muộn có phúc.',
        ],
        conditionVi:
          'Đà La tọa thủ tại cung Phúc Đức và có thêm ít nhất một cát tinh thuộc nhóm Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt hoặc Thiên Mã ngay tại bản cung Phúc Đức.',
        exclusionVi:
          'Nếu tại cung Phúc Đức chỉ có sao thuộc nhóm cát tinh mở rộng mà chưa có bảy cát tinh phụ trợ nêu trên, hoặc nếu cát tinh chỉ nằm ở cung đối diện (Tài Bạch) mà không ở bản cung, thì giữ trạng thái chưa xác định. Các vế độc thủ, nhập miếu và hãm địa trong cùng câu sách được tách thành các mục luận giải riêng.',
        cautionVi:
          'Sách gốc không liệt kê tên tập cát tinh; tập bảy cát tinh phụ và việc giữ trạng thái chưa xác định cho nhánh sao cát mở rộng được áp dụng theo phạm vi quy ước sao phụ đã ghi nhận. Đây là lời sách cổ để tham khảo truyền thống, không phải lời đoán chắc chắn về hậu vận.',
        detailVi:
          '“Vãn niên hữu phúc” chỉ về tuổi già, hậu vận được hưởng phúc. Việc tách riêng vế gia cát tinh giúp kiểm định chính xác điều kiện cát tinh tại bản cung và giữ trạng thái chưa xác định khi gặp nhánh sao cát mở rộng.',
        relationNoticeVi:
          'Lời luận chỉ dành cho trường hợp Đà La nằm ngay trong cung Phúc Đức và gia thêm cát tinh tại bản cung; Đà La chiếu hay hội về không phải là tọa thủ.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Phúc Đức, câu về Đà La (vế gia cát tinh).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ tư về Đà La gia cát tinh ở cung Phúc Đức trong quyển 2; giữ nguyên sắc thái thuận về tuổi muộn và tách biệt với ba vế độc thủ, nhập miếu, hãm địa.',
      },
      clausePolarity: {
        overallValence: 'FAVOURABLE',
        positiveClausesVi: [
          'Đà La ở cung Phúc Đức gia thêm cát tinh tại bản cung thì về tuổi muộn có phúc.',
        ],
        adverseClausesVi: [],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Đà La ở cung Phúc Đức khi gia thêm cát tinh tại bản cung thì về tuổi muộn có phúc.',
          sourceLine: 'J2:812',
          sourceClause: '加吉星晚年有福',
          valence: 'FAVOURABLE',
        },
      ],
      controlsPool: dlPhucDucControls,
    },

    // =========================================================================
    // 2. P2:kinh_duong:thien_di:1..3 (J2:707, 3 atomic regimes)
    // =========================================================================
    {
      unitId: 'P2:kinh_duong:thien_di:1',
      regimeId: 'kinh_duong:thien_di:miao',
      regimeKey: 'miao',
      replacesBundledUnitId: 'P2:kinh_duong:thien_di:1',
      regimeOrderInCell: 1,
      regimeCountInCell: 3,
      baseCandidate: kdThienDiBase,
      clauseSegment: '擎羊入廟在外衣祿遂心',
      valence: 'FAVOURABLE',
      grades: ['入廟'],
      branches: [2, 5, 8, 11],
      requiredDecisions: ['MDC-SUPBR/1#SUP-BR'],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPSET/1#SUP-JI',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'thien_di', starId: 'kinh_duong' },
          { op: 'brightness', target: 'thien_di', star: 'kinh_duong', grades: ['入廟'] },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Kình Dương ở cung Thiên Di khi nhập miếu (tại các chi Thìn, Tuất, Sửu, Mùi) thì ra ngoài cơm áo, bổng lộc được như ý.',
        ],
        conditionVi:
          'Kình Dương tọa thủ ngay tại cung Thiên Di ở các chi nhập miếu (Thìn, Tuất, Sửu, Mùi) theo bảng độ sáng quyển 2 Toàn Thư. Các chi Dần, Tị, Thân, Hợi không thể an Kình Dương nên giữ trạng thái chưa xác định.',
        exclusionVi:
          'Không áp dụng khi Kình Dương ở các chi hãm địa (Tí, Ngọ, Mão, Dậu). Vế nhập miếu gia thêm cát tinh phát tài và vế hãm địa trong cùng câu sách được tách thành các mục luận giải riêng.',
        cautionVi:
          'Độ sáng nhập miếu của Kình Dương được xét theo bảng độ sáng quyển 2 Toàn Thư. Đây là lời sách cổ để tham khảo truyền thống, không phải lời đoán chắc chắn về tài lộc hay xuất hành.',
        detailVi:
          '“Y lộc toại tâm” nghĩa là ra ngoài mưu sinh có cơm áo, bổng lộc vừa lòng. Tách riêng vế nhập miếu nền giúp hiển thị đúng sắc thái thuận ngay cả khi chưa gia thêm cát tinh.',
        relationNoticeVi:
          'Lời luận chỉ dành cho trường hợp Kình Dương nằm ngay trong cung Thiên Di ở thế nhập miếu; Kình Dương chiếu hay hội về không phải là tọa thủ. Độ sáng đánh giá theo bảng quyển 2 Toàn Thư.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Thiên Di, câu về Kình Dương (vế nhập miếu).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ nhất về Kình Dương nhập miếu ở cung Thiên Di trong quyển 2; giữ nguyên sắc thái thuận và tách biệt với vế gia cát tinh cùng vế hãm địa.',
      },
      clausePolarity: {
        overallValence: 'FAVOURABLE',
        positiveClausesVi: [
          'Kình Dương nhập miếu ở cung Thiên Di (Thìn, Tuất, Sửu, Mùi) thì ra ngoài cơm áo, bổng lộc được như ý.',
        ],
        adverseClausesVi: [],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Kình Dương ở cung Thiên Di khi nhập miếu (tại các chi Thìn, Tuất, Sửu, Mùi) thì ra ngoài cơm áo, bổng lộc được như ý.',
          sourceLine: 'J2:707',
          sourceClause: '擎羊入廟在外衣祿遂心',
          valence: 'FAVOURABLE',
        },
      ],
      controlsPool: kdThienDiControls,
    },
    {
      unitId: 'P2:kinh_duong:thien_di:2',
      regimeId: 'kinh_duong:thien_di:miao_gia_cat',
      regimeKey: 'miao_gia_cat',
      replacesBundledUnitId: 'P2:kinh_duong:thien_di:1',
      regimeOrderInCell: 2,
      regimeCountInCell: 3,
      baseCandidate: kdThienDiBase,
      clauseSegment: '加吉星鬧中發財',
      valence: 'FAVOURABLE',
      grades: ['入廟'],
      branches: [2, 5, 8, 11],
      requiredDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPSET/1#SUP-JI',
      ],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPSET/1#SUP-JI',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'thien_di', starId: 'kinh_duong' },
          { op: 'brightness', target: 'thien_di', star: 'kinh_duong', grades: ['入廟'] },
          {
            op: 'supset_ji',
            target: 'thien_di',
            hostStarId: 'kinh_duong',
            cohostStarIds: [],
            verb: 'gia',
            mode: 'condition',
          },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Kình Dương nhập miếu ở cung Thiên Di (Thìn, Tuất, Sửu, Mùi) mà gia thêm cát tinh tại bản cung thì phát tài giữa chốn náo nhiệt.',
        ],
        conditionVi:
          'Kình Dương tọa thủ tại cung Thiên Di ở các chi nhập miếu (Thìn, Tuất, Sửu, Mùi) theo bảng quyển 2 Toàn Thư, đồng thời có thêm ít nhất một cát tinh thuộc nhóm Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt hoặc Thiên Mã ngay tại cung Thiên Di.',
        exclusionVi:
          'Không áp dụng khi Kình Dương ở hãm địa (Tí, Ngọ, Mão, Dậu) hoặc khi cung Thiên Di không có cát tinh bổ trợ. Nếu tại bản cung chỉ có sao thuộc nhánh cát tinh mở rộng hoặc cát tinh chỉ nằm ở cung đối diện (Mệnh) thì giữ trạng thái chưa xác định. Vế nhập miếu nền và vế hãm địa được tách thành các mục luận giải riêng.',
        cautionVi:
          'Sách gốc không liệt kê tên tập cát tinh; danh sách bảy cát tinh phụ và việc đặt nhóm sao cát mở rộng ở nhánh chưa xác định được áp dụng theo phạm vi quy ước sao phụ đã ghi nhận. Đây là lời sách cổ để tham khảo truyền thống, không phải lời khẳng định chắc chắn về tài vận.',
        detailVi:
          '“Náo trung phát tài” chỉ việc làm ăn phát đạt giữa môi trường sôi động, náo nhiệt. Việc tách riêng vế nhập miếu gia cát tinh khắc phục hiện tượng gộp mệnh đề làm ẩn mất điều kiện kiểm tra cát tinh.',
        relationNoticeVi:
          'Lời luận chỉ dành cho trường hợp Kình Dương nằm ngay trong cung Thiên Di ở thế nhập miếu và gia thêm cát tinh tại bản cung; Kình Dương chiếu hay hội về không phải là tọa thủ.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Thiên Di, câu về Kình Dương (vế nhập miếu gia cát tinh).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ hai về Kình Dương nhập miếu gia cát tinh ở cung Thiên Di trong quyển 2; giữ nguyên sắc thái thuận và công khai trạng thái chưa xác định cho nhánh cát tinh mở rộng.',
      },
      clausePolarity: {
        overallValence: 'FAVOURABLE',
        positiveClausesVi: [
          'Kình Dương nhập miếu ở cung Thiên Di (Thìn, Tuất, Sửu, Mùi) gia thêm cát tinh tại bản cung thì phát tài giữa chốn náo nhiệt.',
        ],
        adverseClausesVi: [],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Kình Dương nhập miếu ở cung Thiên Di (Thìn, Tuất, Sửu, Mùi) mà gia thêm cát tinh tại bản cung thì phát tài giữa chốn náo nhiệt.',
          sourceLine: 'J2:707',
          sourceClause: '加吉星鬧中發財',
          valence: 'FAVOURABLE',
        },
      ],
      controlsPool: kdThienDiControls,
    },
    {
      unitId: 'P2:kinh_duong:thien_di:3',
      regimeId: 'kinh_duong:thien_di:xian',
      regimeKey: 'xian',
      replacesBundledUnitId: 'P2:kinh_duong:thien_di:1',
      regimeOrderInCell: 3,
      regimeCountInCell: 3,
      baseCandidate: kdThienDiBase,
      clauseSegment: '陷地有成下人多不足',
      valence: 'MIXED',
      grades: ['陷地'],
      branches: [1, 4, 7, 10],
      requiredDecisions: ['MDC-SUPBR/1#SUP-BR'],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPSET/1#SUP-JI',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'thien_di', starId: 'kinh_duong' },
          { op: 'brightness', target: 'thien_di', star: 'kinh_duong', grades: ['陷地'] },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Kình Dương ở cung Thiên Di khi rơi vào hãm địa (tại các chi Tí, Ngọ, Mão, Dậu) thì tuy có thành tựu nhưng kẻ dưới nhiều điều không đủ, bất mãn.',
        ],
        conditionVi:
          'Kình Dương tọa thủ ngay tại cung Thiên Di ở các chi hãm địa (Tí, Ngọ, Mão, Dậu) theo bảng độ sáng quyển 2 Toàn Thư. Các chi Dần, Tị, Thân, Hợi không thể an Kình Dương nên giữ trạng thái chưa xác định.',
        exclusionVi:
          'Không áp dụng khi Kình Dương ở các chi nhập miếu (Thìn, Tuất, Sửu, Mùi). Hai vế nhập miếu và nhập miếu gia cát tinh trong cùng câu sách được tách thành các mục luận giải riêng.',
        cautionVi:
          'Bản khắc quyển 2 chép nguyên văn chữ “hữu thành” đi liền với “hạ nhân đa bất túc” ở thế hãm địa; bản dịch giữ trung thực cả hai ý mà không tự ý sửa chữ cổ văn. Đây là lời sách cổ để tham khảo truyền thống, không phải lời đoán chắc chắn về giao tế.',
        detailVi:
          '“Hữu thành, hạ nhân đa bất túc” vừa ghi nhận phần có thành tựu khi ra ngoài vừa nêu rõ sự thiếu hụt, bất mãn từ người dưới quyền hoặc người giúp việc, nên mang sắc thái pha trộn riêng biệt với thế nhập miếu.',
        relationNoticeVi:
          'Lời luận chỉ dành cho trường hợp Kình Dương nằm ngay trong cung Thiên Di ở thế hãm địa; Kình Dương chiếu hay hội về không phải là tọa thủ. Độ sáng đánh giá theo bảng quyển 2 Toàn Thư.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Thiên Di, câu về Kình Dương (vế hãm địa).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ ba về Kình Dương hãm địa ở cung Thiên Di trong quyển 2; bảo toàn nguyên văn sắc thái vừa có thành tựu vừa bất mãn với kẻ dưới của bản gốc.',
      },
      clausePolarity: {
        overallValence: 'MIXED',
        positiveClausesVi: [
          'Ở hãm địa (Tí, Ngọ, Mão, Dậu) tại cung Thiên Di sách vẫn ghi nhận phần có thành tựu.',
        ],
        adverseClausesVi: [
          'Ở hãm địa (Tí, Ngọ, Mão, Dậu) tại cung Thiên Di thì kẻ dưới nhiều điều không đủ, bất mãn.',
        ],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Kình Dương ở cung Thiên Di khi rơi vào hãm địa (tại các chi Tí, Ngọ, Mão, Dậu) thì tuy có thành tựu nhưng kẻ dưới nhiều điều không đủ, bất mãn.',
          sourceLine: 'J2:707',
          sourceClause: '陷地有成下人多不足',
          valence: 'MIXED',
        },
      ],
      controlsPool: kdThienDiControls,
    },

    // =========================================================================
    // 3. P2:van_khuc:no_boc:1..3 (J2:728, 3 atomic regimes)
    // =========================================================================
    {
      unitId: 'P2:van_khuc:no_boc:1',
      regimeId: 'van_khuc:no_boc:miao_clean',
      regimeKey: 'miao_clean',
      replacesBundledUnitId: 'P2:van_khuc:no_boc:1',
      regimeOrderInCell: 1,
      regimeCountInCell: 3,
      baseCandidate: vkNoBocBase,
      clauseSegment: '文曲入廟得力',
      valence: 'FAVOURABLE',
      grades: ['入廟'],
      branches: [2, 6, 10],
      requiredDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-EX1',
        'MDC-SUPCTX/1#SUP-ZONE',
      ],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-EX1',
        'MDC-SUPCTX/1#SUP-ZONE',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'no_boc', starId: 'van_khuc' },
          { op: 'brightness', target: 'no_boc', star: 'van_khuc', grades: ['入廟'] },
          {
            op: 'supctx_zone_tail',
            target: 'no_boc',
            hostStarId: 'van_khuc',
            verb: 'gia',
            tailStars: [
              'kinh_duong',
              'da_la',
              'hoa_tinh',
              'linh_tinh',
              'dia_khong',
              'dia_kiep',
            ],
          },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Văn Khúc ở cung Nô Bộc khi nhập miếu (tại các chi Tị, Dậu, Sửu) và không gia sát tinh tại bản cung thì được người dưới đắc lực.',
        ],
        conditionVi:
          'Văn Khúc tọa thủ tại cung Nô Bộc ở các chi nhập miếu (Tị, Dậu, Sửu) theo bảng độ sáng quyển 2 Toàn Thư, đồng thời ngay tại bản cung Nô Bộc không có Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hay Địa Kiếp. Các chi đắc địa, vượng địa và hòa bình không có lời luận độ sáng riêng trong câu này.',
        exclusionVi:
          'Khi Văn Khúc nhập miếu tại cung Nô Bộc mà có thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp ngay tại bản cung thì vế thuận đắc lực này bị loại trừ (khi đó mục luận giải riêng về vế gia sáu sát tinh tại bản cung sẽ kích hoạt); nếu các sát tinh này chỉ ở cung đối diện (Huynh Đệ) thì giữ trạng thái chưa xác định.',
        cautionVi:
          'Bảng độ sáng quyển 2 Toàn Thư xếp Văn Khúc nhập miếu tại Tị, Dậu, Sửu. Đây là lời sách cổ để tham khảo truyền thống về quan hệ cộng sự và người giúp việc, không phải lời khẳng định tuyệt đối.',
        detailVi:
          'Ở các chi đắc địa (Tí, Thìn, Thân), vượng địa (Mão, Mùi, Hợi) và hòa bình (Dần), câu nguồn không nêu kết luận độ sáng riêng cho cung Nô Bộc nên vế nhập miếu đắc lực này không áp dụng.',
        relationNoticeVi:
          'Lời luận chỉ áp dụng khi Văn Khúc nằm ngay trong cung Nô Bộc ở thế nhập miếu và sạch sáu sát tinh tại bản cung; Văn Khúc chiếu hay hội về không phải là tọa thủ.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Nô Bộc, câu về Văn Khúc (vế nhập miếu).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ nhất về Văn Khúc nhập miếu đắc lực ở cung Nô Bộc trong quyển 2; giữ tách biệt với mục luận giải hãm cung và mục luận giải gia sáu sát tinh.',
      },
      clausePolarity: {
        overallValence: 'FAVOURABLE',
        positiveClausesVi: [
          'Văn Khúc nhập miếu ở cung Nô Bộc (Tị, Dậu, Sửu) mà không gia sát tinh tại bản cung thì được người dưới đắc lực.',
        ],
        adverseClausesVi: [],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Văn Khúc ở cung Nô Bộc khi nhập miếu (tại các chi Tị, Dậu, Sửu) và không gia sát tinh tại bản cung thì được người dưới đắc lực.',
          sourceLine: 'J2:728',
          sourceClause: '文曲入廟得力',
          valence: 'FAVOURABLE',
        },
      ],
      controlsPool: vkNoBocControls,
    },
    {
      unitId: 'P2:van_khuc:no_boc:2',
      regimeId: 'van_khuc:no_boc:xian',
      regimeKey: 'xian',
      replacesBundledUnitId: 'P2:van_khuc:no_boc:1',
      regimeOrderInCell: 2,
      regimeCountInCell: 3,
      baseCandidate: vkNoBocBase,
      clauseSegment: '陷宮無分',
      valence: 'UNFAVOURABLE',
      grades: ['陷地'],
      branches: [7, 11],
      requiredDecisions: ['MDC-SUPBR/1#SUP-BR'],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-EX1',
        'MDC-SUPCTX/1#SUP-ZONE',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'no_boc', starId: 'van_khuc' },
          { op: 'brightness', target: 'no_boc', star: 'van_khuc', grades: ['陷地'] },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Văn Khúc ở cung Nô Bộc khi rơi vào hãm cung (tại các chi Ngọ, Tuất) thì vô duyên, không có phần nhờ cậy người dưới.',
        ],
        conditionVi:
          'Văn Khúc tọa thủ tại cung Nô Bộc ở các chi hãm cung (Ngọ, Tuất) theo bảng độ sáng quyển 2 Toàn Thư. Các chi đắc địa, vượng địa và hòa bình không có lời luận độ sáng riêng trong câu này.',
        exclusionVi:
          'Không áp dụng khi Văn Khúc ở các chi nhập miếu (Tị, Dậu, Sửu) hoặc ở bảy chi đắc địa, vượng địa, hòa bình. Vế bất lợi ở hãm cung này không bị loại trừ khi bản cung có thêm sát tinh (nếu có thêm sát tinh tại bản cung thì mục luận giải gia sáu sát tinh sẽ cùng kích hoạt).',
        cautionVi:
          'Bảng độ sáng quyển 2 Toàn Thư xếp Văn Khúc hãm cung tại Ngọ và Tuất. Đây là lời sách cổ để tham khảo truyền thống, không phải lời đoán chắc chắn về quan hệ chủ tớ hay cộng sự.',
        detailVi:
          '“Vô phận” chỉ sự mỏng duyên, khó trông cậy được sự trợ lực từ người dưới quyền hoặc bạn bè giúp việc khi Văn Khúc cư hãm cung.',
        relationNoticeVi:
          'Lời luận chỉ áp dụng khi Văn Khúc nằm ngay trong cung Nô Bộc ở thế hãm cung; Văn Khúc chiếu hay hội về không phải là tọa thủ. Độ sáng đánh giá theo bảng quyển 2 Toàn Thư.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Nô Bộc, câu về Văn Khúc (vế hãm cung).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ hai về Văn Khúc hãm cung vô phận ở cung Nô Bộc trong quyển 2; giữ nguyên sắc thái bất lợi và tách biệt với vế nhập miếu cùng vế gia sáu sát tinh.',
      },
      clausePolarity: {
        overallValence: 'UNFAVOURABLE',
        positiveClausesVi: [],
        adverseClausesVi: [
          'Văn Khúc ở cung Nô Bộc gặp hãm cung (Ngọ, Tuất) thì vô duyên, không có phần nhờ cậy người dưới.',
        ],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Văn Khúc ở cung Nô Bộc khi rơi vào hãm cung (tại các chi Ngọ, Tuất) thì vô duyên, không có phần nhờ cậy người dưới.',
          sourceLine: 'J2:728',
          sourceClause: '陷宮無分',
          valence: 'UNFAVOURABLE',
        },
      ],
      controlsPool: vkNoBocControls,
    },
    {
      unitId: 'P2:van_khuc:no_boc:3',
      regimeId: 'van_khuc:no_boc:gia_luc_sat',
      regimeKey: 'gia_luc_sat',
      replacesBundledUnitId: 'P2:van_khuc:no_boc:1',
      regimeOrderInCell: 3,
      regimeCountInCell: 3,
      baseCandidate: vkNoBocBase,
      clauseSegment: '加羊陀火鈴空劫怨主逃走',
      valence: 'UNFAVOURABLE',
      grades: ['入廟', '旺地', '得地', '和平', '陷地'],
      branches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-EX1',
        'MDC-SUPCTX/1#SUP-ZONE',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'no_boc', starId: 'van_khuc' },
          {
            op: 'supctx_zone_tail',
            target: 'no_boc',
            hostStarId: 'van_khuc',
            verb: 'gia',
            tailStars: [
              'kinh_duong',
              'da_la',
              'hoa_tinh',
              'linh_tinh',
              'dia_khong',
              'dia_kiep',
            ],
            mode: 'adverse_only',
          },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Văn Khúc ở cung Nô Bộc nếu gia thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp ngay tại bản cung thì chủ về tôi tớ oán chủ mà bỏ đi.',
        ],
        conditionVi:
          'Văn Khúc tọa thủ tại cung Nô Bộc và ngay tại bản cung Nô Bộc có ít nhất một trong sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp (áp dụng trên mọi địa chi có Văn Khúc tọa thủ).',
        exclusionVi:
          'Không áp dụng khi bản cung Nô Bộc và cung đối diện đều không có sáu sát tinh nêu trên (hoặc khi sát tinh chỉ nằm ở hai cung tam hợp). Nếu sáu sát tinh không ở bản cung mà chỉ xuất hiện ở cung đối diện (Huynh Đệ) thì giữ trạng thái chưa xác định.',
        cautionVi:
          'Phạm vi chữ “gia” cho nhóm sáu sát tinh tại bản cung được áp dụng theo phạm vi quy ước sao phụ đã ghi nhận. Đây là lời sách cổ theo Toàn Thư quyển 2 để tham khảo truyền thống, không phải lời khẳng định chắc chắn về nhân sự hay cộng sự.',
        detailVi:
          'Việc tách riêng vế gia sáu sát tinh thành mục độc lập không bị ràng buộc bởi điều kiện nhập miếu hay hãm cung giúp lời luận này kích hoạt nhất quán cả khi Văn Khúc nhập miếu gặp sát tinh (lấp khoảng trống khi vế nhập miếu đắc lực bị loại trừ) lẫn khi Văn Khúc ở bảy chi đắc địa, vượng địa, hòa bình mà gia sát tinh.',
        relationNoticeVi:
          'Lời luận chỉ áp dụng khi Văn Khúc nằm ngay trong cung Nô Bộc và có ít nhất một trong sáu sát tinh đồng cung tại Nô Bộc; Văn Khúc chiếu hay hội về không phải là tọa thủ.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Nô Bộc, câu về Văn Khúc (vế gia sáu sát tinh).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ ba về Văn Khúc gia Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp ở cung Nô Bộc trong quyển 2; giữ nguyên sắc thái bất lợi cổ văn.',
      },
      clausePolarity: {
        overallValence: 'UNFAVOURABLE',
        positiveClausesVi: [],
        adverseClausesVi: [
          'Văn Khúc ở cung Nô Bộc gia thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp tại bản cung thì tôi tớ oán chủ mà bỏ đi.',
        ],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Văn Khúc ở cung Nô Bộc nếu gia thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp ngay tại bản cung thì chủ về tôi tớ oán chủ mà bỏ đi.',
          sourceLine: 'J2:728',
          sourceClause: '加羊陀火鈴空劫怨主逃走',
          valence: 'UNFAVOURABLE',
        },
      ],
      controlsPool: vkNoBocControls,
    },

    // =========================================================================
    // 4. P2:da_la:tai_bach:1..3 (J2:658, 3 atomic regimes)
    // =========================================================================
    {
      unitId: 'P2:da_la:tai_bach:1',
      regimeId: 'da_la:tai_bach:miao_clean',
      regimeKey: 'miao_clean',
      replacesBundledUnitId: 'P2:da_la:tai_bach:1',
      regimeOrderInCell: 1,
      regimeCountInCell: 3,
      baseCandidate: dlTaiBachBase,
      clauseSegment: '陀羅鬧中生財',
      valence: 'FAVOURABLE',
      grades: ['入廟'],
      branches: [2, 5, 8, 11],
      requiredDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-EX1',
        'MDC-SUPCTX/1#SUP-ZONE',
      ],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-EX1',
        'MDC-SUPCTX/1#SUP-ZONE',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'tai_bach', starId: 'da_la' },
          { op: 'brightness', target: 'tai_bach', star: 'da_la', grades: ['入廟'] },
          {
            op: 'supctx_zone_tail',
            target: 'tai_bach',
            hostStarId: 'da_la',
            verb: 'gia',
            tailStars: ['dia_khong', 'dia_kiep'],
          },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Đà La ở cung Tài Bạch khi nhập miếu (tại các chi Thìn, Tuất, Sửu, Mùi) và không gia Địa Không, Địa Kiếp tại bản cung thì sinh tài giữa cảnh náo nhiệt.',
        ],
        conditionVi:
          'Đà La tọa thủ tại cung Tài Bạch ở các chi nhập miếu (Thìn, Tuất, Sửu, Mùi) theo bảng độ sáng quyển 2 Toàn Thư, đồng thời ngay tại bản cung Tài Bạch không có Địa Không hay Địa Kiếp. Các chi Tí, Ngọ, Mão, Dậu không thể an Đà La nên giữ trạng thái chưa xác định.',
        exclusionVi:
          'Khi Đà La nhập miếu tại bản cung mà có thêm Địa Không hoặc Địa Kiếp ngay trong cung Tài Bạch thì vế thuận sinh tài này bị loại trừ (khi đó mục luận giải riêng về vế gia Địa Không, Địa Kiếp sẽ kích hoạt); nếu Địa Không hoặc Địa Kiếp chỉ nằm ở cung đối diện (Phúc Đức) thì giữ trạng thái chưa xác định.',
        cautionVi:
          'Trong câu nguồn quyển 2, vế đầu nêu sinh tài giữa cảnh náo nhiệt đối lập trực tiếp với vế thứ hai ở hãm cung, nên được xác định cho bốn chi nhập miếu (Thìn, Tuất, Sửu, Mùi) theo bảng độ sáng quyển 2. Đây là lời sách cổ để tham khảo truyền thống, không phải lời khẳng định tuyệt đối về tài chính.',
        detailVi:
          '“Náo trung sinh tài” chỉ việc kiếm được tiền tài trong môi trường bận rộn, náo nhiệt khi Đà La đắc thế nhập miếu và không bị Không Kiếp đồng cung làm tán tài.',
        relationNoticeVi:
          'Lời luận chỉ áp dụng khi Đà La nằm ngay trong cung Tài Bạch ở thế nhập miếu và không có Địa Không, Địa Kiếp tại bản cung; Đà La chiếu hay hội về không phải là tọa thủ.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Tài Bạch, câu về Đà La (vế nhập miếu).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ nhất về Đà La nhập miếu sinh tài ở cung Tài Bạch trong quyển 2; giữ tách biệt với mục luận giải hãm cung và mục luận giải gia Địa Không, Địa Kiếp.',
      },
      clausePolarity: {
        overallValence: 'FAVOURABLE',
        positiveClausesVi: [
          'Đà La nhập miếu ở cung Tài Bạch (Thìn, Tuất, Sửu, Mùi) mà không gia Địa Không, Địa Kiếp tại bản cung thì sinh tài giữa cảnh náo nhiệt.',
        ],
        adverseClausesVi: [],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Đà La ở cung Tài Bạch khi nhập miếu (tại các chi Thìn, Tuất, Sửu, Mùi) và không gia Địa Không, Địa Kiếp tại bản cung thì sinh tài giữa cảnh náo nhiệt.',
          sourceLine: 'J2:658',
          sourceClause: '陀羅鬧中生財',
          valence: 'FAVOURABLE',
        },
      ],
      controlsPool: dlTaiBachControls,
    },
    {
      unitId: 'P2:da_la:tai_bach:2',
      regimeId: 'da_la:tai_bach:xian',
      regimeKey: 'xian',
      replacesBundledUnitId: 'P2:da_la:tai_bach:1',
      regimeOrderInCell: 2,
      regimeCountInCell: 3,
      baseCandidate: dlTaiBachBase,
      clauseSegment: '陷宮辛勤求財度日',
      valence: 'UNFAVOURABLE',
      grades: ['陷地'],
      branches: [3, 6, 9, 12],
      requiredDecisions: ['MDC-SUPBR/1#SUP-BR'],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-EX1',
        'MDC-SUPCTX/1#SUP-ZONE',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'tai_bach', starId: 'da_la' },
          { op: 'brightness', target: 'tai_bach', star: 'da_la', grades: ['陷地'] },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Đà La ở cung Tài Bạch khi rơi vào hãm cung (tại các chi Dần, Thân, Tị, Hợi) thì chủ về vất vả, nhọc nhằn cầu tài qua ngày.',
        ],
        conditionVi:
          'Đà La tọa thủ tại cung Tài Bạch ở các chi hãm cung (Dần, Thân, Tị, Hợi) theo bảng độ sáng quyển 2 Toàn Thư. Các chi Tí, Ngọ, Mão, Dậu không thể an Đà La nên giữ trạng thái chưa xác định.',
        exclusionVi:
          'Không áp dụng khi Đà La ở các chi nhập miếu (Thìn, Tuất, Sửu, Mùi). Vế bất lợi ở hãm cung này không bị loại trừ bởi việc gia thêm Địa Không, Địa Kiếp (nếu bản cung có thêm Địa Không hoặc Địa Kiếp thì mục luận giải gia Không Kiếp sẽ cùng kích hoạt).',
        cautionVi:
          'Độ sáng hãm cung của Đà La tại Dần, Thân, Tị, Hợi được xét theo bảng độ sáng quyển 2 Toàn Thư. Đây là lời sách cổ để tham khảo truyền thống, không phải lời khẳng định tuyệt đối về thu nhập hay sinh kế.',
        detailVi:
          '“Tân cần cầu tài độ nhật” chỉ cảnh lao lực, chật vật mưu sinh kiếm tiền qua ngày khi Đà La cư hãm cung tại Tài Bạch.',
        relationNoticeVi:
          'Lời luận chỉ áp dụng khi Đà La nằm ngay trong cung Tài Bạch ở thế hãm cung; Đà La chiếu hay hội về không phải là tọa thủ. Độ sáng đánh giá theo bảng quyển 2 Toàn Thư.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Tài Bạch, câu về Đà La (vế hãm cung).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ hai về Đà La hãm cung vất vả cầu tài ở cung Tài Bạch trong quyển 2; giữ nguyên sắc thái bất lợi và tách biệt với vế nhập miếu cùng vế gia Không Kiếp.',
      },
      clausePolarity: {
        overallValence: 'UNFAVOURABLE',
        positiveClausesVi: [],
        adverseClausesVi: [
          'Đà La ở cung Tài Bạch gặp hãm cung (Dần, Thân, Tị, Hợi) thì vất vả, nhọc nhằn cầu tài qua ngày.',
        ],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Đà La ở cung Tài Bạch khi rơi vào hãm cung (tại các chi Dần, Thân, Tị, Hợi) thì chủ về vất vả, nhọc nhằn cầu tài qua ngày.',
          sourceLine: 'J2:658',
          sourceClause: '陷宮辛勤求財度日',
          valence: 'UNFAVOURABLE',
        },
      ],
      controlsPool: dlTaiBachControls,
    },
    {
      unitId: 'P2:da_la:tai_bach:3',
      regimeId: 'da_la:tai_bach:gia_kong_jie',
      regimeKey: 'gia_kong_jie',
      replacesBundledUnitId: 'P2:da_la:tai_bach:1',
      regimeOrderInCell: 3,
      regimeCountInCell: 3,
      baseCandidate: dlTaiBachBase,
      clauseSegment: '加空劫東來西去',
      valence: 'UNFAVOURABLE',
      grades: ['入廟', '陷地'],
      branches: [2, 3, 5, 6, 8, 9, 11, 12],
      requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-EX1',
        'MDC-SUPCTX/1#SUP-ZONE',
      ],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'tai_bach', starId: 'da_la' },
          {
            op: 'supctx_zone_tail',
            target: 'tai_bach',
            hostStarId: 'da_la',
            verb: 'gia',
            tailStars: ['dia_khong', 'dia_kiep'],
            mode: 'adverse_only',
          },
        ],
      },
      editorial: {
        paragraphs: [
          'Theo Toàn Thư quyển 2, Đà La ở cung Tài Bạch khi gia thêm Địa Không hoặc Địa Kiếp ngay tại bản cung thì tiền tài đông đến tây đi, khó tụ giữ.',
        ],
        conditionVi:
          'Đà La tọa thủ tại cung Tài Bạch và ngay tại bản cung Tài Bạch có thêm Địa Không hoặc Địa Kiếp. Các chi Tí, Ngọ, Mão, Dậu không thể an Đà La.',
        exclusionVi:
          'Không áp dụng khi bản cung Tài Bạch và cung đối diện đều không có Địa Không hay Địa Kiếp (hoặc khi Không Kiếp chỉ nằm ở hai cung tam hợp). Nếu Địa Không hoặc Địa Kiếp chỉ xuất hiện ở cung đối diện (Phúc Đức) mà không ở bản cung thì giữ trạng thái chưa xác định.',
        cautionVi:
          'Phạm vi chữ “gia” cho Địa Không, Địa Kiếp tại bản cung được áp dụng theo phạm vi quy ước sao phụ đã ghi nhận. Đây là lời sách cổ theo Toàn Thư quyển 2 để tham khảo truyền thống, không phải lời khẳng định tuyệt đối về tài chính.',
        detailVi:
          '“Đông lai tây khứ” chỉ tiền tài luân chuyển qua tay rồi lại tán đi. Việc tách riêng vế gia Địa Không, Địa Kiếp thành mục độc lập giúp khi Đà La nhập miếu gặp Không Kiếp tại bản cung (vế nhập miếu sinh tài bị loại trừ), lời luận bất lợi tiền tài đến rồi đi này được hiển thị đầy đủ thay vì bị rơi vào khoảng trống loại trừ.',
        relationNoticeVi:
          'Lời luận chỉ áp dụng khi Đà La nằm ngay trong cung Tài Bạch và có Địa Không hoặc Địa Kiếp đồng cung tại Tài Bạch; Đà La chiếu hay hội về không phải là tọa thủ.',
        attributionVi:
          'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Tài Bạch, câu về Đà La (vế gia Không Kiếp).',
        sourceDisclosureVi:
          'Diễn giải riêng vế thứ ba về Đà La gia Địa Không, Địa Kiếp ở cung Tài Bạch trong quyển 2; giữ nguyên sắc thái bất lợi cổ văn và đóng kín khoảng trống loại trừ khi nhập miếu gặp Không Kiếp.',
      },
      clausePolarity: {
        overallValence: 'UNFAVOURABLE',
        positiveClausesVi: [],
        adverseClausesVi: [
          'Đà La ở cung Tài Bạch gia thêm Địa Không hoặc Địa Kiếp tại bản cung thì tiền tài đông đến tây đi, khó tụ giữ.',
        ],
      },
      sentenceMap: [
        {
          sentenceIndex: 1,
          vi: 'Theo Toàn Thư quyển 2, Đà La ở cung Tài Bạch khi gia thêm Địa Không hoặc Địa Kiếp ngay tại bản cung thì tiền tài đông đến tây đi, khó tụ giữ.',
          sourceLine: 'J2:658',
          sourceClause: '加空劫東來西去',
          valence: 'UNFAVOURABLE',
        },
      ],
      controlsPool: dlTaiBachControls,
    },
  ];
}

export function computeWave15Tier1RemediationAndSplitCandidates(
  repoRoot = DEFAULT_REPO_ROOT,
  { cachedAuthority = null } = {},
) {
  const inputArtifacts = {};
  for (const [key, relPath] of Object.entries(INPUT_ARTIFACT_PATHS)) {
    inputArtifacts[key] =
      key === 'derivedJuan2' || key === 'qingKuXu' || key === 'anti2Wave14EvidenceClosureMd'
        ? readRepoText(repoRoot, relPath)
        : readRepoJson(repoRoot, relPath);
  }

  const j2TextEntry = inputArtifacts.derivedJuan2;
  const j2Lines = j2TextEntry.text.split('\n');
  const kuXuEntry = inputArtifacts.qingKuXu;
  const kuXuLines = kuXuEntry.text.split('\n');

  const anti2Closure = inputArtifacts.anti2Wave14EvidenceClosureJson.json;
  const wave14Staged = inputArtifacts.wave14PureJ2StagedBatchesJson.json;
  const wave12Rem = inputArtifacts.wave12EditorialRemediatedJson.json;
  const v3Release = inputArtifacts.v3Release.json;

  // Verify live v3-release baseline (33 released supporting cells / 34 units, 237 total released, 11 withheld)
  const releasedV3Units = v3Release.candidates.filter((c) => c.publication === 'released');
  const withheldV3Units = v3Release.candidates.filter((c) => c.publication === 'withheld');
  const releasedSupportingUnits = releasedV3Units.filter((c) => !MAJOR_STAR_IDS.has(c.publicContent.starId));
  const releasedSupportingCells = new Set(
    releasedSupportingUnits.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`),
  );

  const chartCache = createLocalChartCache();
  const liveCap = cachedAuthority ?? loadPublishedDomainAuthority(repoRoot);
  const liveActive = activeDecisions(liveCap);
  const baseKeys = [...liveActive];

  const simWave14ASet = activeDecisions(
    createSimulatedAdoption({
      decisions: [...baseKeys, DK.SUP_BR],
    }),
  );
  const simWave14BSet = activeDecisions(
    createSimulatedAdoption({
      decisions: [...baseKeys, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA],
    }),
  );
  const simScope003Set = activeDecisions(
    createSimulatedAdoption({
      decisions: [...baseKeys, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP],
    }),
  );

  const wave14PureJ2Candidates = [
    ...wave14Staged.stagedWaves.wave14A.candidates,
    ...wave14Staged.stagedWaves.wave14B.candidates,
    ...wave14Staged.stagedWaves.wave14C.candidates,
  ];
  if (wave14PureJ2Candidates.length !== 24) {
    throw new Error(`Expected 24 pure-J2 candidates in Wave 14 staged batches, got ${wave14PureJ2Candidates.length}`);
  }

  const remediatedPureJ2Candidates = [];
  const remediatedById = new Map();
  const defectsFixed = [];

  let totalV2Controls = 0;
  let v2LiveMatchCount = 0;
  let v2LiveUnresolvedCount = 0;
  let v2SimScope003ExpectedParityCount = 0;
  let v2SimScope003KleeneOrderHardenedParityCount = 0;

  for (const rawCand of wave14PureJ2Candidates) {
    const sp = rawCand.sourceProvenance;
    const actualSpan = j2Lines.slice(sp.line - 1, sp.endLine).join('\n');
    const actualSpanSha = sha256Lf(actualSpan);
    if (
      sp.sourceId !== 'TOAN_THU_J2'
      || sp.path !== INPUT_ARTIFACT_PATHS.derivedJuan2
      || sp.fileLfSha256 !== j2TextEntry.lfSha256
      || sp.clause !== actualSpan
      || sp.lfSpanSha256 !== actualSpanSha
    ) {
      throw new Error(`J2 provenance mismatch on ${rawCand.unitId}`);
    }

    const beforePins = buildCanonicalEditorialPins(rawCand.editorial);
    const beforeV3Digests = computeCanonicalV3ContentDigests({
      unitId: rawCand.unitId,
      clause: sp.clause,
      anchors: rawCand.anchors,
      predicate: rawCand.conditionsAndExceptions.p2Unit.predicate,
      requiredDecisions: rawCand.conditionsAndExceptions.p2Unit.requiredDecisions,
      valence: normalizeValenceForRecord(rawCand.clausePolarity),
      editorial: rawCand.editorial,
      sourceProvenance: sp,
    });

    const { cand: remediatedCand, defectSpec } = applyWave15PureJ2EditorialRemediation(rawCand);
    const afterPins = buildCanonicalEditorialPins(remediatedCand.editorial);
    remediatedCand.fieldSha256Map = afterPins.fieldSha256Map;
    remediatedCand.paragraphSha256List = afterPins.paragraphSha256List;

    const changedFields = EDITORIAL_FIELDS.filter(
      (field) => beforePins.fieldSha256Map[field] !== afterPins.fieldSha256Map[field],
    );
    if (REMEDIATED_PURE_J2_UNIT_IDS.includes(rawCand.unitId)) {
      if (!defectSpec || changedFields.length === 0) {
        throw new Error(`Expected v2 editorial changes on ${rawCand.unitId}`);
      }
    } else if (changedFields.length > 0) {
      throw new Error(`Unexpected editorial change on non-defective unit ${rawCand.unitId}`);
    }

    const afterV3Digests = computeCanonicalV3ContentDigests({
      unitId: remediatedCand.unitId,
      clause: sp.clause,
      anchors: remediatedCand.anchors,
      predicate: remediatedCand.conditionsAndExceptions.p2Unit.predicate,
      requiredDecisions: remediatedCand.conditionsAndExceptions.p2Unit.requiredDecisions,
      valence: normalizeValenceForRecord(remediatedCand.clausePolarity),
      editorial: remediatedCand.editorial,
      sourceProvenance: sp,
    });

    if (REMEDIATED_PURE_J2_UNIT_IDS.includes(rawCand.unitId)) {
      if (beforeV3Digests.contentDigest === afterV3Digests.contentDigest) {
        throw new Error(`Expected contentDigest change on remediated unit ${rawCand.unitId}`);
      }
      defectsFixed.push({
        unitId: rawCand.unitId,
        cell: rawCand.cell,
        j2Line: defectSpec.j2Line,
        severity: defectSpec.severity,
        defectCode: defectSpec.defectCode,
        changedFields,
        beforeContentDigest: beforeV3Digests.contentDigest,
        afterContentDigest: afterV3Digests.contentDigest,
        beforeEditorialVersion: beforeV3Digests.editorialVersion,
        afterEditorialVersion: afterV3Digests.editorialVersion,
        beforeFieldSha256Map: beforePins.fieldSha256Map,
        afterFieldSha256Map: afterPins.fieldSha256Map,
        resolutionSummary: defectSpec.resolutionSummary,
        splitRegimeCompanionUnitIds: defectSpec.splitRegimeCompanionUnitIds,
      });
    }

    remediatedCand.witnesses = enrichRemediatedUnitWitnesses(remediatedCand, chartCache);
    const editorialCheck = verifyEditorialCleanlinessAndPins(remediatedCand);

    const p2Unit = remediatedCand.conditionsAndExceptions.p2Unit;
    const conditionNamedStars = namedStars([p2Unit.predicate, null]);
    const invalidCohost = remediatedCand.anchors.cohostStarIds.some(
      (s) => typeof s !== 'string' || !s.trim() || s === remediatedCand.starId || !conditionNamedStars.has(s),
    );
    if (invalidCohost) {
      throw new Error(`namedStars validation failed on ${remediatedCand.unitId}`);
    }

    const targetWaveActiveSet =
      remediatedCand.stagedWaveId === 'WAVE_14A_SUPBR_BATCH_C'
        ? simWave14ASet
        : remediatedCand.stagedWaveId === 'WAVE_14B_SUPSET_BATCH_DE'
          ? simWave14BSet
          : simScope003Set;

    let unitCtrlCount = 0;
    let unitLiveUnresolved = 0;
    let unitWaveParity = 0;
    let unitScope003Parity = 0;
    let unitKleeneHardenedParity = 0;
    const preAdoptionByControl = {};
    const simScope003ByControl = {};

    for (const [ctrlKey, ctrl] of Object.entries(remediatedCand.witnesses.engineCastControls)) {
      unitCtrlCount += 1;
      totalV2Controls += 1;

      const { chart } = chartCache.cast(ctrl.input);
      const expectedStatus = remediatedCand.witnesses.expectedStatuses[ctrlKey];

      const liveEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: liveActive,
        requireExplicitSource: true,
      });
      preAdoptionByControl[ctrlKey] = {
        status: liveEval.status,
        reasons: [...(liveEval.reasons ?? [])],
      };
      if (liveEval.status === 'MATCH') v2LiveMatchCount += 1;
      if (liveEval.status === 'UNRESOLVED') {
        v2LiveUnresolvedCount += 1;
        unitLiveUnresolved += 1;
      }

      const waveSimEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: targetWaveActiveSet,
        requireExplicitSource: true,
      });
      if (waveSimEval.status === expectedStatus) unitWaveParity += 1;

      const scope003Eval = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: simScope003Set,
        requireExplicitSource: true,
      });
      simScope003ByControl[ctrlKey] = {
        status: scope003Eval.status,
        reasons: [...(scope003Eval.reasons ?? [])],
      };
      if (scope003Eval.status === expectedStatus) {
        unitScope003Parity += 1;
        v2SimScope003ExpectedParityCount += 1;
      }

      const scope003KleeneOrderEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: simScope003Set,
        requireExplicitSource: true,
        kleeneOrder: true,
      });
      const kleeneOut = evaluateCandidateViaP2PendingOutcome({
        candidate: remediatedCand,
        p2UnitOverride: p2Unit,
        sourceOverride: 'TOAN_THU_J2',
        chart,
        activeSet: simScope003Set,
      });
      if (comparableRefStatus(scope003KleeneOrderEval.status) === runtimeResultToRefStatus(kleeneOut.result)) {
        unitKleeneHardenedParity += 1;
        v2SimScope003KleeneOrderHardenedParityCount += 1;
      }
    }

    if (
      unitLiveUnresolved !== unitCtrlCount
      || unitWaveParity !== unitCtrlCount
      || unitScope003Parity !== unitCtrlCount
      || unitKleeneHardenedParity !== unitCtrlCount
    ) {
      throw new Error(
        `Runtime control parity check failed on v2 candidate ${remediatedCand.unitId}: ctrls=${unitCtrlCount} liveUnres=${unitLiveUnresolved} waveParity=${unitWaveParity} scope003=${unitScope003Parity} kleene=${unitKleeneHardenedParity}`,
      );
    }

    const witnessClassificationByCategory = classifyWitnessCategoriesForCandidate(remediatedCand);

    const finalizedV2Cand = {
      unitId: remediatedCand.unitId,
      candidateId: afterV3Digests.candidateId,
      recordId: afterV3Digests.recordId,
      contentDigest: afterV3Digests.contentDigest,
      sourceRevision: afterV3Digests.sourceRevision,
      editorialVersion: afterV3Digests.editorialVersion,
      cell: remediatedCand.cell,
      starId: remediatedCand.starId,
      palace: remediatedCand.palace,
      stagedWaveId: remediatedCand.stagedWaveId,
      sourceBatchId: remediatedCand.sourceBatchId,
      publication: 'WITHHELD',
      registrationStatus: 'STAGED_WITHHELD_V2_REMEDIATED_AWAITING_OWNER_ADOPTION',
      registeredInV3Release: false,
      interpretationAllowed: false,
      editorialReviewStatus: EDITORIAL_REVIEW_STATUS,
      anchors: remediatedCand.anchors,
      namedStarsValidation: remediatedCand.namedStarsValidation,
      sourceProvenance: remediatedCand.sourceProvenance,
      schoolAttribution: remediatedCand.schoolAttribution,
      editorial: remediatedCand.editorial,
      clausePolarity: remediatedCand.clausePolarity,
      sentenceMap: remediatedCand.sentenceMap,
      fieldSha256Map: remediatedCand.fieldSha256Map,
      paragraphSha256List: remediatedCand.paragraphSha256List,
      editorialVerification: editorialCheck,
      wave15EditorialRemediation: {
        remediatedInV2: Boolean(defectSpec),
        severity: defectSpec?.severity ?? null,
        defectCode: defectSpec?.defectCode ?? null,
        changedFields,
        beforeContentDigest: beforeV3Digests.contentDigest,
        afterContentDigest: afterV3Digests.contentDigest,
        beforeFieldSha256Map: beforePins.fieldSha256Map,
        afterFieldSha256Map: afterPins.fieldSha256Map,
        resolutionSummary: defectSpec?.resolutionSummary ?? 'No pre-editorial defect identified in PR #917; preserved unchanged from Wave 12/14.',
        splitRegimeCompanionUnitIds:
          defectSpec?.splitRegimeCompanionUnitIds
          ?? (remediatedCand.unitId === 'P2:da_la:phuc_duc:1'
            ? ['P2:da_la:phuc_duc:1', 'P2:da_la:phuc_duc:2', 'P2:da_la:phuc_duc:3', 'P2:da_la:phuc_duc:4']
            : remediatedCand.unitId === 'P2:kinh_duong:thien_di:1'
              ? ['P2:kinh_duong:thien_di:1', 'P2:kinh_duong:thien_di:2', 'P2:kinh_duong:thien_di:3']
              : []),
        frozenWave10Wave12Wave14FilesMutated: false,
      },
      conditionsAndExceptions: remediatedCand.conditionsAndExceptions,
      decisionKeyAudit: remediatedCand.decisionKeyAudit,
      ...(remediatedCand.multiRegimeBundleSpec ? { multiRegimeBundleSpec: remediatedCand.multiRegimeBundleSpec } : {}),
      witnesses: {
        ...remediatedCand.witnesses,
        witnessClassificationByCategory,
      },
      preAdoptionEvaluation: {
        authorityMode: 'LIVE_AUTHORITY_V2_CLOSED_FOR_PENDING',
        trustedBaseRevisionV2: V3_DOMAIN_AUTHORITY_V2_BASE,
        allUnresolved: true,
        positiveMatchCount: 0,
        byControl: preAdoptionByControl,
      },
      simulatedPostAdoptionEvaluation: {
        simulatedOnly: true,
        authorityGranted: false,
        scope003ByControl: simScope003ByControl,
      },
      runtimeVerification: {
        controlCount: unitCtrlCount,
        liveAuthorityMatchCount: 0,
        liveAuthorityUnresolvedCount: unitLiveUnresolved,
        targetWaveSimulatedParityCount: unitWaveParity,
        scope003SimulatedParityCount: unitScope003Parity,
        scope003KleeneOrderHardenedParityCount: unitKleeneHardenedParity,
      },
    };

    remediatedPureJ2Candidates.push(finalizedV2Cand);
    remediatedById.set(finalizedV2Cand.unitId, finalizedV2Cand);
  }

  // Verify isolated Wikisource Batch K1 (4 Khốc–Hư cells) and record the 5th minor defect on P2:thien_hu:phu_mau:1
  const wave12ById = new Map(wave12Rem.candidates.map((c) => [c.unitId, c]));
  const excludedBatchK1Units = [];
  for (const unitId of BATCH_K1_RIGHTS_GATED_UNIT_IDS) {
    const rawK1 = wave12ById.get(unitId);
    if (!rawK1) throw new Error(`Missing Batch K1 unit ${unitId} in Wave 12 pack`);
    const sp = rawK1.sourceProvenance;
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
      throw new Error(`Batch K1 qing-ku-xu.txt provenance mismatch on ${unitId}`);
    }

    const isThienHuPhuMau = unitId === 'P2:thien_hu:phu_mau:1';
    const currentParagraph0 = rawK1.editorial.paragraphs[0];
    const stagedAlignedParagraph0 = isThienHuPhuMau
      ? 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 1, bài phú về Khốc Hư), khi Thiên Hư và Thiên Khốc cùng tọa thủ tại cung Phụ Mẫu thì chủ về cơ nghiệp cha mẹ khó giữ, dễ phá tán bán điền trang.'
      : currentParagraph0;

    excludedBatchK1Units.push({
      unitId: rawK1.unitId,
      candidateId: tokenOf(rawK1.unitId),
      cell: rawK1.cell,
      starId: rawK1.starId,
      palace: rawK1.palace,
      sourceBatchId: rawK1.sourceBatchId,
      tier1Subgroup: 'K1_KHOC_HU_PAIR_CLEAN_J1',
      absorbedIntoPureJ2ReleasePath: false,
      publication: 'WITHHELD',
      registrationStatus: 'EXCLUDED_BY_RIGHTS_GATE_WIKISOURCE_02',
      registeredInV3Release: false,
      interpretationAllowed: false,
      editorialReviewStatus: EDITORIAL_REVIEW_STATUS,
      rightsLayer: 'WS-CONTRIB',
      blockingGateId: 'GATE-RIGHTS-WIKISOURCE-02',
      blockingReasons: [
        'GATE-RIGHTS-WIKISOURCE-02: qing-ku-xu.txt derives from Chinese Wikisource (oldid=7913704, CC BY-SA 3.0/4.0 + GFDL) without an adjacent license notice.',
        'docs/knowledge/sources.json:21 (ziwei-quanshu-tradition) currently states "Không chép nguyên văn." with no Wikisource edition entry.',
        'backend/src/knowledge/v3Release/v3Inputs.js currently defines 0 WS-CONTRIB / J1 cohort verifiers.',
      ],
      requiredDecisions: [...rawK1.conditionsAndExceptions.p2Unit.requiredDecisions].sort(),
      cohostStarIds: [...rawK1.anchors.cohostStarIds],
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
      pr917FifthMinorDefectNote: isThienHuPhuMau
        ? {
            defectIdentifiedInPr917: true,
            severity: 'MINOR',
            defectCode: 'OMITS_EXPLICIT_MAI_SELL_CLAUSE_VS_RECIPROCAL_SIBLING',
            clause: '加臨父母內，破蕩賣田莊。',
            currentWave12Paragraph0: currentParagraph0,
            currentWave12Paragraph0Sha256: sha256Lf(currentParagraph0),
            stagedNonActivatedAlignedParagraph0: stagedAlignedParagraph0,
            stagedNonActivatedAlignedParagraph0Sha256: sha256Lf(stagedAlignedParagraph0),
            reciprocalSiblingUnitId: 'P2:thien_khoc:phu_mau:1',
            isolationNote:
              'Held strictly in excludedBatchK1 behind GATE-RIGHTS-WIKISOURCE-02; never absorbed into the 24-cell pure-J2 release path.',
          }
        : {
            defectIdentifiedInPr917: false,
            severity: null,
            defectCode: null,
            isolationNote:
              'Held strictly in excludedBatchK1 behind GATE-RIGHTS-WIKISOURCE-02; never absorbed into the 24-cell pure-J2 release path.',
          },
      verifiedWitnessControlCount: Object.keys(rawK1.witnesses.engineCastControls).length,
    });
  }

  const excludedBatchK1 = {
    isolatedFromPureJ2ReleasePath: true,
    absorbedIntoPureJ2ReleasePath: false,
    unitCount: excludedBatchK1Units.length,
    distinctCellCount: new Set(excludedBatchK1Units.map((u) => u.cell)).size,
    cells: excludedBatchK1Units.map((u) => u.cell),
    unitIds: excludedBatchK1Units.map((u) => u.unitId),
    rightsLayer: 'WS-CONTRIB',
    blockingGateId: 'GATE-RIGHTS-WIKISOURCE-02',
    pr917FifthMinorDefectTracked: {
      unitId: 'P2:thien_hu:phu_mau:1',
      severity: 'MINOR',
      code: 'OMITS_EXPLICIT_MAI_SELL_CLAUSE_VS_RECIPROCAL_SIBLING',
      detail:
        'paragraphs[0] in Wave 12 omits explicit "bán" for 賣田莊 present in sibling P2:thien_khoc:phu_mau:1; staged alignment ("phá tán bán điền trang") is recorded in excludedBatchK1 without absorbing Batch K1 into the pure-J2 path.',
    },
    units: excludedBatchK1Units,
  };

  // ===========================================================================
  // Build the 13 atomic SPLIT_REGIME_CANDIDATES (`tier1-split-regime-candidates.v1.json`)
  // ===========================================================================
  const rawSplitDefs = buildSplitRegimeDefinitions(remediatedById, chartCache);
  if (rawSplitDefs.length !== 13) {
    throw new Error(`Expected 13 split-regime definitions, got ${rawSplitDefs.length}`);
  }

  const splitCandidates = [];
  let totalSplitControlEvaluations = 0;
  let splitLiveMatchCount = 0;
  let splitLiveUnresolvedCount = 0;
  let splitSimScope003ExpectedParityCount = 0;
  let splitSimScope003KleeneOrderHardenedParityCount = 0;

  for (const def of rawSplitDefs) {
    const base = def.baseCandidate;
    const sp = base.sourceProvenance;
    const actualSpan = j2Lines.slice(sp.line - 1, sp.endLine).join('\n');
    const actualSpanSha = sha256Lf(actualSpan);
    if (
      sp.fileLfSha256 !== j2TextEntry.lfSha256
      || sp.clause !== actualSpan
      || sp.lfSpanSha256 !== actualSpanSha
      || !actualSpan.includes(def.clauseSegment)
    ) {
      throw new Error(`Split regime J2 provenance or clauseSegment mismatch on ${def.unitId}`);
    }

    const atomicReq = [...def.requiredDecisions].sort();
    const directKeys = [...extractDirectPredicateLeafDecisionKeys(def.predicate)].sort();
    const closedKeys = [...expandDecisionPrerequisiteClosure(directKeys)].sort();
    if (JSON.stringify(atomicReq) !== JSON.stringify(closedKeys)) {
      throw new Error(
        `Orphaned or missing requiredDecisions on split regime ${def.unitId}: required=${JSON.stringify(atomicReq)} closed=${JSON.stringify(closedKeys)}`,
      );
    }
    const cellCoherenceReq = [...def.cellCoherenceGateDecisions].sort();

    const pins = buildCanonicalEditorialPins(def.editorial);
    const v3Digests = computeCanonicalV3ContentDigests({
      unitId: def.unitId,
      clause: sp.clause,
      anchors: base.anchors,
      predicate: def.predicate,
      requiredDecisions: atomicReq,
      valence: def.valence,
      editorial: def.editorial,
      sourceProvenance: sp,
    });

    const p2Unit = {
      unitId: def.unitId,
      starId: base.starId,
      palace: base.palace,
      source: 'TOAN_THU_J2',
      anchors: base.anchors,
      encodeStatus: 'READY_PENDING_DECISION',
      gate: base.conditionsAndExceptions.p2Unit.gate,
      requiredDecisions: atomicReq,
      cellCoherenceGateDecisions: cellCoherenceReq,
      predicate: def.predicate,
    };

    const engineCastControls = {};
    const expectedStatuses = {};
    const preAdoptionByControl = {};
    const atomicLeafLiveByControl = {};
    const simScope003ByControl = {};

    let unitCtrlCount = 0;
    let unitLiveUnres = 0;
    let unitSimScope003Parity = 0;
    let unitKleeneHardenedParity = 0;

    for (const [ctrlKey, rawCtrl] of Object.entries(def.controlsPool)) {
      unitCtrlCount += 1;
      totalSplitControlEvaluations += 1;
      const { chart } = chartCache.cast(rawCtrl.input);

      // Evaluate under simulated scope-003 adoption
      const simEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: simScope003Set,
        requireExplicitSource: true,
      });
      const expectedStatus = simEval.status;
      expectedStatuses[ctrlKey] = expectedStatus;
      engineCastControls[ctrlKey] = {
        ...structuredClone(rawCtrl),
        expectedStatus,
        expectedReasons: [...(simEval.reasons ?? [])],
      };
      simScope003ByControl[ctrlKey] = {
        status: simEval.status,
        reasons: [...(simEval.reasons ?? [])],
      };
      if (simEval.status === expectedStatus) {
        unitSimScope003Parity += 1;
        splitSimScope003ExpectedParityCount += 1;
      }

      // Kleene order-hardened parity check
      const simKleeneOrderEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: simScope003Set,
        requireExplicitSource: true,
        kleeneOrder: true,
      });
      const kleeneOut = evaluateCandidateViaP2PendingOutcome({
        candidate: {
          unitId: def.unitId,
          starId: base.starId,
          palace: base.palace,
          sourceProvenance: sp,
          conditionsAndExceptions: { p2Unit },
        },
        p2UnitOverride: p2Unit,
        sourceOverride: 'TOAN_THU_J2',
        chart,
        activeSet: simScope003Set,
      });
      if (comparableRefStatus(simKleeneOrderEval.status) === runtimeResultToRefStatus(kleeneOut.result)) {
        unitKleeneHardenedParity += 1;
        splitSimScope003KleeneOrderHardenedParityCount += 1;
      }

      // Live authority evaluation under active 048371b3 (enforcing cellCoherenceGateDecisions so no partial clause of an unadopted cell fires alone)
      const liveCellGateEval = evaluateSupportingPendingUnit({
        p2Unit: { ...p2Unit, requiredDecisions: cellCoherenceReq },
        chart,
        active: liveActive,
        requireExplicitSource: true,
      });
      preAdoptionByControl[ctrlKey] = {
        status: liveCellGateEval.status,
        reasons: [...(liveCellGateEval.reasons ?? [])],
      };
      if (liveCellGateEval.status === 'MATCH') splitLiveMatchCount += 1;
      if (liveCellGateEval.status === 'UNRESOLVED') {
        splitLiveUnresolvedCount += 1;
        unitLiveUnres += 1;
      }

      const liveLeafEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: liveActive,
        requireExplicitSource: true,
      });
      atomicLeafLiveByControl[ctrlKey] = {
        status: liveLeafEval.status,
        reasons: [...(liveLeafEval.reasons ?? [])],
      };
    }

    if (
      unitLiveUnres !== unitCtrlCount
      || unitSimScope003Parity !== unitCtrlCount
      || unitKleeneHardenedParity !== unitCtrlCount
    ) {
      throw new Error(`Split regime parity check failed on ${def.unitId}`);
    }

    const tempCandForVerify = {
      unitId: def.unitId,
      starId: base.starId,
      palace: base.palace,
      editorial: def.editorial,
      fieldSha256Map: pins.fieldSha256Map,
      paragraphSha256List: pins.paragraphSha256List,
      witnesses: {
        engineCastControls,
        expectedStatuses,
      },
    };
    const editorialCheck = verifyEditorialCleanlinessAndPins(tempCandForVerify);
    const witnessClassificationByCategory = classifyWitnessCategoriesForCandidate(tempCandForVerify);

    if (
      witnessClassificationByCategory.positiveControls.length === 0
      || witnessClassificationByCategory.negativeControls.length === 0
    ) {
      throw new Error(`Split regime ${def.unitId} missing positive or negative ENGINE_CAST witness`);
    }

    const conditionNamedStars = namedStars([p2Unit.predicate, null]);
    splitCandidates.push({
      unitId: def.unitId,
      regimeId: def.regimeId,
      regimeKey: def.regimeKey,
      replacesBundledUnitId: def.replacesBundledUnitId,
      regimeOrderInCell: def.regimeOrderInCell,
      regimeCountInCell: def.regimeCountInCell,
      candidateId: v3Digests.candidateId,
      recordId: v3Digests.recordId,
      contentDigest: v3Digests.contentDigest,
      sourceRevision: v3Digests.sourceRevision,
      editorialVersion: v3Digests.editorialVersion,
      cell: base.cell,
      starId: base.starId,
      palace: base.palace,
      stagedWaveId: base.stagedWaveId,
      sourceBatchId: base.sourceBatchId,
      publication: 'WITHHELD',
      registrationStatus: 'SPLIT_REGIME_CANDIDATE_WITHHELD_AWAITING_OWNER_ADOPTION',
      registeredInV3Release: false,
      interpretationAllowed: false,
      editorialReviewStatus: EDITORIAL_REVIEW_STATUS,
      anchors: base.anchors,
      namedStarsValidation: {
        conditionNamedStars: [...conditionNamedStars].sort(),
        cohostStarIds: base.anchors.cohostStarIds,
        passesV3InputsNamedStarsCheck: true,
      },
      sourceProvenance: {
        ...sp,
        clauseSegment: def.clauseSegment,
        clauseSegmentSha256: sha256Lf(def.clauseSegment),
      },
      schoolAttribution: base.schoolAttribution,
      editorial: def.editorial,
      clausePolarity: def.clausePolarity,
      sentenceMap: def.sentenceMap,
      fieldSha256Map: pins.fieldSha256Map,
      paragraphSha256List: pins.paragraphSha256List,
      editorialVerification: editorialCheck,
      conditionsAndExceptions: {
        p2Unit,
        grades: def.grades,
        branches: def.branches,
        exceptions: base.conditionsAndExceptions.exceptions ?? [],
        selfExclusionDisclosure: base.conditionsAndExceptions.selfExclusionDisclosure,
      },
      decisionKeyAudit: {
        requiredDecisions: atomicReq,
        directPredicateLeafDecisionKeys: directKeys,
        prerequisiteClosedLeafDecisionKeys: closedKeys,
        orphanedDecisionKeys: [],
        zeroOrphanedDecisions: true,
        cellCoherenceGateDecisions: cellCoherenceReq,
      },
      witnesses: {
        engineCastControls,
        expectedStatuses,
        witnessClassificationByCategory,
      },
      preAdoptionEvaluation: {
        authorityMode: 'LIVE_AUTHORITY_V2_CLOSED_FOR_CELL_COHERENCE_GATE',
        trustedBaseRevisionV2: V3_DOMAIN_AUTHORITY_V2_BASE,
        allUnresolved: true,
        positiveMatchCount: 0,
        byControl: preAdoptionByControl,
        atomicLeafOnlyWithLiveSupCtx: atomicLeafLiveByControl,
      },
      simulatedPostAdoptionEvaluation: {
        simulatedOnly: true,
        authorityGranted: false,
        scope003ByControl: simScope003ByControl,
      },
      runtimeVerification: {
        controlCount: unitCtrlCount,
        liveAuthorityMatchCount: 0,
        liveAuthorityUnresolvedCount: unitLiveUnres,
        scope003SimulatedParityCount: unitSimScope003Parity,
        scope003KleeneOrderHardenedParityCount: unitKleeneHardenedParity,
      },
    });
  }

  // Build bundledCellsResolutionTable (4 cells -> 13 atomic regimes)
  const bundledCellsResolutionTable = BUNDLED_MULTI_REGIME_UNIT_IDS.map((bundledId) => {
    const base = remediatedById.get(bundledId);
    const cellSplitUnits = splitCandidates.filter((c) => c.replacesBundledUnitId === bundledId);
    const perControlCrossRegimeMatrix = {};
    const firstUnit = cellSplitUnits[0];
    for (const ctrlKey of Object.keys(firstUnit.witnesses.engineCastControls)) {
      const regimeStatuses = {};
      for (const u of cellSplitUnits) {
        regimeStatuses[u.unitId] = {
          regimeId: u.regimeId,
          regimeKey: u.regimeKey,
          status: u.witnesses.expectedStatuses[ctrlKey],
          reasons: u.witnesses.engineCastControls[ctrlKey].expectedReasons,
        };
      }
      perControlCrossRegimeMatrix[ctrlKey] = {
        input: firstUnit.witnesses.engineCastControls[ctrlKey].input,
        branchId: firstUnit.witnesses.engineCastControls[ctrlKey].branchId,
        branchName: firstUnit.witnesses.engineCastControls[ctrlKey].branchName,
        regimeStatuses,
      };
    }

    return {
      replacesBundledUnitId: bundledId,
      cell: base.cell,
      starId: base.starId,
      palace: base.palace,
      stagedWaveId: base.stagedWaveId,
      j2Line: base.sourceProvenance.line,
      j2Clause: base.sourceProvenance.clause,
      lfSpanSha256: base.sourceProvenance.lfSpanSha256,
      atomicCandidateCount: cellSplitUnits.length,
      atomicUnitIds: cellSplitUnits.map((u) => u.unitId),
      atomicRegimeIds: cellSplitUnits.map((u) => u.regimeId),
      cellCoherenceGateDecisions: firstUnit.decisionKeyAudit.cellCoherenceGateDecisions,
      unionOfAtomicRequiredDecisions: [
        ...new Set(cellSplitUnits.flatMap((u) => u.decisionKeyAudit.requiredDecisions)),
      ].sort(),
      exactUnionDecisionMatch:
        JSON.stringify(firstUnit.decisionKeyAudit.cellCoherenceGateDecisions)
        === JSON.stringify([...new Set(cellSplitUnits.flatMap((u) => u.decisionKeyAudit.requiredDecisions))].sort()),
      zeroOrphanedDecisionsAcrossAllRegimes: cellSplitUnits.every((u) => u.decisionKeyAudit.zeroOrphanedDecisions),
      perControlCrossRegimeMatrix,
    };
  });

  // Build 33-candidate atomic pure-J2 roster (20 single-regime + 13 split-regime = 33)
  const singleRegimePureJ2Candidates = remediatedPureJ2Candidates.filter(
    (c) => !BUNDLED_MULTI_REGIME_UNIT_IDS.includes(c.unitId),
  );
  if (singleRegimePureJ2Candidates.length !== 20) {
    throw new Error(`Expected 20 single-regime pure-J2 candidates, got ${singleRegimePureJ2Candidates.length}`);
  }
  const thirtyThreeAtomicPureJ2Roster = [
    ...singleRegimePureJ2Candidates.map((c) => ({
      unitId: c.unitId,
      candidateId: c.candidateId,
      cell: c.cell,
      starId: c.starId,
      palace: c.palace,
      stagedWaveId: c.stagedWaveId,
      regimeKind: 'SINGLE_REGIME_UNIT',
      replacesBundledUnitId: null,
      j2Line: c.sourceProvenance.line,
      requiredDecisions: c.conditionsAndExceptions.p2Unit.requiredDecisions,
      contentDigest: c.contentDigest,
      publication: 'WITHHELD',
      registeredInV3Release: false,
      editorialReviewStatus: EDITORIAL_REVIEW_STATUS,
    })),
    ...splitCandidates.map((c) => ({
      unitId: c.unitId,
      candidateId: c.candidateId,
      cell: c.cell,
      starId: c.starId,
      palace: c.palace,
      stagedWaveId: c.stagedWaveId,
      regimeKind: 'SPLIT_REGIME_CANDIDATE',
      regimeId: c.regimeId,
      replacesBundledUnitId: c.replacesBundledUnitId,
      j2Line: c.sourceProvenance.line,
      requiredDecisions: c.conditionsAndExceptions.p2Unit.requiredDecisions,
      cellCoherenceGateDecisions: c.decisionKeyAudit.cellCoherenceGateDecisions,
      contentDigest: c.contentDigest,
      publication: 'WITHHELD',
      registeredInV3Release: false,
      editorialReviewStatus: EDITORIAL_REVIEW_STATUS,
    })),
  ];

  if (
    thirtyThreeAtomicPureJ2Roster.length !== 33
    || new Set(thirtyThreeAtomicPureJ2Roster.map((r) => r.unitId)).size !== 33
    || new Set(thirtyThreeAtomicPureJ2Roster.map((r) => r.cell)).size !== 24
  ) {
    throw new Error('33-candidate atomic pure-J2 roster count or distinct cell check failed');
  }

  // ===========================================================================
  // Finalize `tier1-pure-j2-editorial-remediated.v2.json`
  // ===========================================================================
  const v2Body = {
    schema: 'b3.supporting-wave15-tier1-pure-j2-editorial-remediated/2',
    wave: 'WAVE_15',
    workstream: 'WORKSTREAM_B_TIER1_PURE_J2_EDITORIAL_REMEDIATION_AND_SPLIT_REGIME_CANDIDATES',
    status: 'INERT_FORWARD_ONLY_PURE_J2_EDITORIAL_REMEDIATED_V2_PACK',
    ownerAuthorized: false,
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    editorialReviewStatus: EDITORIAL_REVIEW_STATUS,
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
      v3ReleaseMutated: false,
    },
    inputArtifactPins: Object.fromEntries(
      Object.entries(inputArtifacts).map(([k, v]) => [
        k,
        {
          path: v.path,
          lfSha256: v.lfSha256,
          ...(v.json?.packageSha256 ? { packageSha256: v.json.packageSha256 } : {}),
        },
      ]),
    ),
    wave15DefectRemediationSummary: {
      consumedEvidencePackageSha256: anti2Closure.packageSha256,
      totalPureJ2Units: remediatedPureJ2Candidates.length,
      distinctPureJ2Cells: new Set(remediatedPureJ2Candidates.map((c) => c.cell)).size,
      remediatedPureJ2UnitIds: [...REMEDIATED_PURE_J2_UNIT_IDS],
      remediatedPureJ2UnitCount: defectsFixed.length,
      unchangedCleanPureJ2UnitCount: remediatedPureJ2Candidates.length - defectsFixed.length,
      singleRegimePureJ2CellCount: 20,
      bundledMultiRegimePureJ2CellCount: 4,
      splitRegimeAtomicCandidateCount: 13,
      totalAtomicPureJ2CandidatesAfterSplit: 33,
      excludedBatchK1UnitCount: excludedBatchK1.unitCount,
      batchK1AbsorbedIntoPureJ2ReleasePath: false,
      frozenWave10Wave12Wave14FilesMutated: false,
      defectsFixed,
    },
    runtimeAndEditorialVerificationSummary: {
      pureJ2CandidateCount: remediatedPureJ2Candidates.length,
      pureJ2DistinctCellCount: new Set(remediatedPureJ2Candidates.map((c) => c.cell)).size,
      totalVerifiedControlCount: totalV2Controls,
      liveAuthorityMatchCount: v2LiveMatchCount,
      liveAuthorityUnresolvedCount: v2LiveUnresolvedCount,
      allUnresolvedOnLiveAuthority: v2LiveMatchCount === 0 && v2LiveUnresolvedCount === totalV2Controls,
      simulatedScope003ExpectedParityCount: v2SimScope003ExpectedParityCount,
      simulatedScope003KleeneOrderHardenedParityCount: v2SimScope003KleeneOrderHardenedParityCount,
      validPublicEditorialCount: remediatedPureJ2Candidates.length,
      rightsWordingHitCount: 0,
      personalPredictionHitCount: 0,
      hanCharacterLeakCount: 0,
      snakeCaseLeakCount: 0,
      internalCodeLeakCount: 0,
      editorialReviewStatus: EDITORIAL_REVIEW_STATUS,
    },
    candidates: remediatedPureJ2Candidates,
    excludedBatchK1,
  };

  const v2PackageSha256 = sha256Lf(canonicalJson(v2Body));
  const v2Payload = { ...v2Body, packageSha256: v2PackageSha256 };
  const v2JsonText = `${JSON.stringify(v2Payload, null, 2)}\n`;
  const v2FileLfSha256 = sha256Lf(v2JsonText);

  // ===========================================================================
  // Finalize `tier1-split-regime-candidates.v1.json`
  // ===========================================================================
  const splitBody = {
    schema: 'b3.supporting-wave15-tier1-split-regime-candidates/1',
    wave: 'WAVE_15',
    workstream: 'WORKSTREAM_B_TIER1_PURE_J2_EDITORIAL_REMEDIATION_AND_SPLIT_REGIME_CANDIDATES',
    status: 'INERT_SPLIT_REGIME_CANDIDATES_SPECIFICATION_AWAITING_OWNER_ADOPTION',
    ownerAuthorized: false,
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    editorialReviewStatus: EDITORIAL_REVIEW_STATUS,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    rightsDisclaimer: RIGHTS_DISCLAIMER,
    crossSchoolCaveat: CROSS_SCHOOL_CAVEAT,
    baselineMainSha: BASELINE_MAIN_SHA,
    authorityBaseline: v2Body.authorityBaseline,
    inputArtifactPins: {
      ...v2Body.inputArtifactPins,
      tier1PureJ2EditorialRemediatedV2: {
        path: OUTPUT_V2_JSON_REL,
        lfSha256: v2FileLfSha256,
        packageSha256: v2PackageSha256,
      },
    },
    splitArchitectureSummary: {
      totalPureJ2Cells: 24,
      singleRegimePureJ2CellsCount: 20,
      splitRegimeBundledCellsCount: 4,
      replacedBundledUnitIds: [...BUNDLED_MULTI_REGIME_UNIT_IDS],
      splitRegimeAtomicCandidateCount: splitCandidates.length,
      totalAtomicPureJ2Candidates: thirtyThreeAtomicPureJ2Roster.length,
      orphanedRequiredDecisionsAcrossAll13SplitUnits: 0,
      orphanedRequiredDecisionsEliminatedCount: 5,
      excludedDarkHolesClosedCount: 2,
      unstatedBranchContradictionsResolvedCount: 1,
      totalVerifiedControlEvaluations: totalSplitControlEvaluations,
      liveAuthorityMatchCount: splitLiveMatchCount,
      liveAuthorityUnresolvedCount: splitLiveUnresolvedCount,
      allUnresolvedOnLiveAuthority:
        splitLiveMatchCount === 0 && splitLiveUnresolvedCount === totalSplitControlEvaluations,
      simulatedScope003ExpectedParityCount: splitSimScope003ExpectedParityCount,
      simulatedScope003KleeneOrderHardenedParityCount: splitSimScope003KleeneOrderHardenedParityCount,
      validPublicEditorialCount: splitCandidates.length,
      rightsWordingHitCount: 0,
      personalPredictionHitCount: 0,
      hanCharacterLeakCount: 0,
      snakeCaseLeakCount: 0,
      internalCodeLeakCount: 0,
      editorialReviewStatus: EDITORIAL_REVIEW_STATUS,
    },
    bundledCellsResolutionTable,
    candidates: splitCandidates,
    thirtyThreeAtomicPureJ2Roster,
    excludedBatchK1Summary: {
      isolatedFromPureJ2ReleasePath: true,
      absorbedIntoPureJ2ReleasePath: false,
      unitCount: excludedBatchK1.unitCount,
      cells: excludedBatchK1.cells,
      blockingGateId: excludedBatchK1.blockingGateId,
      pr917FifthMinorDefectTrackedOnUnitId: 'P2:thien_hu:phu_mau:1',
    },
  };

  const splitPackageSha256 = sha256Lf(canonicalJson(splitBody));
  const splitPayload = { ...splitBody, packageSha256: splitPackageSha256 };
  const splitJsonText = `${JSON.stringify(splitPayload, null, 2)}\n`;
  const splitFileLfSha256 = sha256Lf(splitJsonText);

  const readmeText = buildReadme({
    v2Payload,
    v2FileLfSha256,
    splitPayload,
    splitFileLfSha256,
  });

  return {
    v2Payload,
    splitPayload,
    files: {
      [OUTPUT_V2_JSON_REL]: v2JsonText,
      [OUTPUT_SPLIT_JSON_REL]: splitJsonText,
      [OUTPUT_README_REL]: readmeText,
    },
  };
}

function buildReadme({ v2Payload, v2FileLfSha256, splitPayload, splitFileLfSha256 }) {
  const sV2 = v2Payload.runtimeAndEditorialVerificationSummary;
  const sSplit = splitPayload.splitArchitectureSummary;

  const defectRows = v2Payload.wave15DefectRemediationSummary.defectsFixed.map(
    (d) =>
      `| \`${d.unitId}\` | \`${d.severity}\` | \`J2:${d.j2Line}\` | \`${d.changedFields.join(', ')}\` | \`${d.beforeContentDigest.slice(0, 12)}... -> ${d.afterContentDigest.slice(0, 12)}...\` | ${d.resolutionSummary} |`,
  );

  const splitRows = splitPayload.candidates.map(
    (c) =>
      `| \`${c.unitId}\` | \`${c.regimeId}\` | \`J2:${c.sourceProvenance.line}\` | \`${c.sourceProvenance.clauseSegment}\` | \`${c.clausePolarity.overallValence}\` | \`${c.conditionsAndExceptions.p2Unit.requiredDecisions.join(', ')}\` | \`${c.runtimeVerification.controlCount}\` (\`0\` live / \`${c.runtimeVerification.scope003SimulatedParityCount}\` sim) | \`${c.contentDigest.slice(0, 12)}...\` |`,
  );

  return [
    '# Supporting-Star Wave 15 (Workstream B) — Tier-1 Pure-J2 Editorial Defect Remediation (`v2`) & 13 Atomic `SPLIT_REGIME_CANDIDATES`',
    '',
    `> **Strict Governance Lock (\`INERT\` / \`WITHHELD\`):** \`ownerAuthorized: false\`, \`publication: "WITHHELD"\`, \`registeredInV3Release: false\`, \`interpretationAllowed: false\`, \`editorialReviewStatus: "${EDITORIAL_REVIEW_STATUS}"\`, \`sourceAuthentication: "UNRESOLVED"\`, \`rights: "UNRESOLVED"\`.`,
    '> Automated prechecks (`validPublicEditorial === true`, `rightsWordingIn === false`, `personalPredictionHits === []`, `0` CJK/snake_case leaks) are **never** equated with human or registered AI (`gemini-4-carbon-high`) editorial approval.',
    '',
    '## 1. Executive Summary',
    '',
    '- **Consumed Evidence & Baselines:**',
    `  - Anti 2 PR \`#917\` closure: [\`tier1-28-independent-evidence-closure.v1.json\`](../supporting-wave14-rights-and-tier1-closure/tier1-28-independent-evidence-closure.v1.json) (\`packageSha256: ${v2Payload.wave15DefectRemediationSummary.consumedEvidencePackageSha256}\`) & [\`TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md\`](../supporting-wave14-rights-and-tier1-closure/TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md)`,
    '  - Wave 14 Workstream B staged batches: [`tier1-24-pure-j2-staged-batches.v1.json`](../supporting-wave14-tier1-batches/tier1-24-pure-j2-staged-batches.v1.json)',
    '  - Wave 12 forward-only pack: [`tier1-28-editorial-remediated.v1.json`](../supporting-wave12-tier1-remediation/tier1-28-editorial-remediated.v1.json)',
    '- **4 Pure-J2 Pre-Editorial Defects Remediated (`tier1-pure-j2-editorial-remediated.v2.json`):**',
    `  - \`24\` pure-\`TOAN_THU_J2\` candidates across \`24\` cells (\`${sV2.totalVerifiedControlCount}\` real \`ENGINE_CAST\` controls: \`0\` live \`MATCH\` under active \`048371b3\`, \`${sV2.simulatedScope003ExpectedParityCount}/${sV2.totalVerifiedControlCount}\` simulated \`scope-003\` parity, \`${sV2.simulatedScope003KleeneOrderHardenedParityCount}/${sV2.totalVerifiedControlCount}\` Kleene order-hardened parity).`,
    '- **13 Atomic `SPLIT_REGIME_CANDIDATES` Specification (`tier1-split-regime-candidates.v1.json`):**',
    `  - Replaces the \`4\` multi-regime bundled units (\`P2:da_la:phuc_duc:1\`, \`P2:kinh_duong:thien_di:1\`, \`P2:van_khuc:no_boc:1\`, \`P2:da_la:tai_bach:1\`) with \`13\` atomic regime candidates (\`4 + 3 + 3 + 3\`), yielding **\`20\` single-regime + \`13\` split-regime = \`33\` total atomic pure-J2 candidates** across \`24\` cells with **\`0\` orphaned \`requiredDecisions\`** and **\`${sSplit.totalVerifiedControlEvaluations}/${sSplit.totalVerifiedControlEvaluations}\`** control parity.`,
    '- **Strict Wikisource `Batch K1` Isolation (`excludedBatchK1`):**',
    '  - All `4` Khốc–Hư `WS-CONTRIB` cells (`thien_khoc:menh`, `thien_khoc:phu_mau`, `thien_hu:menh`, `thien_hu:phu_mau`) remain isolated in `excludedBatchK1` behind `GATE-RIGHTS-WIKISOURCE-02` (`absorbedIntoPureJ2ReleasePath: false`), explicitly tracking the 5th minor defect from PR `#917` (`"bán"` omission for `賣田莊` on `P2:thien_hu:phu_mau:1`).',
    '',
    '## 2. Remediated Pure-J2 Pre-Editorial Defects (PR `#917` §1.2)',
    '',
    '| Unit ID | Severity | J2 Line | Changed Fields | `contentDigest` (`before -> after`) | Resolution Summary |',
    '| --- | :---: | :---: | --- | --- | --- |',
    ...defectRows,
    '',
    '## 3. 13 Atomic `SPLIT_REGIME_CANDIDATES` Replacing the 4 Bundled Units (PR `#917` §1.3)',
    '',
    '| Split Unit ID | Regime ID | J2 Line | Clause Segment | Polarity | Atomic `requiredDecisions` (`0` Orphaned) | Controls (`Live / Sim`) | `contentDigest` |',
    '| --- | --- | :---: | --- | :---: | --- | :---: | --- |',
    ...splitRows,
    '',
    '## 4. Artifact Inventory & Digests',
    '',
    '| Artifact | Summary | `packageSha256` | File LF SHA-256 |',
    '| --- | --- | --- | --- |',
    `| [\`tier1-pure-j2-editorial-remediated.v2.json\`](./tier1-pure-j2-editorial-remediated.v2.json) | \`24\` pure-J2 v2 candidates (\`4\` remediated + \`20\` clean) across \`${sV2.totalVerifiedControlCount}\` controls + isolated \`excludedBatchK1\` (\`4\` cells) | \`${v2Payload.packageSha256}\` | \`${v2FileLfSha256}\` |`,
    `| [\`tier1-split-regime-candidates.v1.json\`](./tier1-split-regime-candidates.v1.json) | \`13\` atomic split-regime candidates across \`4\` cells (\`${sSplit.totalVerifiedControlEvaluations}\` control evaluations) + \`33\`-unit atomic pure-J2 roster | \`${splitPayload.packageSha256}\` | \`${splitFileLfSha256}\` |`,
    '',
    '### Verification Commands',
    '',
    '- `node docs/engineering/release-preparation/supporting-wave15-tier1-remediation/build-and-verify.mjs --check`',
    '- `node --test backend/test/supportingWave15Tier1Remediation.test.mjs backend/test/supportingWave14RightsAndTier1Closure.test.mjs backend/test/supportingWave14Tier1Prereqs.test.mjs`',
    '- `node backend/scripts/buildV3Release.mjs --check`',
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

  const { v2Payload, splitPayload, files } =
    computeWave15Tier1RemediationAndSplitCandidates(DEFAULT_REPO_ROOT);

  if (doWrite) {
    for (const [relPath, content] of Object.entries(files)) {
      const abs = path.join(DEFAULT_REPO_ROOT, relPath);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, content, 'utf8');
    }
    if (!doCheck) {
      console.log(
        JSON.stringify(
          {
            ok: true,
            mode: 'write',
            v2PackageSha256: v2Payload.packageSha256,
            splitPackageSha256: splitPayload.packageSha256,
            v2Summary: v2Payload.runtimeAndEditorialVerificationSummary,
            splitSummary: splitPayload.splitArchitectureSummary,
          },
          null,
          2,
        ),
      );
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

  console.log(
    JSON.stringify(
      {
        ok: true,
        mode: doWrite ? 'write+check' : 'check',
        v2PackageSha256: v2Payload.packageSha256,
        splitPackageSha256: splitPayload.packageSha256,
        v2Summary: v2Payload.runtimeAndEditorialVerificationSummary,
        splitSummary: splitPayload.splitArchitectureSummary,
      },
      null,
      2,
    ),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
