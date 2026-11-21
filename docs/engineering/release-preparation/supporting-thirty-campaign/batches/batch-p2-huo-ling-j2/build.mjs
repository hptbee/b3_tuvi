#!/usr/bin/env node
// Deterministic builder & LF-check tool for Batch P2: Hỏa Tinh & Linh Tinh Phu Thê J2 (2 cells, INERT).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { digestOf, tokenOf, validEditorial } from '../../../../../../backend/src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../../../../../../backend/src/routes/contextualRoutes.js';
import { preflightSupportingBatches } from '../../../../../../scripts/release/preflight-supporting-batches.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(MODULE_DIR, '../../../../../..');
export const BATCH_JSON_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p2-huo-ling-j2/batch.v1.json';
export const BATCH_JSON_ABS = path.join(REPO_ROOT, BATCH_JSON_REL);
export const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const COLLATIONS_REL = 'docs/engineering/classical-source-research/historical-editions-witness-v1/primary-passage-collations.json';

const OFFLINE_ALL_SUP = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const EMPTY_ACTIVE = new Set();

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');

const PAIR_META = Object.freeze({
  hoa_tinh: Object.freeze({
    starLabelVi: 'Hỏa Tinh',
    partnerId: 'linh_tinh',
    partnerLabelVi: 'Linh Tinh',
    soloCtrl: { name: 'c', day: 21, month: 5, year: 1985, hour: 0, gender: 'nam' },
    soloNote: 'Có Hỏa Tinh tại Phu Thê nhưng thiếu Linh Tinh đồng cung -> NO_MATCH (COHOST_PAIR_INCOMPLETE).',
  }),
  linh_tinh: Object.freeze({
    starLabelVi: 'Linh Tinh',
    partnerId: 'hoa_tinh',
    partnerLabelVi: 'Hỏa Tinh',
    soloCtrl: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    soloNote: 'Có Linh Tinh tại Phu Thê nhưng thiếu Hỏa Tinh đồng cung -> NO_MATCH (COHOST_PAIR_INCOMPLETE).',
  }),
});

function buildEditorialHashes(editorial) {
  return {
    paragraphs: sha256Lf(editorial.paragraphs.join('\n')),
    conditionVi: sha256Lf(editorial.conditionVi),
    exclusionVi: sha256Lf(editorial.exclusionVi),
    cautionVi: sha256Lf(editorial.cautionVi),
    detailVi: sha256Lf(editorial.detailVi),
    relationNoticeVi: sha256Lf(editorial.relationNoticeVi),
    attributionVi: sha256Lf(editorial.attributionVi),
    sourceDisclosureVi: sha256Lf(editorial.sourceDisclosureVi),
  };
}

function buildWitnessBundle(p2Unit, starId, witnessSpecs) {
  const exactReqActive = new Set(p2Unit.requiredDecisions);
  const engineCastControls = {};
  const expectedStatusesUnderRequiredDecisions = {};
  for (const [ctrlKey, spec] of Object.entries(witnessSpecs)) {
    const { chart } = normalizedChartCastOf(spec.input);
    const pal = chart.palaces.find((p) => p.functionId === 'phu_the');
    if (!pal) throw new Error(`Missing phu_the for ${ctrlKey}`);
    const oppBranchId = ((pal.branchId + 5) % 12) + 1;
    const opp = chart.palaces.find((p) => p.branchId === oppBranchId);
    const palaceStars = pal.stars.map((s) => s.starId);
    const oppositeStars = opp ? opp.stars.map((s) => s.starId) : [];
    const hostPresent = palaceStars.includes(starId);
    const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: EMPTY_ACTIVE });
    const exactRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: exactReqActive });
    const simRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: OFFLINE_ALL_SUP });
    if (liveRes.status !== 'UNRESOLVED') {
      throw new Error(`${p2Unit.unitId} witness ${ctrlKey} failed live fail-closed check: ${liveRes.status}`);
    }
    if (exactRes.status !== spec.expectedSimStatus || simRes.status !== spec.expectedSimStatus) {
      throw new Error(`${p2Unit.unitId} witness ${ctrlKey} exact=${exactRes.status} (${JSON.stringify(exactRes.reasons)}), all=${simRes.status} (${JSON.stringify(simRes.reasons)}), expected ${spec.expectedSimStatus}`);
    }
    engineCastControls[ctrlKey] = {
      input: spec.input,
      branchId: pal.branchId,
      branchName: pal.branchName,
      hostPresent,
      palaceStars,
      oppositeBranchId: oppBranchId,
      oppositeBranchName: opp?.branchName ?? null,
      oppositeStars,
      liveAuthorityStatus: liveRes.status,
      liveAuthorityReasons: [...liveRes.reasons],
      simulatedStatus: simRes.status,
      simulatedReasons: [...simRes.reasons],
      note: spec.note,
    };
    expectedStatusesUnderRequiredDecisions[ctrlKey] = spec.expectedSimStatus;
  }
  return {
    engineCastControls,
    expectedStatusesUnderRequiredDecisions,
    liveAuthorityStatus: 'UNRESOLVED',
  };
}

