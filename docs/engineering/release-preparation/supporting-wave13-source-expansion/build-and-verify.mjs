#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Anti 2 Wave 13 Source Expansion:
 *   1. `wave13-supporting-source-discoveries.v1.json`:
 *      25 genuinely new Supporting-Star x functional-palace classical source discoveries strictly inside
 *      the 689-cell eligible pool (`0` overlap with the 178 existing pipeline cells, `0` overlap with
 *      the 38 Wave 12 authored candidate cells, `0` overlap with the 43 barred/quarantined/unreachable cells;
 *      converts all 9/9 previously unbuilt Wave 12 Track A discoveries + 16 brand-new classical discoveries),
 *      each bound to exact on-disk classical primary text spans (Ming NAJ W1, Qing J1/J2/QA, or bounded
 *      SHA-1-verified Wikisource pinned revisions `7913704` / `1963110`), exact LF SHA-256 digests,
 *      faithful Vietnamese summaries preserving favourable & adverse polarity (OD-INTERP-01/02),
 *      resolved Wave 12 `逢之則害` textual crux, explicit 6 rejected outcome-only leads,
 *      exhaustion proof over the remaining 664 eligible cells, and live-verified numeric `ENGINE_CAST` witnesses.
 *   2. `wave13-source-rights-triage.v1.json`:
 *      Provenance, edition transmission, rights & open Owner decision gate accounting across all 25 cells.
 *
 * Strictly INERT / FAIL-CLOSED:
 * - Never modifies `v3-release.v1.json`, `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, `runTests.mjs`, or `frontend/`.
 * - `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`,
 *   `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
 * - Enforces pure LF (`\n`) endings and canonical `packageSha256` self-digests.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { getPalaceById } from '../../../../backend/src/engine/palaceCatalog.js';
import { getStarById } from '../../../../backend/src/engine/starCatalog.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { rightsWordingIn } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { createChartCastCache } from '../../../../scripts/release/preflight-supporting-batches.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const OUT_DIR = __dirname;
export const DISCOVERIES_PATH = path.join(OUT_DIR, 'wave13-supporting-source-discoveries.v1.json');
export const TRIAGE_PATH = path.join(OUT_DIR, 'wave13-source-rights-triage.v1.json');
export const README_PATH = path.join(OUT_DIR, 'README.md');
export const TRIAGE_MD_PATH = path.join(OUT_DIR, 'SOURCE_PROVENANCE_AND_RIGHTS_TRIAGE.md');

export const PARTITION_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/ownership-and-948-cell-partition.v1.json',
);
export const W12_R1A_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave12-candidates/batch-r1-qing-qa-palace-clauses.v1.json',
);
export const W12_R1B_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave12-candidates/batch-r1-w1-j2-palace-and-ring-clauses.v1.json',
);
export const W12_R1C_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave12-candidates/batch-r1-track-a-phase2-expansion.v1.json',
);

const W1_DINGJU_C = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt';
const W1_TONGYUAN_E = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt';
const W1_GUSUI_F = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt';
const W1_F79_C = 'docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt';
const QA_ZIWEI = 'docs/knowledge/research/knowledge-first-batch-9/qa-ziwei-excerpt.txt';
const QA_DUONG = 'docs/knowledge/research/knowledge-first-batch-10/qa-duong-excerpt.txt';
const WS1_V3 = 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt';
const DERIVED_J2 = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const W13_WS_EXCERPTS = 'docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt';

export const ALL_SOURCE_FILES = Object.freeze([
  W1_DINGJU_C,
  W1_TONGYUAN_E,
  W1_GUSUI_F,
  W1_F79_C,
  QA_ZIWEI,
  QA_DUONG,
  WS1_V3,
  DERIVED_J2,
  W13_WS_EXCERPTS,
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

const SOURCE_STREAM_META = Object.freeze({
  NAJ_W1: Object.freeze({
    sourceId: 'NAJ_W1',
    parentSourceId: 'ziwei-quanshu-tradition',
    rightsEntryId: 'NAJ-OBJECT',
    editionTitle: '《新鋟希夷陳先生紫微斗數全書》明刊本（日本國立公文書館內閣文庫 子060-0001）',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (bản khắc cổ đời Minh, Nội Các Văn Khố Nhật Bản)',
  }),
  TOAN_THU_QING_QA: Object.freeze({
    sourceId: 'TOAN_THU_QING_QA',
    parentSourceId: 'ziwei-quanshu-tradition',
    rightsEntryId: 'WS-CONTRIB',
    editionTitle: '《紫微斗數全書》卷一〈諸星問答論〉（清本系統摘錄）',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (Chư Tinh Vấn Đáp Luận, bản đời Thanh)',
  }),
  TOAN_THU_WIKISOURCE_J1: Object.freeze({
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    parentSourceId: 'ziwei-quanshu-tradition',
    rightsEntryId: 'WS-CONTRIB',
    editionTitle: '《紫微斗數全書》卷一（維基文庫 oldid=7913704，sha1=b13e1db3...）',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 1, đối chiếu bản Wikisource 7913704)',
  }),
  TOAN_THU_WIKISOURCE_J2: Object.freeze({
    sourceId: 'TOAN_THU_WIKISOURCE_J2',
    parentSourceId: 'ziwei-quanshu-tradition',
    rightsEntryId: 'WS-CONTRIB',
    editionTitle: '《紫微斗數全書》卷二（維基文庫 oldid=1963110，sha1=0e567caa...）',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, đối chiếu bản Wikisource 1963110)',
  }),
  TOAN_THU_J2: Object.freeze({
    sourceId: 'TOAN_THU_J2',
    parentSourceId: 'ziwei-quanshu-tradition',
    rightsEntryId: 'IZ-TRANSCRIPTION',
    editionTitle: '《紫微斗數全書》卷二〈諸星入十二宮〉（derived-juan2.txt）',
    schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, mục Chư Tinh Nhập Thập Nhị Cung)',
  }),
});

