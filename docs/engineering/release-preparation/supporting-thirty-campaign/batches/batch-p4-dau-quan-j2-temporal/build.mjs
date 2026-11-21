#!/usr/bin/env node
// Deterministic builder & LF-check tool for Batch P4: Đẩu Quân J2 Temporal-Gated 11-Palace Specs (11 cells, INERT).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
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
export const BATCH_JSON_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p4-dau-quan-j2-temporal/batch.v1.json';
export const BATCH_JSON_ABS = path.join(REPO_ROOT, BATCH_JSON_REL);
export const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';

const OFFLINE_ALL_SUP = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const EMPTY_ACTIVE = new Set();

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');

const SPECS = [
  {
    palace: 'huynh_de',
    palaceLabelVi: 'Huynh Đệ',
    j2Line: 575,
    bareSha: false,
    adverseTermVi: 'hung sát',
    extraBlockers: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'MDC-SUPSET/1#SUP-SHA',
      'MDC-SUPSET/1#SUP-SISHA',
      'OD-SUP-VERB-HAO-01',
      'OD-SUP-XIONG-EX-01',
    ],
    extraOperands: [
      'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
      'TAIL_VERB_PHUNG_OR_NGO',
      'XIONG_SHA_UNRESOLVED_TOKEN',
      'EXCEPTION_HUU_HINH_GIA_NOT_HINH',
    ],
    domains: ['KIN'],
    posInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 9, gender: 'nam' },
    negInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Huynh Đệ), sách cổ viết sao Đẩu Quân lưu hành đi qua cung Huynh Đệ mà gặp cát tinh thì anh chị em hòa thuận trong năm đó.',
      'Ngược lại, nếu gặp hung sát thì trường hợp vốn có hình khắc chịu hình thương, còn dù không thấy hình khắc thì sách luận chủ anh chị em tranh đấu, bất hòa.',
    ],
    sourceClauses: [
      { sourceClause: '鬥君逢在兄弟宮過度，逢吉星兄弟一年和睦，', valence: 'FAVOURABLE' },
      { sourceClause: '逢兇殺有刑者不見刑主有兄弟爭鬥。', valence: 'UNFAVOURABLE' },
    ],
    posClausesVi: ['Đẩu Quân quá độ tại cung Huynh Đệ gặp cát tinh thì anh chị em hòa thuận một năm.'],
    advClausesVi: ['Gặp hung sát thì trường hợp vốn có hình khắc chịu hình thương; dù không thấy hình khắc cũng chủ anh chị em tranh đấu.'],
    detailVi: '“Quá độ” chỉ sự vận hành theo năm của sao Đẩu Quân đi qua cung; câu văn xét hiệu ứng lưu niên trong một năm chứ không phải sao tọa thủ cố định trên lá số gốc.',
  },
  {
    palace: 'phu_the',
    palaceLabelVi: 'Phu Thê',
    palaceAltSectionVi: 'Thê Thiếp',
    j2Line: 599,
    bareSha: false,
    adverseTermVi: 'ác tinh',
    extraBlockers: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'MDC-D2/1',
      'OD-SUP-EXING-EX-01',
      'OD-SUP-VERB-HAO-01',
    ],
    extraOperands: [
      'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
      'TAIL_VERB_PHUNG_OR_NGO',
      'EXING_SET_SCOPE',
      'NATAL_PHU_THE_CROSS_PALACE_CONDITION',
    ],
    domains: ['FAMILY'],
    posInput: { name: 'c', day: 1, month: 3, year: 1984, hour: 0, gender: 'nam' },
    negInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Thê Thiếp), sách cổ viết sao Đẩu Quân quá độ tại cung Phu Thê mà gặp cát tinh thì gia đạo vợ chồng yên ổn, tốt đẹp và không gặp tai khắc trong năm.',
      'Nếu gặp ác tinh thì vợ chồng có tai ách; sách còn dặn phải xét cung Phu Thê gốc trên lá số: nếu vốn có cách khắc vợ thì năm đó chủ hình thương vợ, còn nếu gốc không khắc thì cũng có thể luận năm đó có tai trở.',
    ],
    sourceClauses: [
      { sourceClause: '鬥君過度在妻宮逢吉星妻妾美無災克，', valence: 'FAVOURABLE' },
      { sourceClause: '逢惡星妻妾有災厄，又看人本命妻宮若克妻者的主其年刑傷妻妾，若不克者可斷其年有災。', valence: 'UNFAVOURABLE' },
    ],
    posClausesVi: ['Đẩu Quân quá độ tại cung Phu Thê gặp cát tinh thì vợ chồng tốt đẹp không tai khắc.'],
    advClausesVi: ['Gặp ác tinh thì vợ chồng có tai ách; tùy cung Phu Thê gốc có cách khắc hay không mà năm đó hình thương hoặc có tai trở.'],
    detailVi: 'Nguyên văn nhắc rõ việc đối chiếu với “bản mệnh thê cung” (cung Phu Thê cố định trên lá số gốc) để phân biệt mức độ tai trở hay hình thương trong năm.',
  },
  {
    palace: 'tu_tuc',
    palaceLabelVi: 'Tử Tức',
    j2Line: 632,
    bareSha: false,
    adverseTermVi: 'hung tinh',
    extraBlockers: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'OD-SUP-VERB-HAO-01',
      'OD-SUP-XIONG-EX-01',
    ],
    extraOperands: [
      'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
      'TAIL_VERB_PHUNG_OR_NGO',
      'XIONG_UNRESOLVED_TOKEN',
    ],
    domains: ['KIN'],
    posInput: { name: 'c', day: 6, month: 1, year: 1984, hour: 9, gender: 'nam' },
    negInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Tử Tức), sách cổ viết sao Đẩu Quân quá độ tại cung Tử Tức mà gặp cát tinh thì con cái hưng thịnh, xương thịnh.',
      'Ngược lại, nếu gặp hung tinh thì sách luận chủ sự hình khắc hoặc con cái làm hao phá gia sản.',
    ],
    sourceClauses: [
      { sourceClause: '鬥君在子女宮過度，逢吉子女昌盛，', valence: 'FAVOURABLE' },
      { sourceClause: '逢兇刑克或子破家。', valence: 'UNFAVOURABLE' },
    ],
    posClausesVi: ['Đẩu Quân quá độ tại cung Tử Tức gặp cát tinh thì con cái xương thịnh.'],
    advClausesVi: ['Gặp hung tinh thì chủ hình khắc hoặc con làm phá gia.'],
    detailVi: 'Câu văn đề cập Đẩu Quân vận hành quá độ qua cung Tử Tức theo chu kỳ thời gian; hai vế thuận và nghịch được giữ nguyên sắc thái cổ thư.',
  },
  {
    palace: 'tai_bach',
    palaceLabelVi: 'Tài Bạch',
    j2Line: 662,
    bareSha: false,
    adverseTermVi: 'hung ác, Không Kiếp, hao và kỵ tinh',
    extraBlockers: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'MDC-D3/1',
      'OD-SUP-EXING-EX-01',
      'OD-SUP-VERB-HAO-01',
      'OD-SUP-XIONG-EX-01',
    ],
    extraOperands: [
      'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
      'TAIL_VERB_PHUNG_OR_NGO',
      'HAO_KY_IDENTITY',
      'KONG_JIE_AND_HAO_JI_SET',
      'XIONG_UNRESOLVED_TOKEN',
    ],
    domains: ['WEALTH'],
    posInput: { name: 'c', day: 1, month: 3, year: 1984, hour: 9, gender: 'nam' },
    negInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Tài Bạch), sách cổ viết sao Đẩu Quân lưu hành gặp cát tinh thì trong tháng đó phát tài.',
      'Nếu gặp các sao hung ác, Địa Không, Địa Kiếp, hao và kỵ tinh thì trong tháng đó hao tổn tiền tài, chiêu chuyện khẩu thiệt, kiện tụng, vì tiền tài mà phải bỏ trốn.',
    ],
    sourceClauses: [
      { sourceClause: '鬥君遇吉其月發財。', valence: 'FAVOURABLE' },
      { sourceClause: '遇兇惡空劫耗忌星其月損財，招口舌官非為財而逃。', valence: 'UNFAVOURABLE' },
    ],
    posClausesVi: ['Đẩu Quân lưu hành gặp cát tinh thì trong tháng đó phát tài.'],
    advClausesVi: ['Gặp hung ác, Không Kiếp, hao, kỵ tinh thì tháng đó tổn tài, chiêu khẩu thiệt quan phi, vì tài mà bỏ trốn.'],
    detailVi: 'Câu văn nhấn mạnh mốc thời gian theo tháng lưu hành và liệt kê đồng thời Địa Không, Địa Kiếp an theo giờ sinh (tách biệt hoàn toàn với Thiên Không an theo năm sinh) cùng sao hao, kỵ vốn cần tách riêng khỏi phép an bản cung cố định.',
  },
  {
    palace: 'tat_ach',
    palaceLabelVi: 'Tật Ách',
    j2Line: 686,
    bareSha: false,
    adverseTermVi: 'hung sát',
    extraBlockers: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'MDC-SUPSET/1#SUP-SHA',
      'MDC-SUPSET/1#SUP-SISHA',
      'OD-SUP-NATAL-HOST-SENSITIVITY',
      'OD-SUP-VERB-HAO-01',
      'OD-SUP-XIONG-EX-01',
    ],
    extraOperands: [
      'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
      'TAIL_VERB_PHUNG_OR_NGO',
      'XIONG_SHA_UNRESOLVED_TOKEN',
      'BEN_SHENG_REN_YOU_WEI_JI_OPERAND',
    ],
    domains: ['HEALTH'],
    posInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 6, gender: 'nam' },
    negInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Tật Ách), sách cổ viết sao Đẩu Quân lưu hành gặp cát tinh thì thân tâm an ninh, trong năm không gặp tai ương.',
      'Nếu gặp hung sát mà đương sự lại phạm điều kỵ theo năm sinh thì sách luận năm đó nhiều tai trở.',
    ],
    sourceClauses: [
      { sourceClause: '鬥君遇吉身心安寧其年無災。', valence: 'FAVOURABLE' },
      { sourceClause: '遇兇殺本生人有畏忌其年多災。', valence: 'UNFAVOURABLE' },
    ],
    posClausesVi: ['Đẩu Quân lưu hành gặp cát tinh thì thân tâm an ninh, trong năm không tai họa.'],
    advClausesVi: ['Gặp hung sát lại vướng điều kỵ theo năm sinh thì năm đó nhiều tai trở.'],
    detailVi: 'Cụm từ “bản sinh nhân hữu úy kỵ” gắn đánh giá lưu niên với can chi năm sinh và sao Đẩu Quân theo năm, ngoài phạm vi an sao Đẩu Quân cố định.',
  },
  {
    palace: 'thien_di',
    palaceLabelVi: 'Thiên Di',
    j2Line: 711,
    bareSha: false,
    adverseTermVi: 'hung sát',
    extraBlockers: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'MDC-SUPSET/1#SUP-SHA',
      'MDC-SUPSET/1#SUP-SISHA',
      'OD-SUP-VERB-HAO-01',
      'OD-SUP-XIONG-EX-01',
    ],
    extraOperands: [
      'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
      'TAIL_VERB_PHUNG_OR_NGO',
      'XIONG_SHA_UNRESOLVED_TOKEN',
    ],
    domains: ['TRAVEL'],
    posInput: { name: 'c', day: 6, month: 3, year: 1984, hour: 9, gender: 'nam' },
    negInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Thiên Di), sách cổ viết sao Đẩu Quân quá độ gặp cát tinh thì trong sự di chuyển, biến động gặp điều cát lợi.',
      'Ngược lại, nếu gặp hung sát thì trong lúc di chuyển có chuyện khẩu thiệt, thị phi.',
    ],
    sourceClauses: [
      { sourceClause: '鬥君過度遇吉動中吉，', valence: 'FAVOURABLE' },
      { sourceClause: '遇兇殺動中有口舌。', valence: 'UNFAVOURABLE' },
    ],
    posClausesVi: ['Đẩu Quân quá độ gặp cát tinh thì trong vận động, đi lại được cát lợi.'],
    advClausesVi: ['Gặp hung sát thì trong lúc vận động, đi lại có chuyện khẩu thiệt.'],
    detailVi: '“Động trung cát” và “động trung hữu khẩu thiệt” mô tả diễn biến khi đi lại hay thay đổi môi trường trong kỳ hạn có Đẩu Quân quá độ.',
  },
  {
    palace: 'no_boc',
    palaceLabelVi: 'Nô Bộc',
    j2Line: 736,
    bareSha: false,
    adverseTermVi: 'hung, kỵ, hao và sát',
    extraBlockers: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'MDC-D3/1',
      'MDC-SUPSET/1#SUP-SHA',
      'MDC-SUPSET/1#SUP-SISHA',
      'OD-SUP-VERB-HAO-01',
      'OD-SUP-XIONG-EX-01',
    ],
    extraOperands: [
      'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
      'TAIL_VERB_PHUNG_OR_NGO',
      'HAO_KY_IDENTITY',
      'XIONG_SHA_UNRESOLVED_TOKEN',
    ],
    domains: ['SOCIAL'],
    posInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 3, gender: 'nam' },
    negInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Nô Bộc), sách cổ viết sao Đẩu Quân quá độ gặp cát tinh thì người dưới, tôi tớ quy thuận.',
      'Ngược lại, nếu gặp hung, kỵ, hao, sát thì sách luận người dưới hoặc oán giận chủ mà bỏ đi, hoặc gây điều hung hại liên quan đến tôi tớ khiến vướng thị phi.',
    ],
    sourceClauses: [
      { sourceClause: '鬥君過度逢吉星則奴仆歸順。', valence: 'FAVOURABLE' },
      { sourceClause: '逢兇忌耗殺或恨主而走，或兇奴仆而招是非。', valence: 'UNFAVOURABLE' },
    ],
    posClausesVi: ['Đẩu Quân quá độ gặp cát tinh thì người dưới quy thuận.'],
    advClausesVi: ['Gặp hung, kỵ, hao, sát thì người dưới hoặc oán chủ mà bỏ đi, hoặc gây điều hung hại liên quan đến tôi tớ và chuốc thị phi.'],
    detailVi: 'Bên cạnh yếu tố vận hạn quá độ của Đẩu Quân, vế bất lợi còn phụ thuộc định danh của sao hao, kỵ và tổ hợp hung sát. Nguyên văn quyển 2 chép “hoặc hung nô bộc nhi chiêu thị phi” và chưa có đối chiếu bản khắc cổ nên được giữ nguyên câu chữ hiện hành.',
  },
  {
    palace: 'quan_loc',
    palaceLabelVi: 'Quan Lộc',
    j2Line: 764,
    bareSha: false,
    adverseTermVi: 'hung tinh và sao kỵ',
    censusClassification: 'SOURCE_READY',
    extraBlockers: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'MDC-D3/1',
      'OD-SRC-TB-01',
      'OD-SUP-VERB-HAO-01',
      'OD-SUP-XIONG-EX-01',
    ],
    extraOperands: [
      'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
      'TAIL_VERB_PHUNG_OR_NGO',
      'HAO_KY_IDENTITY',
      'XIONG_UNRESOLVED_TOKEN',
    ],
    domains: ['CAREER', 'WEALTH'],
    posInput: { name: 'c', day: 1, month: 3, year: 1984, hour: 6, gender: 'nam' },
    negInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Quan Lộc), sách cổ viết sao Đẩu Quân lưu hành gặp cát tinh thì trong năm và tháng đó tài lộc, quan vận cùng vượng.',
      'Ngược lại, nếu gặp hung tinh và sao kỵ thì tài lộc, quan vận không hiển đạt, phải chịu cảnh lao lực, bôn ba vất vả.',
    ],
    sourceClauses: [
      { sourceClause: '鬥君遇吉其年月財官旺，', valence: 'FAVOURABLE' },
      { sourceClause: '逢兇忌財官不顯達，有勞祿奔波。', valence: 'UNFAVOURABLE' },
    ],
    posClausesVi: ['Đẩu Quân lưu hành gặp cát tinh thì năm tháng đó tài quan cùng vượng.'],
    advClausesVi: ['Gặp hung tinh và sao kỵ thì tài quan không hiển đạt, lao lực bôn ba.'],
    detailVi: 'Câu văn ghi rõ mốc thời gian “kỳ niên nguyệt” (năm tháng lưu hành) nên được tách bạch hoàn toàn với lời luận bản cung Quan Lộc cố định và tách rời hồ sơ biên mục nguồn ngoài.',
    sa09SplitNote: 'Cross-references SA-09 Group 2 split dossier (batch-o-remaining-12-source-ready.v1.json) isolating classical temporal J2:764 (MDC-D7/1) from metadata-only T1-3.51 (OD-SRC-TB-01 / SUP-CTX2:dau_quan:quan_loc:T1-3.51).',
  },
  {
    palace: 'dien_trach',
    palaceLabelVi: 'Điền Trạch',
    j2Line: 788,
    bareSha: false,
    adverseTermVi: 'hung, sát, kỵ và hao',
    extraBlockers: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'MDC-D3/1',
      'MDC-SUPSET/1#SUP-SHA',
      'MDC-SUPSET/1#SUP-SISHA',
      'OD-SUP-VERB-HAO-01',
      'OD-SUP-XIONG-EX-01',
    ],
    extraOperands: [
      'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
      'TAIL_VERB_PHUNG_OR_NGO',
      'HAO_KY_IDENTITY',
      'XIONG_SHA_UNRESOLVED_TOKEN',
    ],
    domains: ['PROPERTY'],
    posInput: { name: 'c', day: 6, month: 1, year: 1984, hour: 3, gender: 'nam' },
    negInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Điền Trạch), sách cổ viết sao Đẩu Quân quá độ gặp cát tinh thì trong năm đó điền sản tăng tiến gấp bội.',
      'Ngược lại, nếu gặp hung, sát, kỵ, hao thì sách luận điền sản suy giảm, thoái bại.',
    ],
    sourceClauses: [
      { sourceClause: '鬥君過度逢吉星其年田產倍進，', valence: 'FAVOURABLE' },
      { sourceClause: '逢兇殺忌耗退敗。', valence: 'UNFAVOURABLE' },
    ],
    posClausesVi: ['Đẩu Quân quá độ gặp cát tinh thì năm đó điền sản tăng tiến bội phần.'],
    advClausesVi: ['Gặp hung, sát, kỵ, hao thì điền sản thoái bại.'],
    detailVi: '“Kỳ niên điền sản bội tiến” nêu kết quả theo chu kỳ năm khi Đẩu Quân quá độ, đồng thời vế nghịch còn phụ thuộc định danh sao hao, kỵ và tổ hợp hung sát.',
  },
  {
    palace: 'phuc_duc',
    palaceLabelVi: 'Phúc Đức',
    j2Line: 815,
    bareSha: true,
    adverseTermVi: 'sát tinh',
    extraBlockers: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'OD-SUP-VERB-HAO-01',
    ],
    extraOperands: [
      'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
      'TAIL_VERB_PHUNG_OR_NGO',
    ],
    domains: ['TEMPERAMENT', 'FORTUNE'],
    posInput: { name: 'c', day: 1, month: 3, year: 1984, hour: 3, gender: 'nam' },
    negInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Phúc Đức), sách cổ viết sao Đẩu Quân lưu hành gặp cát tinh thì năm đó yên ổn, an tĩnh.',
      'Ngược lại, nếu gặp sát tinh thì năm đó tinh thần và sinh hoạt bất an, không yên ổn.',
    ],
    sourceClauses: [
      { sourceClause: '鬥君遇吉其年安靜，', valence: 'FAVOURABLE' },
      { sourceClause: '逢殺不寧。', valence: 'UNFAVOURABLE' },
    ],
    posClausesVi: ['Đẩu Quân lưu hành gặp cát tinh thì năm đó an tĩnh.'],
    advClausesVi: ['Gặp sát tinh thì năm đó bất an, không yên.'],
    detailVi: 'Ngắn gọn theo thể phú lưu niên cho cung Phúc Đức; không sử dụng để luận tính chất cố định của Đẩu Quân trên lá số gốc.',
  },
  {
    palace: 'phu_mau',
    palaceLabelVi: 'Phụ Mẫu',
    j2Line: 846,
    bareSha: false,
    adverseTermVi: 'hung tinh',
    extraBlockers: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'OD-SUP-VERB-HAO-01',
      'OD-SUP-XIONG-EX-01',
    ],
    extraOperands: [
      'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
      'TAIL_VERB_PHUNG_OR_NGO',
      'XIONG_UNRESOLVED_TOKEN',
    ],
    domains: ['KIN'],
    posInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
    negInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 3, gender: 'nam' },
    paragraphs: [
      'Theo Tử Vi Đẩu Số Toàn Thư quyển 2 (phần cung Phụ Mẫu), sách cổ viết sao Đẩu Quân quá độ gặp cát tinh thì cha mẹ cát lợi không tai thương, được an nhàn, trong ngoài có tin vui.',
      'Ngược lại, nếu gặp hung tinh thì sách luận bất lợi đối với cha mẹ.',
    ],
    sourceClauses: [
      { sourceClause: '鬥君過度逢吉父母吉利無災傷，得安逸內外有喜。', valence: 'FAVOURABLE' },
      { sourceClause: '遇兇則父母不利。', valence: 'UNFAVOURABLE' },
    ],
    posClausesVi: ['Đẩu Quân quá độ gặp cát tinh thì cha mẹ cát lợi không tai thương, an dật, trong ngoài có hỷ.'],
    advClausesVi: ['Gặp hung tinh thì bất lợi cho cha mẹ.'],
    detailVi: 'Lời luận xét vận hạn Đẩu Quân quá độ qua cung Phụ Mẫu; vẫn đi kèm cảnh báo chung của cung Phụ Mẫu theo nguyên tắc giữ nguyên cảnh báo toàn cung.',
  },
];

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