function makeCandidate(starId, j2Lines, j2Sha, w1PhuTheFolio) {
  const meta = PAIR_META[starId];
  const unitId = `P2:${starId}:phu_the:1`;
  const clauseText = j2Lines[597 - 1];
  const blockers = ['OD-SUPBR-EXT-01'];

  const editorial = {
    paragraphs: [
      `Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Thê Thiếp), sách cổ luận cặp sao Hỏa Tinh và Linh Tinh khi đồng cung tại cung Phu Thê ở thế nhập miếu lại thêm cát tinh thì không bị hình khắc.`,
      `Ngược lại, nếu cặp sao Hỏa Tinh và Linh Tinh tại cung Phu Thê rơi vào thế hãm địa thì sách luận chủ hình khắc trong đời sống vợ chồng.`,
    ],
    conditionVi: `Cả ${meta.starLabelVi} và ${meta.partnerLabelVi} đồng thời tọa thủ tại cung Phu Thê theo câu luận chung hai sao Hỏa Tinh và Linh Tinh trong quyển 2. Do Toàn Thư quyển 2 không có bảng miếu hãm riêng theo từng địa chi cho Hỏa Tinh và Linh Tinh, điều kiện phân tách nhập miếu và hãm địa giữ trạng thái chưa xác định.`,
    exclusionVi: `Không áp dụng nếu tại cung Phu Thê chỉ có một trong hai sao Hỏa Tinh hoặc Linh Tinh (đơn sao). Khi cả hai sao cùng hiện diện, trạng thái miếu hãm không tự gán bằng bảng ngoài nguồn nên vẫn giữ chưa xác định cho đến khi có quyết định riêng cho Hỏa Tinh và Linh Tinh.`,
    cautionVi: `Hai chế độ nhập miếu (không hình khắc) và hãm địa (hình khắc) là trái ngược nhau và không gộp chung khi luận giải; do thiếu bảng miếu hãm quyển 2 cho cả hai sao nên đơn vị này không suy đoán kết quả hôn nhân. Đây là câu văn truyền thống của cổ thư để tham khảo học thuật, không phải khẳng định chắc chắn về hôn nhân cá nhân.`,
    detailVi: `Nguyên văn dùng cụm hai sao Hỏa Tinh và Linh Tinh cùng câu văn ngắn đối xứng hai vế tốt xấu; việc yêu cầu đồng cung hai sao tuân thủ chế độ cặp sao đồng cung, đồng thời tuyệt đối không dùng bảng miếu hãm ngoài nguồn đã đối chiếu.`,
    relationNoticeVi: `Lời luận chỉ xét trường hợp ${meta.starLabelVi} và ${meta.partnerLabelVi} cùng nằm ngay trong cung Phu Thê; chỉ có một sao đơn lẻ hoặc chiếu từ cung khác không kích hoạt lời luận cặp sao này. Phần kiến thức chung về ${meta.starLabelVi} được tách biệt.`,
    attributionVi: `Theo Tử Vi Đẩu Số Toàn Thư, quyển 2 (đối chiếu bản in cổ quyển 4), phần cung Thê Thiếp.`,
    sourceDisclosureVi: `Diễn giải riêng câu về cặp sao Hỏa Tinh và Linh Tinh ở cung Phu Thê; bảo toàn cả vế không hình khắc khi nhập miếu gia cát tinh lẫn vế hình khắc khi hãm địa, không làm nhẹ lời cổ và không tự suy diễn bảng miếu hãm.`,
  };
  if (!validEditorial(editorial)) throw new Error(`Invalid editorial on ${unitId}`);

  const p2Unit = {
    unitId,
    starId,
    palace: 'phu_the',
    encodeStatus: 'PARTIAL_EXTRA_OPERANDS_UNRESOLVED',
    gate: 'PENDING_SUPCTX_SUPGRP_SUPSET_AND_EXT_BRIGHTNESS_RULINGS',
    requiredDecisions: [
      'MDC-SUPCTX/1#SUP-ZONE',
      'MDC-SUPGRP/1#SUP-GRP',
      'MDC-SUPSET/1#SUP-JI',
    ],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'phu_the', starId },
        {
          op: 'supgrp_cohost',
          target: 'phu_the',
          stars: ['hoa_tinh', 'linh_tinh'],
          hostStarId: starId,
        },
        {
          op: 'unresolved',
          key: 'BRIGHTNESS_NO_J2_TABLE',
          reason: 'BRIGHTNESS_NO_J2_TABLE:HOA_TINH_LINH_TINH',
        },
      ],
    },
  };

  const witnesses = buildWitnessBundle(p2Unit, starId, {
    unresolvedCohostPresent: {
      input: { name: 'c', day: 11, month: 3, year: 1986, hour: 9, gender: 'nam' },
      expectedSimStatus: 'UNRESOLVED',
      note: 'Hỏa Tinh và Linh Tinh cùng đóng tại Phu Thê (Thân) -> chạm BRIGHTNESS_NO_J2_TABLE:HOA_TINH_LINH_TINH (UNRESOLVED).',
    },
    soloWithoutPartner: {
      input: meta.soloCtrl,
      expectedSimStatus: 'NO_MATCH',
      note: meta.soloNote,
    },
    negativeHostAbsent: {
      input: { name: 'c', day: 1, month: 1, year: 1984, hour: 3, gender: 'nam' },
      expectedSimStatus: 'NO_MATCH',
      note: `Không có ${meta.starLabelVi} tại Phu Thê (Thân) -> NO_MATCH.`,
    },
  });

  const core = {
    unitId,
    candidateToken: tokenOf(unitId),
    starId,
    palace: 'phu_the',
    cell: `${starId}:phu_the`,
    publication: 'WITHHELD',
    registrationStatus: 'NOT_REGISTERED',
    registeredInV3Release: false,
    interpretationAllowed: false,
    anchors: {
      hostStarId: starId,
      functionPalaceId: 'phu_the',
      cohostStarIds: [meta.partnerId],
      pairStars: ['hoa_tinh', 'linh_tinh'],
      cohostMode: 'CO_HOST_ONLY',
      cohostReachableBranchesVnTamHopDefault: [1, 3, 7, 9],
      cohostUnreachableBirthYearTriadsVnTamHopDefault: ['ti_dau_suu', 'hoi_mao_mui'],
      forbiddenBrightness5Guard: true,
    },
    sourceProvenance: {
      sourceKind: 'DERIVED_CLASSICAL_TEXT',
      sourceId: 'TOAN_THU_J2',
      editionId: 'derived-juan2-foundational-v1',
      path: J2_REL,
      line: 597,
      endLine: 597,
      clause: clauseText,
      lfSpanSha256: sha256Lf(clauseText),
      fileLfSha256: j2Sha,
      w1FolioReference: {
        relativePath: w1PhuTheFolio.w1ImageAnchor.relativePath,
        imageSha256: w1PhuTheFolio.w1ImageAnchor.sha256,
        folioLocator: 'Vol. 2 卷之四 妻妾 left half-leaf (same folio as w1-j4-phu_the-thien_ma)',
        collationCrossRefId: w1PhuTheFolio.collationId,
        folioLevelReferenceOnly: true,
        exactClauseCollationVerified: false,
      },
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    schoolAttribution: {
      profileId: 'toan-thu-juan2-host',
      schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2)',
      attributionMode: 'JOINT_PAIR_COHOST_ONLY',
      pairStars: ['hoa_tinh', 'linh_tinh'],
      isolationRule: 'DO_NOT_MIX_WITH_VN_TAM_HOP_DEFAULT_OR_UNADOPTED_EXT_TABLES',
    },
    editorial,
    clausePolarity: {
      overallValence: 'MIXED',
      positiveClausesVi: [
        'Hỏa Tinh và Linh Tinh đồng cung tại Phu Thê ở thế nhập miếu gia cát tinh thì không bị hình khắc.',
      ],
      adverseClausesVi: [
        'Hỏa Tinh và Linh Tinh đồng cung tại Phu Thê ở thế hãm địa thì chủ hình khắc.',
      ],
    },
    sentenceMap: [
      {
        sentenceIndex: 1,
        vi: editorial.paragraphs[0],
        sourceLine: 'J2:597',
        sourceClause: '火星鈴星入廟加吉無刑，',
        valence: 'FAVOURABLE',
      },
      {
        sentenceIndex: 2,
        vi: editorial.paragraphs[1],
        sourceLine: 'J2:597',
        sourceClause: '陷地刑克。',
        valence: 'UNFAVOURABLE',
      },
    ],
    fieldSha256Map: buildEditorialHashes(editorial),
    paragraphSha256List: editorial.paragraphs.map((p) => sha256Lf(p)),
    conditionsAndExceptions: {
      p2Unit,
      coStarAndPalaceConditions: [
        { op: 'star_present', target: 'phu_the', starId },
        { op: 'supgrp_cohost', target: 'phu_the', stars: ['hoa_tinh', 'linh_tinh'], hostStarId: starId },
      ],
      exceptions: [],
      unresolvedBranches: [
        {
          kind: 'PREDICATE_UNRESOLVED_LEAF',
          key: 'BRIGHTNESS_NO_J2_TABLE',
          policySeparation: 'OD-SUPBR-EXT-01',
          reason: 'hoa_tinh and linh_tinh belong to FORBIDDEN_BRIGHTNESS_5 with no J2 brightness table.',
        },
      ],
      extraBlockedOperands: ['BRIGHTNESS_NO_J2_TABLE:HOA_TINH', 'BRIGHTNESS_NO_J2_TABLE:LINH_TINH'],
      extraRegistrationBlockers: [...blockers],
      selfExclusionDisclosure: {
        hostStarId: starId,
        cohostStarIds: [meta.partnerId],
        hostMemberOfSupSetSisha: true,
        applicable: false,
        rule: 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH',
        disclosedVi: 'Hỏa Tinh và Linh Tinh đều thuộc nhóm Tứ Sát nên khi xét các điều kiện sao bổ trợ tại bản cung, không tự tính lặp bản thân hai sao này.',
      },
    },
    witnesses,
  };

  return {
    ...core,
    releaseEligibility: {
      censusClassification: 'BLOCKED_WITH_EVIDENCE',
      campaignStep: 'SUPPORTING_THIRTY_BATCH_P2',
      publication: 'WITHHELD',
      registrationStatus: 'NOT_REGISTERED',
      registeredInV3Release: false,
      interpretationAllowed: false,
      requiredDecisions: [...p2Unit.requiredDecisions],
      hasUnresolvedLeaf: true,
      extraBlockerIds: [...blockers],
      extraRegistrationBlockers: [...blockers],
      v3SiblingOverlap: [],
      candidateDigestSha256: digestOf(core),
      readyForAnti1EditorialReviewAfterAdoption: false,
      unblockCondition: 'REQUIRES_MDC_SUPGRP_SUPCTX_SUPSET_AND_OD_SUPBR_EXT_01_RULINGS',
    },
  };
}

