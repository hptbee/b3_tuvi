#!/usr/bin/env node
/**
 * Deterministic generator & verifier for Anti 3 Classical Candidate Batches Q1 & Q2 (PR 2):
 *   - Batch Q1 (12 cells / 12 units): TOAN_THU_J2 Co-Star Palace Clauses (Dia Khong & Dia Kiep x 6 palaces)
 *   - Batch Q2 (10 cells / 10 units): TOAN_THU_J2, TOAN_THU_J3 & TOAN_THU_QING_QA Palace & Co-Star Clauses
 *
 * Total net-new cells added in PR 2: 22 distinct classical cells (lifting pipeline 138 -> 160 / 948).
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../../..');
export const Q1_DIR = path.join(__dirname, 'batch-q1-khong-kiep-j2-cohost');
export const Q2_DIR = path.join(__dirname, 'batch-q2-j2-j3-palace-clauses');
export const Q1_BATCH_PATH = path.join(Q1_DIR, 'batch.v1.json');
export const Q2_BATCH_PATH = path.join(Q2_DIR, 'batch.v1.json');
export const Q1_README_PATH = path.join(Q1_DIR, 'README.md');
export const Q2_README_PATH = path.join(Q2_DIR, 'README.md');

const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const J3_REL = 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt';
const QA_AM_REL = 'docs/knowledge/research/knowledge-first-batch-10/qa-am-excerpt.txt';

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

const PALACE_NAME_VI = Object.freeze({
  huynh_de: 'Huynh Đệ',
  tat_ach: 'Tật Ách',
  thien_di: 'Thiên Di',
  no_boc: 'Nô Bộc',
  quan_loc: 'Quan Lộc',
  dien_trach: 'Điền Trạch',
  tu_tuc: 'Tử Tức',
  phuc_duc: 'Phúc Đức',
  phu_mau: 'Phụ Mẫu',
});

const STAR_NAME_VI = Object.freeze({
  dia_khong: 'Địa Không',
  dia_kiep: 'Địa Kiếp',
  hoa_tinh: 'Hỏa Tinh',
  linh_tinh: 'Linh Tinh',
  thien_khoi: 'Thiên Khôi',
  thien_viet: 'Thiên Việt',
  dai_hao: 'Đại Hao',
  kiep_sat: 'Kiếp Sát',
  huu_bat: 'Hữu Bật',
  thai_tue: 'Thái Tuế',
  bach_ho: 'Bạch Hổ',
});

const Q1_SPECS = [
  {
    starId: 'dia_khong', palace: 'huynh_de', line: 554,
    clause: '加羊陀火鈴空劫克害有則欠和。',
    cohostMajorNote: 'Tử Vi, Thiên Phủ, Thiên Tướng hoặc Phá Quân tại cung Huynh Đệ',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Huynh Đệ), khi chính tinh tại cung này gia thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh và cặp Địa Không – Địa Kiếp thì sách cổ luận chủ về hình khắc hoặc có anh em nhưng tình cảm kém hòa hợp.',
    cohostUnresolved: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 9, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    starId: 'dia_kiep', palace: 'huynh_de', line: 554,
    clause: '加羊陀火鈴空劫克害有則欠和。',
    cohostMajorNote: 'Tử Vi, Thiên Phủ, Thiên Tướng hoặc Phá Quân tại cung Huynh Đệ',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Huynh Đệ), khi chính tinh tại cung này gia thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh và cặp Địa Không – Địa Kiếp thì sách cổ luận chủ về hình khắc hoặc có anh em nhưng tình cảm kém hòa hợp.',
    cohostUnresolved: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 9, month: 2, year: 1978, hour: 2, gender: 1, branchId: 1, branchName: 'Tí' },
    negative: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 11, branchName: 'Tuất' },
  },
  {
    starId: 'dia_khong', palace: 'tat_ach', line: 665,
    clause: '加空劫主疢疾心氣疾。',
    cohostMajorNote: 'Tử Vi, Thiên Phủ, Thiên Tướng hoặc Phá Quân tại cung Tật Ách',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tật Ách), câu về Tử Vi và chư tinh mở đầu cung Tật Ách chép rằng khi gia thêm cặp Địa Không – Địa Kiếp thì sách cổ nêu dấu hiệu bất lợi về chứng nóng sốt và tâm khí theo quan niệm truyền thống.',
    cohostUnresolved: { day: 9, month: 4, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 9, month: 4, year: 1978, hour: 2, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 8, branchName: 'Mùi' },
  },
  {
    starId: 'dia_kiep', palace: 'tat_ach', line: 665,
    clause: '加空劫主疢疾心氣疾。',
    cohostMajorNote: 'Tử Vi, Thiên Phủ, Thiên Tướng hoặc Phá Quân tại cung Tật Ách',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tật Ách), câu về Tử Vi và chư tinh mở đầu cung Tật Ách chép rằng khi gia thêm cặp Địa Không – Địa Kiếp thì sách cổ nêu dấu hiệu bất lợi về chứng nóng sốt và tâm khí theo quan niệm truyền thống.',
    cohostUnresolved: { day: 9, month: 4, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 1, month: 1, year: 1978, hour: 8, gender: 1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 8, branchName: 'Mùi' },
  },
  {
    starId: 'dia_khong', palace: 'thien_di', line: 688,
    clause: '加羊陀火鈴空劫在外不安靜。',
    cohostMajorNote: 'Tử Vi, Thiên Phủ, Thiên Tướng hoặc Phá Quân tại cung Thiên Di',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Thiên Di), khi các chính tinh tại cung này gia thêm lục sát gồm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh và cặp Địa Không – Địa Kiếp thì sách cổ luận ở ngoài kém phần yên tĩnh.',
    cohostUnresolved: { day: 9, month: 5, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 9, month: 5, year: 1978, hour: 2, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
  {
    starId: 'dia_kiep', palace: 'thien_di', line: 688,
    clause: '加羊陀火鈴空劫在外不安靜。',
    cohostMajorNote: 'Tử Vi, Thiên Phủ, Thiên Tướng hoặc Phá Quân tại cung Thiên Di',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Thiên Di), khi các chính tinh tại cung này gia thêm lục sát gồm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh và cặp Địa Không – Địa Kiếp thì sách cổ luận ở ngoài kém phần yên tĩnh.',
    cohostUnresolved: { day: 9, month: 5, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 9, month: 1, year: 1978, hour: 8, gender: 1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
  {
    starId: 'dia_khong', palace: 'no_boc', line: 713,
    clause: '加空劫招怨逃走。',
    cohostMajorNote: 'Tử Vi, Phá Quân hoặc Thiên Tướng tại cung Nô Bộc',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Nô Bộc), khi chính tinh tại cung này gia thêm cặp Địa Không – Địa Kiếp thì sách cổ luận chủ về người dưới quyền hay bạn bè dễ sinh oán trách hoặc bỏ đi.',
    cohostUnresolved: { day: 9, month: 6, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 9, month: 6, year: 1978, hour: 2, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 6, branchName: 'Tị' },
  },
  {
    starId: 'dia_kiep', palace: 'no_boc', line: 713,
    clause: '加空劫招怨逃走。',
    cohostMajorNote: 'Tử Vi, Phá Quân hoặc Thiên Tướng tại cung Nô Bộc',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Nô Bộc), khi chính tinh tại cung này gia thêm cặp Địa Không – Địa Kiếp thì sách cổ luận chủ về người dưới quyền hay bạn bè dễ sinh oán trách hoặc bỏ đi.',
    cohostUnresolved: { day: 9, month: 6, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 1, month: 1, year: 1978, hour: 6, gender: 1, branchId: 3, branchName: 'Dần' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 6, branchName: 'Tị' },
  },
  {
    starId: 'dia_khong', palace: 'quan_loc', line: 745,
    clause: '見空劫平常。',
    cohostMajorNote: 'Thiên Phủ, Tử Vi, Liêm Trinh hoặc Vũ Khúc tại cung Quan Lộc',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Quan Lộc), khi Thiên Phủ hoặc tổ hợp chính tinh đồng độ nêu trong câu gặp cặp Địa Không – Địa Kiếp thì sách cổ luận sự nghiệp ở mức bình thường, giảm vẻ toàn mỹ.',
    cohostUnresolved: { day: 9, month: 7, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 9, month: 7, year: 1978, hour: 2, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 5, branchName: 'Thìn' },
  },
  {
    starId: 'dia_kiep', palace: 'quan_loc', line: 745,
    clause: '見空劫平常。',
    cohostMajorNote: 'Thiên Phủ, Tử Vi, Liêm Trinh hoặc Vũ Khúc tại cung Quan Lộc',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Quan Lộc), khi Thiên Phủ hoặc tổ hợp chính tinh đồng độ nêu trong câu gặp cặp Địa Không – Địa Kiếp thì sách cổ luận sự nghiệp ở mức bình thường, giảm vẻ toàn mỹ.',
    cohostUnresolved: { day: 9, month: 7, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 9, month: 1, year: 1978, hour: 6, gender: 1, branchId: 3, branchName: 'Dần' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 5, branchName: 'Thìn' },
  },
  {
    starId: 'dia_khong', palace: 'dien_trach', line: 766,
    clause: '加羊陀火鈴空劫，有置有去，',
    cohostMajorNote: 'Tử Vi tại cung Điền Trạch',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Điền Trạch), khi Tử Vi ở cung này gia thêm lục sát gồm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh và cặp Địa Không – Địa Kiếp thì sách cổ luận nhà đất có tạo lập được rồi cũng có lúc hao tán, mất đi.',
    cohostUnresolved: { day: 4, month: 8, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 4, month: 8, year: 1978, hour: 2, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 4, branchName: 'Mão' },
  },
  {
    starId: 'dia_kiep', palace: 'dien_trach', line: 766,
    clause: '加羊陀火鈴空劫，有置有去，',
    cohostMajorNote: 'Tử Vi tại cung Điền Trạch',
    clauseVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Điền Trạch), khi Tử Vi ở cung này gia thêm lục sát gồm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh và cặp Địa Không – Địa Kiếp thì sách cổ luận nhà đất có tạo lập được rồi cũng có lúc hao tán, mất đi.',
    cohostUnresolved: { day: 4, month: 8, year: 1978, hour: 0, gender: 1, branchId: 12, branchName: 'Hợi' },
    soloNegative: { day: 1, month: 1, year: 1978, hour: 4, gender: 1, branchId: 2, branchName: 'Sửu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 4, branchName: 'Mão' },
  },
];

const Q2_SPECS = [
  {
    starId: 'hoa_tinh', palace: 'tat_ach', sourceId: 'TOAN_THU_J2', filePath: J2_REL, line: 666,
    clause: '加羊火陷宮有目疾，四肢無力。',
    extraBlocked: ['BRIGHTNESS_NO_J2_TABLE:HOA_TINH', 'COSTAR_MAJOR_THIEN_CO', 'COSTAR_KINH_DUONG'],
    unresolvedKey: 'BRIGHTNESS_NO_J2_TABLE_AND_COSTAR_SCOPE',
    requiredDecisions: [DK.SUP_ZONE],
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tật Ách), trong câu về Thiên Cơ, nếu gia thêm Kình Dương và Hỏa Tinh ở cung hãm địa thì sách cổ nêu dấu hiệu về mắt và tay chân kém sức theo quan niệm truyền thống.'],
    conditionExtra: 'Điều kiện kèm theo đòi hỏi đối chiếu đồng thời Thiên Cơ, Kình Dương và trạng thái hãm địa của Hỏa Tinh.',
    exclusionVi: 'Chưa có bảng miếu hãm quyển 2 riêng cho Hỏa Tinh và chưa có quyết nghị mở khóa tổ hợp chính tinh đồng cung nên đơn vị giữ trạng thái chưa xác định.',
    cautionVi: 'Đây là diễn đạt truyền thống trong cổ thư theo quan niệm xưa về mắt và chân tay, mang tính tư liệu lịch sử và không cấu thành nhận định y khoa hay kết luận lâm sàng về một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Tật Ách.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 4, gender: -1, branchId: 6, branchName: 'Tị' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 8, branchName: 'Mùi' },
  },
  {
    starId: 'linh_tinh', palace: 'tat_ach', sourceId: 'TOAN_THU_J2', filePath: J2_REL, line: 685,
    clause: '羊鈴主一生災少，身體健旺伶俐。',
    extraBlocked: ['CORRUPT_PAIR_TOKEN_YANG_LING_VS_YANG_TUO', 'COSTAR_KINH_DUONG'],
    unresolvedKey: 'CORRUPT_PAIR_TOKEN_YANG_LING_VS_YANG_TUO',
    requiredDecisions: [DK.SUP_ZONE],
    valence: 'FAVOURABLE',
    paragraphs: ['Theo bản chép Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Tật Ách), câu “Dương Linh” luận rằng ít tai ách trong đời, thân thể khỏe khoắn lanh lợi theo cách nhìn cổ thư; cần đối chiếu bản khắc cổ xem chữ “Linh” có phải lỗi tự dạng của Đà La hay không.'],
    conditionExtra: 'Bản chép hiện hành viết cụm đôi Kình Dương – Linh Tinh nhưng hai sao này trong một số bản cổ lại là Kình Dương – Đà La.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có bản in cổ đối chiếu xác nhận cặp sao Kình Dương – Linh Tinh hay Kình Dương – Đà La tại câu này.',
    cautionVi: 'Đây là lời sách cổ phản ánh bản chép hiện lưu trong kho tư liệu, được ghi nhận nhằm tham khảo văn bản cổ chứ không dùng làm cơ sở dự báo y tế hay kết luận vận hạn cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Tật Ách (ghi chú biến thể tự dạng).',
    hostUnresolved: { day: 9, month: 1, year: 1978, hour: 10, gender: 1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 8, branchName: 'Mùi' },
  },
  {
    starId: 'thien_khoi', palace: 'quan_loc', sourceId: 'TOAN_THU_J2', filePath: J2_REL, line: 738,
    clause: '紫微廟旺遇左右昌曲魁鉞，軒勝位至封候伯，',
    extraBlocked: ['COSTAR_MAJOR_TU_VI_MIAO_WANG', 'COSTAR_SIX_AUSPICIOUS_SET'],
    unresolvedKey: 'OD_P3_COSTARS_AND_QUANTITY_THRESHOLD',
    requiredDecisions: [DK.SUP_ZONE, DK.SUP_JI],
    valence: 'FAVOURABLE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Quan Lộc), khi Tử Vi ở thế miếu vượng gặp đủ Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi và Thiên Việt thì sách cổ luận công danh hanh thông, có thể đạt tước vị hiển đạt theo thể chế xưa.'],
    conditionExtra: 'Câu nguồn nêu đồng thời Tử Vi miếu vượng và hội đủ sáu cát tinh Tả Hữu, Xương Khúc, Khôi Việt.',
    exclusionVi: 'Giữ trạng thái chưa xác định vì cần quy ước đánh giá tổ hợp chính tinh đồng cung Tử Vi miếu vượng và ngưỡng hội cát tinh.',
    cautionVi: 'Hình tượng “phong hầu bá” là ước lệ quan phẩm thời phong kiến trong cổ thư, không phải lời khẳng định chức vụ hay công danh chắc chắn.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Quan Lộc.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 10, gender: 1, branchId: 12, branchName: 'Hợi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 5, branchName: 'Thìn' },
  },
  {
    starId: 'thien_viet', palace: 'quan_loc', sourceId: 'TOAN_THU_J2', filePath: J2_REL, line: 738,
    clause: '紫微廟旺遇左右昌曲魁鉞，軒勝位至封候伯，',
    extraBlocked: ['COSTAR_MAJOR_TU_VI_MIAO_WANG', 'COSTAR_SIX_AUSPICIOUS_SET'],
    unresolvedKey: 'OD_P3_COSTARS_AND_QUANTITY_THRESHOLD',
    requiredDecisions: [DK.SUP_ZONE, DK.SUP_JI],
    valence: 'FAVOURABLE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Quan Lộc), khi Tử Vi ở thế miếu vượng gặp đủ Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi và Thiên Việt thì sách cổ luận công danh hanh thông, có thể đạt tước vị hiển đạt theo thể chế xưa.'],
    conditionExtra: 'Câu nguồn nêu đồng thời Tử Vi miếu vượng và hội đủ sáu cát tinh Tả Hữu, Xương Khúc, Khôi Việt.',
    exclusionVi: 'Giữ trạng thái chưa xác định vì cần quy ước đánh giá tổ hợp chính tinh đồng cung Tử Vi miếu vượng và ngưỡng hội cát tinh.',
    cautionVi: 'Hình tượng “phong hầu bá” là ước lệ quan phẩm thời phong kiến trong cổ thư, không phải lời khẳng định chức vụ hay công danh chắc chắn.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Quan Lộc.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 14, gender: 1, branchId: 10, branchName: 'Dậu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 5, branchName: 'Thìn' },
  },
  {
    starId: 'dai_hao', palace: 'dien_trach', sourceId: 'TOAN_THU_J2', filePath: J2_REL, line: 769,
    clause: '破軍大耗同破蕩家產，有也不耐久，',
    extraBlocked: ['COSTAR_MAJOR_PHA_QUAN', 'HAO_KY_IDENTITY'],
    unresolvedKey: 'COSTAR_MAJOR_PHA_QUAN_AND_HAO_IDENTITY',
    requiredDecisions: [DK.SUP_ZONE],
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Điền Trạch), dưới mục Vũ Khúc có câu phụ rằng Phá Quân đồng cung với Đại Hao thì chủ về phá tán gia sản, dù có cũng khó bền lâu.'],
    conditionExtra: 'Câu nguồn nêu Phá Quân đồng cung với Đại Hao tại cung Điền Trạch và cần xác minh ranh giới sao Đại Hao với hóa khí hao của Phá Quân.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về tổ hợp chính tinh đồng cung Phá Quân và định danh sao Hao trong ngữ cảnh này.',
    cautionVi: 'Đây là lời sách cổ mô tả sự hao tán tài sản theo cổ lệ, không phải dự báo tài chính hay điền sản chắc chắn cho một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Điền Trạch.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 0, gender: -1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 4, branchName: 'Mão' },
  },
  {
    starId: 'kiep_sat', palace: 'tu_tuc', sourceId: 'TOAN_THU_J2', filePath: J2_REL, line: 601,
    clause: '若加羊陀火玲空劫殺忌主生子女有刑克，',
    extraBlocked: ['SECTION_PREAMBLE_SHA_JI_IDENTITY', 'TAIL_VERB_JIA_CONFLICT'],
    unresolvedKey: 'SECTION_PREAMBLE_SHA_JI_SCOPE',
    requiredDecisions: [DK.SUP_ZONE, DK.SUP_SHA, DK.SUP_SISHA],
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, câu mở đầu cung Tử Tức), nếu cung con cái gia thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp cùng chữ “sát” và “kỵ” thì sách cổ luận việc sinh nuôi con cái có sự hình khắc.'],
    conditionExtra: 'Chữ “sát” trong câu mở đầu cung Tử Tức có thể chỉ Kiếp Sát hoặc nhóm sát tinh nói chung, cần xác minh phạm vi trước khi tách thành quy tắc riêng.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quy ước tách rõ chữ “sát” và chữ “kỵ” trong lời dẫn chung cung Tử Tức; lời cảnh báo chung và lời cổ nhân kèm theo luôn được hiển thị đầy đủ.',
    cautionVi: 'Sách dùng cách nói hình khắc theo cổ lệ về gia đạo đời xưa; đây là tư liệu cổ học thuật để đối chiếu văn bản, không thay thế nhận định chuyên môn hay đưa ra kết luận về gia đình của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Tử Tức.',
    relationExtra: `${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.text}`,
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 14, gender: 1, branchId: 3, branchName: 'Dần' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 10, branchName: 'Dậu' },
  },
  {
    starId: 'huu_bat', palace: 'dien_trach', sourceId: 'TOAN_THU_J3', filePath: J3_REL, line: 257,
    clause: '紫府武曲臨財宅更兼權祿富奢翁 得左右祿存亦同。',
    extraBlocked: ['COSTAR_MAJOR_TU_PHU_VU', 'COMPOUND_PALACE_TOKEN_TAI_TRACH'],
    unresolvedKey: 'OD_SUP_J3_COMPOUND_PALACE_TAI_TRACH_AND_COSTARS',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    cohostStars: ['ta_phu', 'huu_bat'],
    valence: 'FAVOURABLE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (quyển 3, mục Luận chư tinh đồng viên – Tử Vi), khi Tử Vi, Thiên Phủ hoặc Vũ Khúc lâm cung Tài Bạch hoặc Điền Trạch (cụm ghép “Tài Trạch”) mà được Quyền Lộc hoặc cặp Tả Phù – Hữu Bật cùng Lộc Tồn đồng hội thì sách cổ luận chủ về phú túc, giàu có dồi dào.'],
    conditionExtra: 'Câu phú dùng tiêu đề ghép Tài – Trạch và đòi hỏi đồng thời cặp Tả Phù – Hữu Bật cùng chính tinh hoặc Lộc Tồn.',
    exclusionVi: 'Chỉ xét nhánh đồng cung Tả Phù – Hữu Bật tại cung Điền Trạch; phần phân tách cung ghép Tài Trạch và tổ hợp chính tinh – Lộc Tồn giữ trạng thái chưa xác định.',
    cautionVi: '“Phú xa ông” là lối ví truyền thống trong bài phú cổ về cảnh giàu sang, không phải bảo đảm tài sản chắc chắn.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 3, mục Luận chư tinh đồng viên (Tử Vi).',
    cohostUnresolved: { day: 9, month: 5, year: 1978, hour: 2, gender: 1, branchId: 8, branchName: 'Mùi' },
    soloNegative: { day: 1, month: 1, year: 1978, hour: 6, gender: 1, branchId: 1, branchName: 'Tí' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 4, branchName: 'Mão' },
  },
  {
    starId: 'thai_tue', palace: 'phuc_duc', sourceId: 'TOAN_THU_J2', filePath: J2_REL, line: 816,
    clause: '歲君大小限過，逢吉則享福，逢兇則勞力辛苦。',
    extraBlocked: ['TEMPORAL_SUI_JUN_VS_NATAL_THAI_TUE', 'COSTAR_JI_VS_XIONG'],
    unresolvedKey: 'SUI_JUN_TEMPORAL_VS_NATAL_SCOPE',
    requiredDecisions: [DK.SUP_ZONE],
    valence: 'MIXED',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phúc Đức), câu cuối chép rằng Tuế Quân khi đại tiểu hạn đi qua gặp cát tinh thì được hưởng phúc, gặp hung tinh thì phải lao tâm khổ tứ vất vả.'],
    conditionExtra: 'Chữ “Tuế Quân” cùng đại tiểu hạn mang nghĩa lưu niên Thái Tuế và vận hạn đi qua cung Phúc Đức, chưa có quyết nghị gộp vào an sao Thái Tuế bản mệnh.',
    exclusionVi: 'Giữ trạng thái chưa xác định để tách bạch ranh giới giữa Thái Tuế bản mệnh và Tuế Quân lưu niên theo quy ước thời vận.',
    cautionVi: 'Lời sách cổ nói về cát hung khi hạn vận đi qua theo truyền thống, không phải lời dự đoán chắc chắn cho từng năm cụ thể.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Phúc Đức.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 18, gender: 1, branchId: 6, branchName: 'Tị' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 3, branchName: 'Dần' },
  },
  {
    starId: 'thai_tue', palace: 'thien_di', sourceId: 'TOAN_THU_J3', filePath: J3_REL, line: 433,
    clause: '若太歲在遷移宮財官化祿。',
    extraBlocked: ['TEMPORAL_THAI_TUE_VS_NATAL', 'COSTAR_CU_CO_AND_HOA_LOC'],
    unresolvedKey: 'THAI_TUE_TEMPORAL_AND_CU_CO_COUPLET_SCOPE',
    requiredDecisions: [DK.SUP_ZONE],
    valence: 'UNRESOLVED_TRUNCATED_CLAUSE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (quyển 3, câu chú dưới mục Cự Cơ ở cung Dậu), văn bản hiện trích bị ngắt ở vế điều kiện “nhược Thái Tuế tại Thiên Di cung Tài Quan Hóa Lộc”, nêu trường hợp Thái Tuế ở Thiên Di và Tài Quan gặp Hóa Lộc nhưng chưa chép tiếp vế kết luận trong dòng này.'],
    conditionExtra: 'Đây là vế điều kiện chưa trọn câu gắn với cách cục Cự Môn – Thiên Cơ ở Dậu và Hóa Lộc tại Tài Quan, đồng thời cần đối chiếu bản Minh bổ túc và phân định Thái Tuế bản mệnh hay lưu niên.',
    exclusionVi: 'Giữ trạng thái chưa xác định vì dòng trích quyển 3 bị ngắt câu chưa nêu kết luận riêng và còn phụ thuộc quyết nghị về bài ca Cự Cơ, Tứ Hóa và ranh giới Thái Tuế bản mệnh – lưu niên.',
    cautionVi: 'Câu này là phần trích chưa trọn vẹn của lời chú trong quyển 3, không dùng để suy đoán cát hung khi chưa đủ ngữ cảnh và quyết nghị.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư, quyển 3, mục cách cục Cự Cơ ở Dậu (đoạn chép ngắt câu).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 6, branchName: 'Tị' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
  {
    starId: 'bach_ho', palace: 'phu_mau', sourceId: 'TOAN_THU_QING_QA', filePath: QA_AM_REL, line: 5,
    clause: '在父母，如陷地失輝，遇流年白虎太歲，主母有災。',
    extraBlocked: ['TEMPORAL_LIU_NIAN_BACH_HO', 'HOST_THAI_AM_XIAN_SHIHUI'],
    unresolvedKey: 'LIMITED_TEMPORAL_LIU_NIAN_BACH_HO_AND_THAI_AM_HOST',
    requiredDecisions: [DK.SUP_ZONE],
    valence: 'UNFAVOURABLE',
    paragraphs: ['Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi–đáp về sao Thái Âm), khi Thái Âm ở cung Phụ Mẫu rơi vào đất hãm mất sáng mà gặp Bạch Hổ và Thái Tuế lưu niên thì sách cổ luận chủ về người mẹ dễ gặp tai ách.'],
    conditionExtra: 'Câu nguồn lấy Thái Âm hãm địa làm chủ cung Phụ Mẫu và nêu rõ Bạch Hổ, Thái Tuế ở tầng lưu niên.',
    exclusionVi: 'Giữ trạng thái chưa xác định do phụ thuộc Thái Âm mất sáng và Bạch Hổ lưu niên; lời cảnh báo chung của cung Phụ Mẫu được giữ nguyên kèm theo.',
    cautionVi: 'Đây là cách diễn giải truyền thống trong đoạn hỏi–đáp về Thái Âm, mang tính tư liệu lịch sử và không dùng để kết luận hay đưa ra dự báo y tế đối với thân nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi–đáp sao Thái Âm.',
    relationExtra: SECTION_SCOPE_NOTICES.phu_mau.text,
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 2, branchName: 'Sửu' },
    negative: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 1, branchName: 'Tí' },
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

function buildQ1Candidate(spec, fileText, lines) {
  const fullLine = lines[spec.line - 1];
  assertCondition(fullLine && fullLine.includes(spec.clause), `Clause missing at J2:${spec.line}`);
  const lineSha256 = sha256Lf(fullLine);
  const fileLfSha256 = sha256Lf(fileText);
  const clauseSha256 = sha256Lf(spec.clause);

  const unitId = `P2:${spec.starId}:${spec.palace}:1`;
  const starVn = STAR_NAME_VI[spec.starId];
  const palVn = PALACE_NAME_VI[spec.palace];

  const editorialRaw = {
    paragraphs: [
      spec.clauseVi,
      `Câu nguồn nêu điều kiện cặp sao ${starVn} cùng đi với ${spec.cohostMajorNote}; khi chưa có quyết nghị mở khóa tổ hợp chính tinh đồng cung, đơn vị giữ trạng thái chưa xác định.`,
    ],
    conditionVi: `Cả Địa Không và Địa Kiếp đồng thời tọa thủ tại cung ${palVn}, trong mạch câu về ${spec.cohostMajorNote}.`,
    exclusionVi: `Chỉ xét cặp Địa Không – Địa Kiếp tại cung ${palVn}; khi thiếu sao còn lại thì không khớp điều kiện cặp sao, còn điều kiện chính tinh đi kèm giữ trạng thái chưa xác định.`,
    cautionVi: 'Đây là lời sách cổ phản ánh cách luận truyền thống trong Tử Vi Đẩu Số Toàn Thư, không phải dự đoán chắc chắn cho một người cụ thể.',
    detailVi: 'Địa Không an theo giờ sinh thuộc cặp Không – Kiếp, hoàn toàn tách biệt với Thiên Không an theo chi năm sinh.',
    relationNoticeVi: `Lời luận chỉ dành cho trường hợp ${starVn} và sao cặp đôi nằm ngay tại cung ${palVn}; chiếu hay hội về cung này không phải là tọa thủ. Ý nghĩa chung của ${starVn} xem ở mục kiến thức chung về sao.`,
    attributionVi: `Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung ${palVn}.`,
    sourceDisclosureVi: `Diễn giải trung thực vế bất lợi khi gia cặp Không Kiếp tại cung ${palVn} trong quyển 2, giữ nguyên điều kiện chính tinh đi kèm ở trạng thái chưa xác định.`,
  };
  const { editorial, fieldSha256Map, paragraphSha256List } = buildEditorialWithHashes(editorialRaw);

  const p2Unit = {
    unitId,
    starId: spec.starId,
    palace: spec.palace,
    encodeStatus: 'PARTIAL_EXTRA_OPERANDS_UNRESOLVED',
    gate: 'PENDING_SUPGRP_SUPCTX_AND_COSTAR_MAJOR_RULING',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: spec.palace, starId: spec.starId },
        { op: 'supgrp_cohost', target: spec.palace, stars: ['dia_khong', 'dia_kiep'], hostStarId: spec.starId },
        { op: 'unresolved', key: 'COSTAR_MAJOR_AND_TAIL_SCOPE', reason: `COSTAR_MAJOR_AND_TAIL_SCOPE:${spec.palace.toUpperCase()}` },
      ],
    },
  };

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
      cohostStarIds: [spec.starId === 'dia_khong' ? 'dia_kiep' : 'dia_khong'],
      cohostMode: 'PAIRED_KONG_JIE_COHOST_CLAUSE',
    },
    sourceProvenance: {
      sourceKind: 'DERIVED_CLASSICAL_TEXT',
      sourceId: 'TOAN_THU_J2',
      filePath: J2_REL,
      fileLfSha256,
      line: spec.line,
      endLine: spec.line,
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
      extraBlockedOperands: ['COSTAR_MAJOR_AND_TAIL_SCOPE'],
      selfExclusionApplied: true,
      selfExclusionDisclosure: {
        hostStarId: spec.starId,
        cohostStarIds: ['dia_khong', 'dia_kiep'],
        applicable: true,
        rule: 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH',
        disclosedVi: `Khi xét điều kiện cặp Địa Không – Địa Kiếp tại cung ${palVn}, không tự tính lặp hai sao chủ Địa Không và Địa Kiếp.`,
      },
    },
    witnesses: {
      engineCastControls: {
        cohostUnresolved: makeControlEntry(spec.cohostUnresolved, 'UNRESOLVED', [`COSTAR_MAJOR_AND_TAIL_SCOPE:${spec.palace.toUpperCase()}`], true),
        soloNegative: makeControlEntry(spec.soloNegative, 'NO_MATCH', ['COHOST_PAIR_INCOMPLETE'], true),
        negative: makeControlEntry(spec.negative, 'NO_MATCH', [`HOST_ABSENT:${spec.starId}@${spec.palace}`], false),
      },
      expectedStatuses: {
        cohostUnresolved: 'UNRESOLVED',
        soloNegative: 'NO_MATCH',
        negative: 'NO_MATCH',
      },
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

function buildQ2Candidate(spec, fileCache) {
  const { text, lines, fileSha } = fileCache.get(spec.filePath);
  const fullLine = lines[spec.line - 1];
  assertCondition(fullLine && fullLine.includes(spec.clause), `Clause missing at ${spec.filePath}:${spec.line}`);
  const lineSha256 = sha256Lf(fullLine);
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
    expectedStatuses.cohostUnresolved = 'UNRESOLVED';
    expectedStatuses.soloNegative = 'NO_MATCH';
  } else {
    controls.hostUnresolved = makeControlEntry(spec.hostUnresolved, 'UNRESOLVED', [spec.unresolvedKey], true);
    expectedStatuses.hostUnresolved = 'UNRESOLVED';
  }
  controls.negative = makeControlEntry(spec.negative, 'NO_MATCH', [`HOST_ABSENT:${spec.starId}@${spec.palace}`], false);
  expectedStatuses.negative = 'NO_MATCH';

  return {
    unitId,
    starId: spec.starId,
    palace: spec.palace,
    cell: `${spec.starId}:${spec.palace}`,
    publication: 'WITHHELD',
    registrationStatus: 'NOT_REGISTERED',
    registeredInV3Release: false,
    interpretationAllowed: false,
    ...(spec.palace === 'phu_mau' ? { odH5PhuMauNoticeRequired: true } : {}),
    ...(spec.palace === 'tu_tuc' ? { odH5TuTucNoticeRequired: true, j2_604NoticeRequired: true } : {}),
    sourceProvenance: {
      sourceKind: 'DERIVED_CLASSICAL_TEXT',
      sourceId: spec.sourceId,
      filePath: spec.filePath,
      fileLfSha256: fileSha,
      line: spec.line,
      endLine: spec.line,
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

export function buildQ1Q2Batches({ cachedAuthority = null, chartCache = null } = {}) {
  const fileCache = new Map();
  for (const rel of [J2_REL, J3_REL, QA_AM_REL]) {
    const text = lf(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
    fileCache.set(rel, { text, lines: text.split('\n'), fileSha: sha256Lf(text) });
  }

  const j2 = fileCache.get(J2_REL);
  const q1Candidates = Q1_SPECS.map((s) => buildQ1Candidate(s, j2.text, j2.lines));
  const q2Candidates = Q2_SPECS.map((s) => buildQ2Candidate(s, fileCache));

  const q1Base = {
    schema: 'b3.supporting-wave5-release-batch/1',
    batchId: 'batch-q1-khong-kiep-j2-cohost',
    campaign: 'supporting-150-expansion-anti3',
    ownerAnti: 'Anti 3',
    tier: 'TIER_2_EXT_BLOCKER_GATED',
    status: 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    requiredContracts: ['MDC-SUPCTX/1', 'MDC-SUPGRP/1'],
    requiredDecisionKeys: [DK.SUP_GRP, DK.SUP_ZONE],
    candidateCount: q1Candidates.length,
    distinctCellCount: new Set(q1Candidates.map((c) => c.cell)).size,
    candidates: q1Candidates,
  };
  const q1Pkg = { ...q1Base, packageSha256: sha256Lf(canonicalJson(q1Base)) };

  const q2Base = {
    schema: 'b3.supporting-wave5-release-batch/1',
    batchId: 'batch-q2-j2-j3-palace-clauses',
    campaign: 'supporting-150-expansion-anti3',
    ownerAnti: 'Anti 3',
    tier: 'TIER_2_EXT_BLOCKER_GATED',
    status: 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    requiredContracts: ['MDC-SUPCTX/1', 'MDC-SUPGRP/1', 'MDC-SUPSET/1'],
    requiredDecisionKeys: [DK.SUP_GRP, DK.SUP_JI, DK.SUP_SHA, DK.SUP_SISHA, DK.SUP_ZONE],
    candidateCount: q2Candidates.length,
    distinctCellCount: new Set(q2Candidates.map((c) => c.cell)).size,
    candidates: q2Candidates,
  };
  const q2Pkg = { ...q2Base, packageSha256: sha256Lf(canonicalJson(q2Base)) };

  // Live preflight validation across both Q1 & Q2 together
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
    ],
  });
  assertCondition(preflight.preflightValid === true, `Q1+Q2 preflight failed: ${JSON.stringify({ errors: preflight.errors, conflicts: preflight.conflicts })}`);
  assertCondition(preflight.errors.length === 0, `Q1+Q2 errors: ${JSON.stringify(preflight.errors)}`);
  assertCondition(preflight.conflicts.length === 0, `Q1+Q2 conflicts: ${JSON.stringify(preflight.conflicts)}`);
  assertCondition(preflight.summary.candidateCount === 22 && preflight.summary.distinctCellCount === 22, 'Expected 22 units / 22 cells in Q1+Q2');

  return { q1Pkg, q2Pkg, preflight };
}

function serializeJson(obj) {
  return `${JSON.stringify(obj, null, 2)}\n`;
}

function main() {
  const args = new Set(process.argv.slice(2));
  const doWrite = args.has('--write');
  const doCheck = args.has('--check');
  if (!doWrite && !doCheck) {
    console.error('Usage: node build-batches-q1-q2.mjs [--write | --check]');
    process.exit(2);
  }
  const { q1Pkg, q2Pkg } = buildQ1Q2Batches();
  const q1Text = serializeJson(q1Pkg);
  const q2Text = serializeJson(q2Pkg);

  if (doWrite) {
    fs.mkdirSync(Q1_DIR, { recursive: true });
    fs.mkdirSync(Q2_DIR, { recursive: true });
    fs.writeFileSync(Q1_BATCH_PATH, q1Text, 'utf8');
    fs.writeFileSync(Q2_BATCH_PATH, q2Text, 'utf8');
    console.log(`WROTE batch-q1 (12 cells, sha=${q1Pkg.packageSha256})`);
    console.log(`WROTE batch-q2 (10 cells, sha=${q2Pkg.packageSha256})`);
  }
  if (doCheck) {
    for (const [p, expected] of [[Q1_BATCH_PATH, q1Text], [Q2_BATCH_PATH, q2Text]]) {
      const raw = fs.readFileSync(p);
      assertCondition(!raw.includes(0x0d), `CRLF found in ${p}`);
      assertCondition(raw.toString('utf8') === expected, `Deterministic mismatch in ${path.relative(REPO_ROOT, p)}`);
    }
    console.log(`PASS Q1+Q2 check: 22/22 cells preflightValid=true, 0 errors, 0 conflicts (q1Sha=${q1Pkg.packageSha256.slice(0, 12)}, q2Sha=${q2Pkg.packageSha256.slice(0, 12)})`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