function buildWitnessBundle(p2Unit, palace, posInput, negInput) {
  const specs = {
    unresolvedNatalHostPresent: {
      input: posInput,
      expectedSimStatus: 'UNRESOLVED',
      note: `Đẩu Quân an cố định hiện diện tại cung ${palace}, nhưng giữ trạng thái chưa xác định do phạm vi lưu niên của Đẩu Quân chưa mở.`,
    },
    negativeHostAbsent: {
      input: negInput,
      expectedSimStatus: 'NO_MATCH',
      note: `Không có Đẩu Quân tại cung ${palace} -> NO_MATCH.`,
    },
  };
  const exactReqActive = new Set(p2Unit.requiredDecisions);
  const engineCastControls = {};
  const expectedStatusesUnderRequiredDecisions = {};
  for (const [ctrlKey, spec] of Object.entries(specs)) {
    const { chart } = normalizedChartCastOf(spec.input);
    const pal = chart.palaces.find((p) => p.functionId === palace);
    if (!pal) throw new Error(`Missing ${palace} for ${ctrlKey}`);
    const oppBranchId = ((pal.branchId + 5) % 12) + 1;
    const opp = chart.palaces.find((p) => p.branchId === oppBranchId);
    const palaceStars = pal.stars.map((s) => s.starId);
    const oppositeStars = opp ? opp.stars.map((s) => s.starId) : [];
    const hostPresent = palaceStars.includes('dau_quan');
    const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: EMPTY_ACTIVE });
    const exactRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: exactReqActive });
    const simRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: OFFLINE_ALL_SUP });
    if (liveRes.status !== 'UNRESOLVED') {
      throw new Error(`${p2Unit.unitId}.${ctrlKey} failed live fail-closed check: ${liveRes.status}`);
    }
    if (exactRes.status !== spec.expectedSimStatus || simRes.status !== spec.expectedSimStatus) {
      throw new Error(`${p2Unit.unitId}.${ctrlKey} exact=${exactRes.status} (${JSON.stringify(exactRes.reasons)}), all=${simRes.status}, expected ${spec.expectedSimStatus}`);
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

function makeCandidate(spec, j2Lines, j2Sha) {
  const { palace, palaceLabelVi, j2Line, bareSha, adverseTermVi } = spec;
  const unitId = `P2:dau_quan:${palace}:1`;
  const clauseText = j2Lines[j2Line - 1];
  const sectionVi = spec.palaceAltSectionVi ?? palaceLabelVi;

  const baseRelationNotice = `Lời luận chỉ dành cho trường hợp sao Đẩu Quân gắn với cung ${palaceLabelVi} theo nguyên văn quyển 2; Đẩu Quân trên lá số gốc khác với sao Đẩu Quân lưu hành theo năm hoặc tháng nên đơn vị này không tự kích hoạt như luận giải cố định. Phần kiến thức chung về Đẩu Quân được tách biệt.`;
  let relationNoticeVi = baseRelationNotice;
  if (palace === 'tu_tuc') {
    relationNoticeVi = `${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.text} ${baseRelationNotice}`;
  } else if (palace === 'phu_mau') {
    relationNoticeVi = `${SECTION_SCOPE_NOTICES.phu_mau.text} ${baseRelationNotice}`;
  }

  const editorial = {
    paragraphs: spec.paragraphs,
    conditionVi: `Nguyên văn quyển 2 gắn sao Đẩu Quân quá độ tại cung ${sectionVi} cùng điều kiện gặp cát tinh hoặc ${adverseTermVi} theo năm tháng vận hạn. Do ranh giới giữa Đẩu Quân an cố định trên lá số gốc và Đẩu Quân lưu hành theo năm hoặc tháng chưa được thông qua ở lớp quy tắc thời vận, mọi lá số có Đẩu Quân tại cung ${palaceLabelVi} đều giữ trạng thái chưa xác định.`,
    exclusionVi: `Đơn vị này không kích hoạt luận giải cố định khi chưa có quyết định tách ranh giới Đẩu Quân lưu niên và Đẩu Quân bản cung, cùng các quyết định về tập cát tinh, ${adverseTermVi} và các động từ gặp hoặc ngộ trong câu.`,
    cautionVi: `Nội dung trên phản ánh câu văn truyền thống về vận hạn sao Đẩu Quân trong Toàn Thư quyển 2 để tham khảo học thuật, không phải dự đoán có thời hạn cụ thể hay lời khẳng định cho một người cụ thể.`,
    detailVi: spec.detailVi,
    relationNoticeVi,
    attributionVi: `Theo Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung ${sectionVi}.`,
    sourceDisclosureVi: `Diễn giải trọn vẹn cả vế thuận khi gặp cát tinh lẫn vế bất lợi khi gặp ${adverseTermVi} trong nguyên văn Đẩu Quân tại cung ${sectionVi}; giữ tách biệt hoàn toàn lớp thời vận quá độ với lớp an sao cố định và không làm nhẹ sắc thái cổ văn.`,
  };
  if (!validEditorial(editorial)) throw new Error(`Invalid editorial on ${unitId}`);

  if (palace === 'tu_tuc') {
    if (sectionNoticeProblem({ palace: 'tu_tuc', relationNoticeVi }) !== null) {
      throw new Error(`Missing OD-H5 tu_tuc notice on ${unitId}`);
    }
    if (j2_604NoticeProblem({ starId: unitId, contentDigest: 'candidate', publicContent: { palace: 'tu_tuc', relationNoticeVi } }) !== null) {
      throw new Error(`Missing J2:604 notice on ${unitId}`);
    }
  } else if (palace === 'phu_mau') {
    if (sectionNoticeProblem({ palace: 'phu_mau', relationNoticeVi }) !== null) {
      throw new Error(`Missing OD-H5 phu_mau notice on ${unitId}`);
    }
  }

  // Only Phuc Duc (逢殺不寧) uses bare 殺 (SUP-SHA + prerequisite SUP-SISHA); compound tokens (兇殺, 耗殺) remain in extraBlockers.
  const requiredDecisions = [
    'MDC-SUPCTX/1#SUP-ZONE',
    'MDC-SUPSET/1#SUP-JI',
    ...(bareSha ? ['MDC-SUPSET/1#SUP-SHA', 'MDC-SUPSET/1#SUP-SISHA'] : []),
  ];

  const p2Unit = {
    unitId,
    starId: 'dau_quan',
    palace,
    encodeStatus: 'PARTIAL_TEMPORAL_SCOPE_UNRESOLVED',
    gate: 'PENDING_MDC_D7_DAU_QUAN_TEMPORAL_AND_MDC_SUP_RULINGS',
    temporalBoundaryContract: 'MDC-D7/1',
    requiredDecisions,
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: palace, starId: 'dau_quan' },
        {
          op: 'unresolved',
          key: 'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
          reason: 'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
        },
      ],
    },
  };

  const blockers = [...spec.extraBlockers].sort();

  const core = {
    unitId,
    candidateToken: tokenOf(unitId),
    starId: 'dau_quan',
    palace,
    cell: `dau_quan:${palace}`,
    publication: 'WITHHELD',
    registrationStatus: 'NOT_REGISTERED',
    registeredInV3Release: false,
    interpretationAllowed: false,
    ...(palace === 'tu_tuc' ? { odH5TuTucNoticeRequired: true, j2_604NoticeRequired: true } : {}),
    ...(palace === 'phu_mau' ? { odH5PhuMauNoticeRequired: true } : {}),
    anchors: {
      hostStarId: 'dau_quan',
      functionPalaceId: palace,
      cohostStarIds: [],
      cohostMode: 'TEMPORAL_POINTER_ISOLATED',
      temporalBoundaryContract: 'MDC-D7/1',
      domains: spec.domains,
      ...(spec.sa09SplitNote ? { sa09SplitCrossReference: spec.sa09SplitNote } : {}),
    },
    sourceProvenance: {
      sourceKind: 'DERIVED_CLASSICAL_TEXT',
      sourceId: 'TOAN_THU_J2',
      editionId: 'derived-juan2-foundational-v1',
      path: J2_REL,
      line: j2Line,
      endLine: j2Line,
      clause: clauseText,
      lfSpanSha256: sha256Lf(clauseText),
      fileLfSha256: j2Sha,
      temporalNotice: 'Explicit 鬥君過度/遇吉 transit wording belongs to Layer 3 (MDC-D7/1) and is kept strictly gated from natal Layer 2.',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    schoolAttribution: {
      profileId: 'toan-thu-juan2-temporal-dau-quan',
      schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, Đẩu Quân quá độ)',
      isolationRule: 'ISOLATE_LAYER3_DOU_JUN_FROM_NATAL_SUPCTX_AND_VN_TAM_HOP_DEFAULT',
    },
    editorial,
    clausePolarity: {
      overallValence: 'MIXED',
      positiveClausesVi: spec.posClausesVi,
      adverseClausesVi: spec.advClausesVi,
    },
    sentenceMap: spec.sourceClauses.map((sc, idx) => ({
      sentenceIndex: idx + 1,
      vi: editorial.paragraphs[idx],
      sourceLine: `J2:${j2Line}`,
      sourceClause: sc.sourceClause,
      valence: sc.valence,
    })),
    fieldSha256Map: buildEditorialHashes(editorial),
    paragraphSha256List: editorial.paragraphs.map((p) => sha256Lf(p)),
    conditionsAndExceptions: {
      p2Unit,
      coStarAndPalaceConditions: [
        { op: 'star_present', target: palace, starId: 'dau_quan' },
      ],
      exceptions: [],
      unresolvedBranches: [
        {
          kind: 'TEMPORAL_BOUNDARY_GATE',
          key: 'MDC_D7_TEMPORAL_DOUJUN_SCOPE',
          contractRef: 'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
          reason: 'Classical 鬥君 quá độ temporal/annual-monthly pointer must not be conflated with natal palace occupancy.',
        },
      ],
      extraBlockedOperands: [...spec.extraOperands],
      extraRegistrationBlockers: [...blockers],
    },
    witnesses: buildWitnessBundle(p2Unit, palace, spec.posInput, spec.negInput),
  };

  return {
    ...core,
    releaseEligibility: {
      censusClassification: spec.censusClassification ?? 'BLOCKED_WITH_EVIDENCE',
      campaignStep: 'SUPPORTING_THIRTY_BATCH_P4',
      publication: 'WITHHELD',
      registrationStatus: 'NOT_REGISTERED',
      registeredInV3Release: false,
      interpretationAllowed: false,
      requiredDecisions: [...requiredDecisions],
      hasUnresolvedLeaf: true,
      extraBlockerIds: [...blockers],
      extraRegistrationBlockers: [...blockers],
      v3SiblingOverlap: [],
      candidateDigestSha256: digestOf(core),
      readyForAnti1EditorialReviewAfterAdoption: false,
      unblockCondition: 'REQUIRES_MDC_D7_TEMPORAL_DOUJUN_AND_MDC_SUP_RULINGS',
    },
  };
}

