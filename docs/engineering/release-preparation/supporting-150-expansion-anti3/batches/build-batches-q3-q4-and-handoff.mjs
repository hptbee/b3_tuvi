#!/usr/bin/env node
/**
 * Deterministic generator & verifier for Anti 3 PR 3 deliverables:
 *   1. Batch Q3 (10 cells / 10 units): Ming NAJ W1 classical palace & ring clauses (160 -> 170 / 948)
 *   2. Batch Q4 (8 cells / 8 units): TOAN_THU_J1 Wen Da / Fa Wei Lun, WS1/WS2 & W1 fixed-seat/pair clauses (170 -> 178 / 948)
 *   3. Owner Decision Efficiency Optimizer (`owner-decision-efficiency-150.v1.json`)
 *   4. Batch Q3/Q4 READMEs + Incremental Anti 1 & Anti 2 Handoffs (`HANDOFF_ANTI_1_AND_ANTI_2_150.md`)
 *
 * Strictly INERT: publication="WITHHELD", registeredInV3Release=false, interpretationAllowed=false,
 * sourceAuthentication="UNRESOLVED", rights="UNRESOLVED". All witnesses use numeric gender (1 | -1).
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../../../../../backend/src/engine/chartInput.js';
import { DK } from '../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { canonicalJson } from '../../../../../backend/src/knowledge/stars/starContent.js';
import { J2_604_NOTICE, SECTION_SCOPE_NOTICES } from '../../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { V3_DOMAIN_AUTHORITY_V2_BASE, loadPublishedDomainAuthority } from '../../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { createChartCastCache, preflightSupportingBatches } from '../../../../../scripts/release/preflight-supporting-batches.mjs';
import { Q1_BATCH_PATH, Q2_BATCH_PATH } from './build-batches-q1-q2.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../../..');
export const EXPANSION_DIR = path.resolve(__dirname, '..');
export const Q3_DIR = path.join(__dirname, 'batch-q3-naj-w1-classical');
export const Q4_DIR = path.join(__dirname, 'batch-q4-j1-fawei-w1-fixed');
export const Q3_BATCH_PATH = path.join(Q3_DIR, 'batch.v1.json');
export const Q4_BATCH_PATH = path.join(Q4_DIR, 'batch.v1.json');
export const Q3_README_PATH = path.join(Q3_DIR, 'README.md');
export const Q4_README_PATH = path.join(Q4_DIR, 'README.md');
export const OPTIMIZER_PATH = path.join(EXPANSION_DIR, 'owner-decision-efficiency-150.v1.json');
export const HANDOFF_PATH = path.join(EXPANSION_DIR, 'HANDOFF_ANTI_1_AND_ANTI_2_150.md');

const W1_JUAN5A_I = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt';
const W1_TONGYUAN_E = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt';
const W1_TONGYUAN_H = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt';
const W1_GUSUI_G = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt';
const W1_SHISI_A = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt';
const W1_JUAN3_F79_C = 'docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt';
const WS1_7913704 = 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt';
const WS2_1963110 = 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt';
const QING_HINH = 'docs/engineering/release-preparation/supporting-five-foundation/evidence/qing-hinh.txt';
const JUAN1_FAWEI = 'docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt';

const ALL_SOURCE_FILES = [
  W1_JUAN5A_I,
  W1_TONGYUAN_E,
  W1_TONGYUAN_H,
  W1_GUSUI_G,
  W1_SHISI_A,
  W1_JUAN3_F79_C,
  WS1_7913704,
  WS2_1963110,
  QING_HINH,
  JUAN1_FAWEI,
];

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

const PALACE_NAME_VI = Object.freeze({
  menh: 'Mệnh',
  phu_mau: 'Phụ Mẫu',
  phu_the: 'Phu Thê',
  tu_tuc: 'Tử Tức',
  thien_di: 'Thiên Di',
  huynh_de: 'Huynh Đệ',
  tat_ach: 'Tật Ách',
  no_boc: 'Nô Bộc',
});

const STAR_NAME_VI = Object.freeze({
  dia_khong: 'Địa Không',
  dia_kiep: 'Địa Kiếp',
  luc_si: 'Lực Sĩ',
  bach_ho: 'Bạch Hổ',
  quan_phu_1ee7: 'Quan Phủ (vòng Bác Sĩ)',
  quan_phu_f9: 'Quan Phủ (vòng Thái Tuế)',
  thien_ma: 'Thiên Mã',
  thien_hinh: 'Thiên Hình',
  thien_hy: 'Thiên Hỷ',
  thien_su: 'Thiên Sứ',
  thien_thuong: 'Thiên Thương',
});

const Q3_SPECS = [
  {
    starId: 'dia_khong', palace: 'phu_mau', sourceId: 'NAJ_W1', filePath: W1_JUAN5A_I, startLine: 14, endLine: 15,
    clause: '父母妻子三宮俱有刼空殺忌則僧之命否則\n10 孤獨貧窮',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    cohostStars: ['dia_khong', 'dia_kiep'],
    extraBlocked: ['MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3', 'TAIL_VERB_OU_YOU'],
    unresolvedKey: 'MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo bản khắc cổ Tử Vi Đẩu Số Toàn Thư (quyển 5 thượng, bản khắc cổ đời Minh), nếu cả ba cung Phụ Mẫu, Phu Thê và Tử Tức đều gặp cặp Kiếp – Không cùng sát tinh và Hóa Kỵ thì cổ thư luận dễ xu hướng xuất gia, bằng không thì vất vả cô độc nghèo túng.'],
    conditionExtra: 'Điều kiện quy mô ba cung Phụ Mẫu – Phu Thê – Tử Tức cùng có Địa Không – Địa Kiếp, sát tinh và Hóa Kỵ theo quyển 5 bản Minh.',
    exclusionVi: 'Chỉ xét nhánh đồng cung Địa Không – Địa Kiếp tại cung Phụ Mẫu làm điều kiện mở đầu; điều kiện liên hoàn ba cung, sát tinh, Hóa Kỵ và lời cảnh báo chung cung Phụ Mẫu được bảo toàn ở trạng thái chưa xác định.',
    cautionVi: 'Đây là diễn đạt truyền thống trong cổ bản đời Minh, mang tính tư liệu văn bản và không đưa ra kết luận về gia đạo hay số phận cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5 thượng).',
    relationExtra: SECTION_SCOPE_NOTICES.phu_mau.text,
    cohostUnresolved: { day: 4, month: 10, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 4, month: 10, year: 1978, hour: 2, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 2, branchName: 'Sửu' },
  },
  {
    starId: 'dia_kiep', palace: 'phu_mau', sourceId: 'NAJ_W1', filePath: W1_JUAN5A_I, startLine: 14, endLine: 15,
    clause: '父母妻子三宮俱有刼空殺忌則僧之命否則\n10 孤獨貧窮',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    cohostStars: ['dia_khong', 'dia_kiep'],
    extraBlocked: ['MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3', 'TAIL_VERB_OU_YOU'],
    unresolvedKey: 'MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo bản khắc cổ Tử Vi Đẩu Số Toàn Thư (quyển 5 thượng, bản khắc cổ đời Minh), nếu cả ba cung Phụ Mẫu, Phu Thê và Tử Tức đều gặp cặp Kiếp – Không cùng sát tinh và Hóa Kỵ thì cổ thư luận dễ xu hướng xuất gia, bằng không thì vất vả cô độc nghèo túng.'],
    conditionExtra: 'Điều kiện quy mô ba cung Phụ Mẫu – Phu Thê – Tử Tức cùng có Địa Không – Địa Kiếp, sát tinh và Hóa Kỵ theo quyển 5 bản Minh.',
    exclusionVi: 'Chỉ xét nhánh đồng cung Địa Không – Địa Kiếp tại cung Phụ Mẫu làm điều kiện mở đầu; điều kiện liên hoàn ba cung, sát tinh, Hóa Kỵ và lời cảnh báo chung cung Phụ Mẫu được bảo toàn ở trạng thái chưa xác định.',
    cautionVi: 'Đây là diễn đạt truyền thống trong cổ bản đời Minh, mang tính tư liệu văn bản và không đưa ra kết luận về gia đạo hay số phận cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5 thượng).',
    relationExtra: SECTION_SCOPE_NOTICES.phu_mau.text,
    cohostUnresolved: { day: 4, month: 10, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 1, branchName: 'Tí' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 2, branchName: 'Sửu' },
  },
  {
    starId: 'dia_khong', palace: 'phu_the', sourceId: 'NAJ_W1', filePath: W1_JUAN5A_I, startLine: 14, endLine: 15,
    clause: '父母妻子三宮俱有刼空殺忌則僧之命否則\n10 孤獨貧窮',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    cohostStars: ['dia_khong', 'dia_kiep'],
    extraBlocked: ['MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3', 'TAIL_VERB_OU_YOU'],
    unresolvedKey: 'MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo bản khắc cổ Tử Vi Đẩu Số Toàn Thư (quyển 5 thượng, bản khắc cổ đời Minh), nếu cả ba cung Phụ Mẫu, Phu Thê và Tử Tức đều gặp cặp Kiếp – Không cùng sát tinh và Hóa Kỵ thì cổ thư luận dễ xu hướng xuất gia, bằng không thì vất vả cô độc nghèo túng.'],
    conditionExtra: 'Điều kiện liên hoàn ba cung Phụ Mẫu – Phu Thê – Tử Tức cùng có cặp Địa Không – Địa Kiếp, sát tinh và Hóa Kỵ.',
    exclusionVi: 'Chỉ xét nhánh đồng cung Địa Không – Địa Kiếp tại cung Phu Thê làm điều kiện mở đầu; điều kiện liên hoàn ba cung, sát tinh và Hóa Kỵ vẫn ở trạng thái chưa xác định.',
    cautionVi: 'Đây là diễn đạt truyền thống trong cổ bản đời Minh, mang tính tư liệu lịch sử và không đưa ra kết luận về hôn nhân cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5 thượng).',
    cohostUnresolved: { day: 9, month: 1, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 9, month: 1, year: 1978, hour: 2, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 11, branchName: 'Tuất' },
  },
  {
    starId: 'dia_kiep', palace: 'phu_the', sourceId: 'NAJ_W1', filePath: W1_JUAN5A_I, startLine: 14, endLine: 15,
    clause: '父母妻子三宮俱有刼空殺忌則僧之命否則\n10 孤獨貧窮',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    cohostStars: ['dia_khong', 'dia_kiep'],
    extraBlocked: ['MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3', 'TAIL_VERB_OU_YOU'],
    unresolvedKey: 'MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo bản khắc cổ Tử Vi Đẩu Số Toàn Thư (quyển 5 thượng, bản khắc cổ đời Minh), nếu cả ba cung Phụ Mẫu, Phu Thê và Tử Tức đều gặp cặp Kiếp – Không cùng sát tinh và Hóa Kỵ thì cổ thư luận dễ xu hướng xuất gia, bằng không thì vất vả cô độc nghèo túng.'],
    conditionExtra: 'Điều kiện liên hoàn ba cung Phụ Mẫu – Phu Thê – Tử Tức cùng có cặp Địa Không – Địa Kiếp, sát tinh và Hóa Kỵ.',
    exclusionVi: 'Chỉ xét nhánh đồng cung Địa Không – Địa Kiếp tại cung Phu Thê làm điều kiện mở đầu; điều kiện liên hoàn ba cung, sát tinh và Hóa Kỵ vẫn ở trạng thái chưa xác định.',
    cautionVi: 'Đây là diễn đạt truyền thống trong cổ bản đời Minh, mang tính tư liệu lịch sử và không đưa ra kết luận về hôn nhân cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5 thượng).',
    cohostUnresolved: { day: 9, month: 1, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 9, month: 3, year: 1978, hour: 2, gender: 1, branchId: 1, branchName: 'Tí' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 11, branchName: 'Tuất' },
  },
  {
    starId: 'dia_khong', palace: 'tu_tuc', sourceId: 'NAJ_W1', filePath: W1_JUAN5A_I, startLine: 14, endLine: 15,
    clause: '父母妻子三宮俱有刼空殺忌則僧之命否則\n10 孤獨貧窮',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    cohostStars: ['dia_khong', 'dia_kiep'],
    extraBlocked: ['MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3', 'TAIL_VERB_OU_YOU'],
    unresolvedKey: 'MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo bản khắc cổ Tử Vi Đẩu Số Toàn Thư (quyển 5 thượng, bản khắc cổ đời Minh), nếu cả ba cung Phụ Mẫu, Phu Thê và Tử Tức đều gặp cặp Kiếp – Không cùng sát tinh và Hóa Kỵ thì cổ thư luận dễ xu hướng xuất gia, bằng không thì vất vả cô độc nghèo túng.'],
    conditionExtra: 'Điều kiện liên hoàn ba cung Phụ Mẫu – Phu Thê – Tử Tức cùng có cặp Địa Không – Địa Kiếp, sát tinh và Hóa Kỵ.',
    exclusionVi: 'Chỉ xét nhánh đồng cung Địa Không – Địa Kiếp tại cung Tử Tức làm điều kiện mở đầu; điều kiện liên hoàn ba cung, sát tinh, Hóa Kỵ và lời cảnh báo chung cung Tử Tức được bảo toàn đầy đủ ở trạng thái chưa xác định.',
    cautionVi: 'Đây là diễn đạt truyền thống trong cổ bản đời Minh, mang tính tư liệu văn bản cổ và không dùng để dự báo về đường con cái của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5 thượng).',
    relationExtra: `${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.text}`,
    cohostUnresolved: { day: 9, month: 2, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 9, month: 2, year: 1978, hour: 2, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 10, branchName: 'Dậu' },
  },
  {
    starId: 'dia_kiep', palace: 'tu_tuc', sourceId: 'NAJ_W1', filePath: W1_JUAN5A_I, startLine: 14, endLine: 15,
    clause: '父母妻子三宮俱有刼空殺忌則僧之命否則\n10 孤獨貧窮',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    cohostStars: ['dia_khong', 'dia_kiep'],
    extraBlocked: ['MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3', 'TAIL_VERB_OU_YOU'],
    unresolvedKey: 'MULTI_PALACE_CONJUNCTION_SHA_JI_AND_D3',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo bản khắc cổ Tử Vi Đẩu Số Toàn Thư (quyển 5 thượng, bản khắc cổ đời Minh), nếu cả ba cung Phụ Mẫu, Phu Thê và Tử Tức đều gặp cặp Kiếp – Không cùng sát tinh và Hóa Kỵ thì cổ thư luận dễ xu hướng xuất gia, bằng không thì vất vả cô độc nghèo túng.'],
    conditionExtra: 'Điều kiện liên hoàn ba cung Phụ Mẫu – Phu Thê – Tử Tức cùng có cặp Địa Không – Địa Kiếp, sát tinh và Hóa Kỵ.',
    exclusionVi: 'Chỉ xét nhánh đồng cung Địa Không – Địa Kiếp tại cung Tử Tức làm điều kiện mở đầu; điều kiện liên hoàn ba cung, sát tinh, Hóa Kỵ và lời cảnh báo chung cung Tử Tức được bảo toàn đầy đủ ở trạng thái chưa xác định.',
    cautionVi: 'Đây là diễn đạt truyền thống trong cổ bản đời Minh, mang tính tư liệu văn bản cổ và không dùng để dự báo về đường con cái của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5 thượng).',
    relationExtra: `${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.text}`,
    cohostUnresolved: { day: 9, month: 2, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 1, month: 1, year: 1978, hour: 10, gender: 1, branchId: 5, branchName: 'Thìn' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 10, branchName: 'Dậu' },
  },
  {
    starId: 'luc_si', palace: 'menh', sourceId: 'NAJ_W1', filePath: W1_TONGYUAN_E, startLine: 133, endLine: 133,
    clause: '擎羊逢力士李廣難封',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_KINH_DUONG_AT_MAOWUYOUZI', 'STEM_JIA_BING_GENG_REN'],
    unresolvedKey: 'COSTAR_KINH_DUONG_AND_NATAL_STEM_SCOPE',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo bản khắc cổ Tử Vi Đẩu Số Toàn Thư (quyển 5, mục Định Phú Quý Bần Tiện, bản khắc cổ đời Minh), câu “Kình Dương phùng Lực Sĩ, Lý Quảng nan phong” nêu rằng Lực Sĩ gặp Kình Dương (như người tuổi Giáp Mệnh Mão, Bính Mệnh Ngọ, Canh Mệnh Dậu, Nhâm Mệnh Tý) thì dẫu lập công cũng khó được phong thưởng hiển đạt; bản chú còn ghi thêm gặp nhiều cát tinh thì ở mức bình thường, gia thêm sát tinh mới chuyển hung.'],
    conditionExtra: 'Câu phú nêu đồng thời Lực Sĩ gặp Kình Dương, phân vị can sinh và cung Mệnh tại Tứ Chính (Mão, Ngọ, Dậu, Tý).',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về điều kiện đồng cung Kình Dương – Lực Sĩ và phân vị Tứ Chính theo can năm sinh.',
    cautionVi: 'Điển tích “Lý Quảng nan phong” là ước lệ văn học cổ về công danh trắc trở, không cấu thành kết luận nghề nghiệp hay địa vị đối với một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 10, gender: -1, branchId: 8, branchName: 'Mùi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    starId: 'bach_ho', palace: 'menh', sourceId: 'NAJ_W1', filePath: W1_GUSUI_G, startLine: 228, endLine: 229,
    clause: '羊鈴合於命宮遇白虎須當\n8 刑戮',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_KINH_DUONG_LINH_TINH_MEETING', 'NATAL_VS_LIU_NIAN_BACH_HO'],
    unresolvedKey: 'COSTAR_YANG_LING_AND_BACH_HO_LAYER_SCOPE',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Cốt Tủy Phú trong bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh), câu “Dương Linh hợp ư Mệnh cung ngộ Bạch Hổ tu đương hình lục” luận rằng khi Kình Dương và Linh Tinh hợp về cung Mệnh lại gặp Bạch Hổ thì sách cổ cảnh báo họa hình tù sát phạt theo quan niệm thời xưa.'],
    conditionExtra: 'Câu phú nêu Kình Dương và Linh Tinh hội hợp tại cung Mệnh cùng gặp Bạch Hổ, cần phân định ranh giới Bạch Hổ bản mệnh hay lưu niên.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về tổ hợp Kình Dương – Linh Tinh hội Mệnh và ranh giới tầng sao Bạch Hổ.',
    cautionVi: '“Hình lục” là thuật ngữ hình phạt thời phong kiến trong bài phú cổ, mang tính tư liệu văn bản lịch sử và không dự báo hình phạt hay tai nạn cá nhân.',
    attributionVi: 'Theo Cốt Tủy Phú trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 22, gender: 1, branchId: 2, branchName: 'Sửu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    starId: 'quan_phu_1ee7', palace: 'thien_di', sourceId: 'NAJ_W1', filePath: W1_GUSUI_G, startLine: 226, endLine: 227,
    clause: '官府加刑殺於遷移離鄉\n6 遭配',
    requiredDecisions: [DK.SUP_ZONE, DK.SUP_SHA],
    extraBlocked: ['QUAN_PHU_STAR_RING_IDENTITY', 'COSTAR_THIEN_HINH_AND_SHA_SET'],
    unresolvedKey: 'QUAN_PHU_IDENTITY_AND_HINH_SAT_SCOPE',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Cốt Tủy Phú trong bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh), câu “Quan Phủ gia Hình Sát ư Thiên Di, ly hương tao phối” luận rằng sao Quan Phủ tại cung Thiên Di gia thêm Thiên Hình và sát tinh thì cổ thư cảnh báo dễ phải lìa quê hương hoặc vướng việc lưu đày theo bối cảnh xã hội xưa.'],
    conditionExtra: 'Câu phú nêu Quan Phủ cùng Thiên Hình và sát tinh tại cung Thiên Di; cần phân định hai sao Quan Phủ đồng âm (vòng Bác Sĩ vs vòng Thái Tuế) và tầng lưu niên.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị phân định vai trò Quan Phủ vòng Bác Sĩ và tổ hợp Thiên Hình – sát tinh đi kèm.',
    cautionVi: '“Ly hương tao phối” là cách nói về án lưu đày thời cổ đại trong Cốt Tủy Phú, mang tính đối chiếu văn bản cổ và không dự báo pháp lý hay di cư cho một cá nhân.',
    attributionVi: 'Theo Cốt Tủy Phú trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, ghi nhận song song cho Quan Phủ vòng Bác Sĩ).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 2, gender: -1, branchId: 6, branchName: 'Tị' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
  {
    starId: 'quan_phu_f9', palace: 'thien_di', sourceId: 'NAJ_W1', filePath: W1_TONGYUAN_H, startLine: 77, endLine: 77,
    clause: '七殺羊刄二官符離鄉遭配',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_THAT_SAT_KINH_DUONG', 'NATAL_AND_ANNUAL_QUAN_PHU_PAIR'],
    unresolvedKey: 'COSTAR_SAT_NHAN_AND_DUAL_QUAN_PHU_SCOPE',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5 lời chú), câu “Thất Sát Dương Nhẫn nhị Quan Phủ ly hương tao phối” giải thích rằng khi Thất Sát, Kình Dương gặp đồng thời Quan Phủ bản mệnh và Quan Phủ lưu niên tại Thiên Di (hoặc vận hạn qua Thiên Di) thì cổ thư luận dễ lìa quê hoặc vướng hình phạt lưu đày.'],
    conditionExtra: 'Lời chú nêu rõ hai tầng Quan Phủ (bản mệnh và lưu niên) cùng Thất Sát – Kình Dương và hành hạn qua cung Thiên Di.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về đồng thời hai tầng Quan Phủ bản mệnh – lưu niên và tổ hợp Thất Sát – Kình Dương.',
    cautionVi: 'Đây là lời chú cổ giải thích câu phú thời phong kiến, mang tính tư liệu lịch sử và không cấu thành kết luận pháp lý hay định cư về một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5 lời chú).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 18, gender: 1, branchId: 10, branchName: 'Dậu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
];

const Q4_SPECS = [
  {
    starId: 'thien_ma', palace: 'menh', sourceId: 'TOAN_THU_J1_WS1', filePath: WS1_7913704, startLine: 12, endLine: 12,
    clause: '希夷先生答曰：诸宫各有制化，如身命临之谓之驿马。喜禄存、紫府、昌曲，守照为吉。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['OD_SUP_THAN_01_Q1B_SHEN_MING', 'COSTAR_LOC_TON_TU_PHU_XUONG_KHUC'],
    unresolvedKey: 'OD_SUP_THAN_01_Q1B_SHEN_MING_AND_COSTARS',
    valence: 'FAVOURABLE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (quyển 1, mục hỏi–đáp về sao Thiên Mã, trích từ bản văn cổ chữ Hán), Hi Di tiên sinh đáp rằng Thiên Mã khi lâm cung Thân hoặc Mệnh gọi là Dịch Mã; gặp Lộc Tồn, Tử Vi – Thiên Phủ, Văn Xương – Văn Khúc thủ hoặc chiếu đều luận là cát lợi, nhưng câu sau cũng nêu rõ các cách kỵ như Hỏa Tinh, Đà La, Không Vong hoặc đất Tuyệt Tử.'],
    conditionExtra: 'Câu nguồn ghép chung hai cung Thân – Mệnh (“Thân Mệnh lâm chi”) và liệt kê nhiều tổ hợp cát hung đi kèm.',
    exclusionVi: 'Chỉ xét điểm vào Thiên Mã tại cung Mệnh; phạm vi ghép “Thân Mệnh” và điều kiện tổ hợp Lộc Tồn, Tử Phủ, Xương Khúc hay sát tinh đi kèm giữ trạng thái chưa xác định.',
    cautionVi: 'Đây là trích đoạn hỏi–đáp cổ thư về sao Thiên Mã, mang tính đối chiếu văn bản cổ truyền và không dùng để kết luận sự dịch chuyển hay cát hung của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 1, phần hỏi–đáp sao Thiên Mã (bản văn cổ chữ Hán).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 12, branchName: 'Hợi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    starId: 'thien_hinh', palace: 'phu_mau', sourceId: 'TOAN_THU_QING_QA', filePath: QING_HINH, startLine: 3, endLine: 3,
    clause: '父母兄弟不得全，',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['OD_SUP_THAN_01_KIN_CLAUSE_SCOPE', 'PALACE_PAIR_PARENTS_SIBLINGS_SPLIT'],
    unresolvedKey: 'OD_SUP_THAN_01_KIN_CLAUSE_SCOPE',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Thiên Hình), câu phụ dưới mục Thiên Hình thủ Mệnh – Thân chép rằng “Phụ mẫu huynh đệ bất đắc toàn”, mang hàm ý duyên phận hoặc sự sum họp với cha mẹ anh em có khuyết thiếu theo lối nói cổ thư.'],
    conditionExtra: 'Vế câu nằm trong mạch Thiên Hình thủ Mệnh – Thân và nhắc gộp hai lục thân Phụ Mẫu – Huynh Đệ nên chưa chốt thành điều kiện độc lập tại cung Phụ Mẫu.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị tách vế lục thân từ đoạn Thiên Hình thủ Mệnh – Thân; lời cảnh báo chung của cung Phụ Mẫu được hiển thị đầy đủ kèm theo.',
    cautionVi: 'Đây là lời sách cổ phản ánh cách diễn đạt truyền thống về lục thân, không dùng làm dự đoán hay kết luận về gia đình và thân nhân của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Thiên Hình.',
    relationExtra: SECTION_SCOPE_NOTICES.phu_mau.text,
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 12, gender: 1, branchId: 8, branchName: 'Mùi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 2, branchName: 'Sửu' },
  },
  {
    starId: 'thien_hinh', palace: 'huynh_de', sourceId: 'TOAN_THU_QING_QA', filePath: QING_HINH, startLine: 3, endLine: 3,
    clause: '父母兄弟不得全，',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['OD_SUP_THAN_01_KIN_CLAUSE_SCOPE', 'PALACE_PAIR_PARENTS_SIBLINGS_SPLIT'],
    unresolvedKey: 'OD_SUP_THAN_01_KIN_CLAUSE_SCOPE',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Thiên Hình), câu phụ dưới mục Thiên Hình thủ Mệnh – Thân chép rằng “Phụ mẫu huynh đệ bất đắc toàn”, mang hàm ý tình cảm hoặc sự sum họp với cha mẹ và anh em có khuyết thiếu theo lối nói cổ thư.'],
    conditionExtra: 'Vế câu nằm trong mạch Thiên Hình thủ Mệnh – Thân và nhắc gộp hai lục thân Phụ Mẫu – Huynh Đệ nên chưa chốt thành điều kiện độc lập tại cung Huynh Đệ.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị tách vế lục thân từ đoạn Thiên Hình thủ Mệnh – Thân và phân định phạm vi cung Huynh Đệ.',
    cautionVi: 'Đây là lời sách cổ phản ánh cách diễn đạt truyền thống về anh em, không dùng làm dự đoán hay kết luận về gia đình của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Thiên Hình.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 8, gender: 1, branchId: 8, branchName: 'Mùi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
  },
  {
    starId: 'thien_hinh', palace: 'tu_tuc', sourceId: 'TOAN_THU_J1_FAWEI', filePath: JUAN1_FAWEI, startLine: 16, endLine: 16,
    clause: '刑殺守子宮，子難奉老。',
    requiredDecisions: [DK.SUP_ZONE, DK.SUP_SHA],
    extraBlocked: ['COSTAR_SAT_TINH_AND_CONJUNCTION_HINH_SAT'],
    unresolvedKey: 'COSTAR_HINH_SAT_AT_TU_TUC_SCOPE',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Phát Vi Luận trong Tử Vi Đẩu Số Toàn Thư (quyển 1), câu “Hình Sát thủ Tử cung, tử nan phụng lão” luận rằng khi Thiên Hình đi cùng sát tinh (hoặc cặp Hình – Sát) thủ cung Tử Tức thì sách cổ ví sự phụng dưỡng lúc về già khó trọn vẹn theo quan niệm gia đình truyền thống.'],
    conditionExtra: 'Cụm “Hình Sát” đòi hỏi xác định đồng cung giữa Thiên Hình và các sát tinh đi kèm tại cung Tử Tức.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về điều kiện đồng cung sát tinh với Thiên Hình tại cung Tử Tức; lời cảnh báo chung cung Tử Tức được hiển thị đầy đủ kèm theo.',
    cautionVi: 'Đây là cách nói ước lệ về đạo hiếu phụng dưỡng trong Phát Vi Luận thời cổ, mang tính tư liệu văn bản và không dùng để dự đoán đường con cái của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 1, mục Phát Vi Luận.',
    relationExtra: `${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.text}`,
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 4, gender: 1, branchId: 8, branchName: 'Mùi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 10, branchName: 'Dậu' },
  },
  {
    starId: 'thien_hy', palace: 'phu_the', sourceId: 'NAJ_W1', filePath: W1_JUAN3_F79_C, startLine: 8, endLine: 9,
    clause: '1 對宮天喜不差移\u3000年少婚姻喜事奇\u3000老人必主[喪/喜]其[妻?]\n2 三十年前為吉曜\u3000五十年後不相宜',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['W1_FOLIO_UNCERTAIN_VARIANT_TEXT', 'OPPOSITE_HONG_HY_AGE_THRESHOLD_30_50'],
    unresolvedKey: 'W1_FOLIO_TEXT_VARIANT_AND_AGE_SCOPE',
    valence: 'MIXED',
    paragraphs: ['Theo bản khắc cổ Tử Vi Đẩu Số Toàn Thư (quyển 3, bản khắc cổ đời Minh, tờ thứ 79 còn chữ mờ), hai câu thơ nêu trường hợp Hồng Loan đối cung Thiên Hỷ (trong bối cảnh hôn nhân) thì tuổi trẻ chủ tin vui hỷ sự, trước ba mươi tuổi được xem là cát diệu, còn sau năm mươi tuổi sách ghi không hợp, hai chữ cuối dòng thứ nhất bị mờ đọc phân vân giữa tang hoặc hỷ và chữ thê.'],
    conditionExtra: 'Bản khắc có chỗ chữ mờ chưa đọc dứt khoát ở cuối dòng đầu, gắn với thế Hồng Loan đối chiếu Thiên Hỷ và mốc tuổi ba mươi / năm mươi trong vận hạn.',
    exclusionVi: 'Giữ trạng thái chưa xác định do cần giám định các chữ bị mờ trên bản khắc gỗ quyển 3 và quy ước mốc tuổi đối cung.',
    cautionVi: 'Đây là tư liệu văn bản cổ đang được đánh dấu chữ mờ để đối chiếu khảo chứng, không dùng để kết luận hôn nhân hay tuổi tác cho một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 3, tờ thứ 79, có ghi chú chữ mờ).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 12, gender: 1, branchId: 5, branchName: 'Thìn' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 11, branchName: 'Tuất' },
  },
  {
    starId: 'quan_phu_f9', palace: 'menh', sourceId: 'NAJ_W1', filePath: W1_GUSUI_G, startLine: 27, endLine: 28,
    clause: '4 官符太歲公冶有縲絏之憂\n5 〔身命宮二星坐守及二限又遇官符等殺依此断〕',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_THAI_TUE_AND_SHEN_MING_SCOPE'],
    unresolvedKey: 'COSTAR_THAI_TUE_AND_SHEN_MING_SCOPE',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Cốt Tủy Phú kèm lời chú trong bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh), câu “Quan Phủ Thái Tuế, Công Dã hữu luy tiết chi ưu” cùng lời chú bên dưới nêu rằng khi hai sao Quan Phủ và Thái Tuế cùng tọa thủ ở cung Thân hoặc Mệnh (hay đại tiểu hạn lại gặp) thì sách cổ ví với nỗi lo dây trói tù tội như điển tích Công Dã Tràng.'],
    conditionExtra: 'Câu nguồn đòi hỏi đồng thời cặp Quan Phủ – Thái Tuế tại Thân hoặc Mệnh và xét thêm vận hạn.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về điều kiện đồng cung Quan Phủ – Thái Tuế và phạm vi ghép Thân – Mệnh.',
    cautionVi: 'Điển tích “Công Dã hữu luy tiết chi ưu” là lối dẫn văn học thời xưa trong Cốt Tủy Phú, không cấu thành kết luận pháp lý hay tù ngục cho bất kỳ cá nhân nào.',
    attributionVi: 'Theo Cốt Tủy Phú kèm lời chú trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 6, gender: 1, branchId: 10, branchName: 'Dậu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    starId: 'thien_su', palace: 'tat_ach', sourceId: 'NAJ_W1', filePath: W1_SHISI_A, startLine: 149, endLine: 149,
    clause: '疾厄擎羊冲耗使　折傷肢躰不和平',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: ['COSTAR_HAO_AND_XUNG_BOUNDARY'],
    unresolvedKey: 'FIXED_SEAT_XUNG_HAO_SU_CLAUSE',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Thập Tứ Tinh (thi ca) trong bản khắc cổ Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh), câu “Tật Ách Kình Dương xung Hao Sứ, chiết thương chi thể bất hòa bình” luận rằng tại cung Tật Ách (nơi Thiên Sứ luôn cố định) nếu có Kình Dương và sao Hao xung chiếu cùng Thiên Sứ thì sách cổ cảnh báo dễ bị va chạm tổn thương tay chân, thân thể kém yên ổn.'],
    conditionExtra: 'Thiên Sứ luôn cố định ở cung Tật Ách (0/518.400 ngoại lệ); vế thơ còn gắn với Kình Dương tại Tật Ách và khái niệm “xung Hao Sứ”.',
    exclusionVi: 'Bắt buộc có Kình Dương tại cung Tật Ách mới đi qua cổng đầu tiên; khi vắng Kình Dương tại Tật Ách thì không khớp điều kiện câu thơ, còn nghĩa “xung Hao” vẫn giữ trạng thái chưa xác định.',
    cautionVi: 'Đây là diễn đạt thi ca cổ truyền về chứng trạng thân thể khi gặp sát tinh, không phải chẩn đoán y khoa hay nhận định chấn thương đối với một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, phần thi ca Tật Ách).',
    gateStarPresent: 'kinh_duong',
    hostWithKinhUnresolved: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 8, branchName: 'Mùi' },
    negativeNoKinh: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
  {
    starId: 'thien_thuong', palace: 'no_boc', sourceId: 'TOAN_THU_WS2', filePath: WS2_1963110, startLine: 37, endLine: 37,
    clause: '天伤安在奴仆宫',
    requiredDecisions: [DK.SUP_ZONE, DK.SUP_SISHA],
    extraBlocked: ['FIXED_SEAT_CLAMP_AND_SHEN_SUI_JIA'],
    unresolvedKey: 'FIXED_SEAT_CLAMP_AND_SHEN_SUI_JIA',
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (quyển 1 bản văn cổ chữ Hán, mục phép an Thiên Thương – Thiên Sứ), sách xác định phép an cố định “Thiên Thương an tại Nô Bộc cung, Thiên Sứ an tại Tật Ách cung”, đồng thời nêu trường hợp Thân và tuế hạn bị kẹp giữa Thương – Sứ lại gia thêm ác diệu (tứ sát) thì luận là thế bất lợi.'],
    conditionExtra: 'Thiên Thương luôn cố định tại cung Nô Bộc (0/518.400 ngoại lệ); vế luận gắn với hội tứ sát tại Nô Bộc và thế giáp kẹp Thân/hạn giữa Thương – Sứ.',
    exclusionVi: 'Cần có điều kiện tứ sát tại Nô Bộc ở bước kiểm tra đầu vào; khi cung Nô Bộc không có tứ sát đi kèm thì không khớp nhánh điều kiện, còn thế giáp kẹp Thân và tuế hạn giữ trạng thái chưa xác định.',
    cautionVi: 'Đây là đoạn giải thích quy tắc an sao và thế kẹp Thương – Sứ trong sách cổ, mang tính tư liệu văn bản và không đưa ra dự đoán vận hạn cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 1, bản văn cổ chữ Hán, mục an Thiên Thương – Thiên Sứ).',
    gateSisha: true,
    hostWithSishaUnresolved: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 6, branchName: 'Tị' },
    negativeNoSisha: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 5, branchName: 'Thìn' },
  },
];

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
  const input = { name: 'Q', day: spec.day, month: spec.month, year: spec.year, hour: spec.hour, gender: spec.gender };
  assertCondition(validateChartInput(input).ok === true, `Invalid witness input: ${JSON.stringify(input)}`);
  return {
    input,
    branchId: spec.branchId,
    branchName: spec.branchName,
    hostPresent,
    expectedStatus,
    expectedReasons,
  };
}

function buildClassicalCandidate(spec, fileCache) {
  const { lines, fileSha } = fileCache.get(spec.filePath);
  const spanSlice = lines.slice(spec.startLine - 1, spec.endLine).join('\n');
  assertCondition(spanSlice.includes(spec.clause), `Clause missing at ${spec.filePath}:${spec.startLine}-${spec.endLine}`);
  const lineSha256 = sha256Lf(spanSlice);
  const clauseSha256 = sha256Lf(spec.clause);

  const unitId = `P2:${spec.starId}:${spec.palace}:1`;
  const starVn = STAR_NAME_VI[spec.starId];
  const palVn = PALACE_NAME_VI[spec.palace];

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
  if (spec.gateStarPresent) {
    items.push({ op: 'star_present', target: spec.palace, starId: spec.gateStarPresent });
  }
  if (spec.gateSisha) {
    items.push({ op: 'supset_sisha', target: spec.palace, hostStarId: spec.starId, mode: 'condition' });
  }
  items.push({ op: 'unresolved', key: spec.unresolvedKey, reason: spec.unresolvedKey });

  const p2Unit = {
    unitId,
    starId: spec.starId,
    palace: spec.palace,
    encodeStatus: 'PARTIAL_EXTRA_OPERANDS_UNRESOLVED',
    gate: 'PENDING_EXT_DOMAIN_RULINGS_INERT',
    requiredDecisions: [...spec.requiredDecisions].sort(),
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
  } else if (spec.gateStarPresent) {
    controls.hostWithKinhUnresolved = makeControlEntry(spec.hostWithKinhUnresolved, 'UNRESOLVED', [spec.unresolvedKey], true);
    controls.negativeNoKinh = makeControlEntry(spec.negativeNoKinh, 'NO_MATCH', [`HOST_ABSENT:${spec.gateStarPresent}@${spec.palace}`], true);
    expectedStatuses.hostWithKinhUnresolved = 'UNRESOLVED';
    expectedStatuses.negativeNoKinh = 'NO_MATCH';
  } else if (spec.gateSisha) {
    controls.hostWithSishaUnresolved = makeControlEntry(spec.hostWithSishaUnresolved, 'UNRESOLVED', [spec.unresolvedKey], true);
    controls.negativeNoSisha = makeControlEntry(spec.negativeNoSisha, 'NO_MATCH', ['SUPSET_CONDITION_ABSENT'], true);
    expectedStatuses.hostWithSishaUnresolved = 'UNRESOLVED';
    expectedStatuses.negativeNoSisha = 'NO_MATCH';
  } else {
    controls.hostUnresolved = makeControlEntry(spec.hostUnresolved, 'UNRESOLVED', [spec.unresolvedKey], true);
    controls.negative = makeControlEntry(spec.negative, 'NO_MATCH', [`HOST_ABSENT:${spec.starId}@${spec.palace}`], false);
    expectedStatuses.hostUnresolved = 'UNRESOLVED';
    expectedStatuses.negative = 'NO_MATCH';
  }

  return {
    unitId,
    starId: spec.starId,
    palace: spec.palace,
    cell: `${spec.starId}:${spec.palace}`,
    publication: 'WITHHELD',
    registrationStatus: 'NOT_REGISTERED',
    registeredInV3Release: false,
    interpretationAllowed: false,
    ...(spec.cohostStars ? {
      anchors: {
        hostStarId: spec.starId,
        functionPalaceId: spec.palace,
        cohostStarIds: spec.cohostStars.filter((id) => id !== spec.starId),
        cohostMode: 'PAIRED_KONG_JIE_COHOST_CLAUSE',
      },
    } : {}),
    ...(spec.palace === 'phu_mau' ? { odH5PhuMauNoticeRequired: true } : {}),
    ...(spec.palace === 'tu_tuc' ? { odH5TuTucNoticeRequired: true, j2_604NoticeRequired: true } : {}),
    sourceProvenance: {
      sourceKind: 'DERIVED_CLASSICAL_TEXT',
      sourceId: spec.sourceId,
      filePath: spec.filePath,
      fileLfSha256: fileSha,
      line: spec.startLine,
      endLine: spec.endLine,
      lineSha256,
      clause: spec.clause,
      clauseSha256,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    editorial,
    fieldSha256Map,
    paragraphSha256List,
    conditionsAndExceptions: {
      p2Unit,
      extraBlockedOperands: [...spec.extraBlocked].sort(),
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

function buildOptimizerPackage({ q1Pkg, q2Pkg, q3Pkg, q4Pkg }) {
  const base = {
    schema: 'b3.owner-decision-efficiency-150/1',
    campaign: 'supporting-150-expansion-anti3',
    status: 'INERT_PLANNING_GUIDE_NO_ADOPTION',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    originMainBaseline: {
      supportingReleasedCells: 33,
      supportingReleasedUnits: 34,
      supportingWithheldUnits: 1,
      activeSupportingDecisionKeys: [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO],
      activeAuthorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
    },
    targetThreshold: 150,
    totalClassicalPipelineCells: 178,
    reserveMarginAbove150: 28,
    rankingMethod: 'CUMULATIVE_NET_NEW_CELLS_PER_OWNER_ACTION',
    stages: [
      {
        stageOrder: 1,
        decisionBundle: 'MDC-SUPBR/1 (`S1`: SUP-BR)',
        pendingPackagePath: 'docs/planning/adoption/pending/MDC-SUPBR/README.md',
        waveQueueBucket: 'WAVE_7_2_SUPBR_CLEAN_J2 (+ dual-gated SUPBR units)',
        netNewCellsUnlocked: 8,
        cumulativeProjectedCells: 41,
        cumulativeDeltaFromBaseline: 8,
        immediateEditorialEligible: true,
        notes: 'First wave beyond Wave 7.6 (33/948); uses existing supbr-j2-wave3 v1 profile.',
      },
      {
        stageOrder: 2,
        decisionBundle: 'NAJ W1 Plate Sign-off (`HW-02`, `HW-06`: `thien_ma:phu_the`, `van_khuc:phuc_duc`)',
        pendingPackagePath: 'docs/planning/adoption/pending/OWNER_DECISION_MASTER_INDEX.md',
        waveQueueBucket: 'WAVE_7_5_NON_J2_LOCATOR_GATED',
        netNewCellsUnlocked: 2,
        cumulativeProjectedCells: 43,
        cumulativeDeltaFromBaseline: 10,
        immediateEditorialEligible: false,
        notes: 'Requires woodblock plate sign-off alongside MDC-SUP* authority.',
      },
      {
        stageOrder: 3,
        decisionBundle: 'MDC-SUPSET/1 (`S1-S3`: SUP-JI, SUP-SISHA, SUP-SHA)',
        pendingPackagePath: 'docs/planning/adoption/pending/MDC-SUPSET/README.md',
        waveQueueBucket: 'WAVE_7_3_SUPSET_CLEAN_J2 (+ Tier 2 Batch F-J/P1/P3)',
        netNewCellsUnlocked: 14,
        cumulativeProjectedCells: 57,
        cumulativeDeltaFromBaseline: 24,
        immediateEditorialEligible: true,
        notes: 'Root prerequisite MDC-SUPCTX/1#SUP-ZONE is already active at 048371b3; mandatory host & cohost self-exclusion preserved.',
      },
      {
        stageOrder: 4,
        decisionBundle: 'MDC-SUPGRP/1 (`S1`: SUP-GRP CO_HOST_ONLY)',
        pendingPackagePath: 'docs/planning/adoption/pending/MDC-SUPGRP/README.md',
        waveQueueBucket: 'WAVE_7_4_SUPGRP_CLEAN_J1_J2 (+ Batch K/L)',
        netNewCellsUnlocked: 6,
        cumulativeProjectedCells: 63,
        cumulativeDeltaFromBaseline: 30,
        immediateEditorialEligible: true,
        notes: 'Completes the 4 Tier-1 clean/locator supporting contracts (all 30 net-new Tier-1 cells across 31 cohorts); excludes OD-SUP-KV-01 Point 2 & DZ1485.',
      },
      {
        stageOrder: 5,
        decisionBundle: 'Wave 5/8 Extended Blockers Bundle (`SUP-EXT-BLOCKERS`: `OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`, `OD-P3-COSTARS`)',
        pendingPackagePath: 'docs/planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/README.md',
        waveQueueBucket: 'Tier 2 OR-partial (5) + Extended-blocker-gated Anti 2 prepared (59) + Q1b (2)',
        netNewCellsUnlocked: 64,
        cumulativeProjectedCells: 127,
        cumulativeDeltaFromBaseline: 94,
        immediateEditorialEligible: false,
        notes: 'Reconciles 5 non-J2 brightness stars, tail verbs (you/feng/hao_ji), J3 compound palaces, Batch P1-P3 & Batch O Q1b.',
      },
      {
        stageOrder: 6,
        decisionBundle: 'MDC-D7/1 (`S1`: D7-LN1) + `DAU-QUAN-NATAL-VS-ANNUAL` Boundary Ruling',
        pendingPackagePath: 'docs/planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json',
        waveQueueBucket: 'CAT3E_ANTI2_TIER3_TEMPORAL_D7_11 (batch-p4-dau-quan-j2-temporal)',
        netNewCellsUnlocked: 11,
        cumulativeProjectedCells: 138,
        cumulativeDeltaFromBaseline: 105,
        immediateEditorialEligible: false,
        notes: 'Unblocks all 11 remaining prepared Anti 2 non-Menh Dau Quan cells (138/948); preserves canonical natal default formula.',
      },
      {
        stageOrder: 7,
        decisionBundle: 'Anti 3 Batch Q1 Ruling (`COSTAR_MAJOR_AND_TAIL_SCOPE`: Dia Khong / Dia Kiep J2 Co-Host Clauses)',
        pendingPackagePath: 'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q1-khong-kiep-j2-cohost/README.md',
        waveQueueBucket: 'CAT5A_ANTI3_BATCH_Q1_12',
        netNewCellsUnlocked: 12,
        cumulativeProjectedCells: 150,
        cumulativeDeltaFromBaseline: 117,
        immediateEditorialEligible: false,
        notes: 'Single 12-cell classical family crossing 138 -> 150 / 948 (reaches the exact 150-cell strategic threshold).',
        batchSha256: q1Pkg.packageSha256,
      },
      {
        stageOrder: 8,
        decisionBundle: 'Anti 3 Batch Q2 Rulings (`J2` / `J3` Co-Star, `Tài Trạch`, Brightness & Temporal Boundaries)',
        pendingPackagePath: 'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q2-j2-j3-palace-clauses/README.md',
        waveQueueBucket: 'CAT5B_ANTI3_BATCH_Q2_10',
        netNewCellsUnlocked: 10,
        cumulativeProjectedCells: 160,
        cumulativeDeltaFromBaseline: 127,
        immediateEditorialEligible: false,
        notes: 'Lifts pipeline 150 -> 160 / 948 (+10 reserve above 150).',
        batchSha256: q2Pkg.packageSha256,
      },
      {
        stageOrder: 9,
        decisionBundle: 'Anti 3 Batch Q3 Ming `NAJ W1` Rulings (`Juan 5a`, `Tong Yuan`, `Gu Sui Fu`)',
        pendingPackagePath: 'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q3-naj-w1-classical/README.md',
        waveQueueBucket: 'CAT5C_ANTI3_BATCH_Q3_10',
        netNewCellsUnlocked: 10,
        cumulativeProjectedCells: 170,
        cumulativeDeltaFromBaseline: 137,
        immediateEditorialEligible: false,
        notes: 'Lifts pipeline 160 -> 170 / 948 (+20 reserve above 150).',
        batchSha256: q3Pkg.packageSha256,
      },
      {
        stageOrder: 10,
        decisionBundle: 'Anti 3 Batch Q4 `J1` / `WS1` / `WS2` / `W1` & Fixed-Seat Rulings',
        pendingPackagePath: 'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q4-j1-fawei-w1-fixed/README.md',
        waveQueueBucket: 'CAT5D_ANTI3_BATCH_Q4_8',
        netNewCellsUnlocked: 8,
        cumulativeProjectedCells: 178,
        cumulativeDeltaFromBaseline: 145,
        immediateEditorialEligible: false,
        notes: 'Completes the 178-cell classical pipeline (+28 reserve above 150); includes classical WS1 Replace for thien_ma:menh and fixed-seat thien_su:tat_ach / thien_thuong:no_boc.',
        batchSha256: q4Pkg.packageSha256,
      },
    ],
    oneClickConsolidationNote: 'Owner Wave 5 7-contract package (OD-WAVE5-ALL-01) activates stages 1-4 (MDC-SUPBR/1, MDC-SUPGRP/1, MDC-SUPSET/1, MDC-D7/1) alongside MDC-SUPCTX/1 S4; stages 5-10 require extended classical rulings before editorial review and release under b3-release-policy/3.',
  };
  return { ...base, packageSha256: sha256Lf(canonicalJson(base)) };
}

function buildQ3Readme(q3Pkg) {
  const lines = [
    '# Batch Q3 — Ming `NAJ W1` Classical Palace & Ring Clauses (`10` Cells)',
    '',
    '- **Owner / Stream:** Anti 3 (`supporting-150-expansion-anti3`)',
    '- **Stage / Publication Lock:** `INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`)',
    '- **Package File:** [`batch.v1.json`](./batch.v1.json)',
    `- **Package \`packageSha256\`:** \`${q3Pkg.packageSha256}\``,
    '- **Schema / Tier:** `b3.supporting-wave5-release-batch/1` / `TIER_2_EXT_BLOCKER_GATED`',
    '- **Units / Distinct Cells:** `10` units / `10` net-new classical cells (`160 -> 170 / 948` candidate pipeline)',
    '- **Required Decision Keys:** `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPGRP/1#SUP-GRP`, `MDC-SUPSET/1#SUP-SHA`, plus external multi-palace/ring/costar rulings',
    '',
    '## Classical Units & Source Anchors (`NAJ W1` Transcriptions)',
    '',
    'All 10 units anchor to Ming `NAJ W1` transcriptions ([w1_juan5a_I.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt), [w1_tongyuan_E.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt), [w1_gusui_G.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt), [w1_tongyuan_H.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt)) and supply `26` canonical numeric (`gender: 1 | -1`) witness controls (`6` co-host cells x `3` + `4` host-only cells x `2`):',
    '',
    '| Unit ID | Star | Palace | Source Locator | Mandatory Notices / Special Gate | Unresolved Control (`D/M/Y/H/G`) | Negative Control(s) |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  ];

  for (const spec of Q3_SPECS) {
    const unitId = `P2:${spec.starId}:${spec.palace}:1`;
    const loc = `${path.basename(spec.filePath)}:L${spec.startLine}${spec.endLine > spec.startLine ? `-${spec.endLine}` : ''}`;
    const notice = spec.palace === 'phu_mau'
      ? '`OD-H5` `phu_mau` + `supgrp_cohost`'
      : spec.palace === 'tu_tuc'
        ? '`OD-H5` `tu_tuc` + `J2:604` + `supgrp_cohost`'
        : spec.cohostStars
          ? '`supgrp_cohost`'
          : `\`${spec.unresolvedKey}\``;
    const unres = spec.cohostUnresolved ?? spec.hostUnresolved;
    const unresText = `\`${unres.day}/${unres.month}/${unres.year}/${unres.hour}/${unres.gender}\` (\`${unres.branchName}\`)`;
    const negText = spec.soloNegative
      ? `\`${spec.soloNegative.day}/${spec.soloNegative.month}/${spec.soloNegative.year}/${spec.soloNegative.hour}/${spec.soloNegative.gender}\` (\`soloNegative\`), \`${spec.negative.day}/${spec.negative.month}/${spec.negative.year}/${spec.negative.hour}/${spec.negative.gender}\` (\`negative\`)`
      : `\`${spec.negative.day}/${spec.negative.month}/${spec.negative.year}/${spec.negative.hour}/${spec.negative.gender}\` (\`${spec.negative.branchName}\`)`;
    lines.push(`| \`${unitId}\` | \`${spec.starId}\` | \`${spec.palace}\` | \`${loc}\` | ${notice} | ${unresText} | ${negText} |`);
  }

  lines.push(
    '',
    '## Related Artifacts & Verification',
    '',
    '- Generator & preflight runner: [build-batches-q3-q4-and-handoff.mjs](../build-batches-q3-q4-and-handoff.mjs)',
    '- Parent partition & handoffs: [948-cell partition](../../ownership-and-948-cell-partition.v1.json), [Campaign Overview](../../README.md), and [Anti 1 & Anti 2 Handoff](../../HANDOFF_ANTI_1_AND_ANTI_2_150.md)',
    '- Verification test suite: [anti3Supporting150BatchesQ3Q4AndHandoff.test.mjs](../../../../../../backend/test/anti3Supporting150BatchesQ3Q4AndHandoff.test.mjs)',
    '',
  );
  return lines.join('\n');
}

function buildQ4Readme(q4Pkg) {
  const lines = [
    '# Batch Q4 — `TOAN_THU_J1`, `WS1`/`WS2`, `QING_QA` & `W1` Fixed-Seat Clauses (`8` Cells)',
    '',
    '- **Owner / Stream:** Anti 3 (`supporting-150-expansion-anti3`)',
    '- **Stage / Publication Lock:** `INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`)',
    '- **Package File:** [`batch.v1.json`](./batch.v1.json)',
    `- **Package \`packageSha256\`:** \`${q4Pkg.packageSha256}\``,
    '- **Schema / Tier:** `b3.supporting-wave5-release-batch/1` / `TIER_2_EXT_BLOCKER_GATED`',
    '- **Units / Distinct Cells:** `8` units / `8` net-new classical cells (`170 -> 178 / 948` candidate pipeline, `+28` reserve above `150`)',
    '- **Required Decision Keys:** `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-SHA`, `MDC-SUPSET/1#SUP-SISHA`, plus `OD-SUP-THAN-01#Q1b` & external fixed-seat/folio rulings',
    '',
    '## Classical Units & Source Anchors',
    '',
    'Anchors exclusively to classical Chinese excerpts ([ws1-7913704.txt](../../../../../knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt), [ws2-1963110.txt](../../../../../knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt), [qing-hinh.txt](../../../supporting-five-foundation/evidence/qing-hinh.txt), [juan1-fawei-excerpt.txt](../../../../../knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt), [w1_juan3_f79_C.txt](../../../../../knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt), [w1_gusui_G.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt), [w1_shisi_A.txt](../../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt)), carrying `16` canonical numeric (`gender: 1 | -1`) witness controls (with genuine secondary-operand `NO_MATCH` negatives on fixed-seat `thien_su:tat_ach` and `thien_thuong:no_boc`):',
    '',
    '| Unit ID | Star | Palace | Source Locator | Mandatory Notices / Special Gate | Unresolved Control (`D/M/Y/H/G`) | Negative Control (`NO_MATCH`) |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  ];

  for (const spec of Q4_SPECS) {
    const unitId = `P2:${spec.starId}:${spec.palace}:1`;
    const loc = `${path.basename(spec.filePath)}:L${spec.startLine}${spec.endLine > spec.startLine ? `-${spec.endLine}` : ''}`;
    const notice = spec.palace === 'phu_mau'
      ? '`OD-H5` `phu_mau` + `OD-SUP-THAN-01` scope'
      : spec.palace === 'tu_tuc'
        ? '`OD-H5` `tu_tuc` + `J2:604` + `HINH_SAT`'
        : spec.gateStarPresent
          ? 'Fixed seat; gated on `kinh_duong@tat_ach`'
          : spec.gateSisha
            ? 'Fixed seat; gated on `supset_sisha@no_boc`'
            : `\`${spec.unresolvedKey}\``;
    const unres = spec.hostUnresolved ?? spec.hostWithKinhUnresolved ?? spec.hostWithSishaUnresolved;
    const neg = spec.negative ?? spec.negativeNoKinh ?? spec.negativeNoSisha;
    const unresText = `\`${unres.day}/${unres.month}/${unres.year}/${unres.hour}/${unres.gender}\` (\`${unres.branchName}\`)`;
    const negText = `\`${neg.day}/${neg.month}/${neg.year}/${neg.hour}/${neg.gender}\` (\`${neg.branchName}\`)`;
    lines.push(`| \`${unitId}\` | \`${spec.starId}\` | \`${spec.palace}\` | \`${loc}\` | ${notice} | ${unresText} | ${negText} |`);
  }

  lines.push(
    '',
    '## Related Artifacts & Verification',
    '',
    '- Generator & preflight runner: [build-batches-q3-q4-and-handoff.mjs](../build-batches-q3-q4-and-handoff.mjs)',
    '- Parent partition & handoffs: [948-cell partition](../../ownership-and-948-cell-partition.v1.json), [Campaign Overview](../../README.md), and [Anti 1 & Anti 2 Handoff](../../HANDOFF_ANTI_1_AND_ANTI_2_150.md)',
    '- Verification test suite: [anti3Supporting150BatchesQ3Q4AndHandoff.test.mjs](../../../../../../backend/test/anti3Supporting150BatchesQ3Q4AndHandoff.test.mjs)',
    '',
  );
  return lines.join('\n');
}

function buildHandoffMarkdown({ q1Pkg, q2Pkg, q3Pkg, q4Pkg, optimizerPkg }) {
  return [
    '# Anti 3 Supporting-Star Expansion 150 — Handoff to Anti 1 & Anti 2',
    '',
    '> Follows the mandatory 5-item handoff specification in [`THREE_ANTI_KNOWLEDGE_ACTIVATION.md`](../../../planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md#required-handoff-record).',
    '> **Strict State Lock:** `INERT_HANDOFF_NO_REGISTRATION_NO_REVIEW_NO_RELEASE` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`). This handoff transfers verified code, witnesses, and candidate batches only; it never adopts a domain decision, authenticates a source, clears rights, or publishes any reading.',
    '',
    '---',
    '',
    '## 1. Source Anti, Target Anti & Verified Commit Lineage',
    '',
    '- **Source Anti:** Anti 3 (Advanced Interpretation Engineering Orchestrator — `supporting-150-expansion-anti3` campaign)',
    '- **Target Antis:** Anti 1 (Canonical registration, independent `carbon-high-editorial` review, `AUTHORITY_V2` integration, publication & QA) and Anti 2 (Supporting research & prepared cohort remediation)',
    '- **Baseline Before Anti 3 PRs:** `fc960136891bd1896ab1a1cf575be568fc0c3a7c` (Anti 1 Wave 7.6 PR `#872`: `33 / 948` distinct supporting cells `RELEASED` across `34` released units + `1` withheld `P2:loc_ton:dien_trach:1`)',
    '- **Merged PRs Delivered by Anti 3:**',
    '  - **PR #873 (`b8ca318241d3dbb05cd713fdfb2baf901cd8257e`):** 948-cell disjoint ownership partition + `110`-unit (`419`-control) canonical numeric (`gender: 1 | -1`) witness & `J2:655` non-mutating conflict remediation + `17,280 x 30` (`518,400`) geometric impossibility proofs.',
    '  - **PR #874 (`844a9f9d332f9f2eff4c8d9ea75186b6b2346d02`):** Batches Q1 (`12` cells, `138 -> 150 / 948`) & Q2 (`10` cells, `150 -> 160 / 948`), `22` cells / `57` numeric witnesses.',
    '  - **PR 3 (this branch `anti3/supporting-150-batches-q3-q4-handoff` atop `844a9f9d332f9f2eff4c8d9ea75186b6b2346d02`):** Batches Q3 (`10` `NAJ_W1` cells) & Q4 (`8` `J1`/`WS1`/`WS2`/`W1`/fixed-seat cells) (`160 -> 178 / 948`), Owner Decision Efficiency Optimizer, and this handoff.',
    '',
    '---',
    '',
    '## 2. Scope, Owned Files, Designated Integration Writer & Completed Work',
    '',
    '- **Single-Writer Serialization Respected:** Anti 3 modified **zero** single-writer files (`v3-release.v1.json`, `v3Inputs.js`, `v3Content.js`, `v3Policy.js`, `v3Runtime.js`, `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, `adoptionPins*.json`, or frozen Wave 5–9 manifests). Canonical integration stays exclusively with **Anti 1**; supporting research/cohort ownership for the `105` net-new prepared cells stays with **Anti 2**.',
    '- **Delivered Owned Artifacts:**',
    '  - [Overview README](./README.md) & [948-Cell Partition Ledger](./ownership-and-948-cell-partition.v1.json) (`33` Anti 1 released + `105` net-new Anti 2 prepared + `40` Anti 3 Batches Q1–Q4 = `178` pipeline cells; `770` barred/quarantined/no-source = `948` total, `0` duplicates)',
    '  - [110-Unit Canonical Witness & J2:655 Remediation](./remaining-110-canonical-witnesses-and-remediation.v1.json) (`419/419` canonical `gender: 1 | -1` controls; `27` status flips across `20` units + `3` branch shifts resolved via real `ENGINE_CAST` charts; `J2:655` non-mutating conflict patch reduces `2 -> 0` conflicts)',
    `  - [Batch Q1 README](./batches/batch-q1-khong-kiep-j2-cohost/README.md) (\`12\` cells, \`36\` controls, \`packageSha256=${q1Pkg.packageSha256}\`)`,
    `  - [Batch Q2 README](./batches/batch-q2-j2-j3-palace-clauses/README.md) (\`10\` cells, \`21\` controls, \`packageSha256=${q2Pkg.packageSha256}\`)`,
    `  - [Batch Q3 README](./batches/batch-q3-naj-w1-classical/README.md) (\`10\` cells, \`26\` controls, \`packageSha256=${q3Pkg.packageSha256}\`)`,
    `  - [Batch Q4 README](./batches/batch-q4-j1-fawei-w1-fixed/README.md) (\`8\` cells, \`16\` controls, \`packageSha256=${q4Pkg.packageSha256}\`)`,
    `  - [Owner Decision Efficiency Optimizer](./owner-decision-efficiency-150.v1.json) (\`packageSha256=${optimizerPkg.packageSha256}\`)`,
    '  - Compatibility verified with private supporting bridge ([supportingBridge README](../../../../backend/private/supportingBridge/README.md)): all `40` Q1–Q4 candidates emit standard `b3.supporting-wave5-release-batch/1` `p2Unit` / `predicate` ASTs evaluated fail-closed by `evaluateSupportingPendingUnit` without mutating bridge internals.',
    '',
    '---',
    '',
    '## 3. Evidence, Digests, Tests & Witness Coverage',
    '',
    '- **Preflight & Evaluation Validation (`Q1 + Q2 + Q3 + Q4`):** Combined run of `preflightSupportingBatches` across all 4 Anti 3 batches confirms `40` units / `40` distinct cells, `preflightValid: true`, `validationErrorCount: 0`, `conflictCount: 0`, `promotionAuthorized: false`, `publication: "WITHHELD"`.',
    '- **Witness Coverage (`99 / 99` Q1–Q4 controls + `419 / 419` remediated Anti 2 controls = `518` total verified numeric controls):** Every control carries `gender: 1 | -1`, passes `validateChartInput` (`ok: true`), and matches real `ENGINE_CAST` evaluation without any premature `MATCH`. Fixed-seat `thien_su:tat_ach` (`negativeNoKinh`) and `thien_thuong:no_boc` (`negativeNoSisha`) enforce genuine secondary-operand `NO_MATCH` exits.',
    '- **Test Suites & Link Integrity:** `anti3Supporting150PartitionAndWitnesses.test.mjs`, `anti3Supporting150BatchesQ1Q2.test.mjs`, `anti3Supporting150BatchesQ3Q4AndHandoff.test.mjs`, and `node scripts/check-doc-links.mjs` all pass cleanly on the isolated branch.',
    '- **Unrun Checks / Explicit Exclusions:** Docker image builds (`NOT_RUN — Docker DEFERRED`), frontend full suite / browser E2E (no UI edits in Anti 3 scope), canonical V3 registration (`WITHHELD`), and editorial review (`carbon-high-editorial` stays Anti 1-owned post-Owner-adoption).',
    '',
    '---',
    '',
    '## 4. Remaining Blockers, Source/Rights Limitations & Owner Decisions Required',
    '',
    '- **Source Authentication & Rights:** Every unit in Batches Q1–Q4 and the `105`-cell Anti 2 pool preserves `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"`. Zero Tân Biên (`OD-SRC-TB-01`) or Class D copyrighted excerpts are prepared; `thien_ma:menh` in Q4 anchors strictly to classical Chinese `WS1` (`ws1-7913704.txt:L12`).',
    '- **Prioritized Owner Decisions (`owner-decision-efficiency-150.v1.json`):**',
    '  1. Adopt `MDC-SUPBR/1` (`S1`) + `NAJ W1` plate sign-off (`HW-02`, `HW-06`) -> unlocks `33 -> 41 -> 43 / 948` (paired with [OWNER_DECISION_MASTER_INDEX.md](../../../planning/adoption/pending/OWNER_DECISION_MASTER_INDEX.md) & [OWNER_WAVE5_DECISION_PACKAGE.md](../../../planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md)).',
    '  2. Adopt `MDC-SUPSET/1` (`S1–S3`) + `MDC-SUPGRP/1` (`S1`) -> unlocks `43 -> 57 -> 63 / 948` (`+30` Tier-1 clean/locator cells total).',
    '  3. Adjudicate [WAVE8-SUPPORTING-BLOCKERS](../../../planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/README.md) (`OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`, `OD-P3-COSTARS`, `MDC-D7/1` `Dau Quan`) -> unlocks remaining `75` Anti 2 prepared cells (`63 -> 127 -> 138 / 948`).',
    '  4. Adjudicate Batch Q1–Q4 extended classical scopes (`COSTAR_MAJOR_AND_TAIL_SCOPE`, `J3` `Tài Trạch`, `W1` folio `f79` mờ chữ, `Quan Phủ` ring identity, fixed-seat Thương/Sứ) -> unlocks `+40` Anti 3 cells (`138 -> 150 -> 160 -> 170 -> 178 / 948`).',
    '',
    '---',
    '',
    '## 5. Next Implementation Tasks & Acceptance Criteria',
    '',
    '- **Downstream Owner — Anti 2 (Prepared Batch Refresh, Optional Non-Breaking Consume):** Consume the non-mutating replacement witnesses (`419/419`) in [remaining-110-canonical-witnesses-and-remediation.v1.json](./remaining-110-canonical-witnesses-and-remediation.v1.json) and `J2:655` self-exclusion patches (`P2:ta_phu:tai_bach:1`, `P2:huu_bat:tai_bach:1`) when refreshing legacy Wave 5 `"nam"`/`"nu"` witnesses to numeric `1 | -1` alongside [supporting-wave8-handoff](../supporting-wave8-handoff/README.md).',
    '- **Downstream Owner — Anti 1 (Post-Owner-Adoption Release Pipeline):** Once the Owner adopts each decision stage above (`AUTHORITY_V2` pin merge), run `preflightSupportingBatches`, execute independent `carbon-high-editorial` reviews under `b3-release-policy/3`, register approved units in `v3-release.v1.json` (verifying mandatory `OD-H5` & `J2:604` notices), and verify end-to-end `/api/released-interpretations/v3` serving on real `ENGINE_CAST` charts toward `>= 150 / 948`.',
    '',
  ].join('\n');
}

export function buildQ3Q4AndHandoff({ cachedAuthority = null, chartCache = null } = {}) {
  const fileCache = new Map();
  for (const rel of ALL_SOURCE_FILES) {
    const text = lf(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
    fileCache.set(rel, { text, lines: text.split('\n'), fileSha: sha256Lf(text) });
  }

  const q3Candidates = Q3_SPECS.map((s) => buildClassicalCandidate(s, fileCache));
  const q4Candidates = Q4_SPECS.map((s) => buildClassicalCandidate(s, fileCache));

  const q3Base = {
    schema: 'b3.supporting-wave5-release-batch/1',
    batchId: 'batch-q3-naj-w1-classical',
    campaign: 'supporting-150-expansion-anti3',
    ownerAnti: 'Anti 3',
    tier: 'TIER_2_EXT_BLOCKER_GATED',
    status: 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    requiredContracts: ['MDC-SUPCTX/1', 'MDC-SUPGRP/1', 'MDC-SUPSET/1'],
    requiredDecisionKeys: [DK.SUP_GRP, DK.SUP_SHA, DK.SUP_ZONE],
    candidateCount: q3Candidates.length,
    distinctCellCount: new Set(q3Candidates.map((c) => c.cell)).size,
    candidates: q3Candidates,
  };
  const q3Pkg = { ...q3Base, packageSha256: sha256Lf(canonicalJson(q3Base)) };

  const q4Base = {
    schema: 'b3.supporting-wave5-release-batch/1',
    batchId: 'batch-q4-j1-fawei-w1-fixed',
    campaign: 'supporting-150-expansion-anti3',
    ownerAnti: 'Anti 3',
    tier: 'TIER_2_EXT_BLOCKER_GATED',
    status: 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    requiredContracts: ['MDC-SUPCTX/1', 'MDC-SUPSET/1'],
    requiredDecisionKeys: [DK.SUP_SHA, DK.SUP_SISHA, DK.SUP_ZONE],
    candidateCount: q4Candidates.length,
    distinctCellCount: new Set(q4Candidates.map((c) => c.cell)).size,
    candidates: q4Candidates,
  };
  const q4Pkg = { ...q4Base, packageSha256: sha256Lf(canonicalJson(q4Base)) };

  const q1Pkg = JSON.parse(fs.readFileSync(Q1_BATCH_PATH, 'utf8'));
  const q2Pkg = JSON.parse(fs.readFileSync(Q2_BATCH_PATH, 'utf8'));
  const optimizerPkg = buildOptimizerPackage({ q1Pkg, q2Pkg, q3Pkg, q4Pkg });

  // Live combined preflight validation across ALL 4 Anti 3 batches (Q1..Q4 = 40 cells)
  const authority = cachedAuthority ?? loadPublishedDomainAuthority(REPO_ROOT, Date.now());
  assertCondition(V3_DOMAIN_AUTHORITY_V2_BASE === '048371b397227c5c585fb26be3c106e1a71eddd7', 'Unexpected V2 base');
  const cache = chartCache ?? createChartCastCache();
  const preflight = preflightSupportingBatches({
    repoRoot: REPO_ROOT,
    authority,
    chartCache: cache,
    inputs: [],
    inlineBatches: [
      { label: 'batch-q1-khong-kiep-j2-cohost', document: q1Pkg },
      { label: 'batch-q2-j2-j3-palace-clauses', document: q2Pkg },
      { label: 'batch-q3-naj-w1-classical', document: q3Pkg },
      { label: 'batch-q4-j1-fawei-w1-fixed', document: q4Pkg },
    ],
  });
  assertCondition(preflight.preflightValid === true, `Q1..Q4 preflight failed: ${JSON.stringify({ errors: preflight.errors, conflicts: preflight.conflicts })}`);
  assertCondition(preflight.errors.length === 0, `Q1..Q4 errors: ${JSON.stringify(preflight.errors)}`);
  assertCondition(preflight.conflicts.length === 0, `Q1..Q4 conflicts: ${JSON.stringify(preflight.conflicts)}`);
  assertCondition(preflight.summary.candidateCount === 40 && preflight.summary.distinctCellCount === 40, 'Expected 40 units / 40 cells across Q1..Q4');

  const q3Readme = buildQ3Readme(q3Pkg);
  const q4Readme = buildQ4Readme(q4Pkg);
  const handoffMd = buildHandoffMarkdown({ q1Pkg, q2Pkg, q3Pkg, q4Pkg, optimizerPkg });

  return { q3Pkg, q4Pkg, optimizerPkg, q3Readme, q4Readme, handoffMd, preflight };
}

function serializeJson(obj) {
  return `${JSON.stringify(obj, null, 2)}\n`;
}

function main() {
  const args = new Set(process.argv.slice(2));
  const doWrite = args.has('--write');
  const doCheck = args.has('--check');
  if (!doWrite && !doCheck) {
    console.error('Usage: node build-batches-q3-q4-and-handoff.mjs [--write | --check]');
    process.exit(2);
  }

  const { q3Pkg, q4Pkg, optimizerPkg, q3Readme, q4Readme, handoffMd } = buildQ3Q4AndHandoff();
  const outputs = [
    [Q3_BATCH_PATH, serializeJson(q3Pkg)],
    [Q4_BATCH_PATH, serializeJson(q4Pkg)],
    [Q3_README_PATH, q3Readme],
    [Q4_README_PATH, q4Readme],
    [OPTIMIZER_PATH, serializeJson(optimizerPkg)],
    [HANDOFF_PATH, handoffMd],
  ];

  if (doWrite) {
    fs.mkdirSync(Q3_DIR, { recursive: true });
    fs.mkdirSync(Q4_DIR, { recursive: true });
    for (const [p, content] of outputs) {
      fs.writeFileSync(p, content, 'utf8');
    }
    console.log(`WROTE batch-q3 (10 cells, sha=${q3Pkg.packageSha256})`);
    console.log(`WROTE batch-q4 (8 cells, sha=${q4Pkg.packageSha256})`);
    console.log(`WROTE optimizer (sha=${optimizerPkg.packageSha256}) & handoff`);
  }
  if (doCheck) {
    for (const [p, expected] of outputs) {
      const raw = fs.readFileSync(p);
      assertCondition(!raw.includes(0x0d), `CRLF found in ${p}`);
      assertCondition(raw.toString('utf8') === expected, `Deterministic mismatch in ${path.relative(REPO_ROOT, p)}`);
    }
    console.log(`PASS Q1..Q4 check: 40/40 cells preflightValid=true, 0 errors, 0 conflicts (q3Sha=${q3Pkg.packageSha256.slice(0, 12)}, q4Sha=${q4Pkg.packageSha256.slice(0, 12)}, optSha=${optimizerPkg.packageSha256.slice(0, 12)})`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