export function buildBatchP2() {
  const j2Text = lf(fs.readFileSync(path.join(REPO_ROOT, J2_REL), 'utf8'));
  const j2Sha = sha256Lf(j2Text);
  const j2Lines = j2Text.split('\n');
  const collations = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, COLLATIONS_REL), 'utf8'));
  const w1PhuTheFolio = collations.juan4PalaceDefectAndLexicalCollations.find((c) => c.collationId === 'w1-j4-phu_the-thien_ma');
  if (!w1PhuTheFolio) throw new Error('Missing w1-j4-phu_the-thien_ma collation entry');

  const candidates = [
    makeCandidate('hoa_tinh', j2Lines, j2Sha, w1PhuTheFolio),
    makeCandidate('linh_tinh', j2Lines, j2Sha, w1PhuTheFolio),
  ];

  const witnessCount = candidates.reduce((acc, c) => acc + Object.keys(c.witnesses.engineCastControls).length, 0);

  return {
    schema: 'b3.supporting-wave5-release-batch/1',
    batchId: 'batch-p2-huo-ling-j2',
    campaign: 'supporting-thirty-campaign',
    tier: 'TIER_2_EXT_BLOCKER_GATED',
    status: 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    authoringOwnership: 'Antigravity Anti 2 Supporting Knowledge',
    description: '30-star campaign Batch P2: joint CO_HOST_ONLY Phu Thê cohorts for Hỏa Tinh & Linh Tinh (J2:597 / NAJ W1 v2_f0006.jpg L), honoring FORBIDDEN_BRIGHTNESS_5 fail-closed guard.',
    requiredContracts: [
      'MDC-SUPCTX/1',
      'MDC-SUPGRP/1',
      'MDC-SUPSET/1',
    ],
    requiredDecisionKeys: [
      'MDC-SUPCTX/1#SUP-ZONE',
      'MDC-SUPGRP/1#SUP-GRP',
      'MDC-SUPSET/1#SUP-JI',
    ],
    requiredExtendedBlockers: [
      'OD-SUPBR-EXT-01',
    ],
    candidateCount: candidates.length,
    distinctCellCount: new Set(candidates.map((c) => c.cell)).size,
    verifiedWitnessControlCount: witnessCount,
    distinctCells: candidates.map((c) => c.cell),
    candidates,
  };
}