export function buildBatchP4() {
  const j2Text = lf(fs.readFileSync(path.join(REPO_ROOT, J2_REL), 'utf8'));
  const j2Sha = sha256Lf(j2Text);
  const j2Lines = j2Text.split('\n');

  const candidates = SPECS.map((spec) => makeCandidate(spec, j2Lines, j2Sha));
  const witnessCount = candidates.reduce((acc, c) => acc + Object.keys(c.witnesses.engineCastControls).length, 0);
  const allReqKeys = [...new Set(candidates.flatMap((c) => c.conditionsAndExceptions.p2Unit.requiredDecisions))].sort();
  const allExtBlockers = [...new Set(candidates.flatMap((c) => c.releaseEligibility.extraBlockerIds))].sort();

  return {
    schema: 'b3.supporting-wave5-release-batch/1',
    batchId: 'batch-p4-dau-quan-j2-temporal',
    campaign: 'supporting-thirty-campaign',
    tier: 'TIER_3_TEMPORAL_D7_GATED',
    status: 'PENDING_MDC_D7_AND_SUP_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    authoringOwnership: 'Antigravity Anti 2 Supporting Knowledge',
    description: '30-star campaign Batch P4: 11 non-Mệnh Đẩu Quân J2 temporal-gated specs (J2:575..846), strictly preserving MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL boundary, closed SUP-SHA/SUP-SISHA prerequisite sets, uniform OD-SUP-VERB-HAO-01 coverage on 逢/遇, mandatory OD-H5 Tử Tức & Phụ Mẫu notices, and SA-09 Group 2 cross-references.',
    requiredContracts: [
      'MDC-D7/1',
      'MDC-SUPCTX/1',
      'MDC-SUPSET/1',
    ],
    requiredDecisionKeys: allReqKeys,
    requiredExtendedBlockers: allExtBlockers,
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
  const doc = buildBatchP4();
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
  console.log(`Batch P4 (${mode}): ${doc.candidateCount} candidates, ${doc.distinctCellCount} cells, ${doc.verifiedWitnessControlCount} witnesses, preflightValid=${pf.preflightValid}`);
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) main();
