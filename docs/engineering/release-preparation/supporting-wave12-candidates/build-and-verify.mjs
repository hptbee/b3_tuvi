#!/usr/bin/env node
/**
 * Deterministic generator & verifier for Wave 12 Supporting-Star Contextual Candidate Production (Track B):
 *   - Batch R1A (`batch-r1-qing-qa-palace-clauses.v1.json`, 10 distinct net-new cells / 10 units):
 *       TOAN_THU_QING_QA (Chu Tinh Van Dap Luan: Thai Am, Cu Mon, Liem Trinh, That Sat, Thien Dieu)
 *       supporting-star x functional-palace clauses outside the 178-cell pipeline.
 *   - Batch R1B (`batch-r1-w1-j2-palace-and-ring-clauses.v1.json`, 10 distinct net-new cells / 10 units):
 *       Ming NAJ W1 (Thai Vi Phu, Cot Tuy Phu, Thap Tu Tinh, Thong Nguyen) & TOAN_THU_J2
 *       supporting-star x functional-palace clauses outside the 178-cell pipeline.
 *
 * Total net-new cells added in Track B: 20 distinct classical cells (lifting classical pipeline 178 -> 198 / 948),
 * with 0 overlap against the 178 existing pipeline cells and 0 overlap against all 43 barred/quarantined/unreachable cells.
 * Strictly INERT & WITHHELD: publication="WITHHELD", registrationStatus="NOT_REGISTERED",
 * registeredInV3Release=false, interpretationAllowed=false, sourceAuthentication="UNRESOLVED", rights="UNRESOLVED".
 * All witnesses use numeric gender (1 | -1) validated via validateChartInput + normalizedChartCastOf.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { J2_604_NOTICE, SECTION_SCOPE_NOTICES } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { V3_DOMAIN_AUTHORITY_V2_BASE, loadPublishedDomainAuthority } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { createChartCastCache, preflightSupportingBatches } from '../../../../scripts/release/preflight-supporting-batches.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const CANDIDATES_DIR = __dirname;
export const R1A_BATCH_PATH = path.join(CANDIDATES_DIR, 'batch-r1-qing-qa-palace-clauses.v1.json');
export const R1B_BATCH_PATH = path.join(CANDIDATES_DIR, 'batch-r1-w1-j2-palace-and-ring-clauses.v1.json');
export const README_PATH = path.join(CANDIDATES_DIR, 'README.md');
export const PARTITION_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/ownership-and-948-cell-partition.v1.json',
);
export const Q1_BATCH_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q1-khong-kiep-j2-cohost/batch.v1.json',
);
export const Q2_BATCH_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q2-j2-j3-palace-clauses/batch.v1.json',
);
export const Q3_BATCH_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q3-naj-w1-classical/batch.v1.json',
);
export const Q4_BATCH_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q4-j1-fawei-w1-fixed/batch.v1.json',
);

const QA_AM_REL = 'docs/knowledge/research/knowledge-first-batch-10/qa-am-excerpt.txt';
const QA_CU_MON_REL = 'docs/knowledge/research/knowledge-first-batch-11/qa-cu_mon-excerpt.txt';
const QA_LIEM_TRINH_REL = 'docs/knowledge/research/knowledge-first-batch-11/qa-liem_trinh-excerpt.txt';
const QA_THAT_SAT_REL = 'docs/knowledge/research/knowledge-first-batch-12/qa-that_sat-excerpt.txt';
const QING_DIEU_REL = 'docs/engineering/release-preparation/supporting-five-foundation/evidence/qing-dieu.txt';
const W1_GUSUI_G_REL = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt';
const W1_SHISI_A_REL = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt';
const W1_TONGYUAN_H_REL = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt';
const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';

export const ALL_SOURCE_FILES = Object.freeze([
  QA_AM_REL,
  QA_CU_MON_REL,
  QA_LIEM_TRINH_REL,
  QA_THAT_SAT_REL,
  QING_DIEU_REL,
  W1_GUSUI_G_REL,
  W1_SHISI_A_REL,
  W1_TONGYUAN_H_REL,
  J2_REL,
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

const PALACE_NAME_VI = Object.freeze({
  menh: 'Mệnh',
  phu_mau: 'Phụ Mẫu',
  phuc_duc: 'Phúc Đức',
  dien_trach: 'Điền Trạch',
  quan_loc: 'Quan Lộc',
  no_boc: 'Nô Bộc',
  thien_di: 'Thiên Di',
  tat_ach: 'Tật Ách',
  tai_bach: 'Tài Bạch',
  tu_tuc: 'Tử Tức',
  phu_the: 'Phu Thê',
  huynh_de: 'Huynh Đệ',
});

const STAR_NAME_VI = Object.freeze({
  thai_tue: 'Thái Tuế',
  bach_ho: 'Bạch Hổ',
  tang_mon: 'Tang Môn',
  dieu_khach: 'Điếu Khách',
  quan_phu_f9: 'Quan Phủ (vòng Thái Tuế)',
  hong_loan: 'Hồng Loan',
  thien_hinh: 'Thiên Hình',
  dai_hao: 'Đại Hao',
  tieu_hao: 'Tiểu Hao',
});

const SCHOOL_PROFILES = Object.freeze({
  TOAN_THU_QING_QA: Object.freeze({
    profileId: 'toan-thu-qing-qa-host',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (Chư Tinh Vấn Đáp Luận, bản đời Thanh)',
    editionId: 'toan-thu-qing-qa-v1',
  }),
  NAJ_W1: Object.freeze({
    profileId: 'toan-thu-naj-w1-ming',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, Nội Các Văn Khố Nhật Bản)',
    editionId: 'naj-w1-ming-z060-0001',
  }),
  TOAN_THU_J2: Object.freeze({
    profileId: 'toan-thu-juan2-host',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2)',
    editionId: 'derived-juan2-foundational-v1',
  }),
});

export const R1A_SPECS = Object.freeze([
  {
    starId: 'thai_tue',
    palace: 'phu_mau',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_AM_REL,
    startLine: 5,
    endLine: 5,
    clause: '在父母，如陷地失輝，遇流年白虎太歲，主母有災。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['HOST_THAI_AM_XIAN_SHIHUI', 'TEMPORAL_LIU_NIAN_THAI_TUE'],
    unresolvedKey: 'LIMITED_TEMPORAL_LIU_NIAN_THAI_TUE_AND_THAI_AM_HOST',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Khi Thái Âm ở cung Phụ Mẫu rơi vào đất hãm mất sáng mà gặp Bạch Hổ và Thái Tuế lưu niên thì sách cổ luận chủ về người mẹ dễ gặp tai ách.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Thái Âm), khi Thái Âm ở cung Phụ Mẫu rơi vào đất hãm mất sáng mà gặp Bạch Hổ và Thái Tuế lưu niên thì sách cổ luận chủ về người mẹ dễ gặp tai ách.',
    ],
    conditionExtra: 'Câu nguồn lấy Thái Âm hãm địa mất sáng làm chủ cung Phụ Mẫu và nêu đồng thời Bạch Hổ cùng Thái Tuế ở tầng lưu niên.',
    exclusionVi: 'Giữ trạng thái chưa xác định do phụ thuộc điều kiện Thái Âm mất sáng tại cung Phụ Mẫu và ranh giới Thái Tuế lưu niên với Thái Tuế bản mệnh; lời cảnh báo chung của cung Phụ Mẫu được giữ nguyên kèm theo.',
    cautionVi: 'Đây là cách diễn giải truyền thống trong đoạn hỏi–đáp về Thái Âm, mang tính tư liệu lịch sử và không dùng để kết luận hay đưa ra dự báo y tế đối với thân nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Thái Âm.',
    relationExtra: SECTION_SCOPE_NOTICES.phu_mau.text,
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 16, gender: 1, branchId: 6, branchName: 'Tị' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 2, branchName: 'Sửu' },
  },
  {
    starId: 'bach_ho',
    palace: 'phu_the',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_AM_REL,
    startLine: 5,
    endLine: 5,
    clause: '此雖純和之星，但失輝受製則不吉。若逢白虎、喪門、吊客，妻亦慎之。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['HOST_THAI_AM_WIFE_STAR_SHIHUI_SHOUZHI', 'MOURNING_TRIAD_BACH_HO_TANG_DIEU_SCOPE'],
    unresolvedKey: 'THAI_AM_WIFE_STAR_SHIHUI_AND_BACH_HO_TANG_DIEU_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Khi Thái Âm đóng vai trò sao thê túc bị mất sáng hoặc chịu chế khắc là điều bất lợi; nếu lại gặp Bạch Hổ, Tang Môn, Điếu Khách thì sách cổ dặn cần thận trọng về phương diện người phối ngẫu.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Thái Âm), sách nêu Thái Âm vừa là mẫu tinh vừa làm thê túc; tuy vốn là sao thuần hòa nhưng nếu mất sáng và bị chế khắc thì không cát lợi, khi gặp thêm Bạch Hổ, Tang Môn, Điếu Khách thì cần thận trọng về phương diện thê thất.',
    ],
    conditionExtra: 'Câu nguồn đặt trong mạch Thái Âm làm sao chủ về thê thất khi mất sáng bị chế khắc và hội gặp nhóm Bạch Hổ, Tang Môn, Điếu Khách.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị tách vế Thái Âm làm thê túc bị mất sáng chế khắc và phạm vi hội nhóm Bạch Hổ – Tang Môn – Điếu Khách tại cung Phu Thê.',
    cautionVi: 'Đây là lời nhắc truyền thống trong đoạn hỏi–đáp về Thái Âm, mang tính đối chiếu cổ thư và không đưa ra kết luận về gia đạo của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Thái Âm.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 18, gender: 1, branchId: 2, branchName: 'Sửu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 11, branchName: 'Tuất' },
  },
  {
    starId: 'tang_mon',
    palace: 'phu_the',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_AM_REL,
    startLine: 5,
    endLine: 5,
    clause: '此雖純和之星，但失輝受製則不吉。若逢白虎、喪門、吊客，妻亦慎之。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['HOST_THAI_AM_WIFE_STAR_SHIHUI_SHOUZHI', 'MOURNING_TRIAD_BACH_HO_TANG_DIEU_SCOPE'],
    unresolvedKey: 'THAI_AM_WIFE_STAR_SHIHUI_AND_BACH_HO_TANG_DIEU_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Khi Thái Âm đóng vai trò sao thê túc bị mất sáng hoặc chịu chế khắc là điều bất lợi; nếu lại gặp Bạch Hổ, Tang Môn, Điếu Khách thì sách cổ dặn cần thận trọng về phương diện người phối ngẫu.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Thái Âm), trong mạch Thái Âm làm thê túc, sách chép rằng sao này tuy thuần hòa nhưng khi mất sáng bị chế khắc thì không tốt, nếu gặp Bạch Hổ, Tang Môn, Điếu Khách thì phương diện người vợ cần hết sức thận trọng.',
    ],
    conditionExtra: 'Câu nguồn gắn Tang Môn với nhóm Bạch Hổ – Tang Môn – Điếu Khách trong ngữ cảnh Thái Âm làm thê túc bị mất sáng chịu chế khắc.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về điều kiện Thái Âm mất sáng chịu chế khắc và phạm vi phối hợp Tang Môn cùng Bạch Hổ, Điếu Khách tại cung Phu Thê.',
    cautionVi: 'Đây là lời dặn theo lối cổ văn trong phần hỏi–đáp sao Thái Âm, chỉ dùng làm tư liệu nghiên cứu văn bản cổ và không suy đoán tai họa chắc chắn cho người phối ngẫu.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Thái Âm.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 6, gender: 1, branchId: 8, branchName: 'Mùi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 11, branchName: 'Tuất' },
  },
  {
    starId: 'dieu_khach',
    palace: 'phu_the',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_AM_REL,
    startLine: 5,
    endLine: 5,
    clause: '此雖純和之星，但失輝受製則不吉。若逢白虎、喪門、吊客，妻亦慎之。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['HOST_THAI_AM_WIFE_STAR_SHIHUI_SHOUZHI', 'MOURNING_TRIAD_BACH_HO_TANG_DIEU_SCOPE'],
    unresolvedKey: 'THAI_AM_WIFE_STAR_SHIHUI_AND_BACH_HO_TANG_DIEU_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Khi Thái Âm đóng vai trò sao thê túc bị mất sáng hoặc chịu chế khắc là điều bất lợi; nếu lại gặp Bạch Hổ, Tang Môn, Điếu Khách thì sách cổ dặn cần thận trọng về phương diện người phối ngẫu.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Thái Âm), sách ghi Thái Âm vừa là mẫu tinh vừa là thê túc; khi Thái Âm mất sáng bị chế khắc lại gặp Bạch Hổ, Tang Môn và Điếu Khách thì cổ thư lưu ý phải thận trọng về phía người vợ.',
    ],
    conditionExtra: 'Câu nguồn nêu Điếu Khách đi cùng Bạch Hổ, Tang Môn trong mạch Thái Âm làm thê túc bị thất huy thụ chế.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị phân định điều kiện Thái Âm thất huy thụ chế và phạm vi hội nhóm Bạch Hổ – Tang Môn – Điếu Khách tại cung Phu Thê.',
    cautionVi: 'Đây là cách diễn đạt truyền thống trong phần hỏi–đáp sao Thái Âm, mang tính tư liệu lịch sử và không cấu thành lời đoán chắc chắn về gia đạo của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Thái Âm.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 14, gender: 1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 11, branchName: 'Tuất' },
  },
  {
    starId: 'bach_ho',
    palace: 'thien_di',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_CU_MON_REL,
    startLine: 5,
    endLine: 5,
    clause: '對宮遇火鈴、白虎，無帝壓製，決配千裏。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_HOA_TINH_LINH_TINH', 'HOST_CU_MON_OPPOSITE_PALACE_AND_NO_TU_VI_SUPPRESSION'],
    unresolvedKey: 'CU_MON_OPPOSITE_THIEN_DI_HOA_LINH_BACH_HO_NO_TU_VI_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Trong mục hỏi–đáp về Cự Môn, nếu đối cung (Thiên Di) gặp Hỏa Tinh, Linh Tinh và Bạch Hổ mà không có Tử Vi chế phục thì sách cổ cảnh báo họa lưu đày đi xa ngàn dặm theo bối cảnh cổ đại.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Cự Môn), khi luận Cự Môn mà đối cung (tức cung Thiên Di đối diện Mệnh) gặp Hỏa Tinh, Linh Tinh cùng Bạch Hổ, lại không có Đế tinh (Tử Vi) chế ngự thì cổ thư luận chủ về cảnh bị lưu đày đi xa ngàn dặm theo hình luật thời xưa.',
    ],
    conditionExtra: 'Câu nguồn đặt trong bài hỏi–đáp về Cự Môn, xét đối cung gặp đồng thời Hỏa Tinh, Linh Tinh, Bạch Hổ và thiếu Tử Vi chế phục.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về điều kiện Cự Môn ở bản cung, tổ hợp Hỏa Tinh – Linh Tinh – Bạch Hổ ở đối cung Thiên Di và điều kiện vắng Tử Vi chế ngự.',
    cautionVi: '“Quyết phối thiên lý” là thuật ngữ chỉ hình phạt lưu đày thời phong kiến trong cổ thư, mang tính tư liệu văn bản cổ và không phải lời dự báo pháp lý hay di chuyển cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Cự Môn.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 10, gender: 1, branchId: 2, branchName: 'Sửu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
  {
    starId: 'bach_ho',
    palace: 'quan_loc',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_LIEM_TRINH_REL,
    startLine: 3,
    endLine: 3,
    clause: '在官祿有威權，在身命為次桃花。若居旺宮，則賭博迷花而致訟。限逢巨門於陷地，則是非起於官司。逢財星耗合祖業必破，遇刑忌則膿血不免。遇白虎則刑杖難逃，',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['HOST_LIEM_TRINH_QUAN_LOC_SHEN_MING_SCOPE', 'NATAL_VS_LIU_NIAN_BACH_HO'],
    unresolvedKey: 'LIEM_TRINH_QUAN_LOC_SHEN_MING_AND_BACH_HO_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Trong mục hỏi–đáp về Liêm Trinh (vốn chỉ hợp vị trí Quan Lộc và Thân Mệnh), khi gặp Bạch Hổ thì sách cổ cảnh báo khó tránh khỏi họa hình trượng quan tụng theo quan niệm xưa.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Liêm Trinh), đoạn luận Liêm Trinh ở cung Quan Lộc và Thân Mệnh chép rằng nếu gặp Bạch Hổ thì khó tránh nạn hình trượng kiện tụng theo cách nói cổ thư.',
    ],
    conditionExtra: 'Vế câu nằm trong mạch Liêm Trinh đóng tại cung Quan Lộc hoặc Thân Mệnh và gặp sao Bạch Hổ, cần phân định tầng Bạch Hổ bản mệnh hay lưu niên.',
    exclusionVi: 'Chỉ xét điểm vào Bạch Hổ tại cung Quan Lộc; điều kiện đồng hội với Liêm Trinh và việc tách bạch phạm vi Quan Lộc – Thân Mệnh cùng tầng sao Bạch Hổ giữ trạng thái chưa xác định.',
    cautionVi: '“Hình trượng nan đào” là lối diễn đạt về hình phạt công đường thời phong kiến trong cổ thư, mang tính tư liệu văn bản và không cấu thành kết luận pháp lý cho một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Liêm Trinh.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 6, gender: 1, branchId: 2, branchName: 'Sửu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 5, branchName: 'Thìn' },
  },
  {
    starId: 'quan_phu_f9',
    palace: 'quan_loc',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_LIEM_TRINH_REL,
    startLine: 3,
    endLine: 3,
    clause: '不臨廟旺，更犯官符，故曰化囚為殺。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['HOST_LIEM_TRINH_NOT_MIAO_WANG_QUAN_LOC_SCOPE', 'NATAL_VS_LIU_NIAN_QUAN_PHU'],
    unresolvedKey: 'LIEM_TRINH_NOT_MIAO_WANG_AND_QUAN_PHU_QUAN_LOC_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Khi Liêm Trinh không ở đất miếu vượng mà lại phạm thêm Quan Phủ (Quan Phù) thì sách cổ gọi là hóa tù vi sát, tăng tính khắc nghiệt và kiện tụng.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Liêm Trinh), sách giải thích rằng Liêm Trinh vốn chủ quyền lệnh ở cung Quan Lộc và Thân Mệnh, nhưng nếu không lâm miếu vượng mà lại phạm sao Quan Phủ (Quan Phù) thì gọi là “hóa tù vi sát”, dễ phát sinh họa kiện tụng khó lường.',
    ],
    conditionExtra: 'Câu nguồn đặt trong mạch Liêm Trinh không đắc miếu vượng lại gặp Quan Phủ (vòng Thái Tuế) tại vị trí Quan Lộc / Thân Mệnh.',
    exclusionVi: 'Chỉ xét điểm vào Quan Phủ (vòng Thái Tuế) tại cung Quan Lộc; điều kiện Liêm Trinh thất hãm và phân biệt phạm vi Quan Lộc – Thân Mệnh cùng tầng lưu niên giữ trạng thái chưa xác định.',
    cautionVi: 'Cách nói “hóa tù vi sát” phản ánh thuật ngữ tượng sao trong cổ thư đời Thanh, không phải lời kết luận về kiện tụng hay sự nghiệp của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Liêm Trinh.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 14, gender: 1, branchId: 10, branchName: 'Dậu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 5, branchName: 'Thìn' },
  },
  {
    starId: 'hong_loan',
    palace: 'menh',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QING_DIEU_REL,
    startLine: 3,
    endLine: 6,
    clause: '剛柔相濟，主風騷，加紅鸞愈淫，加刑刃主夭。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_THIEN_DIEU_AT_SHEN_MING', 'OD_SUP_THAN_01_SHEN_MING_SCOPE'],
    unresolvedKey: 'OD_SUP_THAN_01_SHEN_MING_AND_THIEN_DIEU_HONG_LOAN_SCOPE',
    valence: 'MIXED',
    positiveClausesVi: [
      'Trong mạch Thiên Diêu thủ Thân Mệnh, nếu cương nhu tương tế thì chủ về phong lưu hào hoa.',
    ],
    adverseClausesVi: [
      'Khi Thiên Diêu thủ Thân Mệnh mà gia thêm Hồng Loan thì sách cổ luận càng nặng sắc dục đam mê.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Thiên Diêu), dưới mục Thiên Diêu thủ Thân Mệnh, sách chép rằng nếu cương nhu tương tế thì chủ về phong lưu, nhưng khi gia thêm Hồng Loan thì tính đam mê sắc dục càng tăng nặng.',
    ],
    conditionExtra: 'Câu nguồn đặt trong đoạn Thiên Diêu thủ Thân Mệnh và nêu trường hợp Hồng Loan hội hợp cùng Thiên Diêu.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về điều kiện đồng hội với Thiên Diêu và phạm vi ghép Thân – Mệnh.',
    cautionVi: 'Đây là nhận định truyền thống trong cổ thư về tính tình và sắc dục khi Thiên Diêu gặp Hồng Loan, mang tính tư liệu văn bản và không dùng để phán xét phẩm hạnh cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Thiên Diêu.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 4, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    starId: 'thien_hinh',
    palace: 'tat_ach',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_CU_MON_REL,
    startLine: 3,
    endLine: 3,
    clause: '在疾厄遇刑忌，眼目之災，殺臨主殘疾；',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_CU_MON_AND_HOA_KY', 'HINH_STAR_VS_KINH_DUONG_HOA_HINH_IDENTITY'],
    unresolvedKey: 'CU_MON_TAT_ACH_HINH_KY_IDENTITY_AND_COSTAR_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Trong mục hỏi–đáp về Cự Môn, khi ở cung Tật Ách mà gặp Hình – Kỵ thì sách cổ nêu dấu hiệu tai ách về mắt, thêm sát tinh lâm vào thì chủ về tật nguyền theo quan niệm xưa.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Cự Môn), khi Cự Môn ở cung Tật Ách gặp Hình và Kỵ thì sách cổ luận chủ về tai ách ở mắt, nếu lại có sát tinh lâm vào thì chủ về thương tật theo cách nhìn truyền thống.',
    ],
    conditionExtra: 'Câu nguồn thuộc đoạn hỏi–đáp về Cự Môn tại cung Tật Ách, nêu cụm “Hình Kỵ” (cần phân định Thiên Hình với hóa khí Hình của Kình Dương) cùng Hóa Kỵ.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về tổ hợp Cự Môn đồng độ tại Tật Ách và định danh chữ “Hình” trong cụm “Hình Kỵ”.',
    cautionVi: 'Đây là lối diễn đạt truyền thống trong cổ thư về chứng trạng mắt và thân thể, mang tính tư liệu lịch sử và không cấu thành chẩn đoán y khoa cho một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Cự Môn.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 8, branchName: 'Mùi' },
    negative: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
  {
    starId: 'thien_hinh',
    palace: 'dien_trach',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_THAT_SAT_REL,
    startLine: 3,
    endLine: 3,
    clause: '會刑囚於田宅、父母，刑傷父母，產業難留。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COMPOUND_PALACE_DIEN_TRACH_PHU_MAU', 'COSTAR_THAT_SAT_LIEM_TRINH_AND_HINH_IDENTITY'],
    unresolvedKey: 'THAT_SAT_HINH_TU_AT_DIEN_TRACH_PHU_MAU_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Trong mục hỏi–đáp về Thất Sát, khi hội Hình và Tù (Liêm Trinh) tại cung Điền Trạch hoặc Phụ Mẫu thì sách cổ luận chủ về hình thương song thân và cơ nghiệp điền sản khó giữ bền.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Thất Sát), khi Thất Sát hội cùng Hình (Thiên Hình hoặc hóa khí Hình) và Tù tinh (Liêm Trinh) tại hai cung Điền Trạch, Phụ Mẫu thì sách cổ luận điền sản cơ nghiệp khó bề giữ lại lâu dài.',
    ],
    conditionExtra: 'Câu nguồn ghép hai cung Điền Trạch – Phụ Mẫu trong bài hỏi–đáp về Thất Sát và đòi hỏi hội đồng thời Hình cùng Tù tinh (Liêm Trinh).',
    exclusionVi: 'Chỉ xét điểm vào Thiên Hình tại cung Điền Trạch; phần tách cung ghép Điền Trạch – Phụ Mẫu, tổ hợp Thất Sát – Liêm Trinh và định danh chữ “Hình” giữ trạng thái chưa xác định.',
    cautionVi: 'Đây là lời sách cổ mô tả sự hao tán cơ nghiệp theo cổ lệ, không phải dự báo tài sản hay bất động sản chắc chắn đối với một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Thất Sát.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 16, gender: 1, branchId: 8, branchName: 'Mùi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 4, branchName: 'Mão' },
  },
]);

export const R1B_SPECS = Object.freeze([
  {
    starId: 'thien_hinh',
    palace: 'quan_loc',
    sourceId: 'NAJ_W1',
    filePath: W1_GUSUI_G_REL,
    startLine: 226,
    endLine: 226,
    clause: '刑殺同廉貞於官祿枷杻難逃',
    requiredDecisions: [DK.SUP_SHA, DK.SUP_ZONE],
    extraBlocked: ['COSTAR_LIEM_TRINH_AND_SHA_SET', 'HINH_STAR_VS_KINH_DUONG_HOA_HINH_IDENTITY'],
    unresolvedKey: 'W1_TAIWEI_HINH_SAT_LIEM_TRINH_AT_QUAN_LOC_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Theo Thái Vi Phú trong bản khắc cổ đời Minh, khi Hình và Sát đi cùng Liêm Trinh tại cung Quan Lộc thì sách cổ cảnh báo họa gông cùm hình ngục khó tránh theo bối cảnh quan trường xưa.',
    ],
    paragraphs: [
      'Theo Thái Vi Phú trong bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh), câu “Hình Sát đồng Liêm Trinh ư Quan Lộc, gia nữu nan đào” luận rằng khi Thiên Hình cùng sát tinh và Liêm Trinh đồng tụ tại cung Quan Lộc thì cổ thư cảnh báo dễ vướng họa gông cùm hình pháp theo bối cảnh quan chế thời xưa.',
    ],
    conditionExtra: 'Câu phú nêu đồng thời cụm Hình – Sát và chính tinh Liêm Trinh tại cung Quan Lộc (trong bản quyển 5 Thông Nguyên còn có dị bản viết “Liêm Trinh Dương Sát”).',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về tổ hợp Liêm Trinh cùng sát tinh đi kèm và đối chiếu dị bản “Hình Sát” với “Dương Sát” tại cung Quan Lộc.',
    cautionVi: '“Gia nữu nan đào” là hình ảnh gông cùm trong hình luật phong kiến dùng làm ước lệ cảnh báo trong bài phú cổ, không phải dự báo pháp lý cho một cá nhân.',
    attributionVi: 'Theo Thái Vi Phú trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 1).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 18, gender: 1, branchId: 8, branchName: 'Mùi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 5, branchName: 'Thìn' },
  },
  {
    starId: 'thien_hinh',
    palace: 'thien_di',
    sourceId: 'NAJ_W1',
    filePath: W1_GUSUI_G_REL,
    startLine: 226,
    endLine: 227,
    clause: '官府加刑殺於遷移離鄉\n6 遭配',
    requiredDecisions: [DK.SUP_SHA, DK.SUP_ZONE],
    extraBlocked: ['COSTAR_QUAN_PHU_AND_SHA_SET', 'QUAN_PHU_STAR_RING_IDENTITY'],
    unresolvedKey: 'W1_TAIWEI_QUAN_PHU_HINH_SAT_AT_THIEN_DI_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Theo Thái Vi Phú trong bản khắc cổ đời Minh, khi Quan Phủ gia thêm Hình Sát tại cung Thiên Di thì sách cổ cảnh báo cảnh lìa quê hương hoặc vướng án lưu đày theo bối cảnh xưa.',
    ],
    paragraphs: [
      'Theo Thái Vi Phú trong bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh), câu “Quan Phủ gia Hình Sát ư Thiên Di, ly hương tao phối” luận rằng khi tại cung Thiên Di có sao Quan Phủ gia thêm Thiên Hình và sát tinh thì cổ thư cảnh báo dễ phải rời xa quê quán hoặc vướng họa lưu đày theo cổ lệ.',
    ],
    conditionExtra: 'Câu phú đòi hỏi sự phối hợp giữa Quan Phủ, Thiên Hình và sát tinh tại cung Thiên Di, đồng thời cần phân định định danh sao Quan Phủ đi kèm.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về tổ hợp đồng hội giữa Thiên Hình, Quan Phủ và nhóm sát tinh tại cung Thiên Di.',
    cautionVi: '“Ly hương tao phối” là thuật ngữ lưu đày thời cổ đại trong bài phú, mang tính tư liệu văn bản lịch sử và không cấu thành dự đoán pháp lý hay di cư cho một cá nhân.',
    attributionVi: 'Theo Thái Vi Phú trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 1).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 22, gender: 1, branchId: 8, branchName: 'Mùi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
  {
    starId: 'tang_mon',
    palace: 'menh',
    sourceId: 'NAJ_W1',
    filePath: W1_GUSUI_G_REL,
    startLine: 169,
    endLine: 170,
    clause: '9 吊客喪門又相遇管教災病兩相攻\n10 〔夫吊客喪門本主刑孝但不逢七殺刑刄猶或可免若災 / 病則必有也況忌星最能生疾〕',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_CU_MON_HOA_KY_AND_DIEU_KHACH', 'SHEN_MING_XIAN_STANZA_SCOPE'],
    unresolvedKey: 'W1_GUSUI_TANG_DIEU_CU_MON_HOA_KY_SHEN_MING_XIAN_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Theo Cốt Tủy Phú kèm lời chú trong bản khắc cổ đời Minh, trong khổ thơ về Cự Môn – Hóa Kỵ tại Vận, Thân, Mệnh, Hạn, nếu lại gặp Điếu Khách và Tang Môn hội hợp thì tai ương bệnh tật cùng lúc tấn công; lời chú giải thích Tang – Điếu vốn chủ hình hiếu tang chế, dù không gặp Thất Sát hay Hình Nhẫn thì vẫn khó tránh tai bệnh khi đi cùng Hóa Kỵ.',
    ],
    paragraphs: [
      'Theo Cốt Tủy Phú kèm lời chú trong bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh), tiếp nối khổ phú về Cự Môn và Hóa Kỵ ở Vận, Thân, Mệnh, Hạn, câu “Điếu Khách Tang Môn hựu tương ngộ, quản giáo tai bệnh lưỡng tương công” cùng lời chú nêu rõ Tang Môn – Điếu Khách vốn chủ về hình hiếu, khi hội cùng Hóa Kỵ thì dễ sinh tai ương bệnh tật; nếu không gặp thêm Thất Sát, Thiên Hình, Kình Dương thì mức độ hình khắc giảm nhẹ hơn.',
    ],
    conditionExtra: 'Khổ phú đặt trong mạch Cự Môn – Hóa Kỵ giao hội tại Vận, Thân, Mệnh, Hạn, kết hợp thêm cặp Tang Môn – Điếu Khách và xét sự có mặt của Thất Sát, Hình, Nhẫn.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị tách phạm vi cung Mệnh khỏi khổ phú ghép Vận – Thân – Mệnh – Hạn và quy ước hội Tang Môn – Điếu Khách cùng Cự Môn, Hóa Kỵ.',
    cautionVi: 'Đây là lời phú và lời chú cổ truyền về tượng sao Tang – Điếu, mang tính tư liệu văn bản lịch sử và không phải chẩn đoán bệnh lý hay dự báo tang chế cho một cá nhân.',
    attributionVi: 'Theo Cốt Tủy Phú kèm lời chú trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 10, gender: 1, branchId: 8, branchName: 'Mùi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    starId: 'dieu_khach',
    palace: 'menh',
    sourceId: 'NAJ_W1',
    filePath: W1_GUSUI_G_REL,
    startLine: 169,
    endLine: 170,
    clause: '9 吊客喪門又相遇管教災病兩相攻\n10 〔夫吊客喪門本主刑孝但不逢七殺刑刄猶或可免若災 / 病則必有也況忌星最能生疾〕',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_CU_MON_HOA_KY_AND_TANG_MON', 'SHEN_MING_XIAN_STANZA_SCOPE'],
    unresolvedKey: 'W1_GUSUI_TANG_DIEU_CU_MON_HOA_KY_SHEN_MING_XIAN_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Theo Cốt Tủy Phú kèm lời chú trong bản khắc cổ đời Minh, khi Điếu Khách và Tang Môn hội gặp trong mạch Cự Môn – Hóa Kỵ ở Vận, Thân, Mệnh, Hạn thì sách cổ luận tai ương và bệnh tật cùng dồn đến, nhất là khi có Hóa Kỵ dẫn phát.',
    ],
    paragraphs: [
      'Theo Cốt Tủy Phú kèm lời chú trong bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh), trong khổ phú luận Vận, Thân, Mệnh, Hạn gặp Cự Môn và Hóa Kỵ, câu “Điếu Khách Tang Môn hựu tương ngộ, quản giáo tai bệnh lưỡng tương công” giải thích rằng Điếu Khách và Tang Môn vốn chủ hình hiếu, khi gặp Hóa Kỵ thì dễ phát sinh tai bệnh, còn nếu không gặp Thất Sát, Hình, Nhẫn thì có thể giảm nhẹ phần hình thương.',
    ],
    conditionExtra: 'Khổ phú ghép Vận – Thân – Mệnh – Hạn trong mạch Cự Môn – Hóa Kỵ và xét Điếu Khách hội hợp với Tang Môn cùng các sát tinh Thất Sát, Hình, Nhẫn.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị tách phạm vi cung Mệnh khỏi khổ phú ghép Vận – Thân – Mệnh – Hạn và quy ước tổ hợp Điếu Khách – Tang Môn – Hóa Kỵ.',
    cautionVi: 'Đây là lời phú và lời chú cổ truyền dùng để khảo chứng văn bản đời Minh, không dùng làm kết luận y tế hay vận hạn cho một cá nhân.',
    attributionVi: 'Theo Cốt Tủy Phú kèm lời chú trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 18, gender: 1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    starId: 'dai_hao',
    palace: 'tat_ach',
    sourceId: 'NAJ_W1',
    filePath: W1_SHISI_A_REL,
    startLine: 149,
    endLine: 149,
    clause: '疾厄擎羊冲耗使　折傷肢躰不和平',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_KINH_DUONG_AND_THIEN_SU', 'HAO_IDENTITY_AND_XUNG_BOUNDARY'],
    unresolvedKey: 'W1_SHISI_TAT_ACH_KINH_DUONG_XUNG_HAO_SU_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Theo mục Luận định nhân phá tướng trong bản khắc cổ đời Minh, câu thơ “Tật Ách Kình Dương xung Hao Sứ, chiết thương chi thể bất hòa bình” cảnh báo dấu hiệu va chạm tổn thương tay chân, thân thể kém yên ổn.',
    ],
    paragraphs: [
      'Theo mục Luận định nhân phá tướng (Thập Tứ Tinh) trong bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh), câu thơ “Tật Ách Kình Dương xung Hao Sứ, chiết thương chi thể bất hòa bình” luận rằng tại cung Tật Ách khi có Kình Dương và sao Hao xung hội cùng Thiên Sứ thì sách cổ cảnh báo dễ bị tổn thương tay chân, cơ thể kém phần an hòa.',
    ],
    conditionExtra: 'Câu thơ gắn chữ “Hao” trong cụm “Hao Sứ” với Kình Dương và Thiên Sứ tại cung Tật Ách, cần phân định Đại Hao / Tiểu Hao và cơ chế “xung Hao Sứ”.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị định danh chữ “Hao” trong cụm “Hao Sứ” và quy ước quan hệ xung hội với Kình Dương, Thiên Sứ tại cung Tật Ách.',
    cautionVi: 'Đây là diễn đạt thi ca cổ truyền về chứng trạng thân thể khi gặp sát tinh, không phải chẩn đoán y khoa hay nhận định chấn thương đối với một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2, mục Luận định nhân phá tướng).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 8, gender: -1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 8, branchName: 'Mùi' },
  },
  {
    starId: 'tieu_hao',
    palace: 'tat_ach',
    sourceId: 'NAJ_W1',
    filePath: W1_SHISI_A_REL,
    startLine: 149,
    endLine: 149,
    clause: '疾厄擎羊冲耗使　折傷肢躰不和平',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_KINH_DUONG_AND_THIEN_SU', 'HAO_IDENTITY_AND_XUNG_BOUNDARY'],
    unresolvedKey: 'W1_SHISI_TAT_ACH_KINH_DUONG_XUNG_HAO_SU_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Theo mục Luận định nhân phá tướng trong bản khắc cổ đời Minh, câu thơ “Tật Ách Kình Dương xung Hao Sứ, chiết thương chi thể bất hòa bình” cảnh báo dấu hiệu tổn thương chi thể, thân thể kém phần yên ổn.',
    ],
    paragraphs: [
      'Theo mục Luận định nhân phá tướng (Thập Tứ Tinh) trong bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh), câu thơ “Tật Ách Kình Dương xung Hao Sứ, chiết thương chi thể bất hòa bình” nêu trường hợp cung Tật Ách có Kình Dương cùng cụm “Hao Sứ” xung hội, chủ về chi thể dễ chịu tổn thương và kém phần an ổn theo quan niệm xưa.',
    ],
    conditionExtra: 'Chữ “Hao” trong cụm “Hao Sứ” tại cung Tật Ách có thể chỉ Tiểu Hao hoặc Đại Hao đi cùng Kình Dương và Thiên Sứ.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị phân định Tiểu Hao với Đại Hao trong cụm “Hao Sứ” và quy ước điều kiện Kình Dương xung hội tại cung Tật Ách.',
    cautionVi: 'Đây là lời thơ cổ phản ánh cách luận truyền thống trong sách xưa, mang tính tư liệu văn bản và không phải kết luận y khoa về sức khỏe cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2, mục Luận định nhân phá tướng).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 8, gender: 1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 8, branchName: 'Mùi' },
  },
  {
    starId: 'dai_hao',
    palace: 'menh',
    sourceId: 'TOAN_THU_J2',
    filePath: J2_REL,
    startLine: 528,
    endLine: 528,
    clause: '如遇羊陀耗使空劫，聽說貽累，官災貶謫。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_HOA_QUYEN_YANG_TUO_KONG_JIE', 'HAO_SHI_ABBREVIATION_AND_SHEN_MING_XIAN_SCOPE'],
    unresolvedKey: 'J2_528_HOA_QUYEN_HAO_SHI_SHEN_MING_XIAN_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Trong mục Hóa Quyền thủ Thân Mệnh và vận hạn ở quyển 2, nếu gặp Kình Dương, Đà La, Hao, Sứ và Không, Kiếp thì sách cổ luận dễ bị lời gièm pha liên lụy, vướng quan tai giáng chức.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục luận sao Hóa Quyền), khi Hóa Quyền thủ Thân Mệnh hoặc hành hạn mà gặp nhóm Kình Dương, Đà La, cụm Hao – Sứ và Địa Không – Địa Kiếp thì sách cổ luận dễ chịu lời gièm pha liên lụy, dẫn đến quan tai hoặc biếm trích theo bối cảnh quan trường xưa.',
    ],
    conditionExtra: 'Câu nguồn nằm trong bài luận Hóa Quyền thủ Thân Mệnh / đại tiểu hạn và dùng cụm viết tắt “Hao Sứ” đi cùng Kình, Đà, Không, Kiếp.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị định danh chữ “Hao” trong cụm “Hao Sứ”, tách phạm vi Thân Mệnh với vận hạn và quy ước tổ hợp Hóa Quyền đi kèm.',
    cautionVi: '“Quan tai biếm trích” là thuật ngữ chỉ việc giáng chức trong quan chế thời xưa, mang tính tư liệu văn bản cổ và không phải lời dự đoán sự nghiệp chắc chắn.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, mục luận sao Hóa Quyền.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 6, gender: 1, branchId: 10, branchName: 'Dậu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    starId: 'tieu_hao',
    palace: 'menh',
    sourceId: 'TOAN_THU_J2',
    filePath: J2_REL,
    startLine: 528,
    endLine: 528,
    clause: '如遇羊陀耗使空劫，聽說貽累，官災貶謫。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_HOA_QUYEN_YANG_TUO_KONG_JIE', 'HAO_SHI_ABBREVIATION_AND_SHEN_MING_XIAN_SCOPE'],
    unresolvedKey: 'J2_528_HOA_QUYEN_HAO_SHI_SHEN_MING_XIAN_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Trong mục Hóa Quyền thủ Thân Mệnh và vận hạn ở quyển 2, nếu gặp Kình Dương, Đà La, Hao, Sứ và Không, Kiếp thì sách cổ luận dễ bị lời gièm pha liên lụy, vướng quan tai giáng chức.',
    ],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục luận sao Hóa Quyền), đoạn nói về Hóa Quyền ở Thân Mệnh và vận hạn chép rằng nếu gặp Kình Dương, Đà La, cụm Hao – Sứ cùng Địa Không – Địa Kiếp thì dễ vì lời đồn thổi gièm pha mà chịu liên lụy, sinh quan tai biếm trích.',
    ],
    conditionExtra: 'Chữ “Hao” trong cụm “Dương Đà Hao Sứ Không Kiếp” dưới mục Hóa Quyền có thể quy chiếu Tiểu Hao hoặc Đại Hao trong nhóm song hao.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị phân định Tiểu Hao với Đại Hao trong cụm “Hao Sứ” và tách bạch phạm vi Thân Mệnh với đại tiểu hạn.',
    cautionVi: 'Đây là lời sách cổ phản ánh thuật ngữ quan trường thời phong kiến, chỉ dùng để đối chiếu văn bản và không cấu thành nhận định nghề nghiệp hay pháp lý cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, mục luận sao Hóa Quyền.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 6, gender: -1, branchId: 10, branchName: 'Dậu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    starId: 'dai_hao',
    palace: 'quan_loc',
    sourceId: 'NAJ_W1',
    filePath: W1_TONGYUAN_H_REL,
    startLine: 84,
    endLine: 84,
    clause: '2 破耗羊陀官祿位到處乞求',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_PHA_QUAN_KINH_DUONG_DA_LA', 'HAO_STAR_VS_PHA_QUAN_HOA_HAO_IDENTITY'],
    unresolvedKey: 'W1_TONGYUAN_PHA_HAO_YANG_TUO_AT_QUAN_LOC_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Theo mục Quan Lộc trong quyển 5 bản khắc cổ đời Minh, câu “Phá Hao Dương Đà Quan Lộc vị, đáo xứ khất cầu” luận rằng khi Phá Quân, sao Hao cùng Kình Dương, Đà La hội tại cung Quan Lộc thì công việc bấp bênh, đi khắp nơi cầu cạnh vất vả.',
    ],
    paragraphs: [
      'Theo bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5, mục cung Quan Lộc), câu “Phá Hao Dương Đà Quan Lộc vị, đáo xứ khất cầu” (tương ứng câu “Hao cư Lộc vị duyên đồ khất thực” trong Thái Vi Phú) luận rằng khi cung Quan Lộc có Phá Quân, sao Hao cùng Kình Dương, Đà La thì sách cổ ví cảnh mưu sinh chức nghiệp trắc trở, phải bôn ba cầu cạnh.',
    ],
    conditionExtra: 'Câu phú nêu cụm “Phá Hao Dương Đà” tại cung Quan Lộc, cần xác minh ranh giới giữa sao Đại Hao với hóa khí Hao của Phá Quân cùng điều kiện đồng hội Kình Dương – Đà La.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị phân định sao Đại Hao với hóa khí Hao của Phá Quân và quy ước tổ hợp Phá Quân – Kình Dương – Đà La tại cung Quan Lộc.',
    cautionVi: 'Hình ảnh “đáo xứ khất cầu” là lối nói phóng đại trong thi phú cổ về cảnh mưu sinh vất vả, không phải dự đoán chắc chắn về nghề nghiệp hay địa vị xã hội của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5, mục cung Quan Lộc).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 2, gender: -1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 5, branchName: 'Thìn' },
  },
  {
    starId: 'dai_hao',
    palace: 'thien_di',
    sourceId: 'NAJ_W1',
    filePath: W1_TONGYUAN_H_REL,
    startLine: 47,
    endLine: 47,
    clause: '2 納音墓庫看何宮〔如水生人庫辰遇財官或祿存尤妙遇 / 遷移耗殺同不美〕',
    requiredDecisions: [DK.SUP_SHA, DK.SUP_ZONE],
    extraBlocked: ['COSTAR_SHA_SET_AND_HAO_IDENTITY', 'NAYIN_MUKU_BRANCH_CONDITION'],
    unresolvedKey: 'W1_TONGYUAN_NAYIN_MUKU_THIEN_DI_HAO_SHA_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Theo lời chú mục Nạp Âm trong quyển 5 bản khắc cổ đời Minh, khi xét cung Mộ Khố của nạp âm năm sinh, nếu rơi vào cung Thiên Di mà lại gặp sao Hao và sát tinh đồng độ thì sách cổ luận là không đẹp.',
    ],
    paragraphs: [
      'Theo bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5, lời chú dưới mục Nạp Âm), khi xét cung Mộ Khố theo ngũ hành nạp âm (như người mệnh Thủy có khố tại Thìn), nếu gặp cung Tài Bạch, Quan Lộc hoặc Lộc Tồn thì tốt đẹp, còn nếu rơi vào cung Thiên Di mà có sao Hao và sát tinh đồng cung thì sách cổ luận là bất mỹ.',
    ],
    conditionExtra: 'Lời chú gắn điều kiện sao Hao cùng sát tinh đồng độ tại cung Thiên Di với vị trí Mộ Khố theo ngũ hành nạp âm của năm sinh.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về điều kiện Mộ Khố nạp âm, định danh chữ “Hao” và tập sát tinh đồng độ tại cung Thiên Di.',
    cautionVi: 'Đây là lời chú cổ kết hợp phép xét Mộ Khố nạp âm với cung Thiên Di, mang tính tư liệu học thuật và không phải kết luận chắc chắn về việc xuất ngoại hay di chuyển cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5, mục Nạp Âm).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 6, gender: -1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
]);

function buildEditorialWithHashes(editorial) {
  const fieldSha256Map = {
    paragraphs: sha256Lf(canonicalJson(editorial.paragraphs)),
    conditionVi: sha256Lf(editorial.conditionVi),
    exclusionVi: sha256Lf(editorial.exclusionVi),
    cautionVi: sha256Lf(editorial.cautionVi),
    detailVi: sha256Lf(editorial.detailVi),
    relationNoticeVi: sha256Lf(editorial.relationNoticeVi),
    attributionVi: sha256Lf(editorial.attributionVi),
    sourceDisclosureVi: sha256Lf(editorial.sourceDisclosureVi),
  };
  return {
    editorial,
    fieldSha256Map,
    paragraphSha256List: editorial.paragraphs.map((p) => sha256Lf(p)),
  };
}

function makeControlEntry(spec, expectedStatus, expectedReasons, hostPresent) {
  const input = {
    name: 'R1',
    day: spec.day,
    month: spec.month,
    year: spec.year,
    hour: spec.hour,
    gender: spec.gender,
  };
  assertCondition(
    (input.gender === 1 || input.gender === -1) && validateChartInput(input).ok === true,
    `Invalid witness input: ${JSON.stringify(input)}`,
  );
  return {
    input,
    branchId: spec.branchId,
    branchName: spec.branchName,
    hostPresent,
    expectedStatus,
    expectedReasons,
  };
}

function buildWave12Candidate(spec, fileCache) {
  const { lines, fileSha } = fileCache.get(spec.filePath);
  const spanSlice = lines.slice(spec.startLine - 1, spec.endLine).join('\n');
  assertCondition(
    spanSlice && spanSlice.includes(spec.clause),
    `Verbatim clause missing at ${spec.filePath}:${spec.startLine}-${spec.endLine}`,
  );
  const lineSha256 = sha256Lf(spanSlice);
  const clauseSha256 = sha256Lf(spec.clause);

  const unitId = `P2:${spec.starId}:${spec.palace}:1`;
  const starVn = STAR_NAME_VI[spec.starId];
  const palVn = PALACE_NAME_VI[spec.palace];
  const schoolMeta = SCHOOL_PROFILES[spec.sourceId];
  assertCondition(Boolean(schoolMeta), `Missing school profile for sourceId=${spec.sourceId}`);

  const relationBase = `Lời luận chỉ áp dụng khi ${starVn} nằm ngay tại cung ${palVn}; sao chiếu hay hội về không tính là tọa thủ. Ý nghĩa chung của ${starVn} xem ở mục kiến thức chung về sao.`;
  const relationNoticeVi = spec.relationExtra ? `${relationBase} ${spec.relationExtra}` : relationBase;

  const editorialRaw = {
    paragraphs: spec.paragraphs,
    conditionVi: `${starVn} tọa thủ tại cung ${palVn}. ${spec.conditionExtra}`,
    exclusionVi: spec.exclusionVi,
    cautionVi: spec.cautionVi,
    detailVi: `Giữ nguyên các điều kiện phụ thuộc và thuật ngữ cổ văn của nguồn đối với ${starVn} tại cung ${palVn}; không tự suy diễn ngoài văn bản.`,
    relationNoticeVi,
    attributionVi: spec.attributionVi,
    sourceDisclosureVi: `Diễn giải trung thực câu nguồn về ${starVn} tại cung ${palVn}, bảo toàn sắc thái gốc và ghi nhận đầy đủ các nhánh chưa xác định.`,
  };
  const { editorial, fieldSha256Map, paragraphSha256List } = buildEditorialWithHashes(editorialRaw);

  const items = [{ op: 'star_present', target: spec.palace, starId: spec.starId }];
  if (spec.cohostStars) {
    items.push({ op: 'supgrp_cohost', target: spec.palace, stars: spec.cohostStars, hostStarId: spec.starId });
  }
  items.push({ op: 'unresolved', key: spec.unresolvedKey, reason: spec.unresolvedKey });

  const p2Unit = {
    unitId,
    starId: spec.starId,
    palace: spec.palace,
    encodeStatus: 'PARTIAL_EXTRA_OPERANDS_UNRESOLVED',
    gate: 'PENDING_EXT_DOMAIN_RULINGS_INERT',
    requiredDecisions: [...spec.requiredDecisions].sort(cmpStr),
    predicate: { op: 'and', items },
  };

  const controls = {};
  const expectedStatuses = {};
  if (spec.cohostStars) {
    controls.cohostUnresolved = makeControlEntry(spec.cohostUnresolved, 'UNRESOLVED', [spec.unresolvedKey], true);
    controls.soloNegative = makeControlEntry(spec.soloNegative, 'NO_MATCH', ['COHOST_PAIR_INCOMPLETE'], true);
    controls.negative = makeControlEntry(spec.negative, 'NO_MATCH', [`HOST_ABSENT:${spec.starId}@${spec.palace}`], false);
    expectedStatuses.cohostUnresolved = 'UNRESOLVED';
    expectedStatuses.soloNegative = 'NO_MATCH';
    expectedStatuses.negative = 'NO_MATCH';
  } else {
    controls.hostUnresolved = makeControlEntry(spec.hostUnresolved, 'UNRESOLVED', [spec.unresolvedKey], true);
    controls.negative = makeControlEntry(spec.negative, 'NO_MATCH', [`HOST_ABSENT:${spec.starId}@${spec.palace}`], false);
    expectedStatuses.hostUnresolved = 'UNRESOLVED';
    expectedStatuses.negative = 'NO_MATCH';
  }

  const lineSpanStr = spec.startLine === spec.endLine ? String(spec.startLine) : `${spec.startLine}-${spec.endLine}`;

  return {
    unitId,
    starId: spec.starId,
    palace: spec.palace,
    cell: `${spec.starId}:${spec.palace}`,
    publication: 'WITHHELD',
    registrationStatus: 'NOT_REGISTERED',
    registeredInV3Release: false,
    interpretationAllowed: false,
    anchors: {
      hostStarId: spec.starId,
      functionPalaceId: spec.palace,
      cohostStarIds: spec.cohostStars ? spec.cohostStars.filter((id) => id !== spec.starId) : [],
      cohostMode: spec.cohostStars ? 'PAIRED_COHOST_CLAUSE' : 'NAMED_IN_CONDITION',
    },
    ...(spec.palace === 'phu_mau' ? { odH5PhuMauNoticeRequired: true } : {}),
    ...(spec.palace === 'tu_tuc' ? { odH5TuTucNoticeRequired: true, j2_604NoticeRequired: true } : {}),
    sourceProvenance: {
      sourceKind: 'DERIVED_CLASSICAL_TEXT',
      sourceId: spec.sourceId,
      editionId: schoolMeta.editionId,
      filePath: spec.filePath,
      fileLfSha256: fileSha,
      line: spec.startLine,
      endLine: spec.endLine,
      ...(spec.startLine !== spec.endLine ? { lineSpan: lineSpanStr } : {}),
      lineSha256,
      clause: spec.clause,
      clauseSha256,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    schoolAttribution: {
      profileId: schoolMeta.profileId,
      schoolLabelVi: schoolMeta.schoolLabelVi,
      isolationRule: 'DO_NOT_MIX_WITH_VN_TAM_HOP_DEFAULT_OR_UNADOPTED_EXT_TABLES',
    },
    editorial,
    clausePolarity: {
      overallValence: spec.valence,
      positiveClausesVi: spec.positiveClausesVi,
      adverseClausesVi: spec.adverseClausesVi,
    },
    sentenceMap: editorial.paragraphs.map((vi, idx) => ({
      sentenceIndex: idx + 1,
      vi,
      sourceLocator: `${spec.sourceId}:${path.basename(spec.filePath)}:${lineSpanStr}`,
      sourceClause: spec.clause,
    })),
    fieldSha256Map,
    paragraphSha256List,
    conditionsAndExceptions: {
      p2Unit,
      extraBlockedOperands: [...spec.extraBlocked].sort(cmpStr),
      selfExclusionApplied: true,
      selfExclusionDisclosure: {
        hostStarId: spec.starId,
        cohostStarIds: spec.cohostStars ?? [],
        applicable: true,
        rule: 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH',
        disclosedVi: `Khi xét các sao đi kèm tại cung ${palVn}, không tự tính lặp bản thân sao chủ ${starVn}.`,
      },
    },
    witnesses: {
      engineCastControls: controls,
      expectedStatuses,
      liveAuthorityStatus: 'UNRESOLVED',
    },
    releaseEligibility: {
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
  };
}

export function verifyZeroOverlapWith178AndQuarantines(candidates) {
  const partition = JSON.parse(lf(fs.readFileSync(PARTITION_PATH, 'utf8')));
  const in178 = new Set();
  const barredOrQuarantined = new Set();

  for (const row of partition.cells) {
    if (
      row.category.startsWith('CAT1_')
      || row.category.startsWith('CAT2_')
      || row.category.startsWith('CAT3')
      || row.category.startsWith('CAT5')
    ) {
      in178.add(row.cell);
    } else if (
      row.category === 'CAT7B_KV_POINT2_BARRED_12'
      || row.category === 'CAT7C_RETRACTED_QUARANTINED_5'
      || row.category === 'CAT7D_XIAOER_QUARANTINED_4'
      || row.category === 'CAT7E_FIXED_SEAT_UNREACHABLE_2'
    ) {
      barredOrQuarantined.add(row.cell);
    }
    if (row.starId === 'thien_thuong' && row.palaceId !== 'no_boc') barredOrQuarantined.add(row.cell);
    if (row.starId === 'thien_su' && row.palaceId !== 'tat_ach') barredOrQuarantined.add(row.cell);
  }

  assertCondition(in178.size === 178, `Expected exactly 178 existing pipeline cells, got ${in178.size}`);
  assertCondition(barredOrQuarantined.size === 43, `Expected 43 barred/quarantined/unreachable cells, got ${barredOrQuarantined.size}`);

  const seenCells = new Set();
  const seenUnits = new Set();
  for (const cand of candidates) {
    assertCondition(!seenCells.has(cand.cell), `Duplicate Wave 12 candidate cell: ${cand.cell}`);
    assertCondition(!seenUnits.has(cand.unitId), `Duplicate Wave 12 candidate unitId: ${cand.unitId}`);
    assertCondition(!in178.has(cand.cell), `Overlap with existing 178-cell pipeline forbidden: ${cand.cell}`);
    assertCondition(!barredOrQuarantined.has(cand.cell), `Overlap with barred/quarantined/unreachable cell forbidden: ${cand.cell}`);
    seenCells.add(cand.cell);
    seenUnits.add(cand.unitId);
  }

  return {
    existingPipelineCount: in178.size,
    barredOrQuarantinedCount: barredOrQuarantined.size,
    netNewWave12CellCount: seenCells.size,
    cumulativePipelineCellCount: in178.size + seenCells.size,
  };
}

export function buildWave12SupportingBatches({ cachedAuthority = null, chartCache = null } = {}) {
  const fileCache = new Map();
  for (const rel of ALL_SOURCE_FILES) {
    const text = lf(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
    fileCache.set(rel, { text, lines: text.split('\n'), fileSha: sha256Lf(text) });
  }

  const r1aCandidates = R1A_SPECS.map((s) => buildWave12Candidate(s, fileCache));
  const r1bCandidates = R1B_SPECS.map((s) => buildWave12Candidate(s, fileCache));
  const allCandidates = [...r1aCandidates, ...r1bCandidates];

  const overlapProof = verifyZeroOverlapWith178AndQuarantines(allCandidates);
  assertCondition(overlapProof.netNewWave12CellCount === 20, `Expected 20 net-new Wave 12 cells, got ${overlapProof.netNewWave12CellCount}`);

  const r1aReqDecisions = [...new Set(r1aCandidates.flatMap((c) => c.conditionsAndExceptions.p2Unit.requiredDecisions))].sort(cmpStr);
  const r1aReqContracts = [...new Set(r1aReqDecisions.map((d) => d.split('#')[0]))].sort(cmpStr);
  const r1aBase = {
    schema: 'b3.supporting-wave5-release-batch/1',
    batchId: 'batch-r1-qing-qa-palace-clauses',
    campaign: 'supporting-150-expansion-anti3',
    wave: 'supporting-wave12-candidates',
    ownerTrack: 'Track B (sup-candidate-author)',
    tier: 'TIER_2_EXT_BLOCKER_GATED',
    status: 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    requiredContracts: r1aReqContracts,
    requiredDecisionKeys: r1aReqDecisions,
    candidateCount: r1aCandidates.length,
    distinctCellCount: new Set(r1aCandidates.map((c) => c.cell)).size,
    candidates: r1aCandidates,
  };
  const r1aPkg = { ...r1aBase, packageSha256: sha256Lf(canonicalJson(r1aBase)) };

  const r1bReqDecisions = [...new Set(r1bCandidates.flatMap((c) => c.conditionsAndExceptions.p2Unit.requiredDecisions))].sort(cmpStr);
  const r1bReqContracts = [...new Set(r1bReqDecisions.map((d) => d.split('#')[0]))].sort(cmpStr);
  const r1bBase = {
    schema: 'b3.supporting-wave5-release-batch/1',
    batchId: 'batch-r1-w1-j2-palace-and-ring-clauses',
    campaign: 'supporting-150-expansion-anti3',
    wave: 'supporting-wave12-candidates',
    ownerTrack: 'Track B (sup-candidate-author)',
    tier: 'TIER_2_EXT_BLOCKER_GATED',
    status: 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    requiredContracts: r1bReqContracts,
    requiredDecisionKeys: r1bReqDecisions,
    candidateCount: r1bCandidates.length,
    distinctCellCount: new Set(r1bCandidates.map((c) => c.cell)).size,
    candidates: r1bCandidates,
  };
  const r1bPkg = { ...r1bBase, packageSha256: sha256Lf(canonicalJson(r1bBase)) };

  const authority = cachedAuthority ?? loadPublishedDomainAuthority(REPO_ROOT, Date.now());
  assertCondition(V3_DOMAIN_AUTHORITY_V2_BASE === '048371b397227c5c585fb26be3c106e1a71eddd7', 'Unexpected V2 authority base');
  const cache = chartCache ?? createChartCastCache();

  // 1) Preflight R1A + R1B together
  const preflight = preflightSupportingBatches({
    repoRoot: REPO_ROOT,
    authority,
    chartCache: cache,
    inputs: [],
    inlineBatches: [
      { label: 'batch-r1-qing-qa-palace-clauses', document: r1aPkg },
      { label: 'batch-r1-w1-j2-palace-and-ring-clauses', document: r1bPkg },
    ],
  });
  assertCondition(
    preflight.preflightValid === true,
    `R1A+R1B preflight failed: ${JSON.stringify({ errors: preflight.errors, conflicts: preflight.conflicts })}`,
  );
  assertCondition(preflight.errors.length === 0, `R1A+R1B errors: ${JSON.stringify(preflight.errors)}`);
  assertCondition(preflight.conflicts.length === 0, `R1A+R1B conflicts: ${JSON.stringify(preflight.conflicts)}`);
  assertCondition(
    preflight.summary.candidateCount === 20 && preflight.summary.distinctCellCount === 20,
    `Expected 20 candidates / 20 distinct cells, got ${JSON.stringify(preflight.summary)}`,
  );

  // 2) Preflight R1A + R1B combined with Q1..Q4 (all 60 expansion classical cells together)
  const q1Doc = JSON.parse(lf(fs.readFileSync(Q1_BATCH_PATH, 'utf8')));
  const q2Doc = JSON.parse(lf(fs.readFileSync(Q2_BATCH_PATH, 'utf8')));
  const q3Doc = JSON.parse(lf(fs.readFileSync(Q3_BATCH_PATH, 'utf8')));
  const q4Doc = JSON.parse(lf(fs.readFileSync(Q4_BATCH_PATH, 'utf8')));
  const combinedPreflight = preflightSupportingBatches({
    repoRoot: REPO_ROOT,
    authority,
    chartCache: cache,
    inputs: [],
    inlineBatches: [
      { label: 'batch-q1-khong-kiep-j2-cohost', document: q1Doc },
      { label: 'batch-q2-j2-j3-palace-clauses', document: q2Doc },
      { label: 'batch-q3-naj-w1-classical', document: q3Doc },
      { label: 'batch-q4-j1-fawei-w1-fixed', document: q4Doc },
      { label: 'batch-r1-qing-qa-palace-clauses', document: r1aPkg },
      { label: 'batch-r1-w1-j2-palace-and-ring-clauses', document: r1bPkg },
    ],
  });
  assertCondition(
    combinedPreflight.preflightValid === true && combinedPreflight.errors.length === 0 && combinedPreflight.conflicts.length === 0,
    `Combined Q1..Q4 + R1A..R1B preflight failed: ${JSON.stringify({ errors: combinedPreflight.errors, conflicts: combinedPreflight.conflicts })}`,
  );
  assertCondition(
    combinedPreflight.summary.candidateCount === 60 && combinedPreflight.summary.distinctCellCount === 60,
    `Expected 60 combined classical cells across Q1..Q4 + R1A..R1B, got ${JSON.stringify(combinedPreflight.summary)}`,
  );

  // 3) Verify every control evaluates to its exact expectedStatus and reasons under all reachable supporting decisions
  const allTargetActive = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
  for (const cand of allCandidates) {
    for (const [ctrlKey, ctrl] of Object.entries(cand.witnesses.engineCastControls)) {
      const cast = cache.cast(ctrl.input);
      assertCondition(Boolean(cast?.chart?.ok), `Failed to cast control ${cand.unitId}.${ctrlKey}`);
      const ev = evaluateSupportingPendingUnit({
        p2Unit: cand.conditionsAndExceptions.p2Unit,
        chart: cast.chart,
        active: allTargetActive,
      });
      assertCondition(
        ev.status === ctrl.expectedStatus,
        `Control status mismatch on ${cand.unitId}.${ctrlKey}: got ${ev.status}, expected ${ctrl.expectedStatus}`,
      );
      assertCondition(
        JSON.stringify(ev.reasons) === JSON.stringify(ctrl.expectedReasons),
        `Control reasons mismatch on ${cand.unitId}.${ctrlKey}: got ${JSON.stringify(ev.reasons)}, expected ${JSON.stringify(ctrl.expectedReasons)}`,
      );
    }
  }

  return { r1aPkg, r1bPkg, preflight, combinedPreflight, overlapProof };
}

export function buildReadmeMarkdown(r1aPkg, r1bPkg, overlapProof) {
  const rowsA = r1aPkg.candidates
    .map(
      (c, i) =>
        `| ${i + 1} | \`${c.unitId}\` | \`${c.cell}\` | \`${c.sourceProvenance.sourceId}\` | [${path.basename(c.sourceProvenance.filePath)}](../../../../${c.sourceProvenance.filePath}) L${c.sourceProvenance.line}${c.sourceProvenance.endLine !== c.sourceProvenance.line ? `-${c.sourceProvenance.endLine}` : ''} | \`${c.conditionsAndExceptions.p2Unit.requiredDecisions.join(', ')}\` | \`WITHHELD\` |`,
    )
    .join('\n');
  const rowsB = r1bPkg.candidates
    .map(
      (c, i) =>
        `| ${i + 1} | \`${c.unitId}\` | \`${c.cell}\` | \`${c.sourceProvenance.sourceId}\` | [${path.basename(c.sourceProvenance.filePath)}](../../../../${c.sourceProvenance.filePath}) L${c.sourceProvenance.line}${c.sourceProvenance.endLine !== c.sourceProvenance.line ? `-${c.sourceProvenance.endLine}` : ''} | \`${c.conditionsAndExceptions.p2Unit.requiredDecisions.join(', ')}\` | \`WITHHELD\` |`,
    )
    .join('\n');

  return `# Wave 12 Supporting-Star Contextual Candidate Batches (\`R1A\` & \`R1B\`)

> **Governance Lock (\`INERT\` / \`WITHHELD\`):** All 20 candidates across [\`batch-r1-qing-qa-palace-clauses.v1.json\`](batch-r1-qing-qa-palace-clauses.v1.json) and [\`batch-r1-w1-j2-palace-and-ring-clauses.v1.json\`](batch-r1-w1-j2-palace-and-ring-clauses.v1.json) are strictly \`publication: "WITHHELD"\`, \`registrationStatus: "NOT_REGISTERED"\`, \`registeredInV3Release: false\`, \`interpretationAllowed: false\`, \`sourceAuthentication: "UNRESOLVED"\`, and \`rights: "UNRESOLVED"\`. No candidate is registered in \`v3-release.v1.json\` or served on public interpretation routes.

## Pipeline Accounting & Disjointness Proof

- **Baseline classical supporting pipeline:** \`${overlapProof.existingPipelineCount}\` cells (33 released on \`main\` + 105 Anti 2 prepared + 40 Anti 3 \`Q1..Q4\` cells in [\`ownership-and-948-cell-partition.v1.json\`](../supporting-150-expansion-anti3/ownership-and-948-cell-partition.v1.json)).
- **Quarantined / Barred / Mathematically Unreachable cells excluded:** \`${overlapProof.barredOrQuarantinedCount}\` cells (\`OD-SUP-KV-01\` Point 2 12 cells, pediatric \`Xiaoer\` 4 cells, P0 retracted 5 cells, and fixed-seat unreachable \`thien_thuong\` / \`thien_su\` non-\`no_boc\` / non-\`tat_ach\` 22 cells), plus strict compliance with \`OD-SRC-TB-01\` (zero Tân Biên / external PDF text) and Wave 13/14 classical homonym guardrails (\`GR-01\`..\`GR-07\`).
- **Wave 12 net-new classical cells produced:** \`${overlapProof.netNewWave12CellCount}\` distinct net-new cells (\`0\` overlap with the 178 existing cells; lifts classical supporting pipeline from \`178\` to \`${overlapProof.cumulativePipelineCellCount} / 948\`).
- **Batch Digests:**
  - [\`batch-r1-qing-qa-palace-clauses.v1.json\`](batch-r1-qing-qa-palace-clauses.v1.json) (\`10\` cells / \`10\` units): \`packageSha256 = ${r1aPkg.packageSha256}\`
  - [\`batch-r1-w1-j2-palace-and-ring-clauses.v1.json\`](batch-r1-w1-j2-palace-and-ring-clauses.v1.json) (\`10\` cells / \`10\` units): \`packageSha256 = ${r1bPkg.packageSha256}\`

## Batch R1A — \`batch-r1-qing-qa-palace-clauses.v1.json\` (10 Net-New Cells)

| # | Unit ID | Cell | Source ID | Primary Classical Locator | Required Decisions | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${rowsA}

## Batch R1B — \`batch-r1-w1-j2-palace-and-ring-clauses.v1.json\` (10 Net-New Cells)

| # | Unit ID | Cell | Source ID | Primary Classical Locator | Required Decisions | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${rowsB}

## Deterministic Build & Verification

\`\`\`bash
node docs/engineering/release-preparation/supporting-wave12-candidates/build-and-verify.mjs --write
node docs/engineering/release-preparation/supporting-wave12-candidates/build-and-verify.mjs --check
node --test backend/test/supportingWave12Candidates.test.mjs
node scripts/check-doc-links.mjs
\`\`\`
`;
}

function serializeJson(obj) {
  return lf(`${JSON.stringify(obj, null, 2)}\n`);
}

function main() {
  const args = new Set(process.argv.slice(2));
  const doWrite = args.has('--write');
  const doCheck = args.has('--check');
  if (!doWrite && !doCheck) {
    console.error('Usage: node build-and-verify.mjs [--write | --check]');
    process.exit(2);
  }

  const { r1aPkg, r1bPkg, overlapProof } = buildWave12SupportingBatches();
  const r1aText = serializeJson(r1aPkg);
  const r1bText = serializeJson(r1bPkg);
  const readmeText = lf(buildReadmeMarkdown(r1aPkg, r1bPkg, overlapProof));

  if (doWrite) {
    fs.mkdirSync(CANDIDATES_DIR, { recursive: true });
    fs.writeFileSync(R1A_BATCH_PATH, r1aText, 'utf8');
    fs.writeFileSync(R1B_BATCH_PATH, r1bText, 'utf8');
    fs.writeFileSync(README_PATH, readmeText, 'utf8');
    const selfText = lf(fs.readFileSync(__filename, 'utf8'));
    fs.writeFileSync(__filename, selfText, 'utf8');
    const testPath = path.join(REPO_ROOT, 'backend/test/supportingWave12Candidates.test.mjs');
    if (fs.existsSync(testPath)) {
      fs.writeFileSync(testPath, lf(fs.readFileSync(testPath, 'utf8')), 'utf8');
    }
    console.log(`WROTE ${path.relative(REPO_ROOT, R1A_BATCH_PATH)} (10 cells, sha=${r1aPkg.packageSha256})`);
    console.log(`WROTE ${path.relative(REPO_ROOT, R1B_BATCH_PATH)} (10 cells, sha=${r1bPkg.packageSha256})`);
    console.log(`WROTE ${path.relative(REPO_ROOT, README_PATH)}`);
  }

  if (doCheck) {
    for (const [p, expected] of [
      [R1A_BATCH_PATH, r1aText],
      [R1B_BATCH_PATH, r1bText],
      [README_PATH, readmeText],
    ]) {
      const raw = fs.readFileSync(p);
      assertCondition(!raw.includes(0x0d), `CRLF found in ${p}`);
      assertCondition(raw.toString('utf8') === expected, `Deterministic mismatch in ${path.relative(REPO_ROOT, p)}`);
    }
    const selfRaw = fs.readFileSync(__filename);
    assertCondition(!selfRaw.includes(0x0d), `CRLF found in ${__filename}`);
    console.log(
      `PASS Wave 12 supporting candidates check: 20/20 net-new cells (178 -> 198 / 948), preflightValid=true, 0 errors, 0 conflicts `
      + `(r1aSha=${r1aPkg.packageSha256.slice(0, 12)}, r1bSha=${r1bPkg.packageSha256.slice(0, 12)})`,
    );
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
