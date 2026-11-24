#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Anti 2 Wave 13 Supporting-Star
 * Contextual Candidate Production:
 *   - Batch R2A (`batch-r2a-w1-palace-and-axis.v1.json`, 7 net-new classical cells):
 *       Ming NAJ W1 direct palace & opposite-axis clauses (`thien_la:menh`, `dia_vong:menh`,
 *       `thai_tue:tai_bach`, `thai_tue:quan_loc`, `thien_khoi:thien_di`, `thien_viet:thien_di`)
 *       plus `hong_loan:phu_the` (Wikisource J2 collated with W1 f79R, mirroring batch-q4 `thien_hy:phu_the`).
 *   - Batch R2B (`batch-r2b-qing-taizuo-and-dauquan.v1.json`, 5 net-new classical cells):
 *       Qing J1/QA/WS1 Tam Thai & Bat Toa (`tam_thai:menh`, `bat_toa:menh`, `tam_thai:quan_loc`,
 *       `bat_toa:tu_tuc` — preserving EX-FF-05/GR-04 exclusion of `bat_toa:quan_loc`) plus
 *       `dau_quan:menh` (Wikisource J2 L1317-1318, completing all 12/12 `dau_quan` palaces under D7 temporal lock).
 *   - Batch R2C (`batch-r2c-dai-hao-palaces.v1.json`, 6 net-new classical cells):
 *       Dai Hao across 6 palaces (`phu_the`, `tu_tuc`, `phu_mau`, `tai_bach`, `no_boc`, `phuc_duc`),
 *       resolving Wave 12 textual crux W13-CRUX-01 (`逢之則害`) while keeping `OPEN:P2-HAO-IDENTITY` fail-closed.
 *   - Batch R2D (`batch-r2d-tieu-hao-palaces.v1.json`, 7 net-new classical cells):
 *       Tieu Hao across 7 palaces (`phu_the`, `tu_tuc`, `phu_mau`, `tai_bach`, `no_boc`, `phuc_duc`, `dien_trach`,
 *       where J2:779 under Pha Quan proves internally that bare 耗 != Pha Quan).
 *
 * Total net-new classical cells in Wave 13 (R2A..R2D): 25 distinct cells (lifting pipeline 216 -> 241 / 948),
 * with 0 overlap against the 259 excluded cells (178 baseline + 38 Wave 12 + 43 barred/quarantined/unreachable).
 * Strictly INERT & WITHHELD: publication="WITHHELD", registrationStatus="NOT_REGISTERED",
 * registeredInV3Release=false, interpretationAllowed=false, sourceAuthentication="UNRESOLVED", rights="UNRESOLVED".
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { getStarById } from '../../../../backend/src/engine/starCatalog.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { J2_604_NOTICE, SECTION_SCOPE_NOTICES } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { rightsWordingIn, validPublicEditorial } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { V3_DOMAIN_AUTHORITY_V2_BASE, loadPublishedDomainAuthority } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { createChartCastCache, preflightSupportingBatches } from '../../../../scripts/release/preflight-supporting-batches.mjs';
import {
  DISCOVERIES_PATH as W13_DISCOVERIES_PATH,
  PARTITION_PATH,
  W12_R1A_PATH,
  W12_R1B_PATH,
  W12_R1C_PATH,
  loadCanonicalExclusionSet,
} from '../supporting-wave13-source-expansion/build-and-verify.mjs';
import { DERIVED_J2, R2C_SPECS, R2D_SPECS } from './r2cd-hao-specs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const CANDIDATES_DIR = __dirname;
export const R2A_BATCH_PATH = path.join(CANDIDATES_DIR, 'batch-r2a-w1-palace-and-axis.v1.json');
export const R2B_BATCH_PATH = path.join(CANDIDATES_DIR, 'batch-r2b-qing-taizuo-and-dauquan.v1.json');
export const R2C_BATCH_PATH = path.join(CANDIDATES_DIR, 'batch-r2c-dai-hao-palaces.v1.json');
export const R2D_BATCH_PATH = path.join(CANDIDATES_DIR, 'batch-r2d-tieu-hao-palaces.v1.json');
export const README_PATH = path.join(CANDIDATES_DIR, 'README.md');
export const HANDOFF_R2AB_PATH = path.join(CANDIDATES_DIR, 'HANDOFF_ANTI1_R2AB.md');
export const HANDOFF_R2CD_PATH = path.join(CANDIDATES_DIR, 'HANDOFF_ANTI1_R2CD.md');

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
export { PARTITION_PATH, W12_R1A_PATH, W12_R1B_PATH, W12_R1C_PATH, W13_DISCOVERIES_PATH };

const W1_DINGJU_C = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt';
const W1_TONGYUAN_E = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt';
const W1_GUSUI_F = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt';
const QA_ZIWEI = 'docs/knowledge/research/knowledge-first-batch-9/qa-ziwei-excerpt.txt';
const QA_DUONG = 'docs/knowledge/research/knowledge-first-batch-10/qa-duong-excerpt.txt';
const W13_WS_EXCERPTS = 'docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt';

const SOURCE_FILES_ALL = Object.freeze([
  W1_DINGJU_C,
  W1_TONGYUAN_E,
  W1_GUSUI_F,
  QA_ZIWEI,
  QA_DUONG,
  DERIVED_J2,
  W13_WS_EXCERPTS,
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
  thien_la: 'Thiên La',
  dia_vong: 'Địa Võng',
  thai_tue: 'Thái Tuế',
  thien_khoi: 'Thiên Khôi',
  thien_viet: 'Thiên Việt',
  hong_loan: 'Hồng Loan',
  tam_thai: 'Tam Thai',
  bat_toa: 'Bát Tọa',
  dau_quan: 'Đẩu Quân',
  dai_hao: 'Đại Hao',
  tieu_hao: 'Tiểu Hao',
});

const SCHOOL_PROFILES = Object.freeze({
  NAJ_W1: Object.freeze({
    profileId: 'toan-thu-naj-w1-ming',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, Nội Các Văn Khố Nhật Bản)',
    editionId: 'naj-w1-ming-z060-0001',
  }),
  TOAN_THU_QING_QA: Object.freeze({
    profileId: 'toan-thu-qing-qa-host',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (Chư Tinh Vấn Đáp Luận, bản đời Thanh)',
    editionId: 'toan-thu-qing-qa-v1',
  }),
  TOAN_THU_WIKISOURCE_J1: Object.freeze({
    profileId: 'toan-thu-ws1-7913704-host',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 1, bản đối chiếu lưu trữ)',
    editionId: 'toan-thu-ws1-7913704-v1',
  }),
  TOAN_THU_WIKISOURCE_J2: Object.freeze({
    profileId: 'toan-thu-ws2-1963110-host',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, bản đối chiếu lưu trữ)',
    editionId: 'toan-thu-ws2-1963110-v1',
  }),
  TOAN_THU_J2: Object.freeze({
    profileId: 'toan-thu-juan2-host',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2)',
    editionId: 'derived-juan2-foundational-v1',
  }),
});