function serializeBatch(doc) {
  return `${JSON.stringify(doc, null, 2)}\n`;
}

function main() {
  const mode = process.argv.includes('--check') ? 'check' : process.argv.includes('--write') ? 'write' : null;
  if (!mode) {
    console.error('Usage: node build.mjs --write | --check');
    process.exit(1);
  }
  const doc = buildBatchP2();
  const outText = serializeBatch(doc);
  if (mode === 'write') {
    fs.writeFileSync(BATCH_JSON_ABS, outText, 'utf8');
  } else {
    if (!fs.existsSync(BATCH_JSON_ABS)) {
      console.error(`MISSING: ${BATCH_JSON_REL}`);
      process.exit(1);
    }
    const existingRaw = fs.readFileSync(BATCH_JSON_ABS, 'utf8');
    if (existingRaw.includes('\r')) {
      console.error(`CRLF_DETECTED: ${BATCH_JSON_REL}`);
      process.exit(1);
    }
    if (existingRaw !== outText) {
      console.error(`DRIFT_DETECTED: ${BATCH_JSON_REL}`);
      process.exit(1);
    }
  }
  const pf = preflightSupportingBatches({ repoRoot: REPO_ROOT, inputs: [BATCH_JSON_REL] });
  if (!pf.preflightValid || !pf.validationOk || pf.hasConflicts || pf.promotionAuthorized || pf.errors.length > 0 || pf.conflicts.length > 0) {
    console.error('PREFLIGHT_FAILED:', JSON.stringify({ errors: pf.errors, conflicts: pf.conflicts }, null, 2));
    process.exit(1);
  }
  console.log(`Batch P2 (${mode}): ${doc.candidateCount} candidates, ${doc.distinctCellCount} cells, ${doc.verifiedWitnessControlCount} witnesses, preflightValid=${pf.preflightValid}`);
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) main();
