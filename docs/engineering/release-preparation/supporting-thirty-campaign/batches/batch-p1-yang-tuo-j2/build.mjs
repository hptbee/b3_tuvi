#!/usr/bin/env node
// Deterministic builder & LF-check tool for Batch P1: Kình Dương & Đà La J2 (6 cells, INERT).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { evaluateSupportingPendingUnit } from '../../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import {
  SECTION_SCOPE_NOTICES,
  J2_604_NOTICE,
  sectionNoticeProblem,
  j2_604NoticeProblem,
} from '../../../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { digestOf, tokenOf, validEditorial } from '../../../../../../backend/src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../../../../../../backend/src/routes/contextualRoutes.js';
import { preflightSupportingBatches } from '../../../../../../scripts/release/preflight-supporting-batches.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(MODULE_DIR, '../../../../../..');
export const BATCH_JSON_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p1-yang-tuo-j2/batch.v1.json';
export const BATCH_JSON_ABS = path.join(REPO_ROOT, BATCH_JSON_REL);
export const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const COLLATIONS_REL = 'docs/engineering/classical-source-research/historical-editions-witness-v1/primary-passage-collations.json';

const OFFLINE_ALL_SUP = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const EMPTY_ACTIVE = new Set();

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');

const STAR_META = Object.freeze({
  kinh_duong: Object.freeze({
    starLabelVi: 'Kình Dương',
    miaoBranchesVi: 'Thìn, Tuất, Sửu, Mùi',
    xianBranchesVi: 'Tí, Mão, Ngọ, Dậu',
    impossibleBranchesVi: 'Dần, Tị, Thân, Hợi',
    impossibleReason: 'IMPOSSIBLE_CHART_GEOMETRY:KINH_DUONG_FOUR_SHENG',
    selfExclusionVi: 'Kình Dương thuộc nhóm Tứ Sát nên khi xét các sao bổ trợ hoặc sát tinh tại bản cung, không tự tính lặp bản thân Kình Dương.',
  }),
  da_la: Object.freeze({
    starLabelVi: 'Đà La',
    miaoBranchesVi: 'Thìn, Tuất, Sửu, Mùi',
    xianBranchesVi: 'Dần, Tị, Thân, Hợi',
    impossibleBranchesVi: 'Tí, Mão, Ngọ, Dậu',
    impossibleReason: 'IMPOSSIBLE_CHART_GEOMETRY:DA_LA_FOUR_ZHENG',
    selfExclusionVi: 'Đà La thuộc nhóm Tứ Sát nên khi xét các sao bổ trợ hoặc sát tinh tại bản cung, không tự tính lặp bản thân Đà La.',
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

function buildWitnessBundle(p2Unit, starId, palace, witnessSpecs) {
  const exactReqActive = new Set(p2Unit.requiredDecisions);
  const engineCastControls = {};
  const expectedStatusesUnderRequiredDecisions = {};
  for (const [ctrlKey, spec] of Object.entries(witnessSpecs)) {
    const { chart } = normalizedChartCastOf(spec.input);
    const pal = chart.palaces.find((p) => p.functionId === palace);
    if (!pal) throw new Error(`Missing palace ${palace} for ${ctrlKey}`);
    const oppBranchId = ((pal.branchId + 5) % 12) + 1;
    const opp = chart.palaces.find((p) => p.branchId === oppBranchId);
    const palaceStars = pal.stars.map((s) => s.starId);
    const oppositeStars = opp ? opp.stars.map((s) => s.starId) : [];
    const hostPresent = palaceStars.includes(starId);
    const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: EMPTY_ACTIVE });
    const exactRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: exactReqActive });
    const simRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: OFFLINE_ALL_SUP });
    if (liveRes.status !== 'UNRESOLVED') {
      throw new Error(`${p2Unit.unitId} witness ${ctrlKey} did not fail closed under live authority: ${liveRes.status}`);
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

function makeHuynhDeCandidate(starId, j2Lines, j2Sha, collationEntry) {
  const sm = STAR_META[starId];
  const unitId = `P2:${starId}:huynh_de:1`;
  const clauseText = j2Lines[572 - 1];
  const editorial = {
    paragraphs: [
      `Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Huynh Đệ), sách cổ viết ${sm.starLabelVi} chủ sự hình khắc: khi ở thế hãm địa (${sm.xianBranchesVi}) thì sách luận là không có anh chị em.`,
      `Khi ${sm.starLabelVi} ở thế nhập miếu (${sm.miaoBranchesVi}) tại cung Huynh Đệ thì sách ghi còn một người; nếu có thêm nhiều cát tinh gia hội thì sách ghi có hai hoặc ba người.`,
    ],
    conditionVi: `${sm.starLabelVi} tọa thủ tại cung Huynh Đệ; đánh giá độ sáng theo bảng quyển 2 Toàn Thư. Nhánh hãm địa (${sm.xianBranchesVi}) xét thẳng theo độ sáng; nhánh nhập miếu (${sm.miaoBranchesVi}) giữ trạng thái chưa xác định cho đến khi có quy ước về ngưỡng nhiều cát tinh gia hội. Các chi ${sm.impossibleBranchesVi} không thể an ${sm.starLabelVi}.`,
    exclusionVi: `Bốn chi bất khả thi (${sm.impossibleBranchesVi}) giữ trạng thái chưa xác định do bất khả thi về cấu trúc lá số. Ở thế nhập miếu (${sm.miaoBranchesVi}), điều kiện thêm nhiều cát tinh gia hội chưa có ngưỡng số lượng được thông qua nên chưa kích hoạt.`,
    cautionVi: `Hai chế độ độ sáng hãm địa và nhập miếu là rời nhau theo từng địa chi, không gộp chung khi luận giải. Ước lệ số lượng anh chị em là cách diễn đạt truyền thống trong cổ thư theo bản in đối chiếu quyển 4 và quyển 2, không phải khẳng định chắc chắn về nhân khẩu hay hoàn cảnh gia đình thực tế.`,
    detailVi: `Bản in cổ quyển 4 phần Huynh Đệ ghi rõ tên sao Đà La ở chữ thứ hai trong cụm Kình Dương – Đà La, giúp hiệu đính lỗi tự dạng khắc nhầm chữ Linh ở bản chép quyển 2.`,
    relationNoticeVi: `Lời luận chỉ áp dụng khi ${sm.starLabelVi} nằm ngay trong cung Huynh Đệ; ${sm.starLabelVi} chiếu hay hội về cung này không phải là tọa thủ. Độ sáng đánh giá theo bảng quyển 2 Toàn Thư. Phần kiến thức chung về ${sm.starLabelVi} được tách biệt.`,
    attributionVi: `Theo Tử Vi Đẩu Số Toàn Thư, quyển 2 và bản đối chiếu quyển 4, phần cung Huynh Đệ.`,
    sourceDisclosureVi: `Diễn giải riêng câu về ${sm.starLabelVi} ở cung Huynh Đệ; ghi nhận minh bạch việc bản in cổ quyển 4 phục hồi đúng tên sao Đà La so với chữ khắc nhầm ở bản chép quyển 2, giữ nguyên sắc thái cổ văn không làm nhẹ.`,
  };
  if (!validEditorial(editorial)) throw new Error(`Invalid editorial on ${unitId}`);

  const blockers = ['OD-SUP-QUANTITY-01', 'MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI'].sort();

  const p2Unit = {
    unitId,
    starId,
    palace: 'huynh_de',
    encodeStatus: 'PARTIAL_EXTRA_OPERANDS_UNRESOLVED',
    gate: 'PENDING_SUPBR_SUPCTX_SUPSET_AND_QUANTITY_THRESHOLD_RULING',
    requiredDecisions: [
      'MDC-SUPBR/1#SUP-BR',
    ],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'huynh_de', starId },
        {
          op: 'or',
          items: [
            { op: 'brightness', target: 'huynh_de', star: starId, grades: ['陷地'] },
            {
              op: 'and',
              items: [
                { op: 'brightness', target: 'huynh_de', star: starId, grades: ['入廟'] },
                { op: 'unresolved', key: 'QUANTITY_THRESHOLD', reason: 'QUANTITY_THRESHOLD:ZHONG_JI_XING' },
              ],
            },
          ],
        },
      ],
    },
  };

  const witnessSpecs = starId === 'kinh_duong'
    ? {
        positiveXianDi: {
          input: { name: 'c', day: 4, month: 3, year: 1984, hour: 21, gender: 'nam' },
          expectedSimStatus: 'MATCH',
          note: 'Kình Dương hãm địa tại Mão ở Huynh Đệ -> MATCH nhánh 陷地全無.',
        },
        unresolvedMiao: {
          input: { name: 'c', day: 4, month: 1, year: 1984, hour: 21, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Kình Dương nhập miếu tại Sửu ở Huynh Đệ -> chạm QUANTITY_THRESHOLD (眾吉星).',
        },
        negativeHostAbsent: {
          input: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
          expectedSimStatus: 'NO_MATCH',
          note: 'Không có Kình Dương tại Huynh Đệ -> NO_MATCH.',
        },
      }
    : {
        positiveXianDi: {
          input: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
          expectedSimStatus: 'MATCH',
          note: 'Đà La hãm địa tại Hợi ở Huynh Đệ -> MATCH nhánh 陷地全無.',
        },
        unresolvedMiao: {
          input: { name: 'c', day: 4, month: 2, year: 1984, hour: 0, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Đà La nhập miếu tại Sửu ở Huynh Đệ -> chạm QUANTITY_THRESHOLD (眾吉星).',
        },
        negativeHostAbsent: {
          input: { name: 'c', day: 1, month: 1, year: 1984, hour: 3, gender: 'nam' },
          expectedSimStatus: 'NO_MATCH',
          note: 'Không có Đà La tại Huynh Đệ -> NO_MATCH.',
        },
      };

  const core = {
    unitId,
    candidateToken: tokenOf(unitId),
    starId,
    palace: 'huynh_de',
    cell: `${starId}:huynh_de`,
    publication: 'WITHHELD',
    registrationStatus: 'NOT_REGISTERED',
    registeredInV3Release: false,
    interpretationAllowed: false,
    anchors: {
      hostStarId: starId,
      functionPalaceId: 'huynh_de',
      cohostStarIds: [],
      cohostMode: 'PAIRED_SEPARATE_STAR_ENTRY',
      relationPolicyNote: 'SUPGRP_NEVER_COHOST_PAIRS prohibits pairing kinh_duong and da_la as co-hosts.',
    },
    sourceProvenance: {
      sourceKind: 'DERIVED_CLASSICAL_TEXT',
      sourceId: 'TOAN_THU_J2',
      editionId: 'derived-juan2-foundational-v1',
      path: J2_REL,
      line: 572,
      endLine: 572,
      clause: clauseText,
      lfSpanSha256: sha256Lf(clauseText),
      fileLfSha256: j2Sha,
      w1Collation: {
        collationId: collationEntry.collationId,
        relativePath: collationEntry.w1ImageAnchor.relativePath,
        folioLocator: collationEntry.w1ImageAnchor.folioLocator,
        imageSha256: collationEntry.w1ImageAnchor.sha256,
        exactReading: collationEntry.w1ImageAnchor.exactReading,
        resolution: collationEntry.resolution,
      },
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    schoolAttribution: {
      profileId: 'toan-thu-juan2-host',
      schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, đối chiếu quyển 4)',
      isolationRule: 'DO_NOT_MIX_WITH_VN_TAM_HOP_DEFAULT_OR_UNADOPTED_EXT_TABLES',
    },
    editorial,
    clausePolarity: {
      overallValence: 'MIXED',
      positiveClausesVi: [
        `Ở thế nhập miếu (${sm.miaoBranchesVi}) nếu thêm nhiều cát tinh gia hội thì sách ghi có hai hoặc ba người.`,
      ],
      adverseClausesVi: [
        `${sm.starLabelVi} ở cung Huynh Đệ chủ hình khắc: nhập miếu còn một người, hãm địa (${sm.xianBranchesVi}) sách luận không có anh chị em.`,
      ],
    },
    sentenceMap: [
      {
        sentenceIndex: 1,
        vi: editorial.paragraphs[0],
        sourceLine: 'J2:572',
        sourceClause: '羊玲克害...陷地全無。',
        w1CollationClause: '羊陀尅害...陷地全無',
        valence: 'UNFAVOURABLE',
      },
      {
        sentenceIndex: 2,
        vi: editorial.paragraphs[1],
        sourceLine: 'J2:572',
        sourceClause: '入廟一人，眾吉星加有二三人',
        valence: 'MIXED',
      },
    ],
    fieldSha256Map: buildEditorialHashes(editorial),
    paragraphSha256List: editorial.paragraphs.map((p) => sha256Lf(p)),
    conditionsAndExceptions: {
      p2Unit,
      coStarAndPalaceConditions: [
        { op: 'star_present', target: 'huynh_de', starId },
        { op: 'brightness', target: 'huynh_de', star: starId, grades: ['陷地', '入廟'] },
      ],
      exceptions: [],
      unresolvedBranches: [
        {
          kind: 'PREDICATE_UNRESOLVED_LEAF',
          key: 'QUANTITY_THRESHOLD',
          reason: '眾吉星加 threshold (1 vs >=2) and MDC-SUPSET/1#SUP-JI + MDC-SUPCTX/1#SUP-ZONE required to resolve 入廟 branch.',
        },
      ],
      extraBlockedOperands: ['QUANTITY_THRESHOLD'],
      extraRegistrationBlockers: [...blockers],
      selfExclusionDisclosure: {
        hostStarId: starId,
        hostMemberOfSupSetSisha: true,
        applicable: false,
        rule: 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH',
        disclosedVi: sm.selfExclusionVi,
      },
    },
    witnesses: buildWitnessBundle(p2Unit, starId, 'huynh_de', witnessSpecs),
  };

  return {
    ...core,
    releaseEligibility: {
      censusClassification: 'BLOCKED_WITH_EVIDENCE',
      campaignStep: 'SUPPORTING_THIRTY_BATCH_P1',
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
      unblockCondition: 'REQUIRES_MDC_SUPBR_SUPJI_SUPZONE_AND_QUANTITY_THRESHOLD_RULINGS',
    },
  };
}

function makePhuTheCandidate(starId, j2Lines, j2Sha) {
  const sm = STAR_META[starId];
  const unitId = `P2:${starId}:phu_the:1`;
  const clauseText = j2Lines[596 - 1];
  const editorial = {
    paragraphs: [
      `Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Thê Thiếp), sách cổ viết ${sm.starLabelVi} ở cung Phu Thê khi nhập miếu (${sm.miaoBranchesVi}) lại gia thêm cát tinh tại bản cung thì cưới muộn để tránh hình khắc hoặc lâu dài hòa thuận.`,
      `Ngược lại, nếu ${sm.starLabelVi} rơi vào hãm địa (${sm.xianBranchesVi}) tại cung Phu Thê thì sách luận chủ khắc sớm; nếu gia thêm các sao Thái Dương, Thái Âm, Cự Môn, Thiên Cơ, Hỏa Tinh, Linh Tinh, Vũ Khúc hoặc Thất Sát thì sách luận chủ chia lìa khi còn sống.`,
    ],
    conditionVi: `${sm.starLabelVi} tọa thủ tại cung Phu Thê; đánh giá độ sáng theo bảng quyển 2 Toàn Thư (${sm.miaoBranchesVi} nhập miếu; ${sm.xianBranchesVi} hãm địa). Cả hai nhánh độ sáng đều giữ trạng thái chưa xác định cho đến khi có quy ước về tổ hợp tám sao hỗn hợp chính tinh và phụ tinh (Thái Dương, Thái Âm, Cự Môn, Thiên Cơ, Hỏa Tinh, Linh Tinh, Vũ Khúc, Thất Sát) cùng điều kiện gia cát tinh ở vế nhập miếu. Các chi ${sm.impossibleBranchesVi} không thể an ${sm.starLabelVi}.`,
    exclusionVi: `Bốn chi bất khả thi (${sm.impossibleBranchesVi}) giữ trạng thái chưa xác định do bất khả thi về cấu trúc lá số. Vế chia lìa khi gia thêm tám sao Thái Dương, Thái Âm, Cự Môn, Thiên Cơ, Hỏa Tinh, Linh Tinh, Vũ Khúc hoặc Thất Sát không bị biến thành loại trừ âm tính mà giữ nguyên trạng thái chưa xác định ở mọi lá số hợp lệ có ${sm.starLabelVi} tại cung Phu Thê.`,
    cautionVi: `Hai chế độ nhập miếu và hãm địa cùng vế gia tám sao mang sắc thái khác nhau, không gộp chung hoặc tự động loại trừ vế bất lợi. Các vế tránh hình khắc, khắc sớm và chia lìa khi còn sống phản ánh nguyên văn cổ thư để tham khảo học thuật, không phải lời tiên đoán hay khẳng định chắc chắn về hôn nhân cá nhân.`,
    detailVi: `“Trì thú miễn hình hoặc cửu hòa” chỉ việc kết hôn muộn giúp giảm hình khắc hoặc gắn bó bền lâu; “sinh ly” chỉ sự chia lìa khi đôi bên còn sống.`,
    relationNoticeVi: `Lời luận chỉ áp dụng khi ${sm.starLabelVi} nằm ngay trong cung Phu Thê; ${sm.starLabelVi} chiếu hay hội về cung này không phải là tọa thủ. Độ sáng đánh giá theo bảng quyển 2 Toàn Thư. Phần kiến thức chung về ${sm.starLabelVi} được tách biệt.`,
    attributionVi: `Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Thê Thiếp.`,
    sourceDisclosureVi: `Diễn giải đầy đủ cả vế thuận khi nhập miếu gia cát tinh lẫn các vế bất lợi khắc sớm và chia lìa khi còn sống trong nguyên văn quyển 2, không làm nhẹ lời cổ.`,
  };
  if (!validEditorial(editorial)) throw new Error(`Invalid editorial on ${unitId}`);

  const blockers = ['OD-P3-COSTARS', 'MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI'].sort();

  const p2Unit = {
    unitId,
    starId,
    palace: 'phu_the',
    encodeStatus: 'PARTIAL_EXTRA_OPERANDS_UNRESOLVED',
    gate: 'PENDING_SUPBR_SUPSET_SUPZONE_AND_COSTAR_SCOPE',
    requiredDecisions: [
      'MDC-SUPBR/1#SUP-BR',
    ],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'phu_the', starId },
        {
          op: 'or',
          items: [
            { op: 'brightness', target: 'phu_the', star: starId, grades: ['陷地'] },
            { op: 'brightness', target: 'phu_the', star: starId, grades: ['入廟'] },
          ],
        },
        {
          op: 'unresolved',
          key: 'COSTAR_RELATION_SCOPE',
          reason: 'COSTAR_RELATION_SCOPE:J2_596_NHAT_NGUYET_CU_CO_HOA_LINH_VU_SAT',
        },
      ],
    },
  };

  const witnessSpecs = starId === 'kinh_duong'
    ? {
        unresolvedXianClean: {
          input: { name: 'c', day: 7, month: 2, year: 1984, hour: 18, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Kình Dương hãm địa tại Mão sạch tám sao đuôi -> chạm COSTAR_RELATION_SCOPE (UNRESOLVED).',
        },
        unresolvedXianWithTaiAm: {
          input: { name: 'c', day: 4, month: 2, year: 1984, hour: 18, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Kình Dương hãm địa tại Mão đồng cung Thái Âm -> vẫn giữ UNRESOLVED dưới OD-P3-COSTARS, không loại trừ trái phép dưới SUP-EX1.',
        },
        unresolvedMiaoWithJi: {
          input: { name: 'c', day: 16, month: 2, year: 1985, hour: 15, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Kình Dương nhập miếu tại Thìn có Tả Phù đồng cung -> chạm COSTAR_RELATION_SCOPE (UNRESOLVED).',
        },
        unresolvedMiaoWithoutJi: {
          input: { name: 'c', day: 10, month: 3, year: 1985, hour: 18, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Kình Dương nhập miếu tại Thìn không có Tả Hữu Xương Khúc Khôi Việt Mã -> chạm COSTAR_RELATION_SCOPE (UNRESOLVED).',
        },
        negativeHostAbsent: {
          input: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
          expectedSimStatus: 'NO_MATCH',
          note: 'Không có Kình Dương tại Phu Thê -> NO_MATCH.',
        },
      }
    : {
        unresolvedXianClean: {
          input: { name: 'c', day: 4, month: 1, year: 1984, hour: 0, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Đà La hãm địa tại Hợi sạch tám sao đuôi -> chạm COSTAR_RELATION_SCOPE (UNRESOLVED).',
        },
        unresolvedXianWithTaiAm: {
          input: { name: 'c', day: 1, month: 1, year: 1984, hour: 21, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Đà La hãm địa tại Hợi đồng cung Thái Âm -> vẫn giữ UNRESOLVED dưới OD-P3-COSTARS, không loại trừ trái phép dưới SUP-EX1.',
        },
        unresolvedMiaoWithJi: {
          input: { name: 'c', day: 16, month: 2, year: 1984, hour: 21, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Đà La nhập miếu tại Sửu có Thiên Khôi đồng cung -> chạm COSTAR_RELATION_SCOPE (UNRESOLVED).',
        },
        unresolvedMiaoWithoutJi: {
          input: { name: 'c', day: 22, month: 5, year: 1988, hour: 21, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Đà La nhập miếu tại Thìn không có nhóm bảy cát tinh -> chạm COSTAR_RELATION_SCOPE (UNRESOLVED).',
        },
        negativeHostAbsent: {
          input: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
          expectedSimStatus: 'NO_MATCH',
          note: 'Không có Đà La tại Phu Thê -> NO_MATCH.',
        },
      };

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
      cohostStarIds: [],
      cohostMode: 'PAIRED_SEPARATE_STAR_ENTRY',
      relationPolicyNote: 'SUPGRP_NEVER_COHOST_PAIRS prohibits pairing kinh_duong and da_la as co-hosts.',
    },
    sourceProvenance: {
      sourceKind: 'DERIVED_CLASSICAL_TEXT',
      sourceId: 'TOAN_THU_J2',
      editionId: 'derived-juan2-foundational-v1',
      path: J2_REL,
      line: 596,
      endLine: 596,
      clause: clauseText,
      lfSpanSha256: sha256Lf(clauseText),
      fileLfSha256: j2Sha,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    schoolAttribution: {
      profileId: 'toan-thu-juan2-host',
      schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2)',
      isolationRule: 'DO_NOT_MIX_WITH_VN_TAM_HOP_DEFAULT_OR_UNADOPTED_EXT_TABLES',
    },
    editorial,
    clausePolarity: {
      overallValence: 'MIXED',
      positiveClausesVi: [
        `Ở thế nhập miếu (${sm.miaoBranchesVi}) gia cát tinh thì cưới muộn để tránh hình khắc hoặc lâu dài hòa thuận.`,
      ],
      adverseClausesVi: [
        `Ở thế hãm địa (${sm.xianBranchesVi}) thì chủ khắc sớm; gia Thái Dương, Thái Âm, Cự Môn, Thiên Cơ, Hỏa Tinh, Linh Tinh, Vũ Khúc, Thất Sát thì chủ chia lìa khi còn sống.`,
      ],
    },
    sentenceMap: [
      {
        sentenceIndex: 1,
        vi: editorial.paragraphs[0],
        sourceLine: 'J2:596',
        sourceClause: '羊陀入廟加吉星，遲娶免刑或久和',
        valence: 'MIXED',
      },
      {
        sentenceIndex: 2,
        vi: editorial.paragraphs[1],
        sourceLine: 'J2:596',
        sourceClause: '陷地早克，加日月巨機火鈴武殺，主生離。',
        valence: 'UNFAVOURABLE',
      },
    ],
    fieldSha256Map: buildEditorialHashes(editorial),
    paragraphSha256List: editorial.paragraphs.map((p) => sha256Lf(p)),
    conditionsAndExceptions: {
      p2Unit,
      coStarAndPalaceConditions: [
        { op: 'star_present', target: 'phu_the', starId },
        { op: 'brightness', target: 'phu_the', star: starId, grades: ['陷地', '入廟'] },
      ],
      exceptions: [],
      disclosedUnresolvedCoStarBranches: [
        {
          kind: 'MIXED_MAJOR_SUPPORTING_COSTAR_BRANCH',
          policySeparation: 'OD-P3-COSTARS',
          stars: ['thai_duong', 'thai_am', 'cu_mon', 'thien_co', 'hoa_tinh', 'linh_tinh', 'vu_khuc', 'that_sat'],
          reason: '加日月巨機火鈴武殺，主生離 is an aggravating co-star limb mixing major and supporting stars; never excluded via SUP-EX1 and stays gated under OD-P3-COSTARS.',
        },
        {
          kind: 'AUSPICIOUS_SET_CONDITION',
          policySeparation: 'MDC-SUPSET/1#SUP-JI',
          reason: '入廟加吉星 requires MDC-SUPSET/1#SUP-JI + MDC-SUPCTX/1#SUP-ZONE.',
        },
      ],
      unresolvedBranches: [
        {
          kind: 'PREDICATE_UNRESOLVED_LEAF',
          key: 'COSTAR_RELATION_SCOPE',
          policySeparation: 'OD-P3-COSTARS',
          reason: 'Mixed major+supporting 8-star co-star list 日月巨機火鈴武殺 and 入廟加吉星 remain gated under OD-P3-COSTARS and MDC-SUPSET/1#SUP-JI.',
        },
      ],
      extraBlockedOperands: ['COSTAR_RELATION_SCOPE'],
      extraRegistrationBlockers: [...blockers],
      selfExclusionDisclosure: {
        hostStarId: starId,
        hostMemberOfSupSetSisha: true,
        applicable: false,
        rule: 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH',
        disclosedVi: sm.selfExclusionVi,
      },
    },
    witnesses: buildWitnessBundle(p2Unit, starId, 'phu_the', witnessSpecs),
  };

  return {
    ...core,
    releaseEligibility: {
      censusClassification: 'BLOCKED_WITH_EVIDENCE',
      campaignStep: 'SUPPORTING_THIRTY_BATCH_P1',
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
      unblockCondition: 'REQUIRES_MDC_SUPBR_SUPJI_SUPZONE_AND_OD_P3_COSTARS_RULINGS',
    },
  };
}

function makeTuTucCandidate(starId, j2Lines, j2Sha) {
  const sm = STAR_META[starId];
  const unitId = `P2:${starId}:tu_tuc:1`;
  const clauseText = j2Lines[628 - 1];
  const editorial = {
    paragraphs: [
      `Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Tử Tức), sách cổ viết ${sm.starLabelVi} ở cung Tử Tức khi rơi vào hãm cung (${sm.xianBranchesVi}) thì chủ cô đơn; ở thế miếu vượng (${sm.miaoBranchesVi}) lại gia thêm cát tinh thì sách ghi có một người con.`,
      `Sách viết tiếp rằng nếu cung đối diện có nhiều cát tinh mà không có sát tinh xung phá thì cũng có ba hoặc bốn người con; nếu gặp hao, sát và kỵ ngay tại bản cung thì sách luận chủ tuyệt tự.`,
    ],
    conditionVi: `${sm.starLabelVi} tọa thủ tại cung Tử Tức; đánh giá độ sáng theo bảng quyển 2 Toàn Thư (${sm.miaoBranchesVi} nhập miếu, ${sm.xianBranchesVi} hãm địa). Các điều kiện đối cung có nhiều cát tinh không có sát tinh xung phá và tổ hợp hao, sát, kỵ tại bản cung chưa có quy ước định danh đầy đủ nên giữ trạng thái chưa xác định. Các chi ${sm.impossibleBranchesVi} không thể an ${sm.starLabelVi}.`,
    exclusionVi: `Bốn chi bất khả thi (${sm.impossibleBranchesVi}) giữ trạng thái chưa xác định do bất khả thi về cấu trúc lá số. Mọi lá số thỏa điều kiện ${sm.starLabelVi} tại cung Tử Tức đều giữ trạng thái chưa xác định cho đến khi có quyết định về danh tính sao hao, sát, kỵ, nhóm cát tinh, nhóm sát tinh và ngưỡng nhiều cát tinh ở cung đối diện.`,
    cautionVi: `Hai chế độ độ sáng nhập miếu và hãm cung cùng vế đối cung cát tinh và vế bản cung gặp hao, sát, kỵ không gộp chung khi luận giải. Ước lệ số lượng con cái và chữ tuyệt tự là nguyên văn truyền thống của cổ thư để tham khảo học thuật, không phải chẩn đoán y học hay lời khẳng định về khả năng sinh sản của cá nhân nào.`,
    detailVi: `Sách gốc đặt song song thế hãm cung cô đơn, thế miếu vượng thêm cát tinh còn một người, vế bù trừ từ cung đối diện có nhiều cát tinh không sát tinh xung, và vế bất lợi gặp hao, sát, kỵ ngay tại bản cung.`,
    relationNoticeVi: `${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.text} Lời luận chỉ dành cho trường hợp ${sm.starLabelVi} nằm ngay trong cung Tử Tức; ${sm.starLabelVi} chiếu hay hội về cung này không phải là tọa thủ. Phần kiến thức chung về ${sm.starLabelVi} được tách biệt.`,
    attributionVi: `Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Tử Tức.`,
    sourceDisclosureVi: `Diễn giải đầy đủ mọi vế của câu về ${sm.starLabelVi} ở cung Tử Tức trong quyển 2; bảo toàn nguyên vẹn cả vế đối cung cát tinh lẫn vế gặp hao sát kỵ tuyệt tự không làm nhẹ đi.`,
  };
  if (!validEditorial(editorial)) throw new Error(`Invalid editorial on ${unitId}`);
  const noticeCheck = {
    starId: unitId,
    contentDigest: 'candidate',
    publicContent: { palace: 'tu_tuc', relationNoticeVi: editorial.relationNoticeVi },
  };
  if (sectionNoticeProblem({ palace: 'tu_tuc', relationNoticeVi: editorial.relationNoticeVi }) !== null) {
    throw new Error(`Missing OD-H5 tu_tuc section notice on ${unitId}`);
  }
  if (j2_604NoticeProblem(noticeCheck) !== null) {
    throw new Error(`Missing J2:604 notice on ${unitId}`);
  }

  const blockers = [
    'OD-SUP-VERB-HAO-01',
    'MDC-D3/1',
    'OD-SUP-QUANTITY-01',
    'MDC-SUPCTX/1#SUP-ZONE',
    'MDC-SUPSET/1#SUP-JI',
    'MDC-SUPSET/1#SUP-SISHA',
    'MDC-SUPSET/1#SUP-SHA',
  ].sort();

  const p2Unit = {
    unitId,
    starId,
    palace: 'tu_tuc',
    encodeStatus: 'PARTIAL_EXTRA_OPERANDS_UNRESOLVED',
    gate: 'PENDING_SUPBR_HAO_KY_IDENTITY_AND_OPPOSITE_QUANTITY',
    requiredDecisions: [
      'MDC-SUPBR/1#SUP-BR',
    ],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'tu_tuc', starId },
        {
          op: 'or',
          items: [
            { op: 'brightness', target: 'tu_tuc', star: starId, grades: ['陷地'] },
            { op: 'brightness', target: 'tu_tuc', star: starId, grades: ['入廟'] },
          ],
        },
        {
          op: 'unresolved',
          key: 'HAO_KY_IDENTITY',
          reason: 'HAO_KY_IDENTITY:J2_628_HAO_SHA_JI_AND_OPPOSITE_JI_DUO',
        },
      ],
    },
  };

  const witnessSpecs = starId === 'kinh_duong'
    ? {
        unresolvedMiao: {
          input: { name: 'c', day: 1, month: 1, year: 1984, hour: 15, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Kình Dương nhập miếu tại Sửu ở Tử Tức -> chạm HAO_KY_IDENTITY (UNRESOLVED).',
        },
        unresolvedXian: {
          input: { name: 'c', day: 4, month: 2, year: 1984, hour: 15, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Kình Dương hãm địa tại Mão ở Tử Tức -> chạm HAO_KY_IDENTITY (UNRESOLVED).',
        },
        negativeHostAbsent: {
          input: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
          expectedSimStatus: 'NO_MATCH',
          note: 'Không có Kình Dương tại Tử Tức -> NO_MATCH.',
        },
      }
    : {
        unresolvedMiao: {
          input: { name: 'c', day: 4, month: 3, year: 1984, hour: 21, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Đà La nhập miếu tại Sửu ở Tử Tức -> chạm HAO_KY_IDENTITY (UNRESOLVED).',
        },
        unresolvedXian: {
          input: { name: 'c', day: 4, month: 1, year: 1984, hour: 21, gender: 'nam' },
          expectedSimStatus: 'UNRESOLVED',
          note: 'Đà La hãm địa tại Hợi ở Tử Tức -> chạm HAO_KY_IDENTITY (UNRESOLVED).',
        },
        negativeHostAbsent: {
          input: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
          expectedSimStatus: 'NO_MATCH',
          note: 'Không có Đà La tại Tử Tức -> NO_MATCH.',
        },
      };

  const core = {
    unitId,
    candidateToken: tokenOf(unitId),
    starId,
    palace: 'tu_tuc',
    cell: `${starId}:tu_tuc`,
    publication: 'WITHHELD',
    registrationStatus: 'NOT_REGISTERED',
    registeredInV3Release: false,
    interpretationAllowed: false,
    odH5TuTucNoticeRequired: true,
    j2_604NoticeRequired: true,
    anchors: {
      hostStarId: starId,
      functionPalaceId: 'tu_tuc',
      cohostStarIds: [],
      cohostMode: 'PAIRED_SEPARATE_STAR_ENTRY',
      relationPolicyNote: 'SUPGRP_NEVER_COHOST_PAIRS prohibits pairing kinh_duong and da_la as co-hosts.',
    },
    sourceProvenance: {
      sourceKind: 'DERIVED_CLASSICAL_TEXT',
      sourceId: 'TOAN_THU_J2',
      editionId: 'derived-juan2-foundational-v1',
      path: J2_REL,
      line: 628,
      endLine: 628,
      clause: clauseText,
      lfSpanSha256: sha256Lf(clauseText),
      fileLfSha256: j2Sha,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    schoolAttribution: {
      profileId: 'toan-thu-juan2-host',
      schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2)',
      isolationRule: 'DO_NOT_MIX_WITH_VN_TAM_HOP_DEFAULT_OR_UNADOPTED_EXT_TABLES',
    },
    editorial,
    clausePolarity: {
      overallValence: 'MIXED',
      positiveClausesVi: [
        `Miếu vượng (${sm.miaoBranchesVi}) gia cát tinh ghi có một người; đối cung nhiều cát tinh không sát tinh xung ghi có ba hoặc bốn người.`,
      ],
      adverseClausesVi: [
        `Hãm cung (${sm.xianBranchesVi}) chủ cô đơn; gặp hao, sát và kỵ tại bản cung chủ tuyệt tự.`,
      ],
    },
    sentenceMap: [
      {
        sentenceIndex: 1,
        vi: editorial.paragraphs[0],
        sourceLine: 'J2:628',
        sourceClause: '羊陀陷宮孤單，加吉星廟旺有一人，',
        valence: 'MIXED',
      },
      {
        sentenceIndex: 2,
        vi: editorial.paragraphs[1],
        sourceLine: 'J2:628',
        sourceClause: '如對宮有吉星多無殺沖，亦有三四人，見耗殺忌，在本宮絕嗣。',
        valence: 'MIXED',
      },
    ],
    fieldSha256Map: buildEditorialHashes(editorial),
    paragraphSha256List: editorial.paragraphs.map((p) => sha256Lf(p)),
    conditionsAndExceptions: {
      p2Unit,
      coStarAndPalaceConditions: [
        { op: 'star_present', target: 'tu_tuc', starId },
        { op: 'brightness', target: 'tu_tuc', star: starId, grades: ['陷地', '入廟'] },
      ],
      exceptions: [],
      unresolvedBranches: [
        {
          kind: 'PREDICATE_UNRESOLVED_LEAF',
          key: 'HAO_KY_IDENTITY',
          reason: '見耗殺忌 + 對宮有吉星多無殺沖 require OD-SUP-VERB-HAO-01, MDC-D3/1, OD-SUP-QUANTITY-01, MDC-SUPCTX/1#SUP-ZONE, MDC-SUPSET/1#SUP-JI, MDC-SUPSET/1#SUP-SISHA, and MDC-SUPSET/1#SUP-SHA.',
        },
      ],
      extraBlockedOperands: ['HAO_KY_IDENTITY', 'OPPOSITE_PALACE_QUANTITY_THRESHOLD', 'SHA_CHONG_SCOPE'],
      extraRegistrationBlockers: [...blockers],
      selfExclusionDisclosure: {
        hostStarId: starId,
        hostMemberOfSupSetSisha: true,
        applicable: false,
        applicableWhenSupShaEncoded: true,
        rule: 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH',
        disclosedVi: sm.selfExclusionVi,
      },
    },
    witnesses: buildWitnessBundle(p2Unit, starId, 'tu_tuc', witnessSpecs),
  };

  return {
    ...core,
    releaseEligibility: {
      censusClassification: 'BLOCKED_WITH_EVIDENCE',
      campaignStep: 'SUPPORTING_THIRTY_BATCH_P1',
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
      unblockCondition: 'REQUIRES_MDC_SUPBR_HAO_KY_IDENTITY_SUPJI_SUPSHA_SUPZONE_AND_QUANTITY_RULINGS',
    },
  };
}

export function buildBatchP1() {
  const j2Text = lf(fs.readFileSync(path.join(REPO_ROOT, J2_REL), 'utf8'));
  const j2Sha = sha256Lf(j2Text);
  const j2Lines = j2Text.split('\n');
  const collations = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, COLLATIONS_REL), 'utf8'));
  const w1HuynhDe = collations.juan4PalaceDefectAndLexicalCollations.find((c) => c.collationId === 'w1-j4-huynh_de-kinh_da');
  if (!w1HuynhDe) throw new Error('Missing w1-j4-huynh_de-kinh_da collation entry');

  const candidates = [
    makeHuynhDeCandidate('kinh_duong', j2Lines, j2Sha, w1HuynhDe),
    makeHuynhDeCandidate('da_la', j2Lines, j2Sha, w1HuynhDe),
    makePhuTheCandidate('kinh_duong', j2Lines, j2Sha),
    makePhuTheCandidate('da_la', j2Lines, j2Sha),
    makeTuTucCandidate('kinh_duong', j2Lines, j2Sha),
    makeTuTucCandidate('da_la', j2Lines, j2Sha),
  ];

  const witnessCount = candidates.reduce((acc, c) => acc + Object.keys(c.witnesses.engineCastControls).length, 0);

  return {
    schema: 'b3.supporting-wave5-release-batch/1',
    batchId: 'batch-p1-yang-tuo-j2',
    campaign: 'supporting-thirty-campaign',
    tier: 'TIER_2_EXT_BLOCKER_GATED',
    status: 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    authoringOwnership: 'Antigravity Anti 2 Supporting Knowledge',
    description: '30-star campaign Batch P1: individual J2 star-in-palace cohorts for Kình Dương & Đà La across Huynh Đệ (J2:572 + NAJ W1 v2_f0004.jpg collation), Phu Thê (J2:596), and Tử Tức (J2:628).',
    requiredContracts: [
      'MDC-SUPBR/1',
      'MDC-SUPCTX/1',
      'MDC-SUPSET/1',
    ],
    requiredDecisionKeys: [
      'MDC-SUPBR/1#SUP-BR',
      'MDC-SUPCTX/1#SUP-ZONE',
      'MDC-SUPSET/1#SUP-JI',
      'MDC-SUPSET/1#SUP-SISHA',
      'MDC-SUPSET/1#SUP-SHA',
    ].sort(),
    requiredExtendedBlockers: [
      'MDC-D3/1',
      'OD-P3-COSTARS',
      'OD-SUP-QUANTITY-01',
      'OD-SUP-VERB-HAO-01',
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
  const doc = buildBatchP1();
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
  console.log(`Batch P1 (${mode}): ${doc.candidateCount} candidates, ${doc.distinctCellCount} cells, ${doc.verifiedWitnessControlCount} witnesses, preflightValid=${pf.preflightValid}`);
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) main();