export const R2A_SPECS = Object.freeze([
  {
    discoveryId: 'W13-SRC-01',
    starId: 'thien_la',
    palace: 'menh',
    sourceId: 'NAJ_W1',
    filePath: W1_DINGJU_C,
    startLine: 18,
    endLine: 19,
    clause: '辰戌\n10 紫破朝羅網辰休戌囚',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: [
      'BRANCH_THIN_TUAT_LA_VONG_DISJUNCTION',
      'CHAO_ZONE_OCCUPY_VS_FACE',
      'COSTAR_TU_VI_PHA_QUAN_AND_KINH_DUONG_TEMPORAL_SPLIT',
      'LA_VONG_BRANCH_LOCUS_VS_STAR_ENTITY',
    ],
    unresolvedKey: 'W1_DINGJU_THIEN_LA_MENH_BRANCH_LOCUS_AND_TU_PHA_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Theo thiên Thập Nhị Cung Chư Tinh Thất Hãm Bần Tiện Luận (bản khắc cổ đời Minh), khi cung Mệnh lập tại Thìn (vị trí Thiên La) có Tử Vi, Phá Quân triều hoặc đồng độ La Võng thì sách cổ luận là Thìn hưu, khí thế bị hưu trệ kém đẹp.',
    ],
    paragraphs: [
      'Theo thiên Thập Nhị Cung Chư Tinh Thất Hãm Bần Tiện Luận trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2), khi cung Mệnh lập tại cung Thìn (địa vị Thiên La) mà có Tử Vi và Phá Quân triều hoặc đồng độ La Võng thì sách cổ luận là Thìn hưu, khí thế bị hưu trệ và xếp vào nhóm cách thất hãm kém lợi; đối chiếu bài quyết Kình Dương nhập nam mệnh ở quyển 2 còn cảnh báo nếu gặp Kình Dương, nhị hạn xung chiếu và chủ tinh Mệnh yếu thì theo lối cổ văn dễ lâm một cơn trọng bệnh nguy hiểm tính mạng (nhất tật mộng hoàng tuyền).',
    ],
    conditionExtra: 'Câu nguồn dùng cụm La Võng gắn với cung vị Thìn – Tuất khi có Tử Vi, Phá Quân triều hoặc đồng độ tại cung Mệnh (bản quyển 2 còn phối thêm Kình Dương, nhị hạn và chủ tinh yếu trong nam mệnh).',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị phân định chữ La Võng là cung vị cố định Thìn – Tuất hay thực thể phụ tinh Thiên La, tách riêng vế Thìn hưu và chốt phạm vi hội Tử Vi, Phá Quân cũng như tầng vận hạn.',
    cautionVi: 'Các câu phú về La Võng, Thìn hưu hay chủ tinh yếu chỉ phản ánh cách diễn đạt tượng sao trong cổ thư, tuyệt đối không dùng làm chẩn đoán y khoa hay kết luận tuổi thọ của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2, thiên Thập Nhị Cung Chư Tinh Thất Hãm Bần Tiện Luận; đối chiếu quyển 2 bài quyết Kình Dương).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 16, gender: 1, branchId: 5, branchName: 'Thìn' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    discoveryId: 'W13-SRC-02',
    starId: 'dia_vong',
    palace: 'menh',
    sourceId: 'NAJ_W1',
    filePath: W1_DINGJU_C,
    startLine: 18,
    endLine: 19,
    clause: '辰戌\n10 紫破朝羅網辰休戌囚',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: [
      'BRANCH_THIN_TUAT_LA_VONG_DISJUNCTION',
      'CHAO_ZONE_OCCUPY_VS_FACE',
      'COSTAR_TU_VI_PHA_QUAN_AND_KINH_DUONG_TEMPORAL_SPLIT',
      'LA_VONG_BRANCH_LOCUS_VS_STAR_ENTITY',
    ],
    unresolvedKey: 'W1_DINGJU_DIA_VONG_MENH_BRANCH_LOCUS_AND_TU_PHA_SCOPE',
    valence: 'UNFAVOURABLE',
    positiveClausesVi: [],
    adverseClausesVi: [
      'Theo thiên Thập Nhị Cung Chư Tinh Thất Hãm Bần Tiện Luận (bản khắc cổ đời Minh), khi cung Mệnh lập tại Tuất (vị trí Địa Võng) có Tử Vi, Phá Quân triều hoặc đồng độ La Võng thì sách cổ luận là Tuất tù, rơi vào thế tù hãm bất lợi.',
    ],
    paragraphs: [
      'Theo thiên Thập Nhị Cung Chư Tinh Thất Hãm Bần Tiện Luận trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2), khi cung Mệnh an tại cung Tuất (địa vị Địa Võng) mà có Tử Vi và Phá Quân triều hoặc đồng độ La Võng thì sách cổ luận là Tuất tù, bị ràng buộc giam hãm và thuộc nhóm thất hãm kém lợi; đối chiếu quyển 2 bài quyết Kình Dương nhập nam mệnh còn cảnh báo trường hợp gặp Kình Dương, nhị hạn xung và chủ tinh yếu thì theo lối cổ văn dễ lâm một cơn trọng bệnh nguy hiểm tính mạng (nhất tật mộng hoàng tuyền).',
    ],
    conditionExtra: 'Câu nguồn dùng cụm La Võng gắn với hai cung Thìn – Tuất khi có Tử Vi, Phá Quân triều hoặc đồng độ tại cung Mệnh (bản quyển 2 còn gắn thêm Kình Dương, nhị hạn và chủ tinh yếu).',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị phân định chữ La Võng giữa cung vị cố định Thìn – Tuất với thực thể sao Địa Võng, tách riêng vế Tuất tù và chốt điều kiện Tử Vi, Phá Quân cùng tầng vận hạn.',
    cautionVi: 'Hình ảnh Tuất tù và La Võng là ước lệ cổ văn về thế bị kìm hãm trong sách cổ, không dùng để đưa ra chẩn đoán bệnh lý hay dự báo sinh mệnh cho một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2, thiên Thập Nhị Cung Chư Tinh Thất Hãm Bần Tiện Luận; đối chiếu quyển 2 bài quyết Kình Dương).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 4, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    discoveryId: 'W13-SRC-03',
    starId: 'thai_tue',
    palace: 'tai_bach',
    sourceId: 'NAJ_W1',
    filePath: W1_TONGYUAN_E,
    startLine: 84,
    endLine: 85,
    clause: '2 巨机酉上化吉者縱有財官也不終〔如值孤貧多有壽巨冨即夭亡加化忌尤\n3 〔凶若太歲坐遷移財官化祿科權橫發〕',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: [
      'COMPOUND_THREE_PALACE_THIEN_DI_TAI_BACH_QUAN_LOC',
      'HUALU_KE_QUAN_COMBINATOR',
      'JUJI_YOU_MENH_PREREQUISITE',
      'TEMPORAL_NATAL_VS_LIUNIAN_TAISUI',
    ],
    unresolvedKey: 'W1_TONGYUAN_THAI_TUE_TAI_BACH_JUJI_YOU_AND_D7_SCOPE',
    valence: 'MIXED',
    positiveClausesVi: [
      'Theo tiểu chú mục Cự Môn trong bản khắc cổ đời Minh, nếu Thái Tuế tọa tại cung Tài Bạch (cùng nhóm Thiên Di, Quan Lộc) lại gặp Hóa Lộc, Hóa Khoa, Hóa Quyền thì sách cổ luận chủ về hoành phát.',
    ],
    adverseClausesVi: [
      'Câu chính và phần đầu tiểu chú đồng thời cảnh báo nền cách Cự Cơ tại Dậu dù hóa cát vẫn khó bền lâu về tài quan, khi phát giàu quá lớn lại dễ bất lợi về thọ mệnh và gặp thêm Hóa Kỵ càng nặng tính hung.',
    ],
    paragraphs: [
      'Theo tiểu chú mục Cự Môn trong thiên Luận Chư Tinh Đồng Vị Viên (Tử Vi Đẩu Số Toàn Thư, bản khắc cổ đời Minh, quyển 5), trong nền cách Cự Cơ tại Dậu vốn có tài quan nhưng không bền (nếu cô bần thì nhiều thọ, còn phát giàu quá lớn lại bị cổ thư xem là dấu hiệu thọ không dài, thêm Hóa Kỵ càng hung), sách chép rằng nếu Thái Tuế tọa tại một trong ba cung Thiên Di, Tài Bạch, Quan Lộc mà gặp Hóa Lộc, Hóa Khoa, Hóa Quyền thì chủ về hoành phát đột ngột; cả chiều phát mạnh lẫn cảnh báo thiếu bền vững và thọ mệnh của câu chủ đều được giữ nguyên song hành.',
    ],
    conditionExtra: 'Câu nguồn đặt trong tiểu chú cách Cự Cơ tại Dậu, gộp ba cung Thiên Di – Tài Bạch – Quan Lộc và nêu Thái Tuế đi kèm Hóa Lộc, Hóa Khoa, Hóa Quyền.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị phân định Thái Tuế bản mệnh với Thái Tuế lưu niên, phạm vi nền cách Cự Cơ tại Dậu, phép tách ba cung Thiên Di – Tài Bạch – Quan Lộc và tổ hợp Khoa Quyền Lộc.',
    cautionVi: 'Lời cảnh báo về thọ mệnh hay hoành phát trong tiểu chú cổ văn chỉ phản ánh quan niệm truyền thống thời xưa, tuyệt đối không dùng để dự báo tài chính hay tuổi thọ của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5, tiểu chú mục Cự Môn).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 6, gender: 1, branchId: 6, branchName: 'Tị' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 9, branchName: 'Thân' },
  },
  {
    discoveryId: 'W13-SRC-04',
    starId: 'thai_tue',
    palace: 'quan_loc',
    sourceId: 'NAJ_W1',
    filePath: W1_TONGYUAN_E,
    startLine: 84,
    endLine: 85,
    clause: '2 巨机酉上化吉者縱有財官也不終〔如值孤貧多有壽巨冨即夭亡加化忌尤\n3 〔凶若太歲坐遷移財官化祿科權橫發〕',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: [
      'COMPOUND_THREE_PALACE_THIEN_DI_TAI_BACH_QUAN_LOC',
      'HUALU_KE_QUAN_COMBINATOR',
      'JUJI_YOU_MENH_PREREQUISITE',
      'TEMPORAL_NATAL_VS_LIUNIAN_TAISUI',
    ],
    unresolvedKey: 'W1_TONGYUAN_THAI_TUE_QUAN_LOC_JUJI_YOU_AND_D7_SCOPE',
    valence: 'MIXED',
    positiveClausesVi: [
      'Theo tiểu chú mục Cự Môn trong bản khắc cổ đời Minh, nếu Thái Tuế tọa tại cung Quan Lộc (cùng nhóm Thiên Di, Tài Bạch) gặp Hóa Lộc, Hóa Khoa, Hóa Quyền thì sách cổ luận chủ về hoành phát.',
    ],
    adverseClausesVi: [
      'Câu chính và phần đầu tiểu chú đồng thời nhấn mạnh nền cách Cự Cơ tại Dậu có tài quan nhưng khó trọn vẹn lâu dài, nếu cô bần thì nhiều thọ nhưng phát giàu quá lớn lại bị cổ thư xem là dấu hiệu thọ không dài và gặp Hóa Kỵ càng tăng hung tính.',
    ],
    paragraphs: [
      'Theo tiểu chú mục Cự Môn trong thiên Luận Chư Tinh Đồng Vị Viên (Tử Vi Đẩu Số Toàn Thư, bản khắc cổ đời Minh, quyển 5), tiếp nối câu chính về cách Cự Cơ tại Dậu tuy có tài quan nhưng không bền (cô bần nhiều thọ, còn phát giàu quá lớn lại bị cổ thư xem là dấu hiệu thọ không dài, thêm Hóa Kỵ càng bất lợi), tiểu chú ghi rằng nếu Thái Tuế tọa tại cung Quan Lộc (trong cụm ba cung Thiên Di, Tài Bạch, Quan Lộc) hội Hóa Lộc, Hóa Khoa, Hóa Quyền thì chủ về hoành phát; hai sắc thái phát đột ngột và cảnh báo của câu chủ được giữ nguyên đầy đủ.',
    ],
    conditionExtra: 'Câu nguồn nằm trong tiểu chú cách Cự Cơ tại Dậu, gộp ba cung Thiên Di – Tài Bạch – Quan Lộc và cần xét đồng thời Thái Tuế cùng Hóa Lộc, Hóa Khoa, Hóa Quyền.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị phân định tầng Thái Tuế bản mệnh với Thái Tuế lưu niên, phạm vi nền cách Cự Cơ tại Dậu và điều kiện tách cung Quan Lộc khỏi cụm ba cung.',
    cautionVi: 'Nhận định cổ văn về hoành phát và sự bền vững của công danh hay thọ mệnh chỉ có giá trị tư liệu lịch sử, không phải lời dự báo sự nghiệp hay tuổi thọ cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 5, tiểu chú mục Cự Môn).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 22, gender: 1, branchId: 6, branchName: 'Tị' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 5, branchName: 'Thìn' },
  },
  {
    discoveryId: 'W13-SRC-05',
    starId: 'thien_khoi',
    palace: 'thien_di',
    sourceId: 'NAJ_W1',
    filePath: W1_GUSUI_F,
    startLine: 99,
    endLine: 99,
    clause: '〔如身命坐魁對宮天鉞身命坐鉞對宮天魁是謂坐貴向／貴更會吉化其貴必然矣〕',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    extraBlocked: [
      'GENG_HUI_JIHUA_ENHANCER_OR_PREREQUISITE',
      'OD_SUP_THAN_01_SHENMING_DUIGONG_SCOPE',
      'ZUOGUI_XIANGGUI_OPPOSITE_THIEN_VIET_AT_MENH',
    ],
    unresolvedKey: 'W1_GUSUI_THIEN_KHOI_THIEN_DI_ZUOGUI_XIANGGUI_SCOPE',
    valence: 'FAVOURABLE',
    positiveClausesVi: [
      'Theo Cốt Tủy Phú Chú Giải (bản khắc cổ đời Minh), khi Mệnh tọa Thiên Việt còn đối cung là cung Thiên Di có Thiên Khôi chiếu về thì thành cách Tọa Quý Hướng Quý, chủ văn chương cái thế; hội thêm cát hóa thì tất nhiên hiển quý.',
    ],
    adverseClausesVi: [],
    paragraphs: [
      'Theo Cốt Tủy Phú Chú Giải trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2), giải thích cho câu Khôi Việt cái thế văn chương, sách chép rõ trường hợp Thân hoặc Mệnh tọa Thiên Việt còn đối cung (ứng với cung Thiên Di của cung Mệnh) có Thiên Khôi chiếu sang thì gọi là cách Tọa Quý Hướng Quý; nếu lại hội thêm các sao cát hóa thì địa vị hiển quý là điều chắc chắn theo lời cổ thư.',
    ],
    conditionExtra: 'Câu chú đòi hỏi trục đối xung Tọa Quý Hướng Quý giữa Thiên Việt tại Mệnh (hoặc Thân) với Thiên Khôi tại đối cung (cung Thiên Di khi xét từ Mệnh), và nhắc thêm yếu tố cát hóa.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị khóa phạm vi đối cung của cung Mệnh thành cung Thiên Di (tách khỏi đối cung riêng của cung Thân), ràng buộc cặp đối xung Thiên Việt tại Mệnh và điều kiện hội thêm cát hóa.',
    cautionVi: 'Tư liệu xuất xứ trực tiếp từ tiểu chú bản khắc cổ đời Minh, phản ánh quan niệm truyền thống về cách Tọa Quý Hướng Quý và không cấu thành lời khẳng định danh vọng cá nhân.',
    attributionVi: 'Theo Cốt Tủy Phú Chú Giải trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 14, gender: 1, branchId: 12, branchName: 'Hợi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
  {
    discoveryId: 'W13-SRC-06',
    starId: 'thien_viet',
    palace: 'thien_di',
    sourceId: 'NAJ_W1',
    filePath: W1_GUSUI_F,
    startLine: 99,
    endLine: 99,
    clause: '〔如身命坐魁對宮天鉞身命坐鉞對宮天魁是謂坐貴向／貴更會吉化其貴必然矣〕',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    extraBlocked: [
      'GENG_HUI_JIHUA_ENHANCER_OR_PREREQUISITE',
      'OD_SUP_THAN_01_SHENMING_DUIGONG_SCOPE',
      'ZUOGUI_XIANGGUI_OPPOSITE_THIEN_KHOI_AT_MENH',
    ],
    unresolvedKey: 'W1_GUSUI_THIEN_VIET_THIEN_DI_ZUOGUI_XIANGGUI_SCOPE',
    valence: 'FAVOURABLE',
    positiveClausesVi: [
      'Theo Cốt Tủy Phú Chú Giải (bản khắc cổ đời Minh), khi Mệnh tọa Thiên Khôi còn đối cung là cung Thiên Di có Thiên Việt chiếu về thì thành cách Tọa Quý Hướng Quý, chủ văn chương cái thế; hội thêm cát hóa thì tất nhiên hiển quý.',
    ],
    adverseClausesVi: [],
    paragraphs: [
      'Theo Cốt Tủy Phú Chú Giải trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2), giải thích cho câu Khôi Việt cái thế văn chương, sách ghi nhận trường hợp Thân hoặc Mệnh tọa Thiên Khôi còn đối cung (ứng với cung Thiên Di của cung Mệnh) có Thiên Việt chiếu sang thì gọi là cách Tọa Quý Hướng Quý; nếu hội thêm cát hóa thì hiển quý theo cách luận truyền thống.',
    ],
    conditionExtra: 'Câu chú yêu cầu thế đối xung Tọa Quý Hướng Quý với Thiên Khôi tọa Mệnh (hoặc Thân) và Thiên Việt ở đối cung (cung Thiên Di của Mệnh), kèm phần tăng cường khi hội cát hóa.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị khóa phạm vi đối cung của Mệnh thành cung Thiên Di (phân biệt với đối cung cung Thân), ràng buộc Thiên Khôi tại Mệnh và điều kiện hội cát hóa.',
    cautionVi: 'Tư liệu xuất xứ trực tiếp từ tiểu chú bản khắc cổ đời Minh, chỉ dùng để tham khảo học thuật về cách Tọa Quý Hướng Quý và không cam kết công danh cho một cá nhân.',
    attributionVi: 'Theo Cốt Tủy Phú Chú Giải trong Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, quyển 2).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 18, gender: 1, branchId: 10, branchName: 'Dậu' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 7, branchName: 'Ngọ' },
  },
  {
    discoveryId: 'W13-SRC-07',
    starId: 'hong_loan',
    palace: 'phu_the',
    sourceId: 'TOAN_THU_WIKISOURCE_J2',
    filePath: W13_WS_EXCERPTS,
    startLine: 11,
    endLine: 12,
    clause: '卯上起子逆数之，数到当生太岁支，坐守此宫红鸾位，对宫天喜不差移，\n年少婚姻喜事奇，老人必主丧其妻，三十年前为吉曜，五十年后不相宜。 ',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: [
      'MARRIAGE_VERSE_VS_EXPLICIT_PHU_THE_SCOPE',
      'OPPOSITE_HONG_HY_AGE_THRESHOLD_30_50',
      'W1_FOLIO_UNCERTAIN_VARIANT_TEXT',
    ],
    unresolvedKey: 'J2_W1_F79_HONG_LOAN_PHU_THE_VARIANT_AND_AGE_30_50_SCOPE',
    valence: 'MIXED',
    positiveClausesVi: [
      'Theo bài quyết An Hồng Loan Thiên Hỷ (quyển 2 Toàn Thư, đối chiếu bản khắc cổ đời Minh quyển 3 tờ 79), trục Hồng Loan tọa thủ – Thiên Hỷ đối chiếu khi tuổi trẻ chủ tin vui hôn nhân kỳ ngộ, trước ba mươi tuổi được xem là cát diệu.',
    ],
    adverseClausesVi: [
      'Cùng bài quyết chép rằng sau năm mươi tuổi thì không còn thích hợp; bản quyển 2 ghi về già chủ nỗi buồn tang thê, còn bản khắc cổ đời Minh tờ 79 bị mờ ở mép gáy sách nên chưa đọc dứt khoát hai chữ cuối câu đầu.',
    ],
    paragraphs: [
      'Theo bài quyết An Hồng Loan Thiên Hỷ trong Tử Vi Đẩu Số Toàn Thư (quyển 2, đối chiếu bản khắc cổ đời Minh quyển 3 tờ 79), bài thơ mô tả thế Hồng Loan tọa thủ và Thiên Hỷ đối chiếu rằng thuở trẻ chủ hỷ sự hôn nhân tốt đẹp, trước ba mươi tuổi là cát diệu, nhưng sau năm mươi tuổi thì không còn thích hợp; riêng vế nói về người cao tuổi có dị điểm văn bản khi bản đời Thanh chép chủ tang thê còn bản khắc đời Minh bị mờ chữ ở mép gáy sách.',
    ],
    conditionExtra: 'Bài quyết áp dụng chung cho trục Hồng Loan – Thiên Hỷ với chủ đề hôn nhân (tương ứng tiền lệ đã lập cho Thiên Hỷ tại cung Phu Thê), gắn mốc tuổi trước ba mươi / sau năm mươi và vết mờ chữ trên bản khắc đời Minh.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về phạm vi ánh xạ bài quyết hôn nhân sang cung Phu Thê, ranh giới thời vận theo mốc tuổi ba mươi – năm mươi và giám định văn bản tờ khắc đời Minh.',
    cautionVi: 'Đây là khẩu quyết cổ kèm dị bản chữ khắc mờ và mốc tuổi ước lệ, tuyệt đối không dùng để suy đoán tuổi thọ hay biến cố tang chế đối với người phối ngẫu của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, bài quyết An Hồng Loan Thiên Hỷ; đối chiếu bản khắc cổ đời Minh quyển 3 tờ 79).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 10, branchName: 'Dậu' },
  },
]);

