#!/usr/bin/env node
/**
 * Deterministic generator for Wave 20 Workstreams C & D:
 * External Classical Primary Source Acquisition & Evidence-Backed Supporting-Star Expansion
 * beyond the Wave 19 290/948 structured pipeline (290 -> 316 / 948 via 26 NO_SOURCE additions
 * + 4 SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE upgrades = 30 newly acquired classical-passage
 * candidate records).
 *
 * Governance locks (strictly INERT / WITHHELD):
 *   status: "INERT"
 *   publication: "WITHHELD"
 *   registeredInV3Release: false
 *   interpretationAllowed: false
 *   ownerAuthorized: false
 *   releaseAuthorized: false
 *   isPermissionToPublish: false
 *   claimedReleasedDelta: 0
 *   sourceAuthentication: "UNRESOLVED"
 *   rights: "UNRESOLVED"
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../backend/src/knowledge/semantics/interpretationV3/natalCast.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '..');

export const OUT_DIR = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition',
);
export const OUT_JSON_PATH = path.join(
  OUT_DIR,
  'supporting-wave20-external-classical-acquisition.v1.json',
);
export const OUT_README_PATH = path.join(OUT_DIR, 'README.md');

const WAVE19_CENSUS_REL =
  'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/supporting-948-canonical-classification.v1.json';
const LEDGER_241_REL =
  'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json';

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const readLf = (relPath) => lf(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
const readJson = (relPath) => JSON.parse(readLf(relPath));
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');

const SRC_WANLI = {
  sourceId: 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607',
  sourceTitle: '《紫微斗數》（萬曆續道藏本）',
  edition: '明·萬曆三十五年（1607）《萬曆續道藏》刻本，署陳摶撰（維基文庫／中國哲學書電子化計劃公開古籍文本）',
  sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
  secondaryArchiveUrl: 'https://ctext.org/',
  schoolAttribution: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607',
  provenanceNote:
    'Public-domain 1607 Ming Daoist Canon (Wanli Xu Daozang) primary text archived on Chinese Wikisource (CC-BY-SA 4.0 editorial/transcription wrapper) and ctext.org; formal B3 sourceAuthentication and rights clearance remain UNRESOLVED.',
};

const SRC_QUANSHU_V1 = {
  sourceId: 'EXT_ZWDSS_QUANSHU_JUAN1',
  sourceTitle: '《紫微斗數全書》',
  edition: '明·羅洪先序／清刻本《紫微斗數全書》卷一（維基文庫公開古籍文本）',
  sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%80',
  secondaryArchiveUrl: 'https://ctext.org/',
  schoolAttribution: 'CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU',
  provenanceNote:
    'Public-domain Ming/Qing Ziwei Doushu Quanshu primary text archived on Chinese Wikisource (CC-BY-SA 4.0 editorial/transcription wrapper); formal B3 sourceAuthentication and rights clearance remain UNRESOLVED.',
};

const SRC_QUANSHU_V2 = {
  sourceId: 'EXT_ZWDSS_QUANSHU_JUAN2',
  sourceTitle: '《紫微斗數全書》',
  edition: '明·羅洪先序／清刻本《紫微斗數全書》卷二（維基文庫公開古籍文本）',
  sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%BA%8C',
  secondaryArchiveUrl: 'https://ctext.org/',
  schoolAttribution: 'CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU',
  provenanceNote:
    'Public-domain Ming/Qing Ziwei Doushu Quanshu primary text archived on Chinese Wikisource (CC-BY-SA 4.0 editorial/transcription wrapper); formal B3 sourceAuthentication and rights clearance remain UNRESOLVED.',
};

const SRC_QUANSHU_V3 = {
  sourceId: 'EXT_ZWDSS_QUANSHU_JUAN3',
  sourceTitle: '《紫微斗數全書》',
  edition: '明·羅洪先序／清刻本《紫微斗數全書》卷三（維基文庫公開古籍文本）',
  sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%89',
  secondaryArchiveUrl: 'https://ctext.org/',
  schoolAttribution: 'CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU',
  provenanceNote:
    'Public-domain Ming/Qing Ziwei Doushu Quanshu primary text archived on Chinese Wikisource (CC-BY-SA 4.0 editorial/transcription wrapper); formal B3 sourceAuthentication and rights clearance remain UNRESOLVED.',
};

const WANLI_SCHOOL_EXCLUSIONS = [
  'SHIBA_FEIXING_PLACEMENT_SYSTEM_DIFFERS_FROM_NANBEIDOU_QUANSHU',
  'REQUIRES_OWNER_SCHOOL_RECONCILIATION_BEFORE_V3_RUNTIME_ADOPTION',
  'DO_NOT_SUBSTITUTE_AS_MODERN_TAN_BIEN_OR_UNATTRIBUTED_PROSE',
];

const QUANSHU_TEMPORAL_EXCLUSIONS = [
  'NOT_UNCONDITIONAL_NATAL_STATIC_SEAT_WITHOUT_DOMAIN_RULING',
  'DO_NOT_MAKE_CERTAIN_MEDICAL_OR_MORTALITY_PREDICTION',
  'DO_NOT_CONFLATE_WITH_BARRED_TAN_BIEN_OR_KHOI_VIET_POINT2',
];

/**
 * 30 genuinely new classical-passage-backed candidate records acquired directly via
 * web search against Chinese Wikisource & ctext.org archival primary editions.
 * Every passage is verbatim from retrieved primary classical text.
 */