export const WAVE13_DISCOVERY_SPECS = Object.freeze([
  // --- Batch R2A: Ming NAJ W1 Direct Palace & Opposite-Axis Clauses (7 cells) ---
  {
    discoveryId: 'W13-SRC-01',
    targetBatch: 'R2A',
    starId: 'thien_la',
    starNameHan: '天羅（羅網）',
    palaceId: 'menh',
    sourceId: 'NAJ_W1',
    filePath: W1_DINGJU_C,
    startLine: 18,
    endLine: 19,
    chapter: '卷之二 ○十二宮諸星失陷貧賤論（冊1 f71R c9-c10）',
    clause: '辰戌\n10 紫破朝羅網辰休戌囚',
    corroboratingPaths: [`${W13_WS_EXCERPTS}:14`],
    wave12TrackALineage: null,
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo Thập Nhị Cung Chư Tinh Thất Hãm Bần Tiện Luận (quyển 2 bản Minh W1), khi Mệnh lập tại cung Thìn (Thiên La) có Tử Vi, Phá Quân triều hoặc đồng độ La Võng thì sách cổ luận là Thìn hưu (khí bị hưu trệ, thuộc cách thất hãm kém đẹp); đối chiếu quyển 2 mục Kình Dương nhập nam mệnh chép thêm nếu gặp Kình Dương và chủ tinh Mệnh yếu thì cổ văn cảnh báo một cơn trọng bệnh nguy hiểm tính mạng (nhất tật mộng hoàng tuyền).',
    applicabilityConditions: 'Mệnh lập tại cung Thìn (địa vị Thiên La) kèm Tử Vi – Phá Quân triều/đồng độ La Võng trong mạch luận thất hãm cung Mệnh.',
    unresolvedOperands: [
      'OPEN:LA-VONG-BRANCH-LOCUS-VS-STAR-ENTITY',
      'OPEN:BRANCH-THIN-TUAT-LA-VONG-DISJUNCTION',
      'OPEN:CHAO-ZONE-OCCUPY-VS-FACE',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
    editionAndSchoolNotes: 'Bản Minh W1 và bản Thanh Wikisource quyển 1 L801 đều ghi 辰戌紫破朝羅網; quyển 2 L1124 (Kình Dương nam mệnh) ghép thêm điều kiện Kình Dương, nhị hạn xung và chủ tinh yếu. Không lấy văn bản DZ1485 hay Tân Biên.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 16, gender: 1 },
    expectedBranchId: 5,
    expectedBranchName: 'Thìn',
  },
  {
    discoveryId: 'W13-SRC-02',
    targetBatch: 'R2A',
    starId: 'dia_vong',
    starNameHan: '地網（羅網）',
    palaceId: 'menh',
    sourceId: 'NAJ_W1',
    filePath: W1_DINGJU_C,
    startLine: 18,
    endLine: 19,
    chapter: '卷之二 ○十二宮諸星失陷貧賤論（冊1 f71R c9-c10）',
    clause: '辰戌\n10 紫破朝羅網辰休戌囚',
    corroboratingPaths: [`${W13_WS_EXCERPTS}:14`],
    wave12TrackALineage: null,
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo Thập Nhị Cung Chư Tinh Thất Hãm Bần Tiện Luận (quyển 2 bản Minh W1), khi Mệnh lập tại cung Tuất (Địa Võng) có Tử Vi, Phá Quân triều hoặc đồng độ La Võng thì sách cổ luận là Tuất tù (bị trói buộc giam hãm, thuộc nhóm thất hãm bần tiện); đối chiếu quyển 2 L1124 nêu thêm khi gặp Kình Dương và chủ tinh Mệnh yếu thì cổ văn cảnh báo một cơn trọng bệnh nguy hiểm tính mạng (nhất tật mộng hoàng tuyền).',
    applicabilityConditions: 'Mệnh lập tại cung Tuất (địa vị Địa Võng) kèm Tử Vi – Phá Quân triều/đồng độ La Võng trong mạch luận thất hãm cung Mệnh.',
    unresolvedOperands: [
      'OPEN:LA-VONG-BRANCH-LOCUS-VS-STAR-ENTITY',
      'OPEN:BRANCH-THIN-TUAT-LA-VONG-DISJUNCTION',
      'OPEN:CHAO-ZONE-OCCUPY-VS-FACE',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
    editionAndSchoolNotes: 'Bản Minh W1 ghi đủ hai chữ 辰休戌囚 (bản Thanh Wikisource quyển 1 L801 rút gọn chỉ giữ 辰戌紫破朝羅網). Không dùng Tân Biên hay DZ1485.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 4, gender: 1 },
    expectedBranchId: 11,
    expectedBranchName: 'Tuất',
  },
  {
    discoveryId: 'W13-SRC-03',
    targetBatch: 'R2A',
    starId: 'thai_tue',
    starNameHan: '太歲',
    palaceId: 'tai_bach',
    sourceId: 'NAJ_W1',
    filePath: W1_TONGYUAN_E,
    startLine: 84,
    endLine: 85,
    chapter: '卷之五 ○論諸星同位垣各司所宜分別富貴貧賤夭壽 · 巨門（冊2 f56R c2-c3）',
    clause: '2 巨机酉上化吉者縱有財官也不終〔如值孤貧多有壽巨冨即夭亡加化忌尤\n3 〔凶若太歲坐遷移財官化祿科權橫發〕',
    corroboratingPaths: [],
    wave12TrackALineage: null,
    polarity: 'MIXED',
    meaningVi: 'Theo tiểu chú mục Cự Môn trong thiên Luận Chư Tinh Đồng Vị Viên (quyển 5 bản Minh W1), trong nền cách Cự Cơ tại Dậu vốn có tài quan nhưng không bền (nếu cô bần thì nhiều thọ, còn phát giàu lớn lại bị cổ thư xem là dấu hiệu thọ không dài, thêm Hóa Kỵ càng hung), sách ghi nếu Thái Tuế tọa tại cung Tài Bạch (liệt kê cùng Thiên Di, Quan Lộc) gặp Hóa Lộc, Hóa Khoa, Hóa Quyền thì chủ hoành phát; giữ đủ cả sắc thái phát mạnh lẫn cảnh báo không bền của câu chủ.',
    applicabilityConditions: 'Thái Tuế tọa cung Tài Bạch kèm Hóa Lộc, Hóa Khoa hoặc Hóa Quyền, nằm trong tiểu chú của cách Cự Cơ tại Dậu.',
    unresolvedOperands: [
      'OPEN:NATAL-TAISUI-VS-ANNUAL-LIUNIAN-TAISUI',
      'OPEN:JUJI-YOU-MENH-PREREQUISITE',
      'OPEN:HUALU-KE-QUAN-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
    editionAndSchoolNotes: 'Tiểu chú bản khắc cổ đời Minh W1; cần quyết nghị phân định Sinh Niên Thái Tuế bản mệnh và Lưu Niên Thái Tuế (MDC-D7/1) cũng như phạm vi 3 cung Thiên Di – Tài Bạch – Quan Lộc.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 6, gender: 1 },
    expectedBranchId: 6,
    expectedBranchName: 'Tị',
  },
  {
    discoveryId: 'W13-SRC-04',
    targetBatch: 'R2A',
    starId: 'thai_tue',
    starNameHan: '太歲',
    palaceId: 'quan_loc',
    sourceId: 'NAJ_W1',
    filePath: W1_TONGYUAN_E,
    startLine: 84,
    endLine: 85,
    chapter: '卷之五 ○論諸星同位垣各司所宜分別富貴貧賤夭壽 · 巨門（冊2 f56R c2-c3）',
    clause: '2 巨机酉上化吉者縱有財官也不終〔如值孤貧多有壽巨冨即夭亡加化忌尤\n3 〔凶若太歲坐遷移財官化祿科權橫發〕',
    corroboratingPaths: [],
    wave12TrackALineage: null,
    polarity: 'MIXED',
    meaningVi: 'Theo tiểu chú mục Cự Môn (quyển 5 bản Minh W1), trên nền cách Cự Cơ tại Dậu vốn có tài quan nhưng khó bền (nếu cô bần thì nhiều thọ, còn phát giàu lớn lại bị cổ thư xem là dấu hiệu thọ không dài, thêm Hóa Kỵ càng hung), nếu Thái Tuế tọa cung Quan Lộc (cùng nhóm Thiên Di, Tài Bạch) gặp Hóa Lộc, Hóa Khoa, Hóa Quyền thì sách cổ luận chủ hoành phát; bảo toàn song song vế hoành phát và cảnh báo bất chung của câu chính.',
    applicabilityConditions: 'Thái Tuế tọa cung Quan Lộc kèm Hóa Lộc, Hóa Khoa hoặc Hóa Quyền, đặt trong tiểu chú cách Cự Cơ tại Dậu.',
    unresolvedOperands: [
      'OPEN:NATAL-TAISUI-VS-ANNUAL-LIUNIAN-TAISUI',
      'OPEN:JUJI-YOU-MENH-PREREQUISITE',
      'OPEN:HUALU-KE-QUAN-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
    editionAndSchoolNotes: 'Tiểu chú bản khắc cổ đời Minh W1; chữ 官 trong cụm 遷移財官 là cách gọi chuẩn của cung Quan Lộc trong toàn bộ văn bản W1.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 22, gender: 1 },
    expectedBranchId: 6,
    expectedBranchName: 'Tị',
  },
  {
    discoveryId: 'W13-SRC-05',
    targetBatch: 'R2A',
    starId: 'thien_khoi',
    starNameHan: '天魁',
    palaceId: 'thien_di',
    sourceId: 'NAJ_W1',
    filePath: W1_GUSUI_F,
    startLine: 99,
    endLine: 99,
    chapter: '卷之二 ○斗數骨髓賦註解 · 魁鉞蓋世文章（冊1 f42L c10 + f43R c1）',
    clause: '〔如身命坐魁對宮天鉞身命坐鉞對宮天魁是謂坐貴向／貴更會吉化其貴必然矣〕',
    corroboratingPaths: [],
    wave12TrackALineage: null,
    polarity: 'FAVOURABLE',
    meaningVi: 'Theo Cốt Tủy Phú Chú Giải (quyển 2 bản Minh W1), khi Mệnh (hoặc Thân Mệnh) tọa Thiên Việt còn đối cung (cung Thiên Di của Mệnh) có Thiên Khôi chiếu về thì gọi là cách Tọa Quý Hướng Quý, chủ văn chương cái thế; nếu hội thêm cát hóa thì tất nhiên hiển quý.',
    applicabilityConditions: 'Thiên Khôi tọa cung Thiên Di (đối cung của Mệnh) đối xung với Thiên Việt tại Mệnh, càng cát khi hội thêm cát hóa.',
    unresolvedOperands: [
      'OPEN:OD-SUP-THAN-01-SHENMING-DUIGONG-SCOPE',
      'OPEN:ZUOGUI-XIANGGUI-PAIR-DEPENDENCY',
      'OPEN:GENG-HUI-JIHUA',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Xuất xứ trực tiếp từ tiểu chú bản khắc cổ đời Minh NAJ W1 (hoàn toàn độc lập với bản Jielan 2016 bị cách ly theo EX-CONTAM-02).',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 14, gender: 1 },
    expectedBranchId: 12,
    expectedBranchName: 'Hợi',
  },
  {
    discoveryId: 'W13-SRC-06',
    targetBatch: 'R2A',
    starId: 'thien_viet',
    starNameHan: '天鉞',
    palaceId: 'thien_di',
    sourceId: 'NAJ_W1',
    filePath: W1_GUSUI_F,
    startLine: 99,
    endLine: 99,
    chapter: '卷之二 ○斗數骨髓賦註解 · 魁鉞蓋世文章（冊1 f42L c10 + f43R c1）',
    clause: '〔如身命坐魁對宮天鉞身命坐鉞對宮天魁是謂坐貴向／貴更會吉化其貴必然矣〕',
    corroboratingPaths: [],
    wave12TrackALineage: null,
    polarity: 'FAVOURABLE',
    meaningVi: 'Theo Cốt Tủy Phú Chú Giải (quyển 2 bản Minh W1), khi Mệnh (hoặc Thân Mệnh) tọa Thiên Khôi còn đối cung (cung Thiên Di của Mệnh) có Thiên Việt chiếu về thì gọi là cách Tọa Quý Hướng Quý, chủ văn chương cái thế; nếu hội thêm cát hóa thì tất nhiên hiển quý.',
    applicabilityConditions: 'Thiên Việt tọa cung Thiên Di (đối cung của Mệnh) đối xung với Thiên Khôi tại Mệnh, càng cát khi hội thêm cát hóa.',
    unresolvedOperands: [
      'OPEN:OD-SUP-THAN-01-SHENMING-DUIGONG-SCOPE',
      'OPEN:ZUOGUI-XIANGGUI-PAIR-DEPENDENCY',
      'OPEN:GENG-HUI-JIHUA',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Xuất xứ trực tiếp từ tiểu chú bản khắc cổ đời Minh NAJ W1 (hoàn toàn độc lập với EX-CONTAM-02).',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 18, gender: 1 },
    expectedBranchId: 10,
    expectedBranchName: 'Dậu',
  },
  {
    discoveryId: 'W13-SRC-07',
    targetBatch: 'R2A',
    starId: 'hong_loan',
    starNameHan: '紅鸞',
    palaceId: 'phu_the',
    sourceId: 'TOAN_THU_WIKISOURCE_J2',
    filePath: W13_WS_EXCERPTS,
    startLine: 11,
    endLine: 12,
    chapter: '卷二·安紅鸞天喜訣（對校明刊本 W1 卷三 f79R c1-c2）',
    clause: '卯上起子逆数之，数到当生太岁支，坐守此宫红鸾位，对宫天喜不差移，\n年少婚姻喜事奇，老人必主丧其妻，三十年前为吉曜，五十年后不相宜。 ',
    corroboratingPaths: [`${W1_F79_C}:8-9`],
    wave12TrackALineage: null,
    polarity: 'MIXED',
    meaningVi: 'Theo khẩu quyết An Hồng Loan Thiên Hỷ (quyển 2 Toàn Thư, đối chiếu bản Minh W1 quyển 3 tờ 79), trục Hồng Loan tọa thủ – Thiên Hỷ đối chiếu chủ hỷ sự hôn nhân tốt đẹp lúc tuổi trẻ và trước ba mươi tuổi là cát diệu, nhưng sau năm mươi tuổi lại không hợp và bản Thanh chép về già dễ gặp nỗi buồn mất vợ (bản Minh W1 tờ 79 bị mờ mép gáy sách ở hai chữ cuối).',
    applicabilityConditions: 'Hồng Loan tại cung Phu Thê trong mạch khẩu quyết đối xứng với Thiên Hỷ (tương ứng tiền lệ P2:thien_hy:phu_the:1 của batch-q4), kèm mốc tuổi trước 30 và sau 50.',
    unresolvedOperands: [
      'OPEN:OPPOSITE-HONG-HY-AGE-THRESHOLD-30-50',
      'OPEN:W1-FOLIO-UNCERTAIN-VARIANT-TEXT',
      'OPEN:MARRIAGE-VERSE-VS-EXPLICIT-PHU-THE-SCOPE',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
    editionAndSchoolNotes: 'Đối xứng trực tiếp với tiền lệ P2:thien_hy:phu_the:1 trong batch-q4-j1-fawei-w1-fixed; bảo toàn trọn vẹn chữ khắc mờ [喪/喜]其[妻?] ở W1 f79R và tuyệt đối không diễn giải thành tiên đoán sinh tử cá nhân.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 0, gender: 1 },
    expectedBranchId: 11,
    expectedBranchName: 'Tuất',
  },

  // --- Batch R2B: Qing J1/QA/WS1 Tam Thai, Bat Toa & J2 Dau Quan Menh (5 cells) ---
  {
    discoveryId: 'W13-SRC-08',
    targetBatch: 'R2B',
    starId: 'tam_thai',
    starNameHan: '三台（三臺）',
    palaceId: 'menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    filePath: W13_WS_EXCERPTS,
    startLine: 9,
    endLine: 9,
    chapter: '卷一·定富貴貧賤十等論（武職論，對校〈聰明論〉L743 及〈問流年昌曲〉）',
    clause: '武职论 如武曲七杀坐命庙旺宫又得三台八座加化权禄及天魁天钺并拱主为武职',
    corroboratingPaths: [`${W13_WS_EXCERPTS}:7`, `${WS1_V3}:8`, `${QA_ZIWEI}:3`],
    wave12TrackALineage: 'W12-SRC-22',
    polarity: 'FAVOURABLE',
    meaningVi: 'Theo Định Phú Quý Bần Tiện Thập Đẳng Luận (Thông Minh Luận và Võ Chức Luận, đối chiếu đoạn hỏi đáp Văn Xương Văn Khúc), sao Tam Thai đi cùng Bát Tọa và các cát tinh tam hợp củng chiếu cung Mệnh chủ về rất thông minh, còn khi đi cùng Vũ Khúc – Thất Sát tọa Mệnh miếu vượng thêm Quyền Lộc, Khôi Việt thì chủ theo nghiệp võ chức.',
    applicabilityConditions: 'Tam Thai đồng cung hoặc tam hợp củng chiếu cung Mệnh đi cặp cùng Bát Tọa và các tổ hợp cát tinh quy định trong Thông Minh Luận / Võ Chức Luận.',
    unresolvedOperands: [
      'OPEN:PAIR-TAM-THAI-BAT-TOA-DEPENDENCY',
      'OPEN:COHOST-AND-BRIGHTNESS-PREREQUISITES',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Chuyển hóa từ phát hiện W12-SRC-22 với bản trích có mã băm trên đĩa; loại trừ hoàn toàn câu 上/中/下三臺 ở qa-ziwei:3 theo quy tắc chống đồng âm GR-04.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 2, gender: 1 },
    expectedBranchId: 12,
    expectedBranchName: 'Hợi',
  },
  {
    discoveryId: 'W13-SRC-09',
    targetBatch: 'R2B',
    starId: 'bat_toa',
    starNameHan: '八座',
    palaceId: 'menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    filePath: W13_WS_EXCERPTS,
    startLine: 9,
    endLine: 9,
    chapter: '卷一·定富貴貧賤十等論（武職論，對校〈聰明論〉L743 及〈問流年昌曲〉）',
    clause: '武职论 如武曲七杀坐命庙旺宫又得三台八座加化权禄及天魁天钺并拱主为武职',
    corroboratingPaths: [`${W13_WS_EXCERPTS}:7`, `${WS1_V3}:8`],
    wave12TrackALineage: 'W12-SRC-03',
    polarity: 'FAVOURABLE',
    meaningVi: 'Theo Định Phú Quý Bần Tiện Thập Đẳng Luận (Thông Minh Luận và Võ Chức Luận, đối chiếu đoạn hỏi đáp Văn Xương Văn Khúc), sao Bát Tọa đi cặp cùng Tam Thai và các cát tinh tam hợp củng chiếu cung Mệnh chủ về trí tuệ cực kỳ thông minh, còn khi phối cùng Vũ Khúc – Thất Sát tọa Mệnh miếu vượng thêm Quyền Lộc, Khôi Việt thì chủ làm võ chức.',
    applicabilityConditions: 'Bát Tọa đồng cung hoặc tam hợp củng chiếu cung Mệnh đi cặp cùng Tam Thai và các cát tinh trong Thông Minh Luận / Võ Chức Luận.',
    unresolvedOperands: [
      'OPEN:PAIR-TAM-THAI-BAT-TOA-DEPENDENCY',
      'OPEN:COHOST-AND-BRIGHTNESS-PREREQUISITES',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Chuyển hóa từ W12-SRC-03 với bản trích có mã băm trên đĩa; tuân thủ nghiêm ngặt OD-SUP-PAIR-01 (không tự tách nghĩa đơn lẻ của Bát Tọa khỏi cặp Tam Thai – Bát Tọa) và loại trừ điển cố 六宮名曰八座 (GR-04).',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 18, gender: 1 },
    expectedBranchId: 4,
    expectedBranchName: 'Mão',
  },
  {
    discoveryId: 'W13-SRC-10',
    targetBatch: 'R2B',
    starId: 'tam_thai',
    starNameHan: '三台（三臺星）',
    palaceId: 'quan_loc',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_ZIWEI,
    startLine: 3,
    endLine: 3,
    chapter: '卷一·諸星問答論·問紫微所主若何',
    clause: '若居官祿身命，三宮最要左右守衛。天相祿馬交馳，不落空亡，更坐生鄉，可為貴論。 如魁鉞三臺星會吉星。則三臺八座矣。',
    corroboratingPaths: [],
    wave12TrackALineage: 'W12-SRC-23',
    polarity: 'FAVOURABLE',
    meaningVi: 'Theo đoạn hỏi đáp về sao Tử Vi (Chư Tinh Vấn Đáp Luận), khi Tử Vi cư cung Quan Lộc (cùng mạch ba cung Quan Lộc, Thân, Mệnh) mà có Thiên Khôi, Thiên Việt cùng sao Tam Thai hội với các cát tinh thì sách cổ luận đạt địa vị cao quý bậc Tam Công Bát Tọa.',
    applicabilityConditions: 'Sao Tam Thai (三臺星 trong vế điều kiện) hội cùng Khôi Việt, cát tinh trong mạch Tử Vi cư Quan Lộc – Thân – Mệnh.',
    unresolvedOperands: [
      'OPEN:ZIWEI-COHOST-AND-PALACE-SCOPE',
      'OPEN:KUIYUE-SANTAI-HUI-JIXING-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Chuyển hóa từ W12-SRC-23; chỉ trích riêng vế điều kiện 如魁鉞三臺星會吉星, loại trừ câu 上/中/下三臺 và giữ nguyên lệnh loại trừ bat_toa:quan_loc theo EX-FF-05 / GR-04 (vì 八座 ở cuối câu là điển cố phẩm trật).',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 10, gender: 1 },
    expectedBranchId: 12,
    expectedBranchName: 'Hợi',
  },
  {
    discoveryId: 'W13-SRC-11',
    targetBatch: 'R2B',
    starId: 'bat_toa',
    starNameHan: '八座',
    palaceId: 'tu_tuc',
    sourceId: 'TOAN_THU_QING_QA',
    filePath: QA_DUONG,
    startLine: 3,
    endLine: 3,
    chapter: '卷一·諸星問答論·問太陽所主若何',
    clause: '男女宮得八座，加吉星在廟旺地，主生貴子，權柄不小。',
    corroboratingPaths: [],
    wave12TrackALineage: null,
    polarity: 'FAVOURABLE',
    meaningVi: 'Theo đoạn hỏi đáp về sao Thái Dương (Chư Tinh Vấn Đáp Luận), khi Thái Dương tại cung Nam Nữ (cung Tử Tức) được sao Bát Tọa, lại thêm cát tinh ở đất miếu vượng thì sách cổ luận chủ sinh quý tử, nắm quyền bính không nhỏ.',
    applicabilityConditions: 'Bát Tọa hội/đồng cung cùng Thái Dương ở miếu vượng và thêm cát tinh tại cung Tử Tức (Nam Nữ cung).',
    unresolvedOperands: [
      'OPEN:THAI-DUONG-COHOST-AND-MIAOWANG-PREREQUISITE',
      'OPEN:BAT-TOA-SOLO-VS-PAIR-AND-MING-COLLATION',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Bát Tọa đứng làm tân ngữ trực tiếp ở vế điều kiện (得八座 tại 男女宮), không phải điển cố phẩm trật hay nhóm 6 cung (GR-04); cần giữ cổng đối chiếu bản Minh (văn bản hiện chỉ có bản Thanh trên đĩa) và vấn đề đơn tinh Bát Tọa không kèm Tam Thai.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 12, gender: 1 },
    expectedBranchId: 4,
    expectedBranchName: 'Mão',
  },
  {
    discoveryId: 'W13-SRC-12',
    targetBatch: 'R2B',
    starId: 'dau_quan',
    starNameHan: '斗君（鬥君）',
    palaceId: 'menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J2',
    filePath: W13_WS_EXCERPTS,
    startLine: 16,
    endLine: 17,
    chapter: '卷二·一 命宮（末尾斗君條，Wikisource 1963110 L1317-1318）',
    clause: '斗君，正月初一日管事，遇吉断吉，遇凶断凶，如太岁二限美，\n若斗君正月初一日值在某宫过度，逢凶杀也主其年有得失灾病官非，依月限断之。',
    corroboratingPaths: [],
    wave12TrackALineage: null,
    polarity: 'MIXED',
    meaningVi: 'Theo đoạn cuối mục Mệnh Cung ở quyển 2 Toàn Thư (bản Wikisource 1963110, bị lược sót trong derived-juan2.txt), Đẩu Quân quản sự từ ngày mùng một tháng Giêng, gặp cát luận cát, gặp hung luận hung; dù Thái Tuế và nhị hạn tốt đẹp, nếu Đẩu Quân ngày mùng một tháng Giêng quá độ qua cung nào mà gặp hung sát thì năm ấy vẫn chủ được mất, tai bệnh hoặc quan phi, xét theo nguyệt hạn.',
    applicabilityConditions: 'Đẩu Quân tại cung Mệnh (hoàn tất đủ 12/12 cung chức năng của Đẩu Quân cùng 11 cung CAT3E); nguyên văn mang tính nguyên tắc lưu niên/nguyệt hạn quá độ đặt ở cuối mục Mệnh Cung.',
    unresolvedOperands: [
      'OPEN:D7-TEMPORAL-DAU-QUAN-OVERPASS-SCOPE',
      'OPEN:GENERAL-TRANSIT-RULE-AT-END-OF-MENH-SECTION',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
    editionAndSchoolNotes: 'Khóa chặt cổng thời vận MDC-D7/1 (chính nguyệt sơ nhất nhật / y nguyệt hạn đoán chi); công khai rõ câu nguồn là quy tắc quá độ chung đặt cuối mục Mệnh Cung chứ không phải câu bản mệnh đứng độc lập.',
    witnessInput: { name: 'W13', day: 7, month: 2, year: 1978, hour: 8, gender: 1 },
    expectedBranchId: 11,
    expectedBranchName: 'Tuất',
  },

  // --- Batch R2C: Qing J2 + QA + J1 Dai Hao x 6 Palaces (6 cells) ---
  {
    discoveryId: 'W13-SRC-13',
    targetBatch: 'R2C',
    starId: 'dai_hao',
    starNameHan: '大耗（耗）',
    palaceId: 'phu_the',
    sourceId: 'TOAN_THU_J2',
    filePath: DERIVED_J2,
    startLine: 579,
    endLine: 580,
    chapter: '卷二·夫妻宮·太陽（對校〈夫妻宮·太陰〉L585、〈問太陽〉L15 及〈斗數準繩〉L122）',
    clause: '太陽廟旺遲娶吉，早娶克，因妻得貴，與天梁同加左右招賢明之妻，\n太陰同內助，巨門同無羊陀火鈴空劫不克，有此四殺，反空劫定克，遇耗非禮成婚。',
    corroboratingPaths: [`${DERIVED_J2}:585`, `${QA_DUONG}:15`, `${W13_WS_EXCERPTS}:5`],
    wave12TrackALineage: 'W12-SRC-07',
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo quyển 2 mục Phu Thê Cung (Thái Dương: gặp Hao thì phi lễ thành hôn; Thái Âm: thêm Kình Đà, Hỏa Linh, Không Kiếp, Hao, Kỵ thì dù không hình khắc cũng chủ sinh ly), đối chiếu Vấn Thái Dương (nữ mệnh gặp Hao thì phi lễ thành hôn) và Đẩu Số Chuẩn Thằng bản chính xác 7913704 L122 (gặp Kình Dương, Hao, Sát thì hại, thê thiếp cũng vậy), sao Hao tại cung Phu Thê mang sắc thái bất lợi rõ rệt.',
    applicabilityConditions: 'Sao Hao (diện Đại Hao / Song Hao) xuất hiện trong chuỗi hung tinh tại cung Phu Thê cùng Thái Dương hoặc Thái Âm.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:COHOST-THAI-DUONG-THAI-AM-AND-MALEFIC-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'GIẢI QUYẾT KHẢO VĂN WAVE 12: Kiểm chứng đúng từng ký tự bản Wikisource 7913704 L122 chứng minh Đẩu Số Chuẩn Thằng in là 專在擎羊耗殺。逢之則害妻妾亦然 (HẠI, không phải 喜 như trích đoạn Wave 12 đọc nhầm), thống nhất hoàn toàn chiều hung với quyển 2 và Vấn Thái Dương.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 2, gender: 1 },
    expectedBranchId: 10,
    expectedBranchName: 'Dậu',
  },
  {
    discoveryId: 'W13-SRC-14',
    targetBatch: 'R2C',
    starId: 'dai_hao',
    starNameHan: '大耗（耗）',
    palaceId: 'tu_tuc',
    sourceId: 'TOAN_THU_J2',
    filePath: DERIVED_J2,
    startLine: 628,
    endLine: 628,
    chapter: '卷二·子女宮·羊陀（對校〈形性賦〉L85 及〈斗數準繩〉L122）',
    clause: '羊陀陷宮孤單，加吉星廟旺有一人，如對宮有吉星多無殺沖，亦有三四人，見耗殺忌，在本宮絕嗣。',
    corroboratingPaths: [`${W13_WS_EXCERPTS}:2`, `${W13_WS_EXCERPTS}:5`],
    wave12TrackALineage: 'W12-SRC-10',
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo quyển 2 mục Tử Nữ Cung (Kình Đà tại bản cung gặp Hao, Sát, Kỵ thì cổ thư ghi tượng tuyệt tự), đối chiếu Hình Tính Phú (cung tự tục thêm ác tinh, Kỵ, Hao thì bất vi kỳ đặc) và Đẩu Số Chuẩn Thằng bản chính xác 7913704 L122 (gặp Kình Dương, Hao, Sát thì hại), sao Hao tại cung Tử Tức đều mang sắc thái bất lợi về đường con cái theo cổ văn.',
    applicabilityConditions: 'Sao Hao (diện Đại Hao / Song Hao) hội cùng Kình Đà, Sát, Kỵ ngay tại bản cung Tử Tức; bắt buộc kèm cảnh báo OD-H5 và J2:604.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:HAO-SHA-JI-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'GIẢI QUYẾT KHẢO VĂN WAVE 12: Bản 7913704 L122 in 逢之則害 (hại), không còn mâu thuẫn với Hình Tính Phú (不為奇特) và quyển 2 L628 (在本宮絕嗣). Giữ khóa OPEN:P2-HAO-IDENTITY và tuyệt đối không suy thành tiên đoán sinh sản cá nhân.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 0, gender: 1 },
    expectedBranchId: 10,
    expectedBranchName: 'Dậu',
  },
  {
    discoveryId: 'W13-SRC-15',
    targetBatch: 'R2C',
    starId: 'dai_hao',
    starNameHan: '大耗（耗）',
    palaceId: 'phu_mau',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    filePath: W13_WS_EXCERPTS,
    startLine: 3,
    endLine: 3,
    chapter: '卷一·形性賦（Wikisource 7913704 L86）',
    clause: '陀耗囚之星守父母之纏，決然破祖刑傷。',
    corroboratingPaths: [],
    wave12TrackALineage: 'W12-SRC-06',
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo Hình Tính Phú ở quyển 1 Tử Vi Đẩu Số Toàn Thư, khi các sao Đà La, Hao và Tù tinh (Liêm Trinh) tọa thủ tại cung Phụ Mẫu thì sách cổ luận chủ về phá tổ nghiệp và hình thương song thân.',
    applicabilityConditions: 'Sao Hao (diện Đại Hao / Song Hao) hội cùng Đà La và Liêm Trinh (Tù tinh) thủ cung Phụ Mẫu; bắt buộc kèm cảnh báo OD-H5 Phụ Mẫu.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:COHOST-DA-LA-AND-LIEM-TRINH-TU-TINH',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Chuyển hóa từ W12-SRC-06 với bản trích byte-exact từ Wikisource 7913704 L86 (bản Minh W1 w1_gusui_G.txt dừng tại tiêu đề Hình Tính Phú ở dòng 236 nên chưa có bản đối chiếu W1 trên đĩa).',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 8, gender: 1 },
    expectedBranchId: 10,
    expectedBranchName: 'Dậu',
  },
  {
    discoveryId: 'W13-SRC-16',
    targetBatch: 'R2C',
    starId: 'dai_hao',
    starNameHan: '大耗（耗）',
    palaceId: 'tai_bach',
    sourceId: 'TOAN_THU_J2',
    filePath: DERIVED_J2,
    startLine: 648,
    endLine: 648,
    chapter: '卷二·財帛宮·天相（對校〈廉貞〉L641-642、〈左輔右弼〉L655、〈祿存〉L656）',
    clause: '天相富足，紫微同財氣橫進，武曲同加四殺百工生財，廉貞同商賈生財，加羊陀火鈴空劫耗忌，成敗無積聚。',
    corroboratingPaths: [`${DERIVED_J2}:641-642`, `${DERIVED_J2}:655`, `${DERIVED_J2}:656`],
    wave12TrackALineage: null,
    polarity: 'MIXED',
    meaningVi: 'Theo quyển 2 mục Tài Bạch Cung, sao Hao khi đi cùng nhóm hung sát (Kình Đà, Hỏa Linh, Không Kiếp, Kỵ) làm tiền tài thành bại thất thường không tích tụ (ở mục Thiên Tướng, Tả Hữu) hoặc hao tán tài sản nơi cửa quan (ở mục Liêm Trinh), riêng ở mục Lộc Tồn thì sách luận trước không sau có.',
    applicabilityConditions: 'Sao Hao (diện Đại Hao / Song Hao) nằm trong chuỗi sát tinh tại cung Tài Bạch cùng Thiên Tướng, Tả Hữu, Liêm Trinh hoặc Lộc Tồn.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:COMPOUND-MALEFIC-LIST-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Lưu ý GR-01 và GR-07 ở L642: chữ 天空 đi cặp 劫 là Địa Không (dia_khong), và 官府中 nghĩa là nha môn/cửa quan chứ không phải sao Quan Phủ.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 22, gender: 1 },
    expectedBranchId: 10,
    expectedBranchName: 'Dậu',
  },
  {
    discoveryId: 'W13-SRC-17',
    targetBatch: 'R2C',
    starId: 'dai_hao',
    starNameHan: '大耗（耗）',
    palaceId: 'no_boc',
    sourceId: 'TOAN_THU_J2',
    filePath: DERIVED_J2,
    startLine: 729,
    endLine: 729,
    chapter: '卷二·奴僕宮·左輔（對校〈右弼〉L730、〈祿存〉L731、〈鈴星〉L735）',
    clause: '左輔獨守旺相一呼百諾，加羊陀火鈴空劫耗忌背主難招。',
    corroboratingPaths: [`${DERIVED_J2}:730`, `${DERIVED_J2}:731`, `${DERIVED_J2}:735`],
    wave12TrackALineage: null,
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo quyển 2 mục Nô Bộc Cung (các mục Tả Phụ, Hữu Bật, Lộc Tồn, Linh Tinh), khi thêm chuỗi sát tinh gồm Kình Đà, Hỏa Linh, Không Kiếp, Hao, Kỵ thì thuộc hạ và bề dưới kém đắc lực, dễ phản chủ, khó chiêu mộ hoặc trộm của bỏ đi.',
    applicabilityConditions: 'Sao Hao (diện Đại Hao / Song Hao) hội cùng chuỗi sát tinh tại cung Nô Bộc với Tả Phụ, Hữu Bật, Lộc Tồn hoặc Linh Tinh.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:COMPOUND-MALEFIC-LIST-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Bốn câu chứng cứ đồng nhất trực tiếp dưới đề mục Nô Bộc Cung trong derived-juan2.txt và Wikisource 1963110.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 16, gender: 1 },
    expectedBranchId: 10,
    expectedBranchName: 'Dậu',
  },
  {
    discoveryId: 'W13-SRC-18',
    targetBatch: 'R2C',
    starId: 'dai_hao',
    starNameHan: '大耗（耗）',
    palaceId: 'phuc_duc',
    sourceId: 'TOAN_THU_J2',
    filePath: DERIVED_J2,
    startLine: 798,
    endLine: 798,
    chapter: '卷二·福德宮·天府（對校〈太陽〉L792-793）',
    clause: '天府安靜享福，紫微同快樂，廉貞同身安心忙，武曲同早年更辛苦，中晚安樂享福，加羊陀火鈴空劫耗忌勞苦過日。',
    corroboratingPaths: [`${DERIVED_J2}:792-793`],
    wave12TrackALineage: null,
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo quyển 2 mục Phúc Đức Cung (mục Thiên Phủ: gặp Kình Đà, Hỏa Linh, Không Kiếp, Hao, Kỵ thì lao khổ qua ngày; mục Thái Dương nữ mệnh: gặp chuỗi sát tinh gồm Kỵ, Hao thì trọn đời kém đẹp), sao Hao tại cung Phúc Đức đi cùng sát tinh làm tổn giảm sự an nhàn, tăng vất vả lo toan.',
    applicabilityConditions: 'Sao Hao (diện Đại Hao / Song Hao) hội cùng chuỗi sát tinh tại cung Phúc Đức với Thiên Phủ hoặc Thái Dương (nữ mệnh).',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:COMPOUND-MALEFIC-LIST-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Hai câu chứng cứ trực tiếp dưới đề mục Phúc Đức Cung trong derived-juan2.txt và Wikisource 1963110.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 10, gender: 1 },
    expectedBranchId: 10,
    expectedBranchName: 'Dậu',
  },

  // --- Batch R2D: Qing J2 + QA + J1 Tieu Hao x 7 Palaces (7 cells) ---
  {
    discoveryId: 'W13-SRC-19',
    targetBatch: 'R2D',
    starId: 'tieu_hao',
    starNameHan: '小耗（耗）',
    palaceId: 'phu_the',
    sourceId: 'TOAN_THU_J2',
    filePath: DERIVED_J2,
    startLine: 579,
    endLine: 580,
    chapter: '卷二·夫妻宮·太陽（對校〈夫妻宮·太陰〉L585、〈問太陽〉L15 及〈斗數準繩〉L122）',
    clause: '太陽廟旺遲娶吉，早娶克，因妻得貴，與天梁同加左右招賢明之妻，\n太陰同內助，巨門同無羊陀火鈴空劫不克，有此四殺，反空劫定克，遇耗非禮成婚。',
    corroboratingPaths: [`${DERIVED_J2}:585`, `${QA_DUONG}:15`, `${W13_WS_EXCERPTS}:5`],
    wave12TrackALineage: 'W12-SRC-40',
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo quyển 2 mục Phu Thê Cung (Thái Dương gặp Hao chủ phi lễ thành hôn; Thái Âm thêm Kình Đà, Hỏa Linh, Không Kiếp, Hao, Kỵ chủ sinh ly), đối chiếu Vấn Thái Dương và Đẩu Số Chuẩn Thằng 7913704 L122 (gặp Kình Dương, Hao, Sát thì hại, thê thiếp cũng vậy), sao Hao (diện Tiểu Hao) tại cung Phu Thê mang sắc thái bất lợi.',
    applicabilityConditions: 'Sao Hao (diện Tiểu Hao / Song Hao) trong chuỗi hung tinh tại cung Phu Thê cùng Thái Dương hoặc Thái Âm.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:COHOST-THAI-DUONG-THAI-AM-AND-MALEFIC-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'GIẢI QUYẾT KHẢO VĂN WAVE 12: 7913704 L122 in 逢之則害 (hại, không phải 喜), thống nhất chiều hung; giữ khóa OPEN:P2-HAO-IDENTITY để không tự suy định danh đơn lẻ giữa Đại Hao và Tiểu Hao.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 14, gender: 1 },
    expectedBranchId: 4,
    expectedBranchName: 'Mão',
  },
  {
    discoveryId: 'W13-SRC-20',
    targetBatch: 'R2D',
    starId: 'tieu_hao',
    starNameHan: '小耗（耗）',
    palaceId: 'tu_tuc',
    sourceId: 'TOAN_THU_J2',
    filePath: DERIVED_J2,
    startLine: 628,
    endLine: 628,
    chapter: '卷二·子女宮·羊陀（對校〈形性賦〉L85 及〈斗數準繩〉L122）',
    clause: '羊陀陷宮孤單，加吉星廟旺有一人，如對宮有吉星多無殺沖，亦有三四人，見耗殺忌，在本宮絕嗣。',
    corroboratingPaths: [`${W13_WS_EXCERPTS}:2`, `${W13_WS_EXCERPTS}:5`],
    wave12TrackALineage: 'W12-SRC-43',
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo quyển 2 mục Tử Nữ Cung (Kình Đà tại bản cung gặp Hao, Sát, Kỵ thì sách cổ ghi tượng tuyệt tự), đối chiếu Hình Tính Phú (tự tục gặp ác tinh, Kỵ, Hao là bất vi kỳ đặc) và Đẩu Số Chuẩn Thằng 7913704 L122 (逢之則害), sao Hao (diện Tiểu Hao) tại cung Tử Tức mang chiều hung theo cổ văn.',
    applicabilityConditions: 'Sao Hao (diện Tiểu Hao / Song Hao) hội cùng Kình Đà, Sát, Kỵ tại bản cung Tử Tức; bắt buộc kèm cảnh báo OD-H5 và J2:604.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:HAO-SHA-JI-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'GIẢI QUYẾT KHẢO VĂN WAVE 12: 7913704 L122 in 逢之則害; bảo toàn sắc thái cổ văn nhưng tuyệt đối không khẳng định khả năng sinh sản cá nhân.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 12, gender: 1 },
    expectedBranchId: 4,
    expectedBranchName: 'Mão',
  },
  {
    discoveryId: 'W13-SRC-21',
    targetBatch: 'R2D',
    starId: 'tieu_hao',
    starNameHan: '小耗（耗）',
    palaceId: 'phu_mau',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    filePath: W13_WS_EXCERPTS,
    startLine: 3,
    endLine: 3,
    chapter: '卷一·形性賦（Wikisource 7913704 L86）',
    clause: '陀耗囚之星守父母之纏，決然破祖刑傷。',
    corroboratingPaths: [],
    wave12TrackALineage: 'W12-SRC-39',
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo Hình Tính Phú ở quyển 1 Tử Vi Đẩu Số Toàn Thư, khi Đà La, sao Hao (diện Tiểu Hao / Song Hao) và Tù tinh (Liêm Trinh) thủ cung Phụ Mẫu thì sách cổ luận chủ về phá tổ nghiệp và hình thương song thân.',
    applicabilityConditions: 'Sao Hao (diện Tiểu Hao / Song Hao) hội cùng Đà La và Liêm Trinh tại cung Phụ Mẫu; bắt buộc kèm cảnh báo OD-H5 Phụ Mẫu.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:COHOST-DA-LA-AND-LIEM-TRINH-TU-TINH',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Chuyển hóa từ W12-SRC-39 với bản trích byte-exact từ Wikisource 7913704 L86.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 20, gender: 1 },
    expectedBranchId: 4,
    expectedBranchName: 'Mão',
  },
  {
    discoveryId: 'W13-SRC-22',
    targetBatch: 'R2D',
    starId: 'tieu_hao',
    starNameHan: '小耗（耗）',
    palaceId: 'tai_bach',
    sourceId: 'TOAN_THU_J2',
    filePath: DERIVED_J2,
    startLine: 648,
    endLine: 648,
    chapter: '卷二·財帛宮·天相（對校〈廉貞〉L641-642、〈左輔右弼〉L655、〈祿存〉L656）',
    clause: '天相富足，紫微同財氣橫進，武曲同加四殺百工生財，廉貞同商賈生財，加羊陀火鈴空劫耗忌，成敗無積聚。',
    corroboratingPaths: [`${DERIVED_J2}:641-642`, `${DERIVED_J2}:655`, `${DERIVED_J2}:656`],
    wave12TrackALineage: null,
    polarity: 'MIXED',
    meaningVi: 'Theo quyển 2 mục Tài Bạch Cung, sao Hao (diện Tiểu Hao / Song Hao) hội cùng chuỗi hung sát làm tài sản thành bại không tích tụ (Thiên Tướng, Tả Hữu) hoặc hao tán nơi cửa quan (Liêm Trinh), còn khi đi cùng Lộc Tồn thì sách luận trước không sau có.',
    applicabilityConditions: 'Sao Hao (diện Tiểu Hao / Song Hao) nằm trong chuỗi sát tinh tại cung Tài Bạch.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:COMPOUND-MALEFIC-LIST-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Giữ nguyên lưu ý GR-01/GR-07 ở L642 (天空 là Địa Không, 官府中 là cửa quan nha môn).',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 10, gender: 1 },
    expectedBranchId: 4,
    expectedBranchName: 'Mão',
  },
  {
    discoveryId: 'W13-SRC-23',
    targetBatch: 'R2D',
    starId: 'tieu_hao',
    starNameHan: '小耗（耗）',
    palaceId: 'no_boc',
    sourceId: 'TOAN_THU_J2',
    filePath: DERIVED_J2,
    startLine: 729,
    endLine: 729,
    chapter: '卷二·奴僕宮·左輔（對校〈右弼〉L730、〈祿存〉L731、〈鈴星〉L735）',
    clause: '左輔獨守旺相一呼百諾，加羊陀火鈴空劫耗忌背主難招。',
    corroboratingPaths: [`${DERIVED_J2}:730`, `${DERIVED_J2}:731`, `${DERIVED_J2}:735`],
    wave12TrackALineage: null,
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo quyển 2 mục Nô Bộc Cung (các mục Tả Phụ, Hữu Bật, Lộc Tồn, Linh Tinh), sao Hao (diện Tiểu Hao / Song Hao) khi gia hội cùng chuỗi sát tinh làm thuộc hạ kém đắc lực, phản chủ hoặc trộm của bỏ đi.',
    applicabilityConditions: 'Sao Hao (diện Tiểu Hao / Song Hao) hội cùng chuỗi sát tinh tại cung Nô Bộc.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:COMPOUND-MALEFIC-LIST-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Bốn câu chứng cứ đồng nhất trực tiếp dưới mục Nô Bộc Cung trong derived-juan2.txt và Wikisource 1963110.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 4, gender: 1 },
    expectedBranchId: 4,
    expectedBranchName: 'Mão',
  },
  {
    discoveryId: 'W13-SRC-24',
    targetBatch: 'R2D',
    starId: 'tieu_hao',
    starNameHan: '小耗（耗）',
    palaceId: 'phuc_duc',
    sourceId: 'TOAN_THU_J2',
    filePath: DERIVED_J2,
    startLine: 798,
    endLine: 798,
    chapter: '卷二·福德宮·天府（對校〈太陽〉L792-793）',
    clause: '天府安靜享福，紫微同快樂，廉貞同身安心忙，武曲同早年更辛苦，中晚安樂享福，加羊陀火鈴空劫耗忌勞苦過日。',
    corroboratingPaths: [`${DERIVED_J2}:792-793`],
    wave12TrackALineage: null,
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo quyển 2 mục Phúc Đức Cung (Thiên Phủ và Thái Dương nữ mệnh), sao Hao (diện Tiểu Hao / Song Hao) đi cùng chuỗi sát tinh làm cuộc sống thêm lao khổ vất vả, kém an nhàn.',
    applicabilityConditions: 'Sao Hao (diện Tiểu Hao / Song Hao) hội cùng chuỗi sát tinh tại cung Phúc Đức.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:COMPOUND-MALEFIC-LIST-COMBINATOR',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'Hai câu chứng cứ trực tiếp dưới mục Phúc Đức Cung trong derived-juan2.txt và Wikisource 1963110.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 22, gender: 1 },
    expectedBranchId: 4,
    expectedBranchName: 'Mão',
  },
  {
    discoveryId: 'W13-SRC-25',
    targetBatch: 'R2D',
    starId: 'tieu_hao',
    starNameHan: '小耗（耗）',
    palaceId: 'dien_trach',
    sourceId: 'TOAN_THU_J2',
    filePath: DERIVED_J2,
    startLine: 779,
    endLine: 779,
    chapter: '卷二·田宅宮·破軍',
    clause: '破軍在子午宮守祖業榮昌，但見有進退，加羊陀火鈴退祖田少，紫微同有見成家業，廉貞同先破後有置，耗忌全無。',
    corroboratingPaths: [],
    wave12TrackALineage: null,
    polarity: 'UNFAVOURABLE',
    meaningVi: 'Theo quyển 2 mục Điền Trạch Cung (mục Phá Quân), khi Phá Quân (hoặc cặp Liêm Trinh – Phá Quân) tại cung Điền Trạch gặp thêm sao Hao và Hóa Kỵ thì sách cổ luận hoàn toàn không giữ được điền sản.',
    applicabilityConditions: 'Sao Hao (diện Tiểu Hao; riêng dai_hao:dien_trach đã nằm trong CAT5B của pipeline 178) đi cùng Hóa Kỵ dưới mục Phá Quân tại cung Điền Trạch.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:PHA-QUAN-VS-LIEM-PHA-SCOPE',
    ],
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    editionAndSchoolNotes: 'CHỨNG CỨ NGỮ PHÁP NỘI TẠI QUAN TRỌNG: Chủ tinh của mục này vốn đã là Phá Quân, chứng minh nội bộ Toàn Thư dùng chữ 耗 để chỉ phụ tinh Hao chứ không phải biệt hiệu hóa khí của Phá Quân; vẫn giữ cổng OPEN:P2-HAO-IDENTITY chờ quyết định phân biệt Đại/Tiểu Hao.',
    witnessInput: { name: 'W13', day: 1, month: 1, year: 1978, hour: 0, gender: 1 },
    expectedBranchId: 4,
    expectedBranchName: 'Mão',
  },
]);

export const REJECTED_OUTCOME_ONLY_AND_FALSE_FRIENDS = Object.freeze([
  {
    rejectionId: 'W13-REJ-01',
    cell: 'bat_toa:quan_loc',
    category: 'GR_04_COURT_RANK_AND_OUTCOME_ONLY',
    sourceRef: '卷一·問紫微 (則三臺八座矣) & 定富貴貧賤十等論·武職論 (坐命...主為武職)',
    reason: 'EX-FF-05/GR-04 bars court-rank idiom 則三臺八座矣, and 武職論 explicitly names 坐命 (menh), not 官祿宮 (career outcome != hosting palace).',
  },
  {
    rejectionId: 'W13-REJ-02',
    cell: 'thien_khoi:tat_ach',
    category: 'OUTCOME_DOMAIN_NO_NAMED_PALACE',
    sourceRef: 'w1_tongyuan_E.txt:162 & 卷三·魁鉞 (魁鉞重逢殺湊痼疾尤多)',
    reason: '痼疾尤多 is an illness outcome, not a named functional palace 疾厄宮; rejected independently by Tracks A1-W1, A1-Qing, and Phase E Verifier.',
  },
  {
    rejectionId: 'W13-REJ-03',
    cell: 'thien_viet:tat_ach',
    category: 'OUTCOME_DOMAIN_NO_NAMED_PALACE',
    sourceRef: 'w1_tongyuan_E.txt:162 & 卷三·魁鉞 (魁鉞重逢殺湊痼疾尤多)',
    reason: 'Symmetric with thien_khoi:tat_ach; outcome != 疾厄宮 host placement.',
  },
  {
    rejectionId: 'W13-REJ-04',
    cell: 'thien_ma:thien_di',
    category: 'OUTCOME_DOMAIN_NO_NAMED_PALACE',
    sourceRef: '卷一·問武曲 (會祿馬則發財遠郡) & 太微賦 (馬遇空亡終身奔走)',
    reason: '遠郡 / 終身奔走 are mobility/wealth outcomes without explicit 遷移宮 host placement.',
  },
  {
    rejectionId: 'W13-REJ-05',
    cell: 'thien_ma:tat_ach',
    category: 'OUTCOME_DOMAIN_NO_NAMED_PALACE',
    sourceRef: '卷一·問天馬 (負屍馬/死馬/折足馬...俱主災病，流年值之依此斷)',
    reason: '災病 is a health outcome under 身命 / 流年 transit, not a natal 疾厄宮 host clause.',
  },
  {
    rejectionId: 'W13-REJ-06',
    cell: 'thien_khoc:tat_ach',
    category: 'OUTCOME_DOMAIN_NO_NAMED_PALACE',
    sourceRef: '卷一·問天刑歌曰 (天哭二星皆同到，終是難逃有疾人)',
    reason: '有疾人 is an outcome under 天刑守命身, not a 疾厄宮 placement clause.',
  },
  {
    rejectionId: 'W13-CONTAM-01',
    cell: 'DZ1485_CTEXT_WIKISOURCE_18_FLYING_STARS',
    category: 'DIFFERENT_STAR_SYSTEM_BARRED',
    sourceRef: 'zh.wikisource.org/wiki/紫微斗數 & ctext.org 續道藏本（三台/八座/龍池/鳳閣/天哭/天廚/天醫）',
    reason: 'Confirmed 18-flying-star system with incompatible placement formulas (e.g. 三台起戌/八座起辰); strictly barred per EX-CONTAM-01 and MDC-SUPGRP/1.',
  },
]);

export function loadCanonicalExclusionSet() {
  const partition = JSON.parse(lf(fs.readFileSync(PARTITION_PATH, 'utf8')));
  const r1a = JSON.parse(lf(fs.readFileSync(W12_R1A_PATH, 'utf8')));
  const r1b = JSON.parse(lf(fs.readFileSync(W12_R1B_PATH, 'utf8')));
  const r1c = JSON.parse(lf(fs.readFileSync(W12_R1C_PATH, 'utf8')));

  const in178 = new Set();
  const barred = new Set();
  const byCell = new Map();
  for (const row of partition.cells) {
    byCell.set(row.cell, row);
    if (/^CAT(1_|2_|3|5)/.test(row.category)) in178.add(row.cell);
    else if (/^CAT7[BCDE]_/.test(row.category)) barred.add(row.cell);
    if (row.starId === 'thien_thuong' && row.palaceId !== 'no_boc') barred.add(row.cell);
    if (row.starId === 'thien_su' && row.palaceId !== 'tat_ach') barred.add(row.cell);
  }
  const w12 = new Set([...r1a.candidates, ...r1b.candidates, ...r1c.candidates].map((c) => c.cell));
  const excluded = new Set([...in178, ...w12, ...barred]);

  assertCondition(in178.size === 178, `Expected 178 baseline cells, got ${in178.size}`);
  assertCondition(w12.size === 38, `Expected 38 Wave 12 cells, got ${w12.size}`);
  assertCondition(barred.size === 43, `Expected 43 barred/quarantined/unreachable cells, got ${barred.size}`);
  assertCondition(excluded.size === 259, `Expected 259 total excluded cells, got ${excluded.size}`);

  return { partition, byCell, in178, w12, barred, excluded, eligibleCount: partition.cells.length - excluded.size };
}

export function buildWave13SourceExpansion({ chartCache = null } = {}) {
  const excl = loadCanonicalExclusionSet();
  const cache = chartCache ?? createChartCastCache();

  const fileCache = new Map();
  for (const rel of ALL_SOURCE_FILES) {
    const text = lf(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
    fileCache.set(rel, { text, lines: text.split('\n'), fileLfSha256: sha256Lf(text) });
  }

  const seenCells = new Set();
  const discoveries = WAVE13_DISCOVERY_SPECS.map((spec) => {
    const cell = `${spec.starId}:${spec.palaceId}`;
    assertCondition(!seenCells.has(cell), `Duplicate Wave 13 discovery cell: ${cell}`);
    assertCondition(!excl.excluded.has(cell), `Wave 13 discovery overlaps excluded set: ${cell}`);
    const partRow = excl.byCell.get(cell);
    assertCondition(Boolean(partRow), `Cell missing from 948 partition: ${cell}`);
    assertCondition(
      partRow.category === 'CAT7A_TAN_BIEN_OR_PDF_BARRED_274' || partRow.category === 'CAT7F_EXHAUSTED_NO_SOURCE_473',
      `Unexpected partition category for ${cell}: ${partRow.category}`,
    );
    seenCells.add(cell);

    const starMeta = getStarById(spec.starId);
    const palMeta = getPalaceById(spec.palaceId);
    assertCondition(Boolean(starMeta && palMeta), `Unknown star/palace metadata for ${cell}`);

    const fInfo = fileCache.get(spec.filePath);
    assertCondition(Boolean(fInfo), `Unloaded filePath: ${spec.filePath}`);
    const spanText = fInfo.lines.slice(spec.startLine - 1, spec.endLine).join('\n');
    assertCondition(spanText.includes(spec.clause), `Clause not found verbatim at ${spec.filePath}:${spec.startLine}-${spec.endLine}`);

    assertCondition(rightsWordingIn({ paragraphs: [spec.meaningVi] }) === false, `Rights wording hit in ${spec.discoveryId}`);
    assertCondition(personalPredictionHits(spec.meaningVi).length === 0, `Personal prediction hit in ${spec.discoveryId}`);

    const val = validateChartInput(spec.witnessInput);
    assertCondition(val.ok === true, `Invalid witnessInput on ${spec.discoveryId}`);
    const cast = cache.cast(val.value);
    assertCondition(cast?.chart?.ok === true, `Chart cast failed on ${spec.discoveryId}`);
    const pal = cast.chart.palaces.find((p) => p.functionId === spec.palaceId);
    assertCondition(Boolean(pal), `Palace missing in cast on ${spec.discoveryId}`);
    assertCondition(pal.branchId === spec.expectedBranchId && pal.branchName === spec.expectedBranchName, `Branch mismatch on ${spec.discoveryId}`);
    assertCondition((pal.stars ?? []).some((s) => s.starId === spec.starId), `Host star absent on witness for ${spec.discoveryId}`);

    const srcMeta = SOURCE_STREAM_META[spec.sourceId];
    return {
      discoveryId: spec.discoveryId,
      targetBatch: spec.targetBatch,
      suggestedUnitId: `P2:${spec.starId}:${spec.palaceId}:1`,
      cell,
      starId: spec.starId,
      starNameVi: starMeta.displayName,
      starNameHan: spec.starNameHan,
      palaceId: spec.palaceId,
      palaceNameVi: palMeta.canonicalName,
      partitionCategory: partRow.category,
      wave12TrackALineage: spec.wave12TrackALineage,
      sourceId: srcMeta.sourceId,
      parentSourceId: srcMeta.parentSourceId,
      rightsEntryId: srcMeta.rightsEntryId,
      editionTitle: srcMeta.editionTitle,
      chapter: spec.chapter,
      filePath: spec.filePath,
      fileLfSha256: fInfo.fileLfSha256,
      startLine: spec.startLine,
      endLine: spec.endLine,
      lineSpanSha256: sha256Lf(spanText),
      verbatimClause: spec.clause,
      clauseLfSha256: sha256Lf(spec.clause),
      corroboratingPaths: spec.corroboratingPaths,
      polarity: spec.polarity,
      meaningVi: spec.meaningVi,
      applicabilityConditions: spec.applicabilityConditions,
      unresolvedOperands: spec.unresolvedOperands,
      candidateRequiredDecisions: spec.requiredDecisions,
      editionAndSchoolNotes: spec.editionAndSchoolNotes,
      schoolAttribution: {
        primaryTraditionId: srcMeta.parentSourceId,
        primaryTraditionLabelVi: srcMeta.schoolLabelVi,
        isolationRule: 'DO_NOT_MERGE_WITH_TAN_BIEN_OR_COPYRIGHTED_TRUNG_CHAU_LECTURES',
      },
      natalReachabilityWitness: {
        witnessType: 'ENGINE_CAST',
        input: spec.witnessInput,
        verifiedFunctionPalaceId: spec.palaceId,
        verifiedBranchId: pal.branchId,
        verifiedBranchName: pal.branchName,
        hostStarPresent: true,
      },
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    };
  });

  const cat7aCount = discoveries.filter((d) => d.partitionCategory === 'CAT7A_TAN_BIEN_OR_PDF_BARRED_274').length;
  const cat7fCount = discoveries.filter((d) => d.partitionCategory === 'CAT7F_EXHAUSTED_NO_SOURCE_473').length;
  const w12ConvertedCount = discoveries.filter((d) => d.wave12TrackALineage !== null).length;

  const discoveriesBase = {
    schema: 'b3.supporting-wave13-source-discoveries/1',
    wave: 'supporting-wave13-source-expansion',
    authorAgent: 'Anti 2 (Knowledge Production)',
    baselineMainSha: 'bce34b376faf34093d58dc94b6ac13a20f3600ce',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    accounting: {
      totalMatrixCells: 948,
      previousBaseline178Cells: excl.in178.size,
      wave12AuthoredCells: excl.w12.size,
      previousCandidatePipelineCells: excl.in178.size + excl.w12.size,
      barredQuarantinedUnreachableCells: excl.barred.size,
      eligiblePoolBeforeWave13: excl.eligibleCount,
      wave13VerifiedDiscoveryCells: discoveries.length,
      convertedFromUnbuiltWave12TrackA: w12ConvertedCount,
      brandNewWave13Discoveries: discoveries.length - w12ConvertedCount,
      fromCat7aPool: cat7aCount,
      fromCat7fPool: cat7fCount,
      remainingUnauthoredEligibleAfterWave13: excl.eligibleCount - discoveries.length,
      projectedPipelineAfterWave13: excl.in178.size + excl.w12.size + discoveries.length,
      classicalCorpusExhaustionNote: 'Exhaustive line-by-line audit of all 14 committed Ming NAJ W1 files (2,267 lines), 22 committed Qing files, and all 3,206 lines of Wikisource Quanshu J1 (7913704) / J2 (1963110) / J3 (2268626) proves that exactly 25 genuinely new direct palace-applicable eligible cells exist without violating DZ1485, CAT7D, GR-01..GR-07, OD-SRC-TB-01, or outcome-vs-host boundaries. The remaining 664 eligible cells represent authentic classical Quanshu silence; stretch target 50 was truthfully capped at 25 with zero fabrication.',
    },
    textualCruxCorrections: [
      {
        correctionId: 'W13-CRUX-01',
        affectedWave12Ids: ['W12-SRC-07', 'W12-SRC-10', 'W12-SRC-40', 'W12-SRC-43'],
        affectedCells: ['dai_hao:phu_the', 'dai_hao:tu_tuc', 'tieu_hao:phu_the', 'tieu_hao:tu_tuc'],
        canonicalRevision: 'zh.wikisource.org oldid=7913704 (sha1=b13e1db340af484c5d740ddd6f47d9dc0cdae206) line 122',
        priorMisreadInWave12: '專在擎囚耗殺，逢之則喜，妻妾亦然',
        verifiedCanonicalText: '若言子媳有無，專在擎羊耗殺。逢之則害妻妾亦然。',
        impact: 'Resolves the false DISPUTED polarity crux: canonical text reads 逢之則害 ("harm") and 擎羊耗殺, agreeing with 形性賦 (L85), 問太陽 (L15), and 卷二 〈夫妻宮〉/〈子女宮〉 (L579-580, L585, L628).',
      },
    ],
    discoveries,
    rejectedOutcomeOnlyAndFalseFriends: REJECTED_OUTCOME_ONLY_AND_FALSE_FRIENDS,
  };
  const discoveriesDoc = { ...discoveriesBase, packageSha256: sha256Lf(canonicalJson(discoveriesBase)) };

  const byStream = {};
  for (const d of discoveries) {
    byStream[d.sourceId] = (byStream[d.sourceId] ?? 0) + 1;
  }

  const triageBase = {
    schema: 'b3.supporting-wave13-source-rights-triage/1',
    wave: 'supporting-wave13-source-expansion',
    authorAgent: 'Anti 2 (Knowledge Production)',
    discoveriesPackageSha256: discoveriesDoc.packageSha256,
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    authenticatedSourcesCount: 0,
    clearedRightsCount: 0,
    releasedCount: 0,
    cohortSummaryBySourceStream: byStream,
    openOwnerAndDomainGates: [
      {
        gateId: 'GATE-RIGHTS-IZTRO-01',
        actor: 'Owner / Legal',
        affectedCellsCount: byStream.TOAN_THU_J2 ?? 0,
        scope: '11 Wave 13 Hao cells backed by derived-juan2.txt (iztro MIT LICENSE vs page footer conflict)',
      },
      {
        gateId: 'GATE-RIGHTS-WIKISOURCE-02',
        actor: 'Owner / Legal',
        affectedCellsCount: (byStream.TOAN_THU_WIKISOURCE_J1 ?? 0) + (byStream.TOAN_THU_WIKISOURCE_J2 ?? 0) + (byStream.TOAN_THU_QING_QA ?? 0),
        scope: '8 Wave 13 cells backed by Wikisource pinned revisions 7913704 / 1963110 or Qing QA excerpts (CC BY-SA 3.0/4.0 + GFDL)',
      },
      {
        gateId: 'GATE-PLATE-NAJ-03',
        actor: 'Human Paleographer + Owner',
        affectedCellsCount: byStream.NAJ_W1 ?? 0,
        scope: '6 Wave 13 Ming NAJ W1 cells (CC0/NAJ secondary use metadata; single-pass AI transcriptions, expertVerified: false)',
      },
      {
        gateId: 'GATE-P2-HAO-IDENTITY-05',
        actor: 'Owner / Domain Governance',
        affectedCellsCount: 13,
        scope: 'All 13 Đại Hao / Tiểu Hao cells (bare 耗 token binding between dai_hao vs tieu_hao; J2:779 proves 耗 != 破軍)',
      },
      {
        gateId: 'GATE-BRANCH-LOCUS-LAVONG-06',
        actor: 'Owner / Domain Governance',
        affectedCellsCount: 2,
        scope: 'thien_la:menh & dia_vong:menh (fixed branch seat 辰/戌 vs supporting star entity mapping + cohost/temporal split)',
      },
      {
        gateId: 'GATE-D7-TEMPORAL-SCOPE-07',
        actor: 'Owner / Domain Governance',
        affectedCellsCount: 4,
        scope: 'dau_quan:menh, thai_tue:tai_bach, thai_tue:quan_loc, hong_loan:phu_the (MDC-D7/1 temporal/age-threshold boundary)',
      },
      {
        gateId: 'GATE-BAT-TOA-SOLO-COLLATION-08',
        actor: 'Owner / Domain Governance',
        affectedCellsCount: 1,
        scope: 'bat_toa:tu_tuc (Qing-only solo 八座 in 問太陽 without 三台; Ming collation pending)',
      },
    ],
  };
  const triageDoc = { ...triageBase, packageSha256: sha256Lf(canonicalJson(triageBase)) };

  return { discoveriesDoc, triageDoc };
}

function buildReadmeMarkdown(discoveriesDoc, triageDoc) {
  const rows = discoveriesDoc.discoveries
    .map((d, i) => `| ${i + 1} | \`${d.discoveryId}\` | \`${d.targetBatch}\` | \`${d.cell}\` | \`${d.sourceId}\` | [${path.basename(d.filePath)}](../../../../${d.filePath}) L${d.startLine}${d.endLine !== d.startLine ? `-${d.endLine}` : ''} | \`${d.polarity}\` | ${d.wave12TrackALineage ? `\`${d.wave12TrackALineage}\`` : 'Net-new'} |`)
    .join('\n');

  return `# Anti 2 Wave 13 — Supporting-Star Classical Source Expansion & Rights Triage (25 Net-New Cells)

> **Governance Lock (\`INERT\` / \`WITHHELD\`):** All 25 discoveries in [\`wave13-supporting-source-discoveries.v1.json\`](wave13-supporting-source-discoveries.v1.json) (\`packageSha256 = ${discoveriesDoc.packageSha256}\`) and [\`wave13-source-rights-triage.v1.json\`](wave13-source-rights-triage.v1.json) (\`packageSha256 = ${triageDoc.packageSha256}\`) remain strictly \`publication: "WITHHELD"\`, \`registeredInV3Release: false\`, \`interpretationAllowed: false\`, \`sourceAuthentication: "UNRESOLVED"\`, and \`rights: "UNRESOLVED"\`.

## Honest Classical Exhaustion Accounting (\`216 -> 241 / 948\`)

- **Previous candidate pipeline:** \`216\` distinct cells (\`178\` baseline + \`38\` Wave 12 \`R1A/R1B/R1C\`) + \`43\` barred/quarantined/unreachable = \`259\` excluded cells -> **\`689\` eligible cells**.
- **Exhaustive audit scope:** All 14 committed Ming NAJ \`W1\` files (\`2,267\` lines), 22 committed Qing research files, and all \`3,206\` lines of pinned Chinese Wikisource *Tử Vi Đẩu Số Toàn Thư* \`卷一\` (\`7913704\`), \`卷二\` (\`1963110\`), and \`卷三\` (\`2268626\`), verified byte-for-byte via MediaWiki SHA-1.
- **Verified net-new eligible cells:** **\`25\`** (\`9/9\` previously unbuilt Wave 12 Track A discoveries converted + \`16\` brand-new classical discoveries; \`21\` from \`CAT7A\` + \`4\` from \`CAT7F\`; \`0\` overlap with the \`259\` excluded cells).
- **Stretch target discipline:** The Wave 13 stretch target of 50 cells was **truthfully capped at 25** rather than fabricating sources, ingesting \`DZ1485\` 18-flying-star passages, copying copyrighted *Tân Biên* (\`OD-SRC-TB-01\`) / *Trung Châu*, or promoting 6 outcome-only leads (\`bat_toa:quan_loc\`, \`thien_khoi/viet:tat_ach\`, \`thien_ma:thien_di/tat_ach\`, \`thien_khoc:tat_ach\`).
- **Wave 12 Textual Crux Resolved (\`W13-CRUX-01\`):** Byte-exact check of Wikisource \`7913704\` L122 proves 〈斗數準繩〉 prints \`若言子媳有無，專在擎羊耗殺。逢之則害妻妾亦然。\` (**\`逢之則害\`** "harm", correcting Wave 12's misread \`逢之則喜\`).

## 25 Verified Classical Source Discoveries

| # | Discovery ID | Batch | Cell | Source ID | On-Disk Locator | Polarity | W12 Lineage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${rows}

## Provenance & Rights Triage

See [\`SOURCE_PROVENANCE_AND_RIGHTS_TRIAGE.md\`](SOURCE_PROVENANCE_AND_RIGHTS_TRIAGE.md) and bounded Wikisource excerpts in [\`ws-toan-thu-wave13-excerpts.txt\`](../../../knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt).

## Deterministic Verification

\`\`\`bash
node docs/engineering/release-preparation/supporting-wave13-source-expansion/build-and-verify.mjs --check
node --test backend/test/supportingWave13SourceExpansion.test.mjs
\`\`\`
`;
}

function buildTriageMarkdown(discoveriesDoc, triageDoc) {
  const gateRows = triageDoc.openOwnerAndDomainGates
    .map((g) => `| \`${g.gateId}\` | ${g.actor} | \`${g.affectedCellsCount}\` | ${g.scope} |`)
    .join('\n');

  const rejRows = discoveriesDoc.rejectedOutcomeOnlyAndFalseFriends
    .map((r) => `| \`${r.rejectionId}\` | \`${r.cell}\` | \`${r.category}\` | ${r.reason} |`)
    .join('\n');

  return `# Wave 13 Source Provenance, Edition Collation & Rights Triage

> **Governance Lock (\`RELEASE_GOVERNANCE_V2.md\`):** \`authenticatedSourcesCount: 0\`, \`clearedRightsCount: 0\`, \`releasedCount: 0\`, \`sourceAuthentication: "UNRESOLVED"\`, \`rights: "UNRESOLVED"\`, \`publication: "WITHHELD"\`.

## 1. Source Stream Breakdown (25 Verified Cells)

- **\`NAJ_W1\` (Ming woodblock \`子060-0001\`):** \`${triageDoc.cohortSummaryBySourceStream.NAJ_W1 ?? 0}\` cells (\`thien_la:menh\`, \`dia_vong:menh\`, \`thai_tue:tai_bach\`, \`thai_tue:quan_loc\`, \`thien_khoi:thien_di\`, \`thien_viet:thien_di\`). Single-pass AI transcriptions on disk; \`expertVerified: false\`.
- **\`TOAN_THU_J2\` (\`derived-juan2.txt\`):** \`${triageDoc.cohortSummaryBySourceStream.TOAN_THU_J2 ?? 0}\` cells (\`dai_hao\` / \`tieu_hao\` across \`phu_the\`, \`tu_tuc\`, \`tai_bach\`, \`no_boc\`, \`phuc_duc\`, plus \`tieu_hao:dien_trach\` proving \`耗 != 破軍\`).
- **\`TOAN_THU_WIKISOURCE_J1\` (\`oldid=7913704\`, \`sha1=b13e1db3...\`):** \`${triageDoc.cohortSummaryBySourceStream.TOAN_THU_WIKISOURCE_J1 ?? 0}\` cells (\`tam_thai:menh\`, \`bat_toa:menh\`, \`dai_hao:phu_mau\`, \`tieu_hao:phu_mau\`).
- **\`TOAN_THU_WIKISOURCE_J2\` (\`oldid=1963110\`, \`sha1=0e567caa...\`):** \`${triageDoc.cohortSummaryBySourceStream.TOAN_THU_WIKISOURCE_J2 ?? 0}\` cells (\`hong_loan:phu_the\` collated with \`w1_juan3_f79_C.txt:8-9\`, and \`dau_quan:menh\` completing 12/12 \`dau_quan\` cells).
- **\`TOAN_THU_QING_QA\` (\`qa-ziwei-excerpt.txt\` / \`qa-duong-excerpt.txt\`):** \`${triageDoc.cohortSummaryBySourceStream.TOAN_THU_QING_QA ?? 0}\` cells (\`tam_thai:quan_loc\`, \`bat_toa:tu_tuc\`).

## 2. Open Owner, Rights & Domain Gates

| Gate ID | Required Actor | Cells | Scope |
| :--- | :--- | ---: | :--- |
${gateRows}

## 3. Rejected Outcome-Only Leads & Quarantined Systems

| Rejection ID | Target | Category | Reason |
| :--- | :--- | :--- | :--- |
${rejRows}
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

  const { discoveriesDoc, triageDoc } = buildWave13SourceExpansion();
  const discText = serializeJson(discoveriesDoc);
  const triageText = serializeJson(triageDoc);
  const readmeText = lf(buildReadmeMarkdown(discoveriesDoc, triageDoc));
  const triageMdText = lf(buildTriageMarkdown(discoveriesDoc, triageDoc));

  if (doWrite) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    fs.writeFileSync(DISCOVERIES_PATH, discText, 'utf8');
    fs.writeFileSync(TRIAGE_PATH, triageText, 'utf8');
    fs.writeFileSync(README_PATH, readmeText, 'utf8');
    fs.writeFileSync(TRIAGE_MD_PATH, triageMdText, 'utf8');
    fs.writeFileSync(__filename, lf(fs.readFileSync(__filename, 'utf8')), 'utf8');
    console.log(`WROTE Wave 13 source expansion (25 cells, discSha=${discoveriesDoc.packageSha256}, triageSha=${triageDoc.packageSha256})`);
  }

  if (doCheck) {
    for (const [p, expected] of [
      [DISCOVERIES_PATH, discText],
      [TRIAGE_PATH, triageText],
      [README_PATH, readmeText],
      [TRIAGE_MD_PATH, triageMdText],
    ]) {
      const raw = fs.readFileSync(p);
      assertCondition(!raw.includes(0x0d), `CRLF found in ${p}`);
      assertCondition(raw.toString('utf8') === expected, `Deterministic mismatch in ${path.relative(REPO_ROOT, p)}`);
    }
    const selfRaw = fs.readFileSync(__filename);
    assertCondition(!selfRaw.includes(0x0d), `CRLF found in ${__filename}`);
    console.log(`PASS Wave 13 source expansion check: 25/25 verified cells (216 -> 241 / 948, 0 excluded overlap, discSha=${discoveriesDoc.packageSha256.slice(0, 12)})`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