export const R2B_SPECS = Object.freeze([
  {
    discoveryId: 'W13-SRC-08',
    wave12TrackALineage: 'W12-SRC-22',
    starId: 'tam_thai',
    palace: 'menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    filePath: W13_WS_EXCERPTS,
    startLine: 9,
    endLine: 9,
    clause: '武职论 如武曲七杀坐命庙旺宫又得三台八座加化权禄及天魁天钺并拱主为武职',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    extraBlocked: [
      'COHOST_AND_BRIGHTNESS_PREREQUISITES',
      'PAIR_TAM_THAI_BAT_TOA_DEPENDENCY',
    ],
    unresolvedKey: 'J1_SHIDENGLUN_TAM_THAI_MENH_PAIR_AND_COHOST_SCOPE',
    valence: 'FAVOURABLE',
    positiveClausesVi: [
      'Theo Định Phú Quý Bần Tiện Thập Đẳng Luận (Thông Minh Luận và Võ Chức Luận, đối chiếu đoạn hỏi đáp Văn Xương Văn Khúc), Tam Thai đi cặp cùng Bát Tọa và các cát tinh tam hợp củng chiếu cung Mệnh chủ về rất thông minh, còn khi phối cùng Vũ Khúc – Thất Sát tọa Mệnh miếu vượng thêm Quyền Lộc, Khôi Việt thì chủ theo võ chức.',
    ],
    adverseClausesVi: [],
    paragraphs: [
      'Theo Định Phú Quý Bần Tiện Thập Đẳng Luận ở quyển 1 Tử Vi Đẩu Số Toàn Thư (đối chiếu đoạn hỏi đáp Văn Xương Văn Khúc), trong Thông Minh Luận, sao Tam Thai đi cùng Bát Tọa và các cát tinh như Xương Khúc, Tả Hữu, Phủ Tướng tam hợp củng chiếu cung Mệnh thì chủ người cực kỳ thông minh; trong Võ Chức Luận, khi Vũ Khúc và Thất Sát tọa Mệnh ở đất miếu vượng lại được Tam Thai, Bát Tọa cùng Quyền Lộc, Khôi Việt củng chiếu thì chủ theo nghiệp võ chức.',
    ],
    conditionExtra: 'Nguyên văn luôn đặt Tam Thai đi cặp cùng Bát Tọa trong tổ hợp tam hợp củng chiếu cung Mệnh kèm các chính tinh và cát tinh quy định; loại trừ hoàn toàn thuật ngữ ba cung kẹp thượng – trung – hạ đài.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về điều kiện phụ thuộc cặp đôi Tam Thai – Bát Tọa cùng các chính tinh, cát tinh và miếu vượng đi kèm tại cung Mệnh.',
    cautionVi: 'Đây là lời phân loại cách cục cổ điển trong Thập Đẳng Luận, mang tính tư liệu văn bản và không dùng để khẳng định năng lực hay nghề nghiệp của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 1, Định Phú Quý Bần Tiện Thập Đẳng Luận; đối chiếu đoạn hỏi đáp Văn Xương Văn Khúc).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 12, branchName: 'Hợi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    discoveryId: 'W13-SRC-09',
    wave12TrackALineage: 'W12-SRC-03',
    starId: 'bat_toa',
    palace: 'menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    filePath: W13_WS_EXCERPTS,
    startLine: 9,
    endLine: 9,
    clause: '武职论 如武曲七杀坐命庙旺宫又得三台八座加化权禄及天魁天钺并拱主为武职',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    extraBlocked: [
      'COHOST_AND_BRIGHTNESS_PREREQUISITES',
      'PAIR_TAM_THAI_BAT_TOA_DEPENDENCY',
    ],
    unresolvedKey: 'J1_SHIDENGLUN_BAT_TOA_MENH_PAIR_AND_COHOST_SCOPE',
    valence: 'FAVOURABLE',
    positiveClausesVi: [
      'Theo Định Phú Quý Bần Tiện Thập Đẳng Luận (Thông Minh Luận và Võ Chức Luận, đối chiếu đoạn hỏi đáp Văn Xương Văn Khúc), Bát Tọa đi cặp cùng Tam Thai và các cát tinh tam hợp củng chiếu cung Mệnh chủ về trí tuệ cực kỳ thông minh, còn khi phối cùng Vũ Khúc – Thất Sát tọa Mệnh miếu vượng thêm Quyền Lộc, Khôi Việt thì chủ làm võ chức.',
    ],
    adverseClausesVi: [],
    paragraphs: [
      'Theo Định Phú Quý Bần Tiện Thập Đẳng Luận ở quyển 1 Tử Vi Đẩu Số Toàn Thư (đối chiếu đoạn hỏi đáp Văn Xương Văn Khúc), sao Bát Tọa xuất hiện song hành với Tam Thai cùng nhóm Xương Khúc, Tả Hữu, Phủ Tướng tam hợp củng chiếu cung Mệnh thì chủ người rất thông minh; khi Vũ Khúc và Thất Sát tọa Mệnh miếu vượng gặp thêm Tam Thai, Bát Tọa và Quyền Lộc, Khôi Việt củng họp thì sách cổ xếp vào cách võ chức.',
    ],
    conditionExtra: 'Toàn bộ ngữ liệu tại cung Mệnh đều đặt Bát Tọa đi cặp với Tam Thai trong tổ hợp nhiều sao củng chiếu; loại trừ hoàn toàn cách gọi nhóm sáu cung hay điển cố phẩm trật.',
    exclusionVi: 'Giữ trạng thái chưa xác định để tuân thủ quy tắc phụ thuộc cặp đôi Tam Thai – Bát Tọa (không tự suy nghĩa đơn lẻ ngoài câu ghép cặp) và các điều kiện chính tinh, miếu vượng đi kèm.',
    cautionVi: 'Đây là câu phân hạng truyền thống trong Thập Đẳng Luận, chỉ mang tính khảo cứu cổ thư và không phải kết luận chắc chắn về trí tuệ hay nghề nghiệp cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 1, Định Phú Quý Bần Tiện Thập Đẳng Luận; đối chiếu đoạn hỏi đáp Văn Xương Văn Khúc).',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 18, gender: 1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
  },
  {
    discoveryId: 'W13-SRC-10',
    wave12TrackALineage: 'W12-SRC-23',
    starId: 'tam_thai',
    palace: 'quan_loc',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_ZIWEI,
    startLine: 3,
    endLine: 3,
    clause: '若居官祿身命，三宮最要左右守衛。天相祿馬交馳，不落空亡，更坐生鄉，可為貴論。 如魁鉞三臺星會吉星。則三臺八座矣。',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    extraBlocked: [
      'KUIYUE_SANTAI_HUI_JIXING_COMBINATOR',
      'ZIWEI_COHOST_AND_QUAN_LOC_SHEN_MING_SCOPE',
    ],
    unresolvedKey: 'QA_ZIWEI_TAM_THAI_QUAN_LOC_COHOST_AND_PALACE_SCOPE',
    valence: 'FAVOURABLE',
    positiveClausesVi: [
      'Theo đoạn hỏi đáp về sao Tử Vi, trong mạch ba cung Quan Lộc, Thân, Mệnh, nếu có Thiên Khôi, Thiên Việt và sao Tam Thai hội hợp cùng cát tinh thì sách cổ luận đạt phẩm trật cao quý.',
    ],
    adverseClausesVi: [],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi đáp về sao Tử Vi), trong mạch luận về Tử Vi cư ba cung Quan Lộc, Thân và Mệnh, sách chép rằng nếu gặp Thiên Khôi, Thiên Việt và sao Tam Thai hội cùng các cát tinh thì đạt địa vị cao quý bậc quan trọng thần thời xưa; chỉ vế điều kiện nêu rõ tên sao Tam Thai được ghi nhận tại đây, còn cách nói ba cung kẹp ở đầu đoạn và điển cố phẩm trật ở vế kết quả đều được tách riêng.',
    ],
    conditionExtra: 'Vế điều kiện đặt trong mạch Tử Vi cư ba cung Quan Lộc, Thân, Mệnh và đòi hỏi hội cùng Thiên Khôi, Thiên Việt và cát tinh; không suy rộng điển cố phẩm trật cuối câu sang sao Bát Tọa.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị tách cung Quan Lộc khỏi cụm Quan Lộc – Thân – Mệnh và chuẩn hóa tổ hợp đồng hội Tử Vi, Khôi Việt, Tam Thai cùng các cát tinh.',
    cautionVi: 'Phẩm trật quan chế thời xưa trong câu hỏi đáp chỉ mang tính ước lệ cổ văn, không dùng để cam kết địa vị hay chức vụ cho một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi đáp sao Tử Vi.',
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 10, gender: 1, branchId: 12, branchName: 'Hợi' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 5, branchName: 'Thìn' },
  },
  {
    discoveryId: 'W13-SRC-11',
    starId: 'bat_toa',
    palace: 'tu_tuc',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_DUONG,
    startLine: 3,
    endLine: 3,
    clause: '男女宮得八座，加吉星在廟旺地，主生貴子，權柄不小。',
    requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
    extraBlocked: [
      'BAT_TOA_SOLO_VS_PAIR_AND_MING_COLLATION',
      'THAI_DUONG_COHOST_AND_MIAOWANG_PREREQUISITE',
    ],
    unresolvedKey: 'QA_DUONG_BAT_TOA_TU_TUC_SOLO_AND_THAI_DUONG_SCOPE',
    valence: 'FAVOURABLE',
    positiveClausesVi: [
      'Theo đoạn hỏi đáp về sao Thái Dương, khi cung Nam Nữ (cung Tử Tức) được sao Bát Tọa, lại thêm cát tinh ở đất miếu vượng thì sách cổ luận chủ sinh con quý hiển, nắm quyền bính không nhỏ.',
    ],
    adverseClausesVi: [],
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh, đoạn hỏi đáp về sao Thái Dương), khi Thái Dương tại cung Nam Nữ (tức cung Tử Tức) được sao Bát Tọa đi cùng và gia thêm cát tinh ở đất miếu vượng thì sách cổ luận chủ về đường con cái quý hiển, có quyền bính lớn; đây là câu nêu trực tiếp Bát Tọa ở vế điều kiện tại cung Tử Tức, khác với các điển cố phẩm trật hay nhóm sáu cung.',
    ],
    conditionExtra: 'Câu nguồn đặt dưới bài luận sao Thái Dương tại cung Tử Tức (Nam Nữ cung), yêu cầu Thái Dương ở đất miếu vượng kèm cát tinh và chỉ ghi đơn lẻ tên sao Bát Tọa (chưa có bản khắc đời Minh đối chiếu trên đĩa).',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về việc dùng đơn tinh Bát Tọa không kèm Tam Thai, đối chiếu dị bản đời Minh và điều kiện Thái Dương miếu vượng kèm cát tinh; các cảnh báo chung của cung Tử Tức được giữ kèm đầy đủ.',
    cautionVi: 'Đây là cách diễn giải truyền thống trong cổ thư về tượng con cái quý hiển, không cấu thành dự đoán chắc chắn về sinh sản hay tương lai con cái của một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (bản đời Thanh), phần hỏi đáp sao Thái Dương.',
    relationExtra: `${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.text}`,
    hostUnresolved: { day: 1, month: 1, year: 1978, hour: 12, gender: 1, branchId: 4, branchName: 'Mão' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 10, branchName: 'Dậu' },
  },
  {
    discoveryId: 'W13-SRC-12',
    starId: 'dau_quan',
    palace: 'menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J2',
    filePath: W13_WS_EXCERPTS,
    startLine: 16,
    endLine: 17,
    clause: '斗君，正月初一日管事，遇吉断吉，遇凶断凶，如太岁二限美，\n若斗君正月初一日值在某宫过度，逢凶杀也主其年有得失灾病官非，依月限断之。',
    requiredDecisions: [DK.SUP_ZONE],
    extraBlocked: [
      'D7_TEMPORAL_DAU_QUAN_OVERPASS_SCOPE',
      'GENERAL_TRANSIT_RULE_AT_END_OF_MENH_SECTION',
    ],
    unresolvedKey: 'J2_1317_DAU_QUAN_MENH_D7_TEMPORAL_OVERPASS_SCOPE',
    valence: 'MIXED',
    positiveClausesVi: [
      'Theo đoạn cuối mục Mệnh Cung ở quyển 2 Toàn Thư, Đẩu Quân quản sự từ ngày mùng một tháng Giêng, gặp cát tinh thì luận theo chiều cát.',
    ],
    adverseClausesVi: [
      'Cùng đoạn văn nêu rõ khi gặp hung sát thì luận theo chiều hung; ngay cả khi Thái Tuế và nhị hạn tốt đẹp, nếu Đẩu Quân quá độ qua cung nào gặp hung sát thì năm ấy vẫn chủ được mất, tai bệnh hoặc quan phi, xét theo nguyệt hạn.',
    ],
    paragraphs: [
      'Theo đoạn cuối mục Mệnh Cung trong Tử Vi Đẩu Số Toàn Thư (quyển 2), Đẩu Quân quản sự kể từ ngày mùng một tháng Giêng, hễ gặp cát thì luận cát, gặp hung thì luận hung; dù Thái Tuế và đại tiểu hạn đều tốt đẹp, nếu Đẩu Quân ngày mùng một tháng Giêng quá độ qua cung nào gặp hung sát thì trong năm vẫn chủ về được mất, tai bệnh hoặc quan phi và phải xét tiếp theo nguyệt hạn. Nội dung này mang bản chất quy tắc thời vận quá độ chung đặt cuối mục Mệnh Cung chứ không phải câu luận bản mệnh đứng độc lập.',
    ],
    conditionExtra: 'Câu nguồn là quy tắc lưu niên và nguyệt hạn quá độ theo mốc ngày mùng một tháng Giêng đặt ở cuối mục Mệnh Cung, nối tiếp trọn bộ mười hai cung chức năng của Đẩu Quân.',
    exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị về quy ước thời vận quá độ của Đẩu Quân và ranh giới giữa quy tắc quá độ chung tại cuối mục Mệnh Cung với lá số bản mệnh.',
    cautionVi: 'Đây là quy tắc xem vận hạn theo lịch cổ trong Toàn Thư, tuyệt đối không dùng để đưa ra dự đoán biến cố, bệnh tật hay kiện tụng theo thời điểm cho một cá nhân.',
    attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, đoạn cuối mục Mệnh Cung).',
    hostUnresolved: { day: 7, month: 2, year: 1978, hour: 8, gender: 1, branchId: 11, branchName: 'Tuất' },
    negative: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 1, branchName: 'Tí' },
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
    name: 'R2',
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