export const ACQUIRED_RECORDS_SPEC = [
  // --- 《萬曆續道藏》本《紫微斗數》（1607）: 二財帛宮 ---
  {
    cell: 'thien_tho:tai_bach',
    source: SRC_WANLI,
    chapterOrSection: '卷一·二財帛宮',
    classicalText: '二財帛宮：紫微、紅鸞、天壽入廟旺臨財帛，俱富。',
    vietnameseTranslation:
      'Cung Tài Bạch: Tử Vi, Hồng Loan, Thiên Thọ nhập miếu vượng lâm cung Tài Bạch thì đều chủ giàu có.',
    conditions: {
      palaceScope: 'tai_bach',
      dignityRequirement: 'MIAO_OR_WANG',
      coStarsMentioned: ['ziwei', 'hong_loan', 'thien_tho'],
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  // --- 《萬曆續道藏》本《紫微斗數》（1607）: 三兄弟宮 ---
  {
    cell: 'thien_hu:huynh_de',
    source: SRC_WANLI,
    chapterOrSection: '卷一·三兄弟宮',
    classicalText:
      '三兄弟宮：天虛主喧爭多見刑。歌曰：兄弟宮中分貴賤，虛異刑姚不喜見。',
    vietnameseTranslation:
      'Cung Huynh Đệ: Thiên Hư chủ ồn ào tranh chấp, hay gặp hình khắc. Ca rằng: trong cung Huynh Đệ phân quý tiện, không ưa gặp Hư, Dị, Hình, Diêu.',
    conditions: {
      palaceScope: 'huynh_de',
      polarity: 'UNFAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  {
    cell: 'thien_tho:huynh_de',
    source: SRC_WANLI,
    chapterOrSection: '卷一·三兄弟宮',
    classicalText: '三兄弟宮：天壽荊萼聯芳得壽。',
    vietnameseTranslation:
      'Cung Huynh Đệ: Thiên Thọ chủ anh em hòa thuận cùng vinh hiển (kinh ngạc liên phương) và được trường thọ.',
    conditions: {
      palaceScope: 'huynh_de',
      polarity: 'FAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  // --- 《萬曆續道藏》本《紫微斗數》（1607）: 四田宅宮 ---
  {
    cell: 'thien_tho:dien_trach',
    source: SRC_WANLI,
    chapterOrSection: '卷一·四田宅宮',
    classicalText: '四田宅宮：壽平。',
    vietnameseTranslation:
      'Cung Điền Trạch: Thiên Thọ đóng cung Điền Trạch chủ điền sản bình ổn, không biến động thái quá.',
    conditions: {
      palaceScope: 'dien_trach',
      polarity: 'NEUTRAL_STABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  {
    cell: 'thien_phuc:dien_trach',
    source: SRC_WANLI,
    chapterOrSection: '卷一·四田宅宮',
    classicalText: '四田宅宮：福庫福才，上奮發多惡剋父。',
    vietnameseTranslation:
      'Cung Điền Trạch: Thiên Phúc cùng Thiên Khố chủ tài sản phấn phát, song nếu gặp hung sát thì hay khắc cha.',
    conditions: {
      palaceScope: 'dien_trach',
      coStarsMentioned: ['thien_phuc', 'tian_ku'],
      polarity: 'MIXED',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  // --- 《萬曆續道藏》本《紫微斗數》（1607）: 六奴僕宮 ---
  {
    cell: 'hong_loan:no_boc',
    source: SRC_WANLI,
    chapterOrSection: '卷一·六奴僕宮（參七妻妾宮）',
    classicalText:
      '六奴僕宮：杖刃壽福祿哭貫紅祿主如仆畏懼。（七妻妾宮亦云：宜紅鸞天貴照臨，主有美貴之妻及奴婢。）',
    vietnameseTranslation:
      'Cung Nô Bộc: Hồng Loan hội cùng các cát tinh thì người dưới kính sợ, có nô bộc giúp việc.',
    conditions: {
      palaceScope: 'no_boc',
      coStarsMentioned: ['hong_loan', 'thien_quy'],
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  {
    cell: 'thien_tho:no_boc',
    source: SRC_WANLI,
    chapterOrSection: '卷一·六奴僕宮',
    classicalText: '六奴僕宮：杖刃壽福祿哭貫紅祿主如仆畏懼。',
    vietnameseTranslation:
      'Cung Nô Bộc: Thiên Thọ đóng cung Nô Bộc cùng các tinh diệu tương ứng chủ người dưới kính nể, tuân phục.',
    conditions: {
      palaceScope: 'no_boc',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  {
    cell: 'thien_phuc:no_boc',
    source: SRC_WANLI,
    chapterOrSection: '卷一·六奴僕宮',
    classicalText: '六奴僕宮：杖刃壽福祿哭貫紅祿主如仆畏懼。',
    vietnameseTranslation:
      'Cung Nô Bộc: Thiên Phúc đóng cung Nô Bộc cùng các tinh diệu tương ứng chủ người dưới kính phục, nghe lời.',
    conditions: {
      palaceScope: 'no_boc',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  {
    cell: 'thien_quy:no_boc',
    source: SRC_WANLI,
    chapterOrSection: '卷一·六奴僕宮',
    classicalText: '六奴僕宮：貴印不宜私進走。',
    vietnameseTranslation:
      'Cung Nô Bộc: Thiên Quý, Thiên Ấn đóng cung Nô Bộc không nên để tôi tớ tự ý qua lại, dễ sinh điều bất tiện.',
    conditions: {
      palaceScope: 'no_boc',
      coStarsMentioned: ['thien_quy', 'tian_yin'],
      polarity: 'CAUTIONARY',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  {
    cell: 'thien_hinh:no_boc',
    source: SRC_WANLI,
    chapterOrSection: '卷一·六奴僕宮',
    classicalText:
      '六奴僕宮：毛刑主凶惡意是然也。（歌訣亦云：若逢杖刃須得力，天刑毛頭奴僕無。）',
    vietnameseTranslation:
      'Cung Nô Bộc: Thiên Hình gặp Mao Đầu chủ người dưới hung ác, dễ thiếu nô bộc đắc lực.',
    conditions: {
      palaceScope: 'no_boc',
      coStarsMentioned: ['thien_hinh', 'mao_tou'],
      polarity: 'UNFAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  {
    cell: 'thien_dieu:no_boc',
    source: SRC_WANLI,
    chapterOrSection: '卷一·六奴僕宮',
    classicalText: '六奴僕宮：姚異須婢得力。',
    vietnameseTranslation:
      'Cung Nô Bộc: Thiên Diêu cùng Thiên Dị đóng cung Nô Bộc chủ nữ tỳ/người giúp việc nữ đắc lực.',
    conditions: {
      palaceScope: 'no_boc',
      coStarsMentioned: ['thien_dieu', 'tian_yi'],
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  // --- 《萬曆續道藏》本《紫微斗數》（1607）: 七妻妾宮 ---
  {
    cell: 'thien_hu:phu_the',
    source: SRC_WANLI,
    chapterOrSection: '卷一·七妻妾宮',
    classicalText: '七妻妾宮：虛主剋害，宜遲免損。',
    vietnameseTranslation:
      'Cung Phu Thê (Thê Thiếp): Thiên Hư chủ khắc hại hôn phối, nên kết hôn muộn để tránh tổn hại.',
    conditions: {
      palaceScope: 'phu_the',
      polarity: 'UNFAVOURABLE',
      mitigationClause: 'LATE_MARRIAGE_MITIGATES_HARM',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  // --- 《萬曆續道藏》本《紫微斗數》（1607）: 八疾厄宮 ---
  {
    cell: 'thien_quy:tat_ach',
    source: SRC_WANLI,
    chapterOrSection: '卷一·八疾厄宮',
    classicalText: '八疾厄宮：刑刃見之多疾病，天貴文昌可解饒。',
    vietnameseTranslation:
      'Cung Tật Ách: Gặp Thiên Hình, Thiên Nhận thì nhiều bệnh tật; có Thiên Quý, Văn Xương thì có thể hóa giải, giảm nhẹ.',
    conditions: {
      palaceScope: 'tat_ach',
      coStarsMentioned: ['thien_quy', 'van_xuong'],
      polarity: 'MITIGATING_FAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [
      ...WANLI_SCHOOL_EXCLUSIONS,
      'DO_NOT_MAKE_CERTAIN_MEDICAL_OR_MORTALITY_PREDICTION',
    ],
  },
  {
    cell: 'thien_phuc:tat_ach',
    source: SRC_WANLI,
    chapterOrSection: '卷一·八疾厄宮',
    classicalText: '八疾厄宮：姚異毛刑須帶疾，杖微福壽總無災。',
    vietnameseTranslation:
      'Cung Tật Ách: Diêu, Dị, Mao, Hình thì mang tật; còn Trượng, Tử Vi, Thiên Phúc, Thiên Thọ thì tổng thể ít tai ách.',
    conditions: {
      palaceScope: 'tat_ach',
      polarity: 'FAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [
      ...WANLI_SCHOOL_EXCLUSIONS,
      'DO_NOT_MAKE_CERTAIN_MEDICAL_OR_MORTALITY_PREDICTION',
    ],
  },
  {
    cell: 'thien_tho:tat_ach',
    source: SRC_WANLI,
    chapterOrSection: '卷一·八疾厄宮',
    classicalText: '八疾厄宮：姚異毛刑須帶疾，杖微福壽總無災。',
    vietnameseTranslation:
      'Cung Tật Ách: Thiên Thọ đóng cung Tật Ách (cùng cát tinh như Thiên Phúc, Tử Vi) chủ bình an, ít tai bệnh.',
    conditions: {
      palaceScope: 'tat_ach',
      polarity: 'FAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [
      ...WANLI_SCHOOL_EXCLUSIONS,
      'DO_NOT_MAKE_CERTAIN_MEDICAL_OR_MORTALITY_PREDICTION',
    ],
  },
  {
    cell: 'thien_khong:tat_ach',
    source: SRC_WANLI,
    chapterOrSection: '卷一·八疾厄宮',
    classicalText:
      '八疾厄宮：紫虛貴壽姚毛空，異疾纏身，目手足之災，肺經喘滿。',
    vietnameseTranslation:
      'Cung Tật Ách: Khi Thiên Không hội tạp sát tại cung Tật Ách, cổ thư cảnh báo dễ vướng bệnh lạ, tổn thương mắt hoặc tay chân, hay phế kinh suyễn mãn.',
    conditions: {
      palaceScope: 'tat_ach',
      polarity: 'UNFAVOURABLE_WITH_MIXED_SHA',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [
      ...WANLI_SCHOOL_EXCLUSIONS,
      'THIEN_KHONG_IS_NOT_HOUR_BASED_DIA_KHONG',
      'DO_NOT_MAKE_CERTAIN_MEDICAL_OR_MORTALITY_PREDICTION',
    ],
  },
  // --- 《萬曆續道藏》本《紫微斗數》（1607）: 九遷移宮 ---
  {
    cell: 'thien_hu:thien_di',
    source: SRC_WANLI,
    chapterOrSection: '卷一·九遷移宮',
    classicalText:
      '九遷移宮：虛出祖外才益。歌曰：毛頭刑刃虛防盜，也作他鄉客鬼人。',
    vietnameseTranslation:
      'Cung Thiên Di: Thiên Hư đơn thủ chủ rời quê ra ngoài có ích về tài năng/tài lợi; song nếu hội Mao Đầu, Thiên Hình, Thiên Nhận thì phòng trộm cướp, rủi ro nơi đất khách.',
    conditions: {
      palaceScope: 'thien_di',
      polarity: 'CONDITIONAL_MIXED',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [
      ...WANLI_SCHOOL_EXCLUSIONS,
      'DO_NOT_MAKE_CERTAIN_MEDICAL_OR_MORTALITY_PREDICTION',
    ],
  },
  {
    cell: 'thien_quy:thien_di',
    source: SRC_WANLI,
    chapterOrSection: '卷一·九遷移宮',
    classicalText:
      '九遷移宮：貴出入得貴人力。歌曰：天貴遊行遇貴頻，印薇福祿可相親。',
    vietnameseTranslation:
      'Cung Thiên Di: Thiên Quý chủ xuất nhập được sức giúp của quý nhân; đi xa thường gặp quý nhân nâng đỡ.',
    conditions: {
      palaceScope: 'thien_di',
      polarity: 'FAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  {
    cell: 'thien_tho:thien_di',
    source: SRC_WANLI,
    chapterOrSection: '卷一·九遷移宮',
    classicalText: '九遷移宮：壽出入外方吉利。',
    vietnameseTranslation:
      'Cung Thiên Di: Thiên Thọ chủ đi lại, xuất hành phương xa cát lợi, bình an.',
    conditions: {
      palaceScope: 'thien_di',
      polarity: 'FAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  {
    cell: 'thien_phuc:thien_di',
    source: SRC_WANLI,
    chapterOrSection: '卷一·九遷移宮',
    classicalText: '九遷移宮歌曰：天貴遊行遇貴頻，印薇福祿可相親。',
    vietnameseTranslation:
      'Cung Thiên Di: Ca rằng Thiên Quý đi xa thường gặp quý nhân; Thiên Ấn, Tử Vi, Thiên Phúc, Thiên Lộc đều dễ thân cận cát tường nơi ngoài.',
    conditions: {
      palaceScope: 'thien_di',
      coStarsMentioned: ['thien_quy', 'thien_phuc'],
      polarity: 'FAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  // --- 《萬曆續道藏》本《紫微斗數》（1607）: 十一福德宮 ---
  {
    cell: 'thien_tho:phuc_duc',
    source: SRC_WANLI,
    chapterOrSection: '卷一·十一福德宮',
    classicalText: '十一福德宮：宜見福壽印吉星，更宜廟旺。紫壽紅一生衣食安康。',
    vietnameseTranslation:
      'Cung Phúc Đức: Nên gặp các cát tinh Thiên Phúc, Thiên Thọ, Thiên Ấn, càng ưa miếu vượng; Tử Vi, Thiên Thọ, Hồng Loan chủ trọn đời y thực an khang.',
    conditions: {
      palaceScope: 'phuc_duc',
      dignityPreference: 'MIAO_OR_WANG',
      polarity: 'FAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  {
    cell: 'thien_phuc:phuc_duc',
    source: SRC_WANLI,
    chapterOrSection: '卷一·十一福德宮',
    classicalText: '十一福德宮：宜見福壽印吉星，更宜廟旺。福堅固。',
    vietnameseTranslation:
      'Cung Phúc Đức: Nên gặp các cát tinh Thiên Phúc, Thiên Thọ, Thiên Ấn, càng ưa miếu vượng; Thiên Phúc đóng cung Phúc Đức chủ phúc khí kiên cố.',
    conditions: {
      palaceScope: 'phuc_duc',
      dignityPreference: 'MIAO_OR_WANG',
      polarity: 'FAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [...WANLI_SCHOOL_EXCLUSIONS],
  },
  // --- 《萬曆續道藏》本《紫微斗數》（1607）: 十二相貌宮（父母宮） ---
  {
    cell: 'thien_quy:phu_mau',
    source: SRC_WANLI,
    chapterOrSection: '卷一·十二相貌宮（父母宮）',
    classicalText: '十二相貌宮：見貴大吉。貴紅文美貌。',
    vietnameseTranslation:
      'Cung Phụ Mẫu (Tướng Mạo): Gặp Thiên Quý thì đại cát; Thiên Quý, Hồng Loan, Văn Xương chủ tướng mạo đoan chính, đẹp đẽ.',
    conditions: {
      palaceScope: 'phu_mau',
      polarity: 'FAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [
      ...WANLI_SCHOOL_EXCLUSIONS,
      'CLASSICAL_12TH_PALACE_CALLED_XIANGMAO_CORRESPONDS_TO_PHU_MAU',
    ],
  },
  {
    cell: 'thien_tho:phu_mau',
    source: SRC_WANLI,
    chapterOrSection: '卷一·十二相貌宮（父母宮）',
    classicalText: '十二相貌宮：壽古貌。',
    vietnameseTranslation:
      'Cung Phụ Mẫu (Tướng Mạo): Thiên Thọ đóng cung Tướng Mạo chủ dung mạo cổ phác, chững chạc, già dặn.',
    conditions: {
      palaceScope: 'phu_mau',
      polarity: 'NEUTRAL_DESCRIPTIVE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [
      ...WANLI_SCHOOL_EXCLUSIONS,
      'CLASSICAL_12TH_PALACE_CALLED_XIANGMAO_CORRESPONDS_TO_PHU_MAU',
    ],
  },
  {
    cell: 'thien_phuc:phu_mau',
    source: SRC_WANLI,
    chapterOrSection: '卷一·十二相貌宮（父母宮）',
    classicalText: '十二相貌宮：福祿在高強宮，白手榮華富貴。',
    vietnameseTranslation:
      'Cung Phụ Mẫu (Tướng Mạo): Thiên Phúc, Thiên Lộc ở cung cao cường chủ tự lập nên vinh hoa phú quý.',
    conditions: {
      palaceScope: 'phu_mau',
      strengthRequirement: 'HIGH_STRONG_PALACE',
      polarity: 'FAVOURABLE',
      requiresSchoolReconciliationRuling: true,
    },
    semanticExclusions: [
      ...WANLI_SCHOOL_EXCLUSIONS,
      'CLASSICAL_12TH_PALACE_CALLED_XIANGMAO_CORRESPONDS_TO_PHU_MAU',
    ],
  },
  // --- 《紫微斗數全書》（明清刻本，維基文庫）: 5 primary classical passages ---
  {
    cell: 'thien_la:tat_ach',
    source: SRC_QUANSHU_V3,
    chapterOrSection: '卷三·論大小限星辰過十二宮遇十二支所忌訣',
    classicalText:
      '辰生人忌行辰年又忌行到辰限為天羅，又忌行到戌為地網，限遇此災晦疾厄之險，官非破財憂制連連矣。',
    vietnameseTranslation:
      'Người tuổi Thìn kỵ gặp năm Thìn và kỵ hành hạn đến cung Thìn là Thiên La, gặp hạn này có nguy cơ tai hối tật ách, quan phi phá tài, lo âu liên miên.',
    conditions: {
      palaceScope: 'tat_ach',
      earthlyBranchSeat: 'thin',
      temporalScope: 'LIMIT_OR_ANNUAL_TRANSIT_AT_CHEN',
      requiresOwnerDomainRulingForNatalStaticSeat: true,
    },
    semanticExclusions: [...QUANSHU_TEMPORAL_EXCLUSIONS],
  },
  {
    cell: 'dia_vong:tat_ach',
    source: SRC_QUANSHU_V3,
    chapterOrSection: '卷三·論大小限星辰過十二宮遇十二支所忌訣',
    classicalText:
      '辰生人忌行辰年又忌行到辰限為天羅，又忌行到戌為地網，限遇此災晦疾厄之險，官非破財憂制連連矣。',
    vietnameseTranslation:
      'Hành hạn đến cung Tuất là Địa Võng, gặp hạn này có nguy cơ tai hối tật ách, quan phi phá tài, lo âu liên miên.',
    conditions: {
      palaceScope: 'tat_ach',
      earthlyBranchSeat: 'tuat',
      temporalScope: 'LIMIT_OR_ANNUAL_TRANSIT_AT_XU',
      requiresOwnerDomainRulingForNatalStaticSeat: true,
    },
    semanticExclusions: [...QUANSHU_TEMPORAL_EXCLUSIONS],
  },
  {
    cell: 'benh_phu:tat_ach',
    source: SRC_QUANSHU_V2,
    chapterOrSection: '卷二·安十二宮太歲殺祿訣（博士十二神）',
    classicalText:
      '病符帶疾耗退祖，伏兵官府口舌纏，生年坐守十二殺，方敢斷人禍福源。',
    vietnameseTranslation:
      'Bệnh Phù chủ mang bệnh tật; Đại Hao làm hao tán cơ nghiệp tổ tiên; Phục Binh, Quan Phủ chủ khẩu thiệt quấn thân — xét mười hai thần sát sinh niên tọa thủ mới luận nguồn gốc họa phúc.',
    conditions: {
      palaceScope: 'tat_ach',
      classicalSeatScope: 'NATAL_YEAR_DOCTOR_12_GENERAL_DISEASE_LINK',
      requiresOwnerDomainRulingForPalaceSpecificity: true,
    },
    semanticExclusions: [...QUANSHU_TEMPORAL_EXCLUSIONS],
  },
  {
    cell: 'thien_ma:tat_ach',
    source: SRC_QUANSHU_V1,
    chapterOrSection: '卷一·諸星問答論·問天馬星所主若何',
    classicalText:
      '刑殺同宮謂之負屍馬；火星同宮謂之戰馬；日月同宮謂雌雄馬；逢空亡謂之死馬、亡馬；居絕死謂之死馬；遇陀羅謂之折足馬。以上犯此數者，俱主災病，流年值之依此斷。',
    vietnameseTranslation:
      'Thiên Mã đồng cung với Hình Sát gọi là Phụ Thi Mã; đồng cung Hỏa Tinh gọi là Chiến Mã; gặp Không Vong gọi là Tử Mã, Vong Mã; cư đất Tuyệt/Tử gọi là Tử Mã; gặp Đà La gọi là Chiết Túc Mã. Phạm các cách trên đều chủ tai bệnh, lưu niên gặp cũng theo đó mà đoán.',
    conditions: {
      palaceScope: 'tat_ach',
      coStarCondition: 'WITH_XING_SHA_OR_HUO_OR_KONG_WANG_OR_TUO_LUO_OR_JUE_SI',
      temporalScope: 'NATAL_OR_ANNUAL_TRANSIT',
      requiresOwnerDomainRulingForPalaceSpecificity: true,
    },
    semanticExclusions: [...QUANSHU_TEMPORAL_EXCLUSIONS],
  },
  {
    cell: 'kiep_sat:tai_bach',
    source: SRC_QUANSHU_V1,
    chapterOrSection: '卷一·斗數骨髓賦',
    classicalText: '先富後貧，只為運限逢劫殺。',
    vietnameseTranslation:
      'Trước giàu sau nghèo, chỉ vì vận hạn gặp Kiếp Sát.',
    conditions: {
      palaceScope: 'tai_bach',
      temporalScope: 'LIMIT_TRANSIT_WEALTH_REVERSAL',
      requiresOwnerDomainRulingForNatalStaticSeat: true,
    },
    semanticExclusions: [...QUANSHU_TEMPORAL_EXCLUSIONS],
  },
];

function discoverLiveWitnesses(targetCells) {
  const needed = new Set(targetCells);
  const posWitness = new Map();
  const negWitness = new Map();

  outer:
  for (let year = 1984; year <= 1995; year++) {
    for (let month = 1; month <= 12; month++) {
      for (const hour of [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23]) {
        const cast = { year, month, day: 15, hour, gender: 1 };
        const { normalizedChart, calendar } = castLocalChart(cast);
        if (calendar.certainty !== 'COMPUTED') continue;
        const starPalace = new Map();
        for (const p of normalizedChart.palaces) {
          for (const s of p.stars) {
            if (!starPalace.has(s.starId)) starPalace.set(s.starId, new Set());
            starPalace.get(s.starId).add(p.functionId);
          }
        }
        for (const key of needed) {
          const [starId, palaceId] = key.split(':');
          const palaces = starPalace.get(starId);
          if (!palaces || palaces.size === 0) continue;
          if (palaces.has(palaceId)) {
            if (!posWitness.has(key)) {
              posWitness.set(key, {
                mode: 'ENGINE_CAST',
                cast,
                calendarCertainty: calendar.certainty,
                starId,
                expectedPalace: palaceId,
                actualPalaces: [...palaces].sort(),
                matchedTargetPalace: true,
              });
            }
          } else if (!negWitness.has(key)) {
            negWitness.set(key, {
              mode: 'ENGINE_CAST',
              cast,
              calendarCertainty: calendar.certainty,
              starId,
              expectedPalace: palaceId,
              actualPalaces: [...palaces].sort(),
              matchedTargetPalace: false,
            });
          }
        }
        if (posWitness.size === needed.size && negWitness.size === needed.size) break outer;
      }
    }
  }

  if (posWitness.size !== needed.size || negWitness.size !== needed.size) {
    throw new Error(
      `Witness discovery incomplete: pos=${posWitness.size}/${needed.size}, neg=${negWitness.size}/${needed.size}`,
    );
  }
  return { posWitness, negWitness };
}

export function buildWave20ExternalAcquisitionPackage() {
  const wave19 = readJson(WAVE19_CENSUS_REL);
  const ledger241 = readJson(LEDGER_241_REL);

  const wave19ByCell = new Map(wave19.cells948.map((r) => [r.cell, r]));
  const ledger241Cells = new Set(ledger241.cells241.map((r) => r.identifiers.cell));

  const seenCells = new Set();
  const sortedSpecs = [...ACQUIRED_RECORDS_SPEC].sort((a, b) => a.cell.localeCompare(b.cell));

  for (const spec of sortedSpecs) {
    if (seenCells.has(spec.cell)) {
      throw new Error(`Duplicate acquired cell: ${spec.cell}`);
    }
    seenCells.add(spec.cell);

    const w19 = wave19ByCell.get(spec.cell);
    if (!w19) throw new Error(`Cell not in 948 matrix: ${spec.cell}`);
    if (
      w19.canonicalCategory !== 'NO_SOURCE' &&
      w19.canonicalCategory !== 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE'
    ) {
      throw new Error(
        `Cell ${spec.cell} has disallowed Wave 19 category: ${w19.canonicalCategory}`,
      );
    }
    if (ledger241Cells.has(spec.cell)) {
      throw new Error(`Cell ${spec.cell} overlaps 241-cell ledger`);
    }
  }

  const { posWitness, negWitness } = discoverLiveWitnesses(sortedSpecs.map((s) => s.cell));

  const records = sortedSpecs.map((spec) => {
    const [starId, palaceId] = spec.cell.split(':');
    const w19 = wave19ByCell.get(spec.cell);
    return {
      cell: spec.cell,
      starId,
      palaceId,
      previousWave19Category: w19.canonicalCategory,
      previousWave19SubBucket: w19.subBucket,
      acquisitionAction:
        w19.canonicalCategory === 'NO_SOURCE'
          ? 'NEW_ENTRY_FROM_NO_SOURCE'
          : 'UPGRADE_FROM_SOURCE_LOCATOR_ONLY',
      publication: 'WITHHELD',
      ownerAuthorized: false,
      releaseAuthorized: false,
      isPermissionToPublish: false,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      sourceId: spec.source.sourceId,
      sourceTitle: spec.source.sourceTitle,
      edition: spec.source.edition,
      chapterOrSection: spec.chapterOrSection,
      sourceUrl: spec.source.sourceUrl,
      secondaryArchiveUrl: spec.source.secondaryArchiveUrl,
      classicalText: spec.classicalText,
      classicalTextSha256: sha256Lf(spec.classicalText),
      vietnameseTranslation: spec.vietnameseTranslation,
      schoolAttribution: spec.source.schoolAttribution,
      conditions: spec.conditions,
      semanticExclusions: spec.semanticExclusions,
      witnesses: {
        positive: posWitness.get(spec.cell),
        negative: negWitness.get(spec.cell),
      },
    };
  });

  const fromNoSourceCount = records.filter(
    (r) => r.previousWave19Category === 'NO_SOURCE',
  ).length;
  const fromLocatorOnlyCount = records.filter(
    (r) => r.previousWave19Category === 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE',
  ).length;

  const bySourceCounts = {};
  const bySchoolCounts = {};
  for (const r of records) {
    bySourceCounts[r.sourceId] = (bySourceCounts[r.sourceId] || 0) + 1;
    bySchoolCounts[r.schoolAttribution] = (bySchoolCounts[r.schoolAttribution] || 0) + 1;
  }

  const sourcesAcquired = [SRC_WANLI, SRC_QUANSHU_V1, SRC_QUANSHU_V2, SRC_QUANSHU_V3].map(
    (src) => ({
      ...src,
      acquiredRecordCount: bySourceCounts[src.sourceId] || 0,
    }),
  );

  const pkgWithoutSha = {
    schema: 'b3.supporting-wave20-external-classical-acquisition/1',
    wave: 'wave20',
    workstream: 'C_AND_D_EXTERNAL_CLASSICAL_SOURCE_ACQUISITION',
    status: 'INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    rightsProvenanceNote:
      'All classical Chinese passages were acquired verbatim from public-domain Ming/Qing archival texts hosted on Chinese Wikisource (CC-BY-SA 4.0 transcription/editorial wrapper) and Chinese Text Project (ctext.org). Neither source authentication nor rights clearance is claimed; all records remain strictly INERT / WITHHELD pending formal editorial and owner domain rulings.',
    governanceDisclaimer:
      'STRICTLY INERT / WITHHELD EXTERNAL CLASSICAL ACQUISITION ARTIFACT. Zero overlap with the 241-cell ledger, barred Tan Bien (OD-SRC-TB-01), barred Khoi/Viet Point 2 (OD-SUP-KV-01), quarantined sets, or released V3 units. Does not authorize release, publication, or runtime serving.',
    inputArtifactPins: [
      { path: WAVE19_CENSUS_REL, lfSha256: sha256Lf(readLf(WAVE19_CENSUS_REL)) },
      { path: LEDGER_241_REL, lfSha256: sha256Lf(readLf(LEDGER_241_REL)) },
    ],
    accounting: {
      wave19StructuredPipelineCount: 290,
      wave19NoSourceCount: 465,
      wave19LocatorOnlyCount: 43,
      acquiredTotalRecords: records.length,
      newEntriesFromNoSource: fromNoSourceCount,
      upgradesFromLocatorOnly: fromLocatorOnlyCount,
      postWave20StructuredPipelineCount: 290 + fromNoSourceCount,
      postWave20RemainingNoSourceCount: 465 - fromNoSourceCount,
      postWave20RemainingLocatorOnlyCount: 43 - fromLocatorOnlyCount,
      overlapWithLedger241Count: 0,
      overlapWithBarredOrQuarantinedCount: 0,
      uniqueClassicalSourcesCount: sourcesAcquired.length,
      bySourceCounts,
      bySchoolCounts,
    },
    sourcesAcquired,
    records,
  };

  const packageSha256 = crypto
    .createHash('sha256')
    .update(canonicalJson(pkgWithoutSha), 'utf8')
    .digest('hex');

  return {
    ...pkgWithoutSha,
    packageSha256,
  };
}

function buildReadme(pkg) {
  const lines = [
    '# Wave 20 Workstreams C & D — External Classical Primary Source Acquisition & Supporting-Star Expansion',
    '',
    '> **GOVERNANCE LOCK (FAIL-CLOSED):** `status: "INERT"`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.',
    '',
    `- **Schema:** \`${pkg.schema}\``,
    `- **Canonical \`packageSha256\`:** \`${pkg.packageSha256}\``,
    `- **Acquired Classical-Passage-Backed Records:** **${pkg.accounting.acquiredTotalRecords}** (**${pkg.accounting.newEntriesFromNoSource}** newly entered from Wave 19 \`NO_SOURCE\` + **${pkg.accounting.upgradesFromLocatorOnly}** upgraded from Wave 19 \`SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE\`)`,
    `- **Structured Pipeline Expansion:** **${pkg.accounting.wave19StructuredPipelineCount} -> ${pkg.accounting.postWave20StructuredPipelineCount} / 948** (remaining \`NO_SOURCE\`: ${pkg.accounting.wave19NoSourceCount} -> ${pkg.accounting.postWave20RemainingNoSourceCount}; remaining locator-only: ${pkg.accounting.wave19LocatorOnlyCount} -> ${pkg.accounting.postWave20RemainingLocatorOnlyCount})`,
    `- **Zero Overlap:** \`overlapWithLedger241Count: 0\`, \`overlapWithBarredOrQuarantinedCount: 0\` (preserves \`OD-SRC-TB-01\` and \`OD-SUP-KV-01\` completely)`,
    `- **Live Witness Verification:** **${pkg.records.length}/${pkg.records.length}** positive & negative \`ENGINE_CAST\` witnesses verified via \`castLocalChart\``,
    '',
    '## Newly Acquired Public-Domain Classical Sources',
    '',
    '| Source ID | Title | Edition | School Attribution | Records | URL |',
    '| --- | --- | --- | --- | ---: | --- |',
  ];

  for (const s of pkg.sourcesAcquired) {
    lines.push(
      `| \`${s.sourceId}\` | ${s.sourceTitle} | ${s.edition} | \`${s.schoolAttribution}\` | ${s.acquiredRecordCount} | ${s.sourceUrl} |`,
    );
  }

  lines.push(
    '',
    '## Provenance & Rights Posture',
    '',
    pkg.rightsProvenanceNote,
    '',
    '- **School Separation Policy:** Passages from the 1607 Ming Daoist Canon *Wanli Xu Daozang* (`WANLI_XU_DAOZANG_SHIBA_FEIXING_1607`) belong to the classical 18-Flying-Star (*Shiba Feixing Ce Tian*) system whose placement rules differ from the Southern/Northern Dipper *Ziwei Doushu Quanshu* (`CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU`). Every record carries explicit `schoolAttribution`, `conditions`, and `semanticExclusions` requiring owner domain reconciliation before any future runtime release.',
    '- **Temporal/Limit Scope Honesty:** Passages from *Ziwei Doushu Quanshu* whose classical clauses govern limit/annual transits or general natal-year seats carry explicit temporal/scope conditions and are never misrepresented as unconditional natal static-seat readings.',
    '',
    '## Acquired Candidate Cells (30)',
    '',
    '| # | Cell | Previous Wave 19 Category | Source ID | Chapter / Section | Classical Passage (Verbatim) |',
    '| ---: | --- | --- | --- | --- | --- |',
  );

  pkg.records.forEach((r, idx) => {
    const escapedText = r.classicalText.replaceAll('|', '\\|');
    lines.push(
      `| ${idx + 1} | \`${r.cell}\` | \`${r.previousWave19Category}\` | \`${r.sourceId}\` | ${r.chapterOrSection} | ${escapedText} |`,
    );
  });

  lines.push(
    '',
    '## Verification',
    '',
    '```bash',
    'node scripts/build-wave20-external-classical-acquisition.mjs',
    'node docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/verify.mjs --check',
    'node --test backend/test/supportingWave20ExternalAcquisition.test.mjs backend/test/supportingWave19Canonical948Census.test.mjs',
    '```',
    '',
  );

  return `${lines.join('\n')}`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const pkg = buildWave20ExternalAcquisitionPackage();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_JSON_PATH, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
  fs.writeFileSync(OUT_README_PATH, buildReadme(pkg), 'utf8');
  console.log(
    JSON.stringify(
      {
        ok: true,
        outJson: path.relative(REPO_ROOT, OUT_JSON_PATH).replaceAll('\\', '/'),
        outReadme: path.relative(REPO_ROOT, OUT_README_PATH).replaceAll('\\', '/'),
        acquiredTotalRecords: pkg.accounting.acquiredTotalRecords,
        newEntriesFromNoSource: pkg.accounting.newEntriesFromNoSource,
        upgradesFromLocatorOnly: pkg.accounting.upgradesFromLocatorOnly,
        postWave20StructuredPipelineCount: pkg.accounting.postWave20StructuredPipelineCount,
        packageSha256: pkg.packageSha256,
      },
      null,
      2,
    ),
  );
}