function buildWave13Candidate(spec, fileCache, discSha) {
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
  assertCondition(Boolean(starVn && palVn && schoolMeta), `Missing metadata for ${unitId}`);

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

  const p2Unit = {
    unitId,
    starId: spec.starId,
    palace: spec.palace,
    encodeStatus: 'PARTIAL_EXTRA_OPERANDS_UNRESOLVED',
    gate: 'PENDING_EXT_DOMAIN_RULINGS_INERT',
    requiredDecisions: [...spec.requiredDecisions].sort(cmpStr),
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: spec.palace, starId: spec.starId },
        { op: 'unresolved', key: spec.unresolvedKey, reason: spec.unresolvedKey },
      ],
    },
  };

  const controls = {
    hostUnresolved: makeControlEntry(spec.hostUnresolved, 'UNRESOLVED', [spec.unresolvedKey], true),
    negative: makeControlEntry(spec.negative, 'NO_MATCH', [`HOST_ABSENT:${spec.starId}@${spec.palace}`], false),
  };
  const expectedStatuses = {
    hostUnresolved: 'UNRESOLVED',
    negative: 'NO_MATCH',
  };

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
    wave13DiscoveryProvenance: {
      discoveryId: spec.discoveryId,
      discoveriesPackageSha256: discSha,
      ...(spec.wave12TrackALineage ? { wave12TrackALineage: spec.wave12TrackALineage } : {}),
    },
    anchors: {
      hostStarId: spec.starId,
      functionPalaceId: spec.palace,
      cohostStarIds: [],
      cohostMode: 'NAMED_IN_CONDITION',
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
        cohostStarIds: [],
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

export function verifyZeroOverlapWith216AndQuarantines(candidates) {
  const excl = loadCanonicalExclusionSet();
  const seenCells = new Set();
  const seenUnits = new Set();
  for (const cand of candidates) {
    assertCondition(!seenCells.has(cand.cell), `Duplicate Wave 13 candidate cell: ${cand.cell}`);
    assertCondition(!seenUnits.has(cand.unitId), `Duplicate Wave 13 candidate unitId: ${cand.unitId}`);
    assertCondition(!excl.in178.has(cand.cell), `Overlap with 178-cell pipeline forbidden: ${cand.cell}`);
    assertCondition(!excl.w12.has(cand.cell), `Overlap with 38 Wave 12 cells forbidden: ${cand.cell}`);
    assertCondition(!excl.barred.has(cand.cell), `Overlap with 43 barred/quarantined/unreachable cells forbidden: ${cand.cell}`);
    seenCells.add(cand.cell);
    seenUnits.add(cand.unitId);
  }
  return {
    existingBaseline178Count: excl.in178.size,
    wave12AuthoredCount: excl.w12.size,
    previousPipelineCount: excl.in178.size + excl.w12.size,
    barredOrQuarantinedCount: excl.barred.size,
    netNewWave13CellCount: seenCells.size,
    cumulativePipelineCellCount: excl.in178.size + excl.w12.size + seenCells.size,
  };
}

function makeBatchPackage(batchId, candidates, extraMeta = {}) {
  const reqDecisions = [...new Set(candidates.flatMap((c) => c.conditionsAndExceptions.p2Unit.requiredDecisions))].sort(cmpStr);
  const reqContracts = [...new Set(reqDecisions.map((d) => d.split('#')[0]))].sort(cmpStr);
  const base = {
    schema: 'b3.supporting-wave5-release-batch/1',
    batchId,
    campaign: 'supporting-wave13-anti2',
    wave: 'supporting-wave13-candidates',
    ownerTrack: 'Anti 2 (Knowledge Production)',
    ...extraMeta,
    tier: 'TIER_2_EXT_BLOCKER_GATED',
    status: 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    requiredContracts: reqContracts,
    requiredDecisionKeys: reqDecisions,
    candidateCount: candidates.length,
    distinctCellCount: new Set(candidates.map((c) => c.cell)).size,
    candidates,
  };
  return { ...base, packageSha256: sha256Lf(canonicalJson(base)) };
}

export function buildWave13SupportingBatches({ cachedAuthority = null, chartCache = null } = {}) {
  const discDoc = JSON.parse(lf(fs.readFileSync(W13_DISCOVERIES_PATH, 'utf8')));
  const discSha = discDoc.packageSha256;

  const fileCache = new Map();
  for (const rel of SOURCE_FILES_ALL) {
    const text = lf(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
    fileCache.set(rel, { text, lines: text.split('\n'), fileSha: sha256Lf(text) });
  }

  const r2aCandidates = R2A_SPECS.map((s) => buildWave13Candidate(s, fileCache, discSha));
  const r2bCandidates = R2B_SPECS.map((s) => buildWave13Candidate(s, fileCache, discSha));
  const r2cCandidates = R2C_SPECS.map((s) => buildWave13Candidate(s, fileCache, discSha));
  const r2dCandidates = R2D_SPECS.map((s) => buildWave13Candidate(s, fileCache, discSha));
  const allCandidates = [...r2aCandidates, ...r2bCandidates, ...r2cCandidates, ...r2dCandidates];

  const overlapProof = verifyZeroOverlapWith216AndQuarantines(allCandidates);
  assertCondition(overlapProof.netNewWave13CellCount === 25, `Expected 25 net-new Wave 13 cells, got ${overlapProof.netNewWave13CellCount}`);

  const r2aPkg = makeBatchPackage('batch-r2a-w1-palace-and-axis', r2aCandidates, {
    phase: 'WAVE13_PR2_R2AB',
    wave13DiscoveryPackageSha256: discSha,
  });
  const r2bPkg = makeBatchPackage('batch-r2b-qing-taizuo-and-dauquan', r2bCandidates, {
    phase: 'WAVE13_PR2_R2AB',
    wave13DiscoveryPackageSha256: discSha,
  });
  const r2cPkg = makeBatchPackage('batch-r2c-dai-hao-palaces', r2cCandidates, {
    phase: 'WAVE13_PR3_R2CD',
    wave13DiscoveryPackageSha256: discSha,
  });
  const r2dPkg = makeBatchPackage('batch-r2d-tieu-hao-palaces', r2dCandidates, {
    phase: 'WAVE13_PR3_R2CD',
    wave13DiscoveryPackageSha256: discSha,
  });

  const authority = cachedAuthority ?? loadPublishedDomainAuthority(REPO_ROOT, Date.now());
  assertCondition(V3_DOMAIN_AUTHORITY_V2_BASE === '048371b397227c5c585fb26be3c106e1a71eddd7', 'Unexpected V2 authority base');
  const cache = chartCache ?? createChartCastCache();

  const preflight = preflightSupportingBatches({
    repoRoot: REPO_ROOT,
    authority,
    chartCache: cache,
    inputs: [],
    inlineBatches: [
      { label: 'batch-r2a-w1-palace-and-axis', document: r2aPkg },
      { label: 'batch-r2b-qing-taizuo-and-dauquan', document: r2bPkg },
      { label: 'batch-r2c-dai-hao-palaces', document: r2cPkg },
      { label: 'batch-r2d-tieu-hao-palaces', document: r2dPkg },
    ],
  });
  assertCondition(
    preflight.preflightValid === true && preflight.errors.length === 0 && preflight.conflicts.length === 0,
    `R2A..R2D preflight failed: ${JSON.stringify({ errors: preflight.errors, conflicts: preflight.conflicts })}`,
  );
  assertCondition(preflight.summary.candidateCount === 25 && preflight.summary.distinctCellCount === 25, 'Expected 25 R2A..R2D cells');

  const combinedPreflight = preflightSupportingBatches({
    repoRoot: REPO_ROOT,
    authority,
    chartCache: cache,
    inputs: [],
    inlineBatches: [
      { label: 'batch-q1-khong-kiep-j2-cohost', document: JSON.parse(lf(fs.readFileSync(Q1_BATCH_PATH, 'utf8'))) },
      { label: 'batch-q2-j2-j3-palace-clauses', document: JSON.parse(lf(fs.readFileSync(Q2_BATCH_PATH, 'utf8'))) },
      { label: 'batch-q3-naj-w1-classical', document: JSON.parse(lf(fs.readFileSync(Q3_BATCH_PATH, 'utf8'))) },
      { label: 'batch-q4-j1-fawei-w1-fixed', document: JSON.parse(lf(fs.readFileSync(Q4_BATCH_PATH, 'utf8'))) },
      { label: 'batch-r1-qing-qa-palace-clauses', document: JSON.parse(lf(fs.readFileSync(W12_R1A_PATH, 'utf8'))) },
      { label: 'batch-r1-w1-j2-palace-and-ring-clauses', document: JSON.parse(lf(fs.readFileSync(W12_R1B_PATH, 'utf8'))) },
      { label: 'batch-r1-track-a-phase2-expansion', document: JSON.parse(lf(fs.readFileSync(W12_R1C_PATH, 'utf8'))) },
      { label: 'batch-r2a-w1-palace-and-axis', document: r2aPkg },
      { label: 'batch-r2b-qing-taizuo-and-dauquan', document: r2bPkg },
      { label: 'batch-r2c-dai-hao-palaces', document: r2cPkg },
      { label: 'batch-r2d-tieu-hao-palaces', document: r2dPkg },
    ],
  });
  assertCondition(
    combinedPreflight.preflightValid === true && combinedPreflight.errors.length === 0 && combinedPreflight.conflicts.length === 0,
    `Combined Q1..Q4 + R1A..R1C + R2A..R2D preflight failed: ${JSON.stringify({ errors: combinedPreflight.errors, conflicts: combinedPreflight.conflicts })}`,
  );
  assertCondition(combinedPreflight.summary.candidateCount === 103 && combinedPreflight.summary.distinctCellCount === 103, 'Expected 103 combined classical cells');

  const allTargetActive = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
  for (const cand of allCandidates) {
    const starMeta = getStarById(cand.starId);
    assertCondition(
      Boolean(starMeta?.displayName) && cand.editorial.conditionVi.includes(starMeta.displayName),
      `conditionVi on ${cand.unitId} must include canonical star displayName "${starMeta?.displayName}"`,
    );
    assertCondition(validPublicEditorial(cand.editorial) === true, `validPublicEditorial failed on ${cand.unitId}`);
    assertCondition(
      rightsWordingIn({ ...cand.editorial, sourceExplanationVi: cand.editorial.detailVi }) === false,
      `rightsWordingIn hit on ${cand.unitId}`,
    );
    for (const textVal of [
      ...cand.editorial.paragraphs,
      cand.editorial.conditionVi,
      cand.editorial.exclusionVi,
      cand.editorial.cautionVi,
      cand.editorial.detailVi,
      cand.editorial.relationNoticeVi,
      cand.editorial.attributionVi,
      cand.editorial.sourceDisclosureVi,
    ]) {
      assertCondition(
        personalPredictionHits(textVal).length === 0,
        `personalPredictionHits on ${cand.unitId}: ${JSON.stringify(personalPredictionHits(textVal))}`,
      );
    }
    for (const [ctrlKey, ctrl] of Object.entries(cand.witnesses.engineCastControls)) {
      const cast = cache.cast(ctrl.input);
      assertCondition(Boolean(cast?.chart?.ok), `Failed to cast control ${cand.unitId}.${ctrlKey}`);
      const ev = evaluateSupportingPendingUnit({
        p2Unit: cand.conditionsAndExceptions.p2Unit,
        chart: cast.chart,
        active: allTargetActive,
      });
      assertCondition(ev.status === ctrl.expectedStatus, `Status mismatch on ${cand.unitId}.${ctrlKey}: ${ev.status} != ${ctrl.expectedStatus}`);
      assertCondition(JSON.stringify(ev.reasons) === JSON.stringify(ctrl.expectedReasons), `Reasons mismatch on ${cand.unitId}.${ctrlKey}`);
    }
  }

  return { r2aPkg, r2bPkg, r2cPkg, r2dPkg, preflight, combinedPreflight, overlapProof };
}

function buildReadmeMarkdown(r2aPkg, r2bPkg, r2cPkg, r2dPkg, overlapProof) {
  const formatRow = (c, i) =>
    `| ${i + 1} | \`${c.unitId}\` | \`${c.cell}\` | \`${c.sourceProvenance.sourceId}\` | [${path.basename(c.sourceProvenance.filePath)}](../../../../${c.sourceProvenance.filePath}) L${c.sourceProvenance.line}${c.sourceProvenance.endLine !== c.sourceProvenance.line ? `-${c.sourceProvenance.endLine}` : ''} | \`${c.conditionsAndExceptions.p2Unit.requiredDecisions.join(', ')}\` | \`WITHHELD\` |`;

  return `# Anti 2 Wave 13 — Supporting-Star Contextual Candidate Batches (\`R2A\`, \`R2B\`, \`R2C\` & \`R2D\`)

> **Governance Lock (\`INERT\` / \`WITHHELD\`):** All 25 candidates across [\`batch-r2a-w1-palace-and-axis.v1.json\`](batch-r2a-w1-palace-and-axis.v1.json), [\`batch-r2b-qing-taizuo-and-dauquan.v1.json\`](batch-r2b-qing-taizuo-and-dauquan.v1.json), [\`batch-r2c-dai-hao-palaces.v1.json\`](batch-r2c-dai-hao-palaces.v1.json), and [\`batch-r2d-tieu-hao-palaces.v1.json\`](batch-r2d-tieu-hao-palaces.v1.json) are strictly \`publication: "WITHHELD"\`, \`registrationStatus: "NOT_REGISTERED"\`, \`registeredInV3Release: false\`, \`interpretationAllowed: false\`, \`sourceAuthentication: "UNRESOLVED"\`, and \`rights: "UNRESOLVED"\`.

## Pipeline Accounting & Disjointness Proof

- **Previous pipeline:** \`${overlapProof.previousPipelineCount}\` cells (\`178\` baseline + \`38\` Wave 12 \`R1A..R1C\`) + \`${overlapProof.barredOrQuarantinedCount}\` barred/quarantined/unreachable = \`259\` excluded.
- **Wave 13 total net-new cells (\`R2A..R2D\`):** \`${overlapProof.netNewWave13CellCount}\` distinct cells (\`0\` overlap; cumulative pipeline \`216 -> ${overlapProof.cumulativePipelineCellCount} / 948\`; combined \`Q1..Q4 + R1A..R1C + R2A..R2D\` preflight = \`103\` expansion classical cells, \`0\` errors, \`0\` conflicts).
- **Batch Digests:**
  - [\`batch-r2a-w1-palace-and-axis.v1.json\`](batch-r2a-w1-palace-and-axis.v1.json) (\`7\` cells): \`packageSha256 = ${r2aPkg.packageSha256}\`
  - [\`batch-r2b-qing-taizuo-and-dauquan.v1.json\`](batch-r2b-qing-taizuo-and-dauquan.v1.json) (\`5\` cells): \`packageSha256 = ${r2bPkg.packageSha256}\`
  - [\`batch-r2c-dai-hao-palaces.v1.json\`](batch-r2c-dai-hao-palaces.v1.json) (\`6\` cells): \`packageSha256 = ${r2cPkg.packageSha256}\`
  - [\`batch-r2d-tieu-hao-palaces.v1.json\`](batch-r2d-tieu-hao-palaces.v1.json) (\`7\` cells): \`packageSha256 = ${r2dPkg.packageSha256}\`
- **Anti 2 -> Anti 1 Handoffs:** [\`HANDOFF_ANTI1_R2AB.md\`](HANDOFF_ANTI1_R2AB.md) (\`12\` cells) & [\`HANDOFF_ANTI1_R2CD.md\`](HANDOFF_ANTI1_R2CD.md) (\`13\` cells).

## Batch R2A — \`batch-r2a-w1-palace-and-axis.v1.json\` (7 Net-New Cells)

| # | Unit ID | Cell | Source ID | Primary Classical Locator | Required Decisions | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${r2aPkg.candidates.map(formatRow).join('\n')}

## Batch R2B — \`batch-r2b-qing-taizuo-and-dauquan.v1.json\` (5 Net-New Cells)

| # | Unit ID | Cell | Source ID | Primary Classical Locator | Required Decisions | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${r2bPkg.candidates.map(formatRow).join('\n')}

## Batch R2C — \`batch-r2c-dai-hao-palaces.v1.json\` (6 Net-New Cells)

| # | Unit ID | Cell | Source ID | Primary Classical Locator | Required Decisions | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${r2cPkg.candidates.map(formatRow).join('\n')}

## Batch R2D — \`batch-r2d-tieu-hao-palaces.v1.json\` (7 Net-New Cells)

| # | Unit ID | Cell | Source ID | Primary Classical Locator | Required Decisions | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${r2dPkg.candidates.map(formatRow).join('\n')}

## Deterministic Verification

\`\`\`bash
node docs/engineering/release-preparation/supporting-wave13-candidates/build-and-verify.mjs --check
node --test backend/test/supportingWave13Candidates.test.mjs
\`\`\`
`;
}

function buildHandoffR2abMarkdown(r2aPkg, r2bPkg) {
  const all = [...r2aPkg.candidates, ...r2bPkg.candidates];
  const unitRows = all
    .map((c, i) => `| ${i + 1} | \`${c.unitId}\` | \`${c.cell}\` | \`${c.sourceProvenance.clauseSha256.slice(0, 12)}\` | \`${c.clausePolarity.overallValence}\` | \`${c.conditionsAndExceptions.p2Unit.requiredDecisions.join(', ')}\` | \`${c.conditionsAndExceptions.extraBlockedOperands.join('; ')}\` |`)
    .join('\n');

  return `# Anti 2 -> Anti 1 Handoff Package — Wave 13 Batches \`R2A\` & \`R2B\` (12 Net-New Cells)

1. **Batch IDs & Package Digests:**
   - \`batch-r2a-w1-palace-and-axis\` (\`7\` cells): \`packageSha256 = ${r2aPkg.packageSha256}\`
   - \`batch-r2b-qing-taizuo-and-dauquan\` (\`5\` cells): \`packageSha256 = ${r2bPkg.packageSha256}\`
   - Upstream discovery manifest: [\`wave13-supporting-source-discoveries.v1.json\`](../supporting-wave13-source-expansion/wave13-supporting-source-discoveries.v1.json) (\`packageSha256 = ${r2aPkg.wave13DiscoveryPackageSha256}\`)
2. **Unit IDs (\`12\`):** ${all.map((c) => `\`${c.unitId}\``).join(', ')}.
3. **Net-New Distinct Cells:** \`12\` (\`0\` overlap with \`178\` baseline, \`38\` Wave 12, or \`43\` barred/quarantined/unreachable; pipeline \`216 -> 228 / 948\`).
4. **Verified Source Passages & Digests:** All 12 candidates bind verbatim on-disk LF spans (\`fileLfSha256\`, \`lineSha256\`, \`clauseSha256\`) across Ming NAJ \`W1\` (\`w1_dingju_C.txt\`, \`w1_tongyuan_E.txt\`, \`w1_gusui_F.txt\`), Qing Q&A (\`qa-ziwei-excerpt.txt\`, \`qa-duong-excerpt.txt\`), and SHA-1-verified bounded Wikisource excerpts (\`ws-toan-thu-wave13-excerpts.txt\`).
5. **School Disagreements & Edition Variants:** Preserved explicitly on \`thien_la:menh\` / \`dia_vong:menh\` (Ming \`辰休戌囚\` vs Qing abbreviated line), \`hong_loan:phu_the\` (Ming \`[喪/喜]其[妻?]\` gutter uncertainty vs Qing \`丧其妻\`), and \`bat_toa:tu_tuc\` (Qing-only solo \`八座\` awaiting Ming collation). Zero *Tân Biên* (\`OD-SRC-TB-01\`), *Trung Châu*, or \`DZ1485\` contamination.
6. **Semantic Predicates:** Every unit encodes \`star_present(palace, starId)\` + explicit fail-closed \`op: "unresolved"\` leaf with \`selfExclusionApplied: true\`.
7. **\`ENGINE_CAST\` Witnesses:** \`24\` numeric server-cast controls (\`12\` \`hostUnresolved\` -> \`UNRESOLVED\`, \`12\` \`negative\` -> \`NO_MATCH\`), validated via \`validateChartInput\` + \`evaluateSupportingPendingUnit\`.
8. **Rights & Authenticity Status:** \`sourceAuthentication: "UNRESOLVED"\`, \`rights: "UNRESOLVED"\`, \`publication: "WITHHELD"\`, \`registeredInV3Release: false\`, \`interpretationAllowed: false\`.
9. **Required Domain Decisions:** \`MDC-SUPCTX/1#SUP-ZONE\` (active in V2 base), \`MDC-SUPGRP/1#SUP-GRP\` (INERT), plus open gates \`GATE-PLATE-NAJ-03\`, \`GATE-RIGHTS-WIKISOURCE-02\`, \`GATE-BRANCH-LOCUS-LAVONG-06\`, \`GATE-D7-TEMPORAL-SCOPE-07\`, \`GATE-BAT-TOA-SOLO-COLLATION-08\`, and \`OD-SUP-THAN-01\`.
10. **Independent Verification Verdict:** Phase E Independent Read-Only Evidence Verifier: **\`VERDICT: PASS\`** (\`12/12\` verified, all mandatory caveats enforced).
11. **Release-Readiness Classification:** \`TIER_2_EXT_BLOCKER_GATED\` — \`PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT\` (\`0\` ready for immediate public release; \`0\` registered or released by Anti 2).
12. **Remaining Blockers:** Owner adoption of \`MDC-SUPGRP/1\`, \`MDC-D7/1\` temporal rules, fixed-branch La Võng ruling, \`OD-SUP-THAN-01\`, human paleographic sign-off on \`NAJ W1\` plates, Wikisource rights gate, and subsequent independent \`gemini-4-carbon-high\` editorial review.

## Per-Unit Summary Table

| # | Unit ID | Cell | Clause SHA | Polarity | Required Decisions | Extra Blocked Operands |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${unitRows}
`;
}

function buildHandoffR2cdMarkdown(r2cPkg, r2dPkg) {
  const all = [...r2cPkg.candidates, ...r2dPkg.candidates];
  const unitRows = all
    .map((c, i) => `| ${i + 1} | \`${c.unitId}\` | \`${c.cell}\` | \`${c.sourceProvenance.clauseSha256.slice(0, 12)}\` | \`${c.clausePolarity.overallValence}\` | \`${c.conditionsAndExceptions.p2Unit.requiredDecisions.join(', ')}\` | \`${c.conditionsAndExceptions.extraBlockedOperands.join('; ')}\` |`)
    .join('\n');

  return `# Anti 2 -> Anti 1 Handoff Package — Wave 13 Batches \`R2C\` & \`R2D\` (13 Net-New Đại Hao / Tiểu Hao Cells)

1. **Batch IDs & Package Digests:**
   - \`batch-r2c-dai-hao-palaces\` (\`6\` cells): \`packageSha256 = ${r2cPkg.packageSha256}\`
   - \`batch-r2d-tieu-hao-palaces\` (\`7\` cells): \`packageSha256 = ${r2dPkg.packageSha256}\`
   - Upstream discovery manifest: [\`wave13-supporting-source-discoveries.v1.json\`](../supporting-wave13-source-expansion/wave13-supporting-source-discoveries.v1.json) (\`packageSha256 = ${r2cPkg.wave13DiscoveryPackageSha256}\`)
2. **Unit IDs (\`13\`):** ${all.map((c) => `\`${c.unitId}\``).join(', ')}.
3. **Net-New Distinct Cells:** \`13\` (\`0\` overlap with \`178\` baseline, \`38\` Wave 12, \`12\` \`R2A/R2B\`, or \`43\` barred/quarantined/unreachable; cumulative pipeline \`228 -> 241 / 948\`).
4. **Verified Source Passages & Digests:** \`11\` candidates bind verbatim on-disk LF spans in \`derived-juan2.txt\` (corroborated by \`qa-duong-excerpt.txt:15\` & Wikisource \`7913704\` L85/L122), plus \`2\` \`phu_mau\` candidates binding byte-exact Wikisource \`7913704\` L86 in \`ws-toan-thu-wave13-excerpts.txt:3\`. Converts all 6 remaining Wave 12 Hao discoveries (\`W12-SRC-06/07/10/39/40/43\`).
5. **School Disagreements & Textual Crux Resolution (\`W13-CRUX-01\`):** Byte-exact check of Wikisource \`7913704\` L122 resolves Wave 12's misread \`逢之則喜\` -> canonical \`專在擎羊耗殺。逢之則害妻妾亦然\` ("harm"), aligning 〈斗數準繩〉 with 〈形性賦〉 and \`卷二\`. \`tieu_hao:dien_trach\` (\`J2:779\` \`破軍...耗忌全無\`) proves internally that bare \`耗\` != \`破軍\`. Zero *Tân Biên* (\`OD-SRC-TB-01\`), *Trung Châu*, or \`DZ1485\` contamination.
6. **Semantic Predicates:** Every unit encodes \`star_present(palace, starId)\` + explicit fail-closed \`op: "unresolved"\` leaf enforcing \`OPEN:P2-HAO-IDENTITY\` with \`selfExclusionApplied: true\`.
7. **\`ENGINE_CAST\` Witnesses:** \`26\` numeric server-cast controls (\`13\` \`hostUnresolved\` -> \`UNRESOLVED\`, \`13\` \`negative\` -> \`NO_MATCH\`), bringing total Wave 13 verified controls to \`50\`.
8. **Rights & Authenticity Status:** \`sourceAuthentication: "UNRESOLVED"\`, \`rights: "UNRESOLVED"\`, \`publication: "WITHHELD"\`, \`registeredInV3Release: false\`, \`interpretationAllowed: false\`.
9. **Required Domain Decisions:** \`MDC-SUPCTX/1#SUP-ZONE\` (active in V2 base), \`MDC-SUPGRP/1#SUP-GRP\` (INERT), \`GATE-P2-HAO-IDENTITY-05\` (\`OPEN:P2-HAO-IDENTITY\`), \`GATE-RIGHTS-IZTRO-01\` (\`11\` cells), and \`GATE-RIGHTS-WIKISOURCE-02\` (\`2\` cells).
10. **Independent Verification Verdict:** Phase E Independent Read-Only Evidence Verifier: **\`VERDICT: PASS\`** (\`13/13\` verified; \`OD-H5\` \`phu_mau\` & \`tu_tuc\` + \`J2:604\` mandatory notices enforced).
11. **Release-Readiness Classification:** \`TIER_2_EXT_BLOCKER_GATED\` — \`PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT\` (\`0\` ready for immediate public release; \`0\` registered or released by Anti 2).
12. **Remaining Blockers:** Owner ruling on bare \`耗\` token binding (\`dai_hao\` vs \`tieu_hao\` — \`GATE-P2-HAO-IDENTITY-05\`), Owner adoption of \`MDC-SUPGRP/1\`, \`iztro\` / Wikisource rights gates, and subsequent independent \`gemini-4-carbon-high\` editorial review.

## Per-Unit Summary Table

| # | Unit ID | Cell | Clause SHA | Polarity | Required Decisions | Extra Blocked Operands |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${unitRows}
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

  const { r2aPkg, r2bPkg, r2cPkg, r2dPkg, overlapProof } = buildWave13SupportingBatches();
  const r2aText = serializeJson(r2aPkg);
  const r2bText = serializeJson(r2bPkg);
  const r2cText = serializeJson(r2cPkg);
  const r2dText = serializeJson(r2dPkg);
  const readmeText = lf(buildReadmeMarkdown(r2aPkg, r2bPkg, r2cPkg, r2dPkg, overlapProof));
  const handoffAbText = lf(buildHandoffR2abMarkdown(r2aPkg, r2bPkg));
  const handoffCdText = lf(buildHandoffR2cdMarkdown(r2cPkg, r2dPkg));

  if (doWrite) {
    fs.mkdirSync(CANDIDATES_DIR, { recursive: true });
    fs.writeFileSync(R2A_BATCH_PATH, r2aText, 'utf8');
    fs.writeFileSync(R2B_BATCH_PATH, r2bText, 'utf8');
    fs.writeFileSync(R2C_BATCH_PATH, r2cText, 'utf8');
    fs.writeFileSync(R2D_BATCH_PATH, r2dText, 'utf8');
    fs.writeFileSync(README_PATH, readmeText, 'utf8');
    fs.writeFileSync(HANDOFF_R2AB_PATH, handoffAbText, 'utf8');
    fs.writeFileSync(HANDOFF_R2CD_PATH, handoffCdText, 'utf8');
    fs.writeFileSync(__filename, lf(fs.readFileSync(__filename, 'utf8')), 'utf8');
    const haoSpecsPath = path.join(CANDIDATES_DIR, 'r2cd-hao-specs.mjs');
    fs.writeFileSync(haoSpecsPath, lf(fs.readFileSync(haoSpecsPath, 'utf8')), 'utf8');
    console.log(
      `WROTE R2A (7, ${r2aPkg.packageSha256.slice(0, 12)}), R2B (5, ${r2bPkg.packageSha256.slice(0, 12)}), `
      + `R2C (6, ${r2cPkg.packageSha256.slice(0, 12)}), R2D (7, ${r2dPkg.packageSha256.slice(0, 12)})`,
    );
  }

  if (doCheck) {
    for (const [p, expected] of [
      [R2A_BATCH_PATH, r2aText],
      [R2B_BATCH_PATH, r2bText],
      [R2C_BATCH_PATH, r2cText],
      [R2D_BATCH_PATH, r2dText],
      [README_PATH, readmeText],
      [HANDOFF_R2AB_PATH, handoffAbText],
      [HANDOFF_R2CD_PATH, handoffCdText],
    ]) {
      const raw = fs.readFileSync(p);
      assertCondition(!raw.includes(0x0d), `CRLF found in ${p}`);
      assertCondition(raw.toString('utf8') === expected, `Deterministic mismatch in ${path.relative(REPO_ROOT, p)}`);
    }
    const selfRaw = fs.readFileSync(__filename);
    assertCondition(!selfRaw.includes(0x0d), `CRLF found in ${__filename}`);
    const haoSpecsRaw = fs.readFileSync(path.join(CANDIDATES_DIR, 'r2cd-hao-specs.mjs'));
    assertCondition(!haoSpecsRaw.includes(0x0d), 'CRLF found in r2cd-hao-specs.mjs');
    console.log('PASS Wave 13 R2A..R2D check: 25/25 net-new cells (216 -> 241 / 948), preflightValid=true, combined103=true, 0 errors, 0 conflicts');
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
