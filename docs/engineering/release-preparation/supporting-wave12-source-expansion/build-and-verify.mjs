#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Wave 12 Track A:
 *   1. P0 Supporting-Star Classical Source Expansion (`wave12-supporting-source-discoveries.v1.json`)
 *      covering 43 distinct net-new Supporting-Star x functional-palace classical source discoveries strictly outside
 *      the existing 178-cell pipeline (`36` in `CAT7A_TAN_BIEN_OR_PDF_BARRED_274` + `7` in
 *      `CAT7F_EXHAUSTED_NO_SOURCE_473`, `0` overlap with `CAT1..CAT5` or `CAT7B..CAT7E`),
 *      each bound to a verbatim classical Chinese passage retrieved via `search_web`, LF SHA-256
 *      excerpt digest, local Ming W1 / Qing J3 corroboration where present, faithful Vietnamese
 *      meaning preserving favourable & adverse polarity (OD-INTERP-01/02), explicit applicability
 *      and unresolved-operand gates, school attribution, and a live-verified `ENGINE_CAST` witness.
 *   2. P1 Source Authentication & Rights Triage (`wave12-source-rights-triage.v1.json`)
 *      covering all 28 Wave 10/11 Clean Tier-1 cells, Stage 4 plate-gated `HW-02`/`HW-06` (3 units
 *      / 2 cells), the 43 newly discovered Wave 12 cells across 3 Wikisource Quanshu streams, and
 *      comparative boundary/quarantine sources (`SDZJ0170`, Toyo Bunko `VII-3-157`, Heart-One Hall
 *      2016 Jielan web chain, `destiny.to` Quanjiv3, `DZ1485`, Tan Bien `OD-SRC-TB-01`, Trung Chau).
 *
 * Strictly INERT / FAIL-CLOSED:
 * - Never mutates `v3-release.v1.json`, `CURRENT_STATUS.md`, `runTests.mjs`, or `docs/knowledge/**`.
 * - Never fabricates source authentication, rights clearance, paleographic sign-off, or Owner decisions.
 * - Enforces UTF-8 LF-only (`\n`) endings and canonical `packageSha256` self-digests.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { DIA_CHI } from '../../../../backend/src/engine/constants.js';
import { getPalaceById } from '../../../../backend/src/engine/palaceCatalog.js';
import { getStarById } from '../../../../backend/src/engine/starCatalog.js';
import { factsForChart } from '../../../../backend/src/knowledge/semantics/condition.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { rightsWordingIn } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(MODULE_DIR, '../../../..');
export const OUT_DIR_REL = 'docs/engineering/release-preparation/supporting-wave12-source-expansion';
export const DISCOVERIES_FILE = 'wave12-supporting-source-discoveries.v1.json';
export const TRIAGE_FILE = 'wave12-source-rights-triage.v1.json';
export const README_FILE = 'README.md';
export const TRIAGE_MD_FILE = 'SOURCE_PROVENANCE_AND_RIGHTS_TRIAGE.md';
export const BUILD_SCRIPT_FILE = 'build-and-verify.mjs';

const PINNED_INPUT_PATHS = Object.freeze({
  partition948: 'docs/engineering/release-preparation/supporting-150-expansion-anti3/ownership-and-948-cell-partition.v1.json',
  sourcesJson: 'docs/knowledge/sources.json',
  rightsMatrix: 'docs/knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json',
  tier1Audit28: 'docs/engineering/release-preparation/supporting-wave11-readiness/tier1-28-editorial-and-source-readiness-audit.v1.json',
  tier1dStage4: 'docs/engineering/release-preparation/supporting-wave11-readiness/tier1d-plate-gated-hw02-hw06.v1.json',
  toyoBunkoV2: 'docs/engineering/release-preparation/toyo-bunko-jielan-research-v2/sources.json',
  luoScholarshipV1: 'docs/engineering/release-preparation/luo-attribution-scholarship-v1/source.json',
  vnProvenanceV2: 'docs/engineering/release-preparation/vietnamese-source-provenance-v2/sources.json',
  derivedJuan2: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
  derivedJuan3: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
  qingKuXu: 'docs/knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt',
  w1GusuiG: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt',
  w1Juan3K: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt',
  w1Juan5aI: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',
  w1Juan4Wave13: 'docs/knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt',
});

const STAR_HAN_MAP = Object.freeze({
  bach_ho: '白虎',
  bat_toa: '八座',
  benh_phu: '病符',
  dai_hao: '大耗（天耗）',
  dao_hoa: '桃花',
  dieu_khach: '弔客（吊客）',
  hi_than: '喜神',
  hong_loan: '紅鸞',
  phi_liem: '蜚廉（飛廉）',
  phuc_binh: '伏兵',
  tam_thai: '三台（三臺）',
  tang_mon: '喪門',
  tau_thu: '奏書',
  thai_tue: '太歲',
  thien_dieu: '天姚（玄媼）',
  thien_hinh: '天刑（刑）',
  thien_hy: '天喜',
  thien_ma: '天馬（馬）',
  tieu_hao: '小耗',
});

const WAVE12_SOURCES_CATALOG = Object.freeze([
  {
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    parentSourceId: 'ziwei-quanshu-tradition',
    rightsEntryId: 'WS-CONTRIB',
    underlyingWorkEntryId: 'QS-WORK',
    editionTitle: '紫微斗數全書/卷一（維基文庫轉錄本）',
    url: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%80',
    pinnedRevisionUrl: 'https://zh.wikisource.org/w/index.php?oldid=7913704',
    observedRevisionId: 7913704,
    retrievalMethod: 'search_web',
    chaptersUsed: [
      '太微賦',
      '形性賦',
      '斗數骨髓賦',
      '重補斗數彀率',
      '斗數準繩',
      '斗數發微論',
      '定富貴貧賤十等論',
      '諸星問答論（問紫微、問武曲、問太陰、問巨門、問七殺、問天姚）',
    ],
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    licenseObservation: 'Site footer states CC BY-SA 4.0 and GFDL for contributor transcription/punctuation/markup (RIGHTS_MATRIX WS-CONTRIB); base print edition behind the Wikisource transcription is unauthenticated and lacks a PD template.',
  },
  {
    sourceId: 'TOAN_THU_WIKISOURCE_J2_ANXING',
    parentSourceId: 'ziwei-quanshu-tradition',
    rightsEntryId: 'WS-CONTRIB',
    underlyingWorkEntryId: 'QS-WORK',
    editionTitle: '紫微斗數全書/卷二（維基文庫〈安星訣〉前段轉錄本，不在 derived-juan2.txt J2:553-847 範圍內）',
    url: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%BA%8C',
    pinnedRevisionUrl: 'https://zh.wikisource.org/w/index.php?oldid=1963110',
    observedRevisionId: 1963110,
    retrievalMethod: 'search_web',
    chaptersUsed: [
      '安紅鸞天喜訣',
      '安十二宮太歲殺祿訣（博士十二神）',
    ],
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    licenseObservation: 'Revision 1963110 (2020-09-04) predates the June 7, 2023 Wikimedia Terms of Use update (edits potentially under CC BY-SA 3.0 + GFDL as well as current 4.0 footer; RIGHTS_MATRIX WS-CONTRIB). Base print edition unauthenticated.',
  },
  {
    sourceId: 'TOAN_THU_WIKISOURCE_J3',
    parentSourceId: 'ziwei-quanshu-tradition',
    rightsEntryId: 'WS-CONTRIB',
    underlyingWorkEntryId: 'QS-WORK',
    editionTitle: '紫微斗數全書/卷三（維基文庫轉錄本，對勘內閣文庫明刊本 W1 卷五〈論男女命同異〉）',
    url: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%89',
    pinnedRevisionUrl: 'https://zh.wikisource.org/w/index.php?oldid=2268626',
    observedRevisionId: 2268626,
    retrievalMethod: 'search_web',
    chaptersUsed: [
      '論男女命同異',
    ],
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    licenseObservation: 'Revision 2268626 (2023-03-15) predates June 7, 2023 Wikimedia Terms of Use update (CC BY-SA 3.0/4.0 + GFDL contributor layer; RIGHTS_MATRIX WS-CONTRIB). Collated against Ming NAJ W1 子060-0001 w1_juan5a_I.txt:66-71 and derived-juan3.txt:99.',
  },
]);

const EXCLUDED_FALSE_FRIENDS_AND_CONTAMINATED_LEADS = Object.freeze([
  {
    exclusionId: 'EX-FF-01',
    category: 'CLASSICAL_EPITHET_FALSE_FRIEND',
    workOrUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%80#問七殺星所主若何',
    observedPhrase: '實成敗之孤辰……在子息，而子息孤單；居夫婦而鴛衾半冷',
    affectedStarsOrCells: ['co_than:phu_mau', 'co_than:dien_trach', 'co_than:tu_tuc', 'co_than:phu_the'],
    reasonForExclusion: 'In 〈問七殺〉, 孤辰 ("solitary star of success and failure") is an epithet of major star Thất Sát (七殺), not supporting star Cô Thần (孤辰). Those 4 cells remain quarantined in CAT7C_RETRACTED_QUARANTINED_5.',
  },
  {
    exclusionId: 'EX-FF-02',
    category: 'CLASSICAL_EPITHET_FALSE_FRIEND',
    workOrUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%80#女命骨髓賦',
    observedPhrase: '武曲之宿為寡宿',
    affectedStarsOrCells: ['qua_tu:menh', 'qua_tu:phu_the'],
    reasonForExclusion: 'In 〈女命骨髓賦〉, 寡宿 characterizes major star Vũ Khúc (武曲) in female charts rather than supporting star Quả Tú (寡宿) placed by year-branch seasonal triad.',
  },
  {
    exclusionId: 'EX-FF-03',
    category: 'FORMATION_METAPHOR_FALSE_FRIEND',
    workOrUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%BA%8C#定貧賤局',
    observedPhrase: '兩重華蓋〔謂祿存化祿坐命遇空刼是也〕',
    affectedStarsOrCells: ['hoa_cai:menh'],
    reasonForExclusion: 'The classical inline gloss explicitly defines 兩重華蓋 as Lộc Tồn + Hóa Lộc at Mệnh encountering Không/Kiếp, not supporting star Hoa Cái (華蓋).',
  },
  {
    exclusionId: 'EX-FF-04',
    category: 'AMBIGUOUS_GENERIC_TOKEN_DEFERRED',
    workOrUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%80',
    observedPhrase: '〈形性賦〉機刑殺蔭孤星論嗣續之宮；〈斗數準繩〉專在擎囚耗殺；〈卷三·納音〉遇遷移耗殺同為不美',
    affectedStarsOrCells: ['qua_tu:tu_tuc', 'kiep_sat:phu_the', 'kiep_sat:thien_di'],
    reasonForExclusion: 'Bare 孤星 lacks literal 寡宿 (and overlaps Thất Sát / Thiên Lương epithets while co_than:tu_tuc is quarantined in CAT7C), and bare 殺 in 擎囚耗殺 / 耗殺 denotes 七殺 or generic malefics rather than literal 劫殺 (kiep_sat). Excluded from net-new cell claims to avoid overclaiming.',
  },
  {
    exclusionId: 'EX-FF-05',
    category: 'GR_04_COURT_RANK_OUTCOME_HOMONYM',
    workOrUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%8D%B7%E4%B8%80#問紫微所主若何',
    observedPhrase: '如魁鉞三台星會吉星，則三台八座矣。',
    affectedStarsOrCells: ['bat_toa:quan_loc'],
    reasonForExclusion: 'Per GR-04_TAIFU_SANTAI_BAZUO_HOMONYMS (identity-placement-audit.json & source-rights-decision-queue.v1.json), only 三台星 appears in the condition clause, whereas 八座 appears solely inside the imperial court-rank outcome idiom 則三台八座矣 ("attains the rank of Three Dukes and Eight Ministers"). Strictly excluded from supporting star bat_toa cell claims.',
  },
  {
    exclusionId: 'EX-CONTAM-01',
    category: 'DIFFERENT_STAR_SYSTEM_DAOZANG_DZ1485',
    workOrUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    observedPhrase: '《續道藏》本《紫微斗數》三卷（十八飛星體系：三台、八座、龍池、鳳閣、天哭等）',
    affectedStarsOrCells: ['tam_thai:*', 'bat_toa:*', 'long_tri:*', 'phuong_cac:*', 'thien_khoc:*'],
    reasonForExclusion: 'Per MDC-SUPGRP/1 and SOURCE_INVENTORY.md, Wanli Xu Daozang DZ1485 3-juan 紫微斗數 belongs to the 18-flying-star system with incompatible placement formulas and star identities; strictly barred from Quanshu contextual attribution.',
  },
  {
    exclusionId: 'EX-CONTAM-02',
    category: 'MODERN_HYBRID_COMMERCIAL_EDITION_CONTAMINATION',
    workOrUrl: 'https://www.shixingji.club/doc/124.html',
    observedPhrase: '《紫微斗數捷覽》卷三〈論身命十二宮吉凶星訣便覽〉（含心一堂 2016 點校本補入卷五鏈條）',
    affectedStarsOrCells: ['thien_khoi:thien_di', 'thien_viet:thien_di'],
    reasonForExclusion: 'Per toyo-bunko-jielan-research-v2, online Jielan copies (shixingji.club -> qiankunyoushu.com) reproduce modern punctuation and a supplemented 卷五 matching SunZhun/Heart-One Hall (心一堂, 2016, ISBN 9789888317127). Recorded strictly as bibliographic provenance triage, never scraped as unverified verbatim primary text.',
  },
  {
    exclusionId: 'EX-CONTAM-03',
    category: 'MODERN_COPYRIGHTED_OR_OWNER_DEFERRED_SECONDARY',
    workOrUrl: 'https://tuvisonkhiem.vn/thu-vien/sach/tu-vi-dau-so-tan-bien/',
    observedPhrase: 'Vân Đằng Thái Thứ Lang《Tử Vi Đẩu Số Tân Biên》(OD-SRC-TB-01) & 王亭之《中州派紫微斗數講義》',
    affectedStarsOrCells: ['CAT7A_TAN_BIEN_OR_PDF_BARRED_274'],
    reasonForExclusion: 'New Tân Biên prose extraction is barred under OD-SRC-TB-01 and modern copyrighted Hong Kong/Taiwanese lectures (Vương Đình Chi, ISBN 9571300292 / 9571300306) are never copied verbatim; cross-school differences are documented solely in analytical metadata.',
  },
]);

const EXCERPTS = Object.freeze({
  J1_TAIWEI_XINGSHA: '刑殺同廉貞於官祿，枷杻難逃，官符加刑殺於遷移，離鄉遭配。',
  J1_GOULV_DAHAO: '大耗會廉貞於官祿枷杻囚徒，官符會刑殺於遷移離鄉遠配。',
  J1_TAIWEI_HAOLU: '祿存守於田財，堆金積玉。財蔭坐於遷移，巨商高賈。耗居祿位，沿途乞食。',
  J1_XINGXING_FUMU_ZIXI: '機刑殺蔭孤星論嗣續之宮，加惡星忌耗，不為奇特。陀耗囚之星守父母之纏，決然破祖刑傷。',
  J1_ZHUNSHENG_QINGQIUHAOSHA: '若言子息有無，專在擎囚耗殺，逢之則喜，妻妾亦然。',
  J1_FAWEI_XUANAO: '淫奔大行，紅鸞差逢貪宿。命身相剋，則心亂而不閑。玄媼三宮，則邪淫而耽酒（即天姚星）。殺臨三位，定然妻子不和。巨到二宮，必是兄弟無義。',
  J1_WENDA_TIANYAO_HONGLUAN: '天姚守身命，心性陰毒，多疑恐、善顏色、風流多婢、主淫。或紫微吉星加，剛柔相濟，主風騷，加紅鸞愈淫，加刑刃主夭。',
  J1_SHIDENG_TAIZUO_MENH: '聰明論：如文昌、文曲、天相、天府、武曲、破軍、三台、八座、左輔、右弼，三合拱照，主人極聰明。武職論：如武曲、七殺，坐命廟旺宮又得三台、八座，加化權祿，及天魁、天鉞並拱，主為武職。',
  J1_WENDA_ZIWEI_GUANLU: '若居官祿身命，三宮最要左右守衛。天相祿馬交馳，不落空亡，更坐生鄉，可為貴論。如魁鉞三台星會吉星，則三台八座矣。',
  J1_WENDA_WUQU_CAIBO: '武曲北斗第六星，屬金，乃財帛宮主。與祿馬交馳，發財於遠郡。',
  J1_TAIWEI_TAOHUA_MENH: '輔弼夾帝為上品，桃花犯主為至淫。',
  J1_WENDA_QISHA_XINGHAO: '會刑囚於田宅、父母，刑傷父母，產業難留。逢刑忌殺於遷移、疾厄，終身殘疾，縱使一身孤獨，也應壽年不長。與囚於身命，折肱傷股，又主癆傷。會囚耗於遷移，死於道路。',
  J1_WENDA_JUMEN_BAIHO: '對宮遇火鈴、白虎，無帝壓制，決配千里。',
  J1_WENDA_TAIYIN_SANGDIAOHO: '男女得之，皆為母星，又作妻宿。在父母，如陷地失輝，遇流年白虎太歲，主母有災。此雖純和之星，但失輝受制則不吉。若逢白虎、喪門、弔客，妻亦慎之。',
  J1_GUSUI_DIAOSANG_MENH: '巨門忌星皆不吉，運身命限忌相逢。更兼太歲官符至，官非口舌決不空。吊客喪門又相遇，管教災病兩相攻。',
  J2_AN_HONGLUAN_TIANXI: '卯上起子逆數之，數到當生太歲支，坐守此宮紅鸞位，對宮天喜不差移，年少婚姻喜事奇，老人必主喪其妻，三十年前為吉曜，五十年後不相宜。',
  J2_AN_BOSHI_SHIER: '博士聰明力士權，青龍喜氣小耗錢，將軍威武奏書福，蜚廉主弧喜神延，病符帶疾耗退祖，伏兵宮府口舌纏，生年坐守十二殺，方敢斷人禍福源。',
  J3_NANNV_TONGYI_TAOHUA_XINGSHA: '女命先看身命吉凶，如貪狼七殺擎羊則不美。次看福德宮吉凶，若七殺單居福德必為娼婢。三看夫君，四看子媳財帛田宅。若桃花刑殺要敗絕空亡為凶，若諸吉廟旺則佳，雖是艱辛貧困亦不為下濺夭折論。',
});

const RAW_WITNESS_MAP = Object.freeze({
  'bach_ho:phu_the': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 6, gender: 1 }, branchId: 8 },
  'bach_ho:thien_di': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 22, gender: 1 }, branchId: 8 },
  'bat_toa:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 8, gender: 1 }, branchId: 9 },
  'benh_phu:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 8, gender: -1 }, branchId: 9 },
  'dai_hao:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 6, gender: -1 }, branchId: 10 },
  'dai_hao:phu_mau': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 8, gender: -1 }, branchId: 10 },
  'dai_hao:phu_the': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 2, gender: -1 }, branchId: 10 },
  'dai_hao:quan_loc': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 2, gender: 1 }, branchId: 4 },
  'dai_hao:thien_di': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 6, gender: 1 }, branchId: 4 },
  'dai_hao:tu_tuc': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 0, gender: -1 }, branchId: 10 },
  'dao_hoa:dien_trach': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 6, gender: 1 }, branchId: 1 },
  'dao_hoa:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 0, gender: 1 }, branchId: 1 },
  'dao_hoa:phu_the': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 20, gender: 1 }, branchId: 1 },
  'dao_hoa:tai_bach': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 16, gender: 1 }, branchId: 1 },
  'dao_hoa:tu_tuc': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 18, gender: 1 }, branchId: 1 },
  'dieu_khach:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 6, gender: 1 }, branchId: 10 },
  'dieu_khach:phu_the': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 2, gender: 1 }, branchId: 10 },
  'hi_than:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 10, gender: -1 }, branchId: 8 },
  'hong_loan:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 16, gender: 1 }, branchId: 5 },
  'phi_liem:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 12, gender: 1 }, branchId: 7 },
  'phuc_binh:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 4, gender: -1 }, branchId: 11 },
  'tam_thai:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 12, gender: 1 }, branchId: 7 },
  'tam_thai:quan_loc': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 20, gender: 1 }, branchId: 7 },
  'tang_mon:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 22, gender: 1 }, branchId: 2 },
  'tang_mon:phu_the': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 18, gender: 1 }, branchId: 2 },
  'tau_thu:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 10, gender: 1 }, branchId: 8 },
  'thai_tue:phu_mau': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 4, gender: 1 }, branchId: 12 },
  'thien_dieu:phu_the': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 22, gender: 1 }, branchId: 12 },
  'thien_hinh:dien_trach': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 16, gender: 1 }, branchId: 8 },
  'thien_hinh:phu_the': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 6, gender: 1 }, branchId: 8 },
  'thien_hinh:quan_loc': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 18, gender: 1 }, branchId: 8 },
  'thien_hinh:tai_bach': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 2, gender: 1 }, branchId: 8 },
  'thien_hinh:tat_ach': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 0, gender: 1 }, branchId: 8 },
  'thien_hinh:thien_di': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 22, gender: 1 }, branchId: 8 },
  'thien_hy:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 4, gender: 1 }, branchId: 11 },
  'thien_ma:quan_loc': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 22, gender: 1 }, branchId: 6 },
  'thien_ma:tai_bach': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 6, gender: 1 }, branchId: 6 },
  'tieu_hao:menh': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 6, gender: 1 }, branchId: 10 },
  'tieu_hao:phu_mau': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 8, gender: 1 }, branchId: 10 },
  'tieu_hao:phu_the': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 2, gender: 1 }, branchId: 10 },
  'tieu_hao:quan_loc': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 2, gender: -1 }, branchId: 4 },
  'tieu_hao:thien_di': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 6, gender: -1 }, branchId: 4 },
  'tieu_hao:tu_tuc': { input: { name: 'W12', day: 1, month: 1, year: 1984, hour: 0, gender: 1 }, branchId: 10 },
});

const RAW_DISCOVERIES = Object.freeze([
  // 1. Thiên Hình x Quan Lộc
  {
    cell: 'thien_hinh:quan_loc',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '太微賦',
    locator: '卷一·太微賦（刑殺同廉貞於官祿句）',
    excerptKey: 'J1_TAIWEI_XINGSHA',
    corroboratingRefs: [
      { pathKey: 'w1GusuiG', lineStart: 226, lineEnd: 227, expectedSubstring: '刑殺同廉貞於官祿枷杻難逃', note: 'Ming NAJ W1 子060-0001 卷一 frame 7R corroborates exact 官祿 clause.' },
    ],
    meaningVi: 'Theo Thái Vi Phú ở quyển 1 Tử Vi Đẩu Số Toàn Thư, sao Hình đi cùng Sát và đồng độ với Liêm Trinh tại cung Quan Lộc thì sách chép là khó thoát cảnh gông cùm, hình ngục.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Sao Hình hội hoặc đồng độ cùng Sát và Liêm Trinh ngay tại cung Quan Lộc.',
    unresolvedOperands: [
      'OPEN:XING-OPERAND-THIEN-HINH-VS-KINH-DUONG (chữ Hình chỉ Thiên Hình hay Kình Dương hóa khí viết Hình)',
      'OPEN:SHA-OPERAND-THAT-SAT-VS-SISHA (chữ Sát chỉ Thất Sát hay nhóm Tứ Sát/Lục Sát)',
    ],
    candidateRequiredDecisions: ['MDC-SUPSET/1#SUP-SHA', 'MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Trùng Bổ Đẩu Số Cấu Suất ở cùng quyển 1 chép dị văn Đại Hao hội Liêm Trinh tại Quan Lộc chủ gông cùm tù tội; hai câu bổ sung nhau chứ không xóa bỏ vế Hình Sát.',
  },
  // 2. Thiên Hình x Thiên Di
  {
    cell: 'thien_hinh:thien_di',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '太微賦',
    locator: '卷一·太微賦（官符加刑殺於遷移句）',
    excerptKey: 'J1_TAIWEI_XINGSHA',
    corroboratingRefs: [
      { pathKey: 'w1GusuiG', lineStart: 226, lineEnd: 227, expectedSubstring: '官府加刑殺於遷移離鄉', note: 'Ming NAJ W1 子060-0001 卷一 frame 7R reads 官府 (Quan Phủ) where Wikisource reads 官符 (Quan Phù).' },
    ],
    meaningVi: 'Theo Thái Vi Phú và Trùng Bổ Đẩu Số Cấu Suất ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Quan Phù (bản Minh chép Quan Phủ) thêm Hình, Sát tại cung Thiên Di thì sách chép là lìa quê hương, vướng cảnh lưu đày xa xứ.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Thiên Hình đi cùng Quan Phù/Quan Phủ và Sát tại cung Thiên Di.',
    unresolvedOperands: [
      'OPEN:XING-OPERAND-THIEN-HINH-VS-KINH-DUONG',
      'OPEN:GUANFU-GLYPH-QUAN-PHU-F9-VS-1EE7 (Wikisource chép Quan Phù, bản Minh NAJ W1 chép Quan Phủ)',
      'OPEN:JIA-HUI-ZONE-SCOPE (chữ gia/hội tính riêng bản cung Thiên Di hay cả tam phương tứ chính)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-SHA'],
    contradictoryOrVariantReadings: 'Bản Minh Nội Các Văn Khố chép Quan Phủ thêm Hình Sát lưu đày rời quê; Trùng Bổ Đẩu Số Cấu Suất chép Quan Phù hội Hình Sát lưu đày nơi xa.',
  },
  // 3. Đại Hao x Quan Lộc
  {
    cell: 'dai_hao:quan_loc',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '重補斗數彀率',
    locator: '卷一·重補斗數彀率（大耗會廉貞於官祿句）',
    excerptKey: 'J1_GOULV_DAHAO',
    corroboratingRefs: [
      { pathKey: 'w1GusuiG', lineStart: 223, lineEnd: 223, expectedSubstring: '耗居祿位沿途乞食', note: 'Ming NAJ W1 Thái Vi Phú corroborates Hao at Lộc Vị (Quan Lộc / Lộc Tồn seat) leading to begging along the road.' },
      { pathKey: 'derivedJuan3', lineStart: 465, lineEnd: 465, expectedSubstring: '破耗羊鈴官祿位到處乞求', note: 'Qing Toàn Thư quyển 3 Phá Quân đồng viên corroborates Hao at Quan Lộc Vị.' },
    ],
    meaningVi: 'Theo Trùng Bổ Đẩu Số Cấu Suất ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Đại Hao hội cùng Liêm Trinh tại cung Quan Lộc thì sách chép là vướng gông cùm, tù ngục; đối chiếu Thái Vi Phú cũng chép sao Hao cư Lộc vị thì dọc đường ăn xin.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Đại Hao hội cùng Liêm Trinh tại cung Quan Lộc.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY (Đại Hao thuộc vòng Bác Sĩ hay Tuế Phá/Đại Hao vòng Thái Tuế, hoặc Phá Quân hao tinh)',
      'OPEN:HUI-ZONE-SCOPE (chữ hội tại Quan Lộc tính đồng cung hay tam phương tứ chính)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Thái Vi Phú chép Hình Sát đồng Liêm Trinh tại Quan Lộc, còn Trùng Bổ Đẩu Số Cấu Suất chép đích danh Đại Hao hội Liêm Trinh tại Quan Lộc.',
  },
  // 4. Tiểu Hao x Quan Lộc
  {
    cell: 'tieu_hao:quan_loc',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '太微賦',
    locator: '卷一·太微賦（耗居祿位沿途乞食句）',
    excerptKey: 'J1_TAIWEI_HAOLU',
    corroboratingRefs: [
      { pathKey: 'w1GusuiG', lineStart: 223, lineEnd: 223, expectedSubstring: '耗居祿位沿途乞食', note: 'Ming NAJ W1 子060-0001 卷一 frame 7R verbatim match.' },
      { pathKey: 'derivedJuan3', lineStart: 465, lineEnd: 465, expectedSubstring: '破耗羊鈴官祿位到處乞求', note: 'Qing Toàn Thư quyển 3 names 官祿位 explicitly.' },
    ],
    meaningVi: 'Theo Thái Vi Phú ở quyển 1 Tử Vi Đẩu Số Toàn Thư, sao Hao đóng tại Lộc vị (cung Quan Lộc hoặc vị trí Lộc) thì sách chép là cảnh dọc đường ăn xin, túng thiếu; quyển 3 cũng chép Phá, Hao, Dương, Linh ở cung Quan Lộc thì đi khắp nơi cầu cạnh.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Sao Hao cư tại Lộc vị / cung Quan Lộc (cần chốt phạm vi danh xưng Hao và Lộc vị).',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY (chữ Hao chỉ Tiểu Hao, Đại Hao trong cặp Song Hao vòng Bác Sĩ, hay Phá Quân)',
      'OPEN:LUWEI-LOCUS-QUAN-LOC-VS-LOC-TON (Lộc vị chỉ cung Quan Lộc hay cung có Lộc Tồn tọa thủ)',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP'],
    contradictoryOrVariantReadings: 'Một số chú giải hiểu Hao là Phá Quân và Lộc vị là cung Quan Lộc; các bản khác xếp chung Song Hao (Đại Hao, Tiểu Hao) vào nhóm sao Hao.',
  },
  // 5. Đại Hao x Phụ Mẫu (CAT7F lift!)
  {
    cell: 'dai_hao:phu_mau',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '形性賦',
    locator: '卷一·形性賦（陀耗囚之星守父母之纏句）',
    excerptKey: 'J1_XINGXING_FUMU_ZIXI',
    corroboratingRefs: [],
    meaningVi: 'Theo Hình Tính Phú ở quyển 1 Tử Vi Đẩu Số Toàn Thư, các sao Đà, Hao, Tù trấn giữ tại cung Phụ Mẫu thì sách chép chữ quyết nhiên là phá tán tổ nghiệp và chịu sự hình thương nơi cha mẹ.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Sao Hao đi cùng Đà La, Liêm Trinh (Tù tinh) tọa thủ tại cung Phụ Mẫu.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY (chữ Hao chỉ Đại Hao, Tiểu Hao hay Phá Quân)',
      'OPEN:TUOHAOQIU-COMBINATOR-AND-VS-OR (Đà, Hao, Tù cần hội đủ cả ba hay từng sao đồng độ tại Phụ Mẫu)',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP'],
    contradictoryOrVariantReadings: 'Chưa ghi nhận dị văn trái chiều trong hệ Toàn Thư; nghĩa phá tổ hình thương nhất quán với tính thoái tổ của Đại Hao ở quyển 2 và quyển 3.',
  },
  // 6. Tiểu Hao x Phụ Mẫu (CAT7F lift!)
  {
    cell: 'tieu_hao:phu_mau',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '形性賦',
    locator: '卷一·形性賦（陀耗囚之星守父母之纏句）',
    excerptKey: 'J1_XINGXING_FUMU_ZIXI',
    corroboratingRefs: [],
    meaningVi: 'Theo Hình Tính Phú ở quyển 1 Tử Vi Đẩu Số Toàn Thư, nhóm sao Đà, Hao, Tù tọa thủ tại cung Phụ Mẫu thì sách chép là phá tổ nghiệp và chủ hình thương đối với bậc sinh thành.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Sao Hao (trong diện đối chiếu Tiểu Hao / Song Hao) cùng Đà La, Liêm Trinh thủ cung Phụ Mẫu.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY (chữ Hao chỉ Tiểu Hao, Đại Hao hay Phá Quân)',
      'OPEN:TUOHAOQIU-COMBINATOR-AND-VS-OR',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP'],
    contradictoryOrVariantReadings: 'Chưa thấy câu phú đối lập trong Toàn Thư; cần quyết định của Owner về việc tách riêng Tiểu Hao hay chỉ áp cho Song Hao / Phá Quân.',
  },
  // 7. Đại Hao x Tử Tức
  {
    cell: 'dai_hao:tu_tuc',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '形性賦',
    locator: '卷一·形性賦（機刑殺蔭孤星論嗣續之宮加惡星忌耗句）',
    excerptKey: 'J1_XINGXING_FUMU_ZIXI',
    corroboratingRefs: [],
    meaningVi: 'Theo Hình Tính Phú ở quyển 1 Tử Vi Đẩu Số Toàn Thư, khi bàn về cung Tử Tức (tự tục chi cung) có Cơ, Hình, Sát, Ấm, Cô tinh mà lại thêm ác tinh, Hóa Kỵ và sao Hao thì sách chép là không được kỳ đặc, tốt đẹp; tuy nhiên Đẩu Số Chuẩn Thằng cùng quyển lại có câu chép gặp Kình, Tù, Hao, Sát ở Tử Tức hay Thê Thiếp thì mừng (nghi vấn chữ hỷ/kỵ hoặc khắc hại).',
    polarity: 'DISPUTED',
    applicabilityConditions: 'Sao Hao gia hội cùng ác tinh, Hóa Kỵ và nhóm Cơ, Hình, Sát, Ấm tại cung Tử Tức.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY (Đại Hao hay Tiểu Hao / Phá Quân)',
      'OPEN:ZHUNSHENG-XI-TEXTUAL-CRUX (mâu thuẫn văn bản giữa Hình Tính Phú chép bất vi kỳ đặc và Đẩu Số Chuẩn Thằng chép phùng chi tắc hỷ)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    contradictoryOrVariantReadings: 'Hình Tính Phú đánh giá thêm Kỵ, Hao ở Tử Tức là xấu (không kỳ đặc), trong khi Đẩu Số Chuẩn Thằng lại in chữ phùng chi tắc hỷ (nghi lỗi khắc in hoặc ngữ cảnh đặc biệt chưa rõ).',
  },
  // 8. Tiểu Hao x Tử Tức
  {
    cell: 'tieu_hao:tu_tuc',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '形性賦',
    locator: '卷一·形性賦（機刑殺蔭孤星論嗣續之宮加惡星忌耗句）',
    excerptKey: 'J1_XINGXING_FUMU_ZIXI',
    corroboratingRefs: [],
    meaningVi: 'Theo Hình Tính Phú ở quyển 1 Tử Vi Đẩu Số Toàn Thư, xét cung Tử Tức mà gặp Cơ, Hình, Sát, Ấm, Cô tinh lại gia thêm ác tinh, Kỵ và sao Hao thì sách chép là không tốt đẹp; đối chiếu Đẩu Số Chuẩn Thằng cùng quyển có dị điểm khi in câu gặp Kình, Tù, Hao, Sát thì mừng.',
    polarity: 'DISPUTED',
    applicabilityConditions: 'Sao Hao (trong diện Tiểu Hao / Song Hao) hội cùng ác tinh và Kỵ tại cung Tử Tức.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:ZHUNSHENG-XI-TEXTUAL-CRUX',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    contradictoryOrVariantReadings: 'Giữ nguyên hai vế mâu thuẫn giữa Hình Tính Phú (bất vi kỳ đặc) và Đẩu Số Chuẩn Thằng (phùng chi tắc hỷ) để chờ khảo dị bản khắc.',
  },
  // 9. Đại Hao x Phu Thê
  {
    cell: 'dai_hao:phu_the',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '斗數準繩',
    locator: '卷一·斗數準繩（專在擎囚耗殺妻妾亦然句）',
    excerptKey: 'J1_ZHUNSHENG_QINGQIUHAOSHA',
    corroboratingRefs: [],
    meaningVi: 'Theo Đẩu Số Chuẩn Thằng ở quyển 1 Tử Vi Đẩu Số Toàn Thư, khi xét việc có hay không nơi Tử Tức và Thê Thiếp (cung Phu Thê), sách nêu trọng tâm ở bốn sao Kình, Tù, Hao, Sát và bản Wikisource in nguyên văn là gặp thì mừng (phùng chi tắc hỷ); tuy nhiên bốn sao Kình Dương, Liêm Trinh, Hao, Sát vốn là hung tinh chủ hình khắc hao tán trong toàn bộ Toàn Thư nên câu này mang nghi vấn khảo văn nghiêm trọng.',
    polarity: 'DISPUTED',
    applicabilityConditions: 'Sao Hao xuất hiện tại cung Phu Thê trong mạch xét Kình, Tù, Hao, Sát (bắt buộc khóa khảo văn trước khi diễn giải).',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY (Đại Hao, Tiểu Hao hay Phá Quân)',
      'OPEN:ZHUNSHENG-XI-VS-JI-COLLATION (chữ hỷ 喜 trên bản Wikisource có thể là chữ kỵ 忌/hại 害 hoặc thiếu chữ bất 不 trong bản khắc cổ)',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP'],
    contradictoryOrVariantReadings: 'Nguyên văn Wikisource in phùng chi tắc hỷ, trái ngược trực tiếp với tính chất hung khắc của nhóm Kình, Tù, Hao, Sát ở các thiên khác trong Toàn Thư.',
  },
  // 10. Tiểu Hao x Phu Thê
  {
    cell: 'tieu_hao:phu_the',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '斗數準繩',
    locator: '卷一·斗數準繩（專在擎囚耗殺妻妾亦然句）',
    excerptKey: 'J1_ZHUNSHENG_QINGQIUHAOSHA',
    corroboratingRefs: [],
    meaningVi: 'Theo Đẩu Số Chuẩn Thằng ở quyển 1 Tử Vi Đẩu Số Toàn Thư, luận về Tử Tức cũng như Thê Thiếp (cung Phu Thê) đều xét nhóm Kình, Tù, Hao, Sát; bản Wikisource chép gặp thì mừng nhưng ngữ nghĩa đối chọi với hệ thống hung tinh của Toàn Thư nên phải giữ nguyên trạng thái tranh chấp văn bản.',
    polarity: 'DISPUTED',
    applicabilityConditions: 'Sao Hao (diện Tiểu Hao / Song Hao) tại cung Phu Thê, chờ đối chiếu bản in gốc cho chữ phùng chi tắc hỷ.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:ZHUNSHENG-XI-VS-JI-COLLATION',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP'],
    contradictoryOrVariantReadings: 'Giữ nguyên nghi vấn khảo văn giữa mặt chữ phùng chi tắc hỷ của Đẩu Số Chuẩn Thằng và tính chất hao tổn hôn nhân của sao Hao.',
  },
  // 11. Thiên Diêu x Phu Thê
  {
    cell: 'thien_dieu:phu_the',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '斗數發微論',
    locator: '卷一·斗數發微論（玄媼三宮則邪淫而耽酒即天姚星句）',
    excerptKey: 'J1_FAWEI_XUANAO',
    corroboratingRefs: [],
    meaningVi: 'Theo Đẩu Số Phát Vi Luận ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Huyền Ảo (chú thích gốc ghi rõ tức là sao Thiên Diêu) lâm vào tam cung thì sách chép là tà dâm và mê đắm rượu chè; câu kế tiếp đối xứng chép Sát lâm tam vị (cung thứ ba là Phu Thê) thì vợ chồng bất hòa, Cự đến nhị cung (Huynh Đệ) thì anh em vô nghĩa.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Thiên Diêu lâm vào vị trí tam cung (cần chốt tam cung là cung thứ ba Phu Thê theo lối đối câu nhị cung/tam vị hay tam phương của Mệnh).',
    unresolvedOperands: [
      'OPEN:SANGONG-LOCUS-PHU-THE-VS-TAM-PHUONG (tam cung chỉ cung số 3 Phu Thê song hành với tam vị thê tử / nhị cung huynh đệ, hay chỉ tam phương hội chiếu Mệnh Thân)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Vấn Thiên Diêu ở cùng quyển 1 cho thấy nếu Thiên Diêu hội Tử Vi và cát tinh thì cương nhu tương tế, chủ phong lưu tao nhã chứ không thuần hung.',
  },
  // 12. Hồng Loan x Mệnh
  {
    cell: 'hong_loan:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問天姚星所主若何',
    locator: '卷一·諸星問答論·問天姚（天姚守身命加紅鸞愈淫句）',
    excerptKey: 'J1_WENDA_TIANYAO_HONGLUAN',
    corroboratingRefs: [],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Thiên Diêu) và Đẩu Số Phát Vi Luận ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Thiên Diêu thủ Mệnh Thân dù có Tử Vi và cát tinh giúp cương nhu tương tế (chủ phong lưu), hễ thêm Hồng Loan thì sách chép là càng thêm dâm dật; gặp Tham Lang thì dâm bôn. Đối chiếu khẩu quyết An Hồng Loan Thiên Hỷ ở quyển 2, Hồng Loan tọa thủ lúc trẻ dưới ba mươi tuổi là cát diệu chủ hỷ sự hôn nhân lạ đẹp, nhưng sau năm mươi tuổi lại không hợp, người già gặp sách chép chủ tang vợ.',
    polarity: 'MIXED',
    applicabilityConditions: 'Hồng Loan tọa thủ hoặc gia hội tại cung Mệnh/Thân (tính chất cát hung phân hóa mạnh theo sao đi kèm là cát tinh hay Thiên Diêu/Tham Lang, và theo lứa tuổi trước ba mươi hay sau năm mươi).',
    unresolvedOperands: [
      'OPEN:MENH-THAN-LOCUS-SPLIT (văn bản gộp Thân Mệnh)',
      'OPEN:AGE-HORIZON-30-50-GATE (ranh giới niên thiếu trước 30 tuổi cát và lão niên sau 50 tuổi hung thuộc phạm vi thời vận D-7)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-D7/1#D7-LN1'],
    contradictoryOrVariantReadings: 'Khẩu quyết quyển 2 nhấn mạnh mặt cát hỷ hôn nhân khi còn trẻ và mặt tang ngẫu khi về già; quyển 1 nhấn mạnh mặt tình cảm phóng túng khi đi cùng Thiên Diêu hoặc Tham Lang.',
  },
  // 13. Tam Thai x Mệnh
  {
    cell: 'tam_thai:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '定富貴貧賤十等論',
    locator: '卷一·定富貴貧賤十等論（聰明論・武職論三台八座坐命拱照句）',
    excerptKey: 'J1_SHIDENG_TAIZUO_MENH',
    corroboratingRefs: [],
    meaningVi: 'Theo Định Phú Quý Bần Tiện Thập Đẳng Luận ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Tam Thai cùng Bát Tọa, Văn Xương, Văn Khúc, Tả Phụ, Hữu Bật và các chính tinh tam hợp củng chiếu về Mệnh thì sách chép là người rất thông minh; nếu Vũ Khúc, Thất Sát tọa Mệnh ở cung miếu vượng lại được Tam Thai, Bát Tọa thêm Hóa Quyền, Hóa Lộc và Khôi Việt cùng củng thì chủ về võ chức hiển đạt.',
    polarity: 'FAVOURABLE',
    applicabilityConditions: 'Tam Thai đồng độ hoặc tam hợp củng chiếu cung Mệnh cùng Bát Tọa và tổ hợp cát tinh / Vũ Khúc Thất Sát miếu vượng.',
    unresolvedOperands: [
      'OPEN:PAIR-TAM-THAI-BAT-TOA-DEPENDENCY (cần cả cặp Tam Thai Bát Tọa theo OD-SUP-PAIR-01 hay từng sao độc lập)',
      'OPEN:COHOST-AND-BRIGHTNESS-PREREQUISITES (phụ thuộc miếu vượng của Vũ Khúc Thất Sát và Tứ Hóa)',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Hình Tính Phú ở cùng quyển 1 cũng tương hợp khi chép Thiên Khôi Thiên Việt đầy đủ uy nghi, trùng hợp Tam Thai thì thành khuôn mẫu mười phân vẹn mười.',
  },
  // 14. Bát Tọa x Mệnh
  {
    cell: 'bat_toa:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '定富貴貧賤十等論',
    locator: '卷一·定富貴貧賤十等論（聰明論・武職論三台八座坐命拱照句）',
    excerptKey: 'J1_SHIDENG_TAIZUO_MENH',
    corroboratingRefs: [],
    meaningVi: 'Theo Định Phú Quý Bần Tiện Thập Đẳng Luận ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Bát Tọa đi đôi với Tam Thai cùng Xương Khúc, Phụ Bật tam hợp củng chiếu cung Mệnh thì sách chép là bậc cực kỳ thông minh; khi Vũ Khúc, Thất Sát tọa Mệnh miếu vượng đắc Tam Thai, Bát Tọa thêm Quyền Lộc, Khôi Việt củng họp thì chủ làm quan võ.',
    polarity: 'FAVOURABLE',
    applicabilityConditions: 'Bát Tọa đồng độ hoặc tam hợp củng chiếu cung Mệnh cùng Tam Thai và các cát tinh quy định trong Thông Minh Luận hoặc Võ Chức Luận.',
    unresolvedOperands: [
      'OPEN:PAIR-TAM-THAI-BAT-TOA-DEPENDENCY (theo OD-SUP-PAIR-01 không tự suy nghĩa đơn lẻ ngoài câu ghép cặp)',
      'OPEN:COHOST-AND-BRIGHTNESS-PREREQUISITES',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Chưa thấy vế hung riêng cho Bát Tọa tại Mệnh trong quyển 1 Toàn Thư; toàn bộ ngữ liệu đều đặt Bát Tọa đi cặp cùng Tam Thai.',
  },
  // 15. Tam Thai x Quan Lộc
  {
    cell: 'tam_thai:quan_loc',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問紫微所主若何',
    locator: '卷一·諸星問答論·問紫微（若居官祿身命魁鉞三台星會吉星句）',
    excerptKey: 'J1_WENDA_ZIWEI_GUANLU',
    corroboratingRefs: [],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Tử Vi) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, khi Tử Vi cư tại Quan Lộc hoặc Thân, Mệnh có Tả Hữu thủ vệ, lại được Thiên Khôi, Thiên Việt và sao Tam Thai hội cùng cát tinh thì sách chép kết quả là đạt tới hàng tam thai bát tọa (ẩn dụ phẩm trật tam công bát tọa nơi triều đình).',
    polarity: 'FAVOURABLE',
    applicabilityConditions: 'Sao Tam Thai hội cùng Tử Vi, Khôi Việt và cát tinh tại cung Quan Lộc (hoặc Thân, Mệnh).',
    unresolvedOperands: [
      'OPEN:GUANLU-SHEN-MING-SCOPE (câu gốc gộp ba cung Quan Lộc, Thân, Mệnh)',
      'OPEN:SANTAI-STAR-VS-FLANKING-PALACE-SENSE (đầu mục Vấn Tử Vi còn dùng chữ Tam Đài theo nghĩa trung đài / thượng đài / hạ đài tức cung Mệnh và hai cung giáp trước sau theo GR-04, dù câu này viết rõ chữ Tam Thai tinh ở vế điều kiện)',
      'OPEN:JI-STAR-SET-DEFINITION (tập hợp cát tinh hội chiếu cần MDC-SUPSET/1#SUP-JI)',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPSET/1#SUP-JI', 'MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Ở vế điều kiện nguyên văn gọi đích danh Tam Thai tinh, còn cụm chữ tắc tam thai bát tọa hỹ ở vế kết quả là thành ngữ chỉ phẩm hàm quan chức (do đó Bát Tọa bị loại trừ khỏi diện sao điều kiện theo GR-04); đồng thời cần lưu ý nghĩa cung giáp thượng/trung/hạ đài ở đầu bài Vấn Tử Vi.',
  },
  // 16. Thiên Mã x Quan Lộc
  {
    cell: 'thien_ma:quan_loc',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問紫微所主若何',
    locator: '卷一·諸星問答論·問紫微（若居官祿身命天相祿馬交馳句）',
    excerptKey: 'J1_WENDA_ZIWEI_GUANLU',
    corroboratingRefs: [],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Tử Vi) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, khi Tử Vi cư tại Quan Lộc (hoặc Thân, Mệnh) có Tả Hữu thủ vệ, được Thiên Tướng và Lộc Mã giao trì, không rơi vào Không Vong lại ngồi ở Sinh hương (Tứ Sinh: Dần, Thân, Tỵ, Hợi) thì sách chép là có thể luận vào bậc quý hiển.',
    polarity: 'FAVOURABLE',
    applicabilityConditions: 'Thiên Mã tạo cách Lộc Mã giao trì (cùng Lộc Tồn hoặc Hóa Lộc) hội Tử Vi, Thiên Tướng, Tả Hữu tại cung Quan Lộc ở đất Tứ Sinh và không gặp Không Vong.',
    unresolvedOperands: [
      'OPEN:LUMA-JIAOCHI-LOC-TON-VS-HOA-LOC (Lộc trong Lộc Mã giao trì tính Lộc Tồn hay cả Hóa Lộc)',
      'OPEN:KONGWANG-STAR-SET (Không Vong tính Địa Không Địa Kiếp hay Tuần Không Triệt Không)',
      'OPEN:GUANLU-SHEN-MING-SCOPE',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    contradictoryOrVariantReadings: 'Nếu rơi vào Không Vong thì điều kiện quý luận trong nguyên văn không còn thỏa mãn.',
  },
  // 18. Thiên Mã x Tài Bạch
  {
    cell: 'thien_ma:tai_bach',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問武曲星所主為何',
    locator: '卷一·諸星問答論·問武曲（乃財帛宮主與祿馬交馳發財於遠郡句）',
    excerptKey: 'J1_WENDA_WUQU_CAIBO',
    corroboratingRefs: [],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Vũ Khúc) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Vũ Khúc thuộc Kim là Tài Bạch cung chủ; khi đi cùng Lộc Mã giao trì thì sách chép là phát tài ở quận xa, xứ xa.',
    polarity: 'FAVOURABLE',
    applicabilityConditions: 'Thiên Mã tạo thành Lộc Mã giao trì đi cùng Vũ Khúc (cần phân biệt rõ Vũ Khúc với tư cách Tài Bạch cung chủ đóng ở bất kỳ cung nào hay Vũ Khúc và Thiên Mã thực sự đóng tại cung Tài Bạch).',
    unresolvedOperands: [
      'OPEN:CAIBO-GONGZHU-VS-TAI-BACH-PALACE (theo quy tắc governs-is-never-occupies, Tài Bạch cung chủ là tính chất của Vũ Khúc, cần quyết định trước khi áp riêng cho cung Tài Bạch)',
      'OPEN:LUMA-JIAOCHI-LOC-TON-VS-HOA-LOC',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Không được đồng nhất danh hiệu Tài Bạch cung chủ của Vũ Khúc với việc sao bắt buộc tọa thủ cung Tài Bạch nếu chưa có quyết định phạm vi.',
  },
  // 19. Đào Hoa x Mệnh
  {
    cell: 'dao_hoa:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '太微賦',
    locator: '卷一·太微賦（輔弼夾帝為上品桃花犯主為至淫句）',
    excerptKey: 'J1_TAIWEI_TAOHUA_MENH',
    corroboratingRefs: [],
    meaningVi: 'Theo Thái Vi Phú ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Tả Phụ Hữu Bật giáp Đế (Tử Vi) là bậc thượng phẩm, ngược lại Đào Hoa phạm Chủ (Tử Vi tại Mệnh) thì sách chép là chí dâm; bài ca trong mục Vấn Tử Vi cùng quyển cũng chép nữ mệnh hội Đế tòa gặp cát tinh thì thờ bậc quý nhân, nhược bằng hội Đào Hoa thì phiêu đãng rơi vào chốn phong trần.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Sao Đào Hoa xâm phạm hoặc đồng hội với Tử Vi tại cung Mệnh (cần chốt danh xưng Đào Hoa là sao Đào Hoa vòng Tướng Tinh hay nhóm sao đào hoa như Tham Lang, Liêm Trinh).',
    unresolvedOperands: [
      'OPEN:TAOHUA-STAR-IDENTITY (chữ Đào Hoa chỉ riêng phụ tinh Đào Hoa hay bao gồm Tham Lang, Liêm Trinh, Hồng Loan, Thiên Diêu)',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Trung Châu phái và một số học giả hiện đại thường giải Đào Hoa phạm Chủ là Tham Lang/Liêm Trinh hoặc tứ đại đào hoa chứ không chỉ riêng phụ tinh Đào Hoa.',
  },
  // 20. Thiên Hình x Điền Trạch
  {
    cell: 'thien_hinh:dien_trach',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問七殺星所主若何',
    locator: '卷一·諸星問答論·問七殺（會刑囚於田宅父母刑傷父母產業難留句）',
    excerptKey: 'J1_WENDA_QISHA_XINGHAO',
    corroboratingRefs: [],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Thất Sát) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Thất Sát hội cùng sao Hình và Tù tinh (Liêm Trinh) tại cung Điền Trạch hoặc Phụ Mẫu thì sách chép là hình thương cha mẹ và sản nghiệp, nhà đất khó giữ gìn.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Thiên Hình hội cùng Thất Sát và Liêm Trinh tại cung Điền Trạch.',
    unresolvedOperands: [
      'OPEN:XING-OPERAND-THIEN-HINH-VS-KINH-DUONG',
      'OPEN:DIEN-TRACH-PHU-MAU-COMPOUND-CLAUSE (câu gộp hai cung Điền Trạch, Phụ Mẫu với hai hệ quả tương ứng là sản nghiệp nan lưu và hình thương phụ mẫu)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Chưa thấy dị văn đảo chiều trong hệ Toàn Thư quyển 1.',
  },
  // 21. Thiên Hình x Tật Ách
  {
    cell: 'thien_hinh:tat_ach',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問七殺星所主若何',
    locator: '卷一·諸星問答論·問七殺（逢刑忌殺於遷移疾厄終身殘疾句）',
    excerptKey: 'J1_WENDA_QISHA_XINGHAO',
    corroboratingRefs: [],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Thất Sát) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Thất Sát gặp Hình, Kỵ, Sát tại cung Thiên Di hoặc Tật Ách thì sách chép là mang tật nguyền suốt đời, sống cô độc và tuổi thọ không dài; mục Vấn Cự Môn cùng quyển cũng chép Cự Môn ở Tật Ách gặp Hình, Kỵ thì có tai họa về mắt.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Thiên Hình hội cùng Thất Sát, Hóa Kỵ (hoặc Cự Môn, Hóa Kỵ) tại cung Tật Ách.',
    unresolvedOperands: [
      'OPEN:XING-OPERAND-THIEN-HINH-VS-KINH-DUONG',
      'OPEN:THIEN-DI-TAT-ACH-COMPOUND-LOCUS',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-SHA'],
    contradictoryOrVariantReadings: 'Trình bày trung thực nguyên văn cổ thư về tật nguyền và thọ yểu theo OD-INTERP-01/02, tuyệt đối không dùng làm chẩn đoán y khoa hay khẳng định tuổi thọ cá nhân.',
  },
  // 22. Đại Hao x Thiên Di
  {
    cell: 'dai_hao:thien_di',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問七殺星所主若何',
    locator: '卷一·諸星問答論·問七殺（會囚耗於遷移死於道路句）',
    excerptKey: 'J1_WENDA_QISHA_XINGHAO',
    corroboratingRefs: [
      { pathKey: 'derivedJuan3', lineStart: 552, lineEnd: 552, expectedSubstring: '遇遷移耗殺同為不美', note: 'Qing Toàn Thư quyển 3 Nạp Âm mộ khố corroborates Hao + Sát at Thiên Di as unfavourable.' },
    ],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Thất Sát) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Thất Sát hội cùng Tù tinh (Liêm Trinh) và sao Hao tại cung Thiên Di thì sách chép lời rất nặng là bỏ mạng nơi đường sá; quyển 3 mục Nạp Âm cũng chép mộ khố gặp Hao, Sát đồng độ ở Thiên Di là không đẹp.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Sao Hao (diện Đại Hao) hội cùng Thất Sát và Liêm Trinh tại cung Thiên Di.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY (Đại Hao, Tiểu Hao hay Phá Quân)',
      'OPEN:HUI-ZONE-SCOPE (hội tại Thiên Di tính đồng cung hay tam phương)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    contradictoryOrVariantReadings: 'Giữ nguyên mức độ hung hiểm của cổ thư (tử ư đạo lộ) dưới dạng dẫn nguồn cổ điển theo OD-INTERP-01/02, không dự đoán sinh tử chắc chắn.',
  },
  // 23. Tiểu Hao x Thiên Di
  {
    cell: 'tieu_hao:thien_di',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問七殺星所主若何',
    locator: '卷一·諸星問答論·問七殺（會囚耗於遷移死於道路句）',
    excerptKey: 'J1_WENDA_QISHA_XINGHAO',
    corroboratingRefs: [
      { pathKey: 'derivedJuan3', lineStart: 552, lineEnd: 552, expectedSubstring: '遇遷移耗殺同為不美', note: 'Qing Toàn Thư quyển 3 Nạp Âm mộ khố corroborates Hao + Sát at Thiên Di.' },
    ],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Thất Sát) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Thất Sát hội cùng Tù tinh và sao Hao tại cung Thiên Di thì cổ thư chép là gặp nạn nặng nơi đường xa; quyển 3 cũng coi Hao, Sát đi cùng tại Thiên Di là bất mỹ.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Sao Hao (diện Tiểu Hao / Song Hao) hội cùng Thất Sát và Liêm Trinh tại cung Thiên Di.',
    unresolvedOperands: [
      'OPEN:P2-HAO-IDENTITY',
      'OPEN:HUI-ZONE-SCOPE',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPGRP/1#SUP-GRP'],
    contradictoryOrVariantReadings: 'Cần chốt phạm vi chữ Hao giữa Song Hao (Đại Hao, Tiểu Hao) và Phá Quân trước khi biên dịch điều kiện chạy.',
  },
  // 23. Bạch Hổ x Thiên Di (CAT7F lift!)
  {
    cell: 'bach_ho:thien_di',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問巨門所主若何',
    locator: '卷一·諸星問答論·問巨門（對宮遇火鈴白虎無帝壓制決配千里句）',
    excerptKey: 'J1_WENDA_JUMEN_BAIHO',
    corroboratingRefs: [],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Cự Môn) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, trong đoạn bàn chung mười hai cung của Cự Môn khi vắng sao miếu lạc chiếu lâm, nếu đối cung của Cự Môn gặp Hỏa Tinh, Linh Tinh và Bạch Hổ, lại không có Đế tinh (Tử Vi) chế áp thì sách chép là bị lưu đày xa ngàn dặm.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Bạch Hổ đi cùng Hỏa Tinh, Linh Tinh tại đối cung của Cự Môn và vắng Tử Vi chế hóa (nguyên văn đặt dưới mạch chung mười hai cung của Cự Môn và chỉ nói đối cung chứ không nêu riêng Cự Môn thủ Mệnh hay cung Thiên Di, nên bắt buộc khóa cổng phạm vi trước khi áp cho cung Thiên Di).',
    unresolvedOperands: [
      'OPEN:DUIGONG-JUMEN-ANY-PALACE-VS-MENH-THIEN-DI (nguyên văn nối tiếp câu thập nhị cung trung nhược vô miếu lạc chiếu lâm, chỉ viết đối cung của Cự Môn chứ không ghi trực tiếp Cự Môn thủ Mệnh hay cung Thiên Di)',
      'OPEN:HUOLING-BOTH-OR-EITHER (Hỏa Linh cần cả hai sao hay một trong hai đi với Bạch Hổ)',
      'OPEN:WUDI-YAZHI-ZONE (Tử Vi chế áp tính đồng cung hay tam phương tứ chính)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Nếu có Tử Vi hội hợp chế áp thì thoát khỏi hung tượng quyết phối thiên lý nêu trong câu; không được tự suy đối cung là riêng cung Thiên Di khi chưa có quyết định phạm vi.',
  },
  // 25. Thái Tuế x Phụ Mẫu
  {
    cell: 'thai_tue:phu_mau',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問太陰星所主若何',
    locator: '卷一·諸星問答論·問太陰（在父母如陷地失輝遇流年白虎太歲主母有災句）',
    excerptKey: 'J1_WENDA_TAIYIN_SANGDIAOHO',
    corroboratingRefs: [],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Thái Âm) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Thái Âm vốn là mẫu tinh; khi đóng tại cung Phụ Mẫu ở đất hãm thất huy mà gặp Bạch Hổ, Thái Tuế (nguyên văn ghi lưu niên Bạch Hổ Thái Tuế) thì sách chép là chủ người mẹ gặp tai ương.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Thái Tuế gặp Thái Âm hãm địa và Bạch Hổ tại cung Phụ Mẫu (bắt buộc qua cổng phân định sao Thái Tuế lưu niên và Thái Tuế bản mệnh theo D-7).',
    unresolvedOperands: [
      'OPEN:LIUNIAN-VS-NATAL-THAI-TUE (nguyên văn viết lưu niên Bạch Hổ Thái Tuế, khóa chặt dưới MDC-D7/1)',
      'OPEN:TAIYIN-HAM-BRIGHTNESS-TABLE (phụ thuộc bảng miếu hãm của Thái Âm)',
    ],
    candidateRequiredDecisions: ['MDC-D7/1#D7-LN1', 'MDC-SUPBR/1#SUP-BR'],
    contradictoryOrVariantReadings: 'Khi Thái Âm miếu vượng đắc huy và không bị chế khắc thì sách gọi là sao thuần hòa, cát lợi cho mẹ và vợ.',
  },
  // 26. Bạch Hổ x Phu Thê (CAT7F lift!)
  {
    cell: 'bach_ho:phu_the',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問太陰星所主若何',
    locator: '卷一·諸星問答論·問太陰（又作妻宿若逢白虎喪門弔客妻亦慎之句）',
    excerptKey: 'J1_WENDA_TAIYIN_SANGDIAOHO',
    corroboratingRefs: [],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Thái Âm) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Thái Âm vừa là mẫu tinh vừa làm thê túc (sao chủ về vợ); nếu thất huy thụ chế mà gặp Bạch Hổ, Tang Môn, Điếu Khách thì sách dặn về phần người vợ cũng phải hết sức cẩn trọng.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Bạch Hổ hội cùng Thái Âm thất huy (cùng Tang Môn, Điếu Khách) trong mạch luận về thê túc / cung Phu Thê.',
    unresolvedOperands: [
      'OPEN:QISU-STAR-SYMBOL-VS-PHU-THE-PALACE (nguyên văn gọi Thái Âm là thê túc, cần quyết định của Owner xem điều kiện áp cho Thái Âm tại Phu Thê hay Thái Âm bất kỳ gặp Bạch Hổ)',
      'OPEN:BAIHO-SANGMEN-DIAOKE-COMBINATOR (cần đủ cả ba sao hay một trong ba sao)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPBR/1#SUP-BR'],
    contradictoryOrVariantReadings: 'Không được tự ý đồng nhất biểu tượng thê túc của Thái Âm với mọi trường hợp cung Phu Thê không có Thái Âm.',
  },
  // 27. Tang Môn x Phu Thê (CAT7F lift!)
  {
    cell: 'tang_mon:phu_the',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問太陰星所主若何',
    locator: '卷一·諸星問答論·問太陰（又作妻宿若逢白虎喪門弔客妻亦慎之句）',
    excerptKey: 'J1_WENDA_TAIYIN_SANGDIAOHO',
    corroboratingRefs: [],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Thái Âm) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, Thái Âm đóng vai trò thê túc khi thất huy bị chế khắc mà gặp Tang Môn cùng Bạch Hổ, Điếu Khách thì sách cảnh báo phương diện người vợ cần đặc biệt đề phòng tai ách.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Tang Môn gặp Thái Âm thất huy (cùng Bạch Hổ, Điếu Khách) theo mạch luận thê túc / cung Phu Thê.',
    unresolvedOperands: [
      'OPEN:QISU-STAR-SYMBOL-VS-PHU-THE-PALACE',
      'OPEN:BAIHO-SANGMEN-DIAOKE-COMBINATOR',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPBR/1#SUP-BR'],
    contradictoryOrVariantReadings: 'Khi Thái Âm sáng sủa, không thất huy thụ chế thì vẫn giữ bản chất thuần hòa.',
  },
  // 28. Điếu Khách x Phu Thê (CAT7F lift!)
  {
    cell: 'dieu_khach:phu_the',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '諸星問答論·問太陰星所主若何',
    locator: '卷一·諸星問答論·問太陰（又作妻宿若逢白虎喪門弔客妻亦慎之句）',
    excerptKey: 'J1_WENDA_TAIYIN_SANGDIAOHO',
    corroboratingRefs: [],
    meaningVi: 'Theo Chư Tinh Vấn Đáp Luận (mục Vấn Thái Âm) ở quyển 1 Tử Vi Đẩu Số Toàn Thư, khi Thái Âm (thê túc) thất huy thụ chế lại gặp Điếu Khách cùng Bạch Hổ, Tang Môn thì sách nhắc nhở chuyện người vợ phải thận trọng.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Điếu Khách gặp Thái Âm thất huy (cùng Bạch Hổ, Tang Môn) trong mạch luận thê túc / cung Phu Thê.',
    unresolvedOperands: [
      'OPEN:QISU-STAR-SYMBOL-VS-PHU-THE-PALACE',
      'OPEN:BAIHO-SANGMEN-DIAOKE-COMBINATOR',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPBR/1#SUP-BR'],
    contradictoryOrVariantReadings: 'Giữ đúng ranh giới giữa sao chủ thê túc (Thái Âm) và cung chức năng Phu Thê cho tới khi có quyết định miền.',
  },
  // 29. Tang Môn x Mệnh
  {
    cell: 'tang_mon:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '斗數骨髓賦',
    locator: '卷一·斗數骨髓賦（運身命限忌相逢吊客喪門又相遇句）',
    excerptKey: 'J1_GUSUI_DIAOSANG_MENH',
    corroboratingRefs: [
      { pathKey: 'w1GusuiG', lineStart: 169, lineEnd: 170, expectedSubstring: '吊客喪門又相遇管教災病兩相攻', note: 'Ming NAJ W1 子060-0001 卷二 Cốt Tủy Phú chú giải adds explicit note: Tang Môn Điếu Khách vốn chủ hình hiếu tang phục, không gặp Thất Sát Hình Nhẫn còn có thể tránh tang nhưng tai bệnh ắt có.' },
    ],
    meaningVi: 'Theo Đẩu Số Cốt Tủy Phú ở quyển 1 Tử Vi Đẩu Số Toàn Thư (đối chiếu chú giải bản Minh Nội Các Văn Khố), Cự Môn và Hóa Kỵ vốn không lành, cung Mệnh, Thân hoặc vận hạn rất kỵ gặp phải; nếu lại kiêm Thái Tuế, Quan Phù kéo đến chủ quan phi khẩu thiệt, thêm Điếu Khách, Tang Môn cùng hội thì sách chép là tai ương và bệnh tật cùng lúc tấn công (chú bản Minh ghi Tang Môn Điếu Khách vốn chủ hình hiếu, nếu không gặp Thất Sát, Hình, Nhẫn thì họa hình hiếu còn có thể tránh nhưng phần tai bệnh vẫn chép là khó khỏi).',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Tang Môn hội cùng Điếu Khách, Cự Môn, Hóa Kỵ, Thái Tuế, Quan Phù tại cung Mệnh/Thân hoặc vận hạn.',
    unresolvedOperands: [
      'OPEN:YUN-SHEN-MING-XIAN-SCOPE (câu phú gộp Vận, Thân, Mệnh, Hạn; phần vận hạn khóa dưới MDC-D7/1)',
      'OPEN:COMPOUND-MALEFIC-CHAIN (mức độ bắt buộc hội đủ Cự Môn, Hóa Kỵ, Thái Tuế, Quan Phù cùng Tang Môn Điếu Khách)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-D7/1#D7-LN1'],
    contradictoryOrVariantReadings: 'Chú giải bản Minh làm rõ mức giảm nhẹ: không gặp Thất Sát và Hình Nhẫn thì có thể tránh tang chế (hình hiếu), song vẫn vướng tai bệnh.',
  },
  // 30. Điếu Khách x Mệnh
  {
    cell: 'dieu_khach:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J1',
    chapter: '斗數骨髓賦',
    locator: '卷一·斗數骨髓賦（運身命限忌相逢吊客喪門又相遇句）',
    excerptKey: 'J1_GUSUI_DIAOSANG_MENH',
    corroboratingRefs: [
      { pathKey: 'w1GusuiG', lineStart: 169, lineEnd: 170, expectedSubstring: '夫吊客喪門本主刑孝', note: 'Ming NAJ W1 子060-0001 卷二 inline commentary explicitly glosses Điếu Khách + Tang Môn.' },
    ],
    meaningVi: 'Theo Đẩu Số Cốt Tủy Phú ở quyển 1 Tử Vi Đẩu Số Toàn Thư và lời chú bản Minh Nội Các Văn Khố, tại Mệnh, Thân hoặc vận hạn mà gặp Cự Môn, Hóa Kỵ kiêm Thái Tuế, Quan Phù lại thêm Điếu Khách, Tang Môn tương ngộ thì sách chép là tai họa và bệnh tật hai bề dồn dập; lời chú bản Minh nêu rõ Điếu Khách, Tang Môn vốn chủ hình hiếu tang phục.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Điếu Khách hội cùng Tang Môn (luôn xung chiếu hoặc tam phương với Tang Môn trên vòng Thái Tuế) và Cự Môn, Hóa Kỵ tại Mệnh/Thân.',
    unresolvedOperands: [
      'OPEN:YUN-SHEN-MING-XIAN-SCOPE',
      'OPEN:GEOMETRIC-OPPOSITION-TANG-DIEU (trên lá số chuẩn Tang Môn và Điếu Khách cách nhau 4 cung tức tam hợp, không bao giờ đồng cung, nên chữ tương ngộ bắt buộc hiểu theo tam phương hội chiếu)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-D7/1#D7-LN1'],
    contradictoryOrVariantReadings: 'Bản Minh ghi chú nếu vắng Thất Sát, Hình, Nhẫn thì phần hình hiếu còn có thể miễn giảm nhưng phần tai bệnh vẫn nặng.',
  },
  // 31. Thiên Hỷ x Mệnh
  {
    cell: 'thien_hy:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J2_ANXING',
    chapter: '安紅鸞天喜訣',
    locator: '卷二·安紅鸞天喜訣（對宮天喜不差移年少婚姻喜事奇句）',
    excerptKey: 'J2_AN_HONGLUAN_TIANXI',
    corroboratingRefs: [],
    meaningVi: 'Theo khẩu quyết An Hồng Loan Thiên Hỷ ở đầu quyển 2 Tử Vi Đẩu Số Toàn Thư (phần an sao nằm ngoài dải J2:553-847), từ cung Mão khởi Tý đếm nghịch đến chi năm sinh là vị trí Hồng Loan, cung đối diện là Thiên Hỷ không sai chạy; sách chép tuổi trẻ gặp thì chủ chuyện hôn nhân, hỷ sự kỳ đẹp, trước ba mươi tuổi là cát diệu, nhưng sau năm mươi tuổi lại không thích hợp, người già gặp chủ nỗi buồn mất vợ.',
    polarity: 'MIXED',
    applicabilityConditions: 'Thiên Hỷ tọa thủ cung Mệnh hoặc xung chiếu Hồng Loan tại trục Mệnh - Thiên Di (phân hóa cát hung theo độ tuổi trước 30 và sau 50).',
    unresolvedOperands: [
      'OPEN:PAIR-HONG-LOAN-THIEN-HY-SHARED-VERSE (khẩu quyết viết chung cho trục Hồng Loan - Thiên Hỷ theo OD-SUP-PAIR-01)',
      'OPEN:AGE-HORIZON-30-50-GATE (mốc 30 tuổi và 50 tuổi thuộc phạm vi thời vận D-7)',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-D7/1#D7-LN1'],
    contradictoryOrVariantReadings: 'Giữ trọn vẹn cả hai vế cát (niên thiếu hôn nhân hỷ sự kỳ) và hung (lão nhân tất chủ tang kỳ thê) theo OD-INTERP-01/02, không lược bỏ vế xấu.',
  },
  // 32. Tiểu Hao x Mệnh
  {
    cell: 'tieu_hao:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J2_ANXING',
    chapter: '安十二宮太歲殺祿訣',
    locator: '卷二·安十二宮太歲殺祿訣（青龍喜氣小耗錢生年坐守十二殺句）',
    excerptKey: 'J2_AN_BOSHI_SHIER',
    corroboratingRefs: [
      { pathKey: 'w1Juan3K', lineStart: 155, lineEnd: 155, expectedSubstring: '大小耗屬火小耗錢財大耗退祖', note: 'Ming NAJ W1 子060-0001 卷三 frame 84R explicitly glosses Tiểu Hao = tiền tài (hao tán tiền bạc) vs Đại Hao = thoái tổ.' },
    ],
    meaningVi: 'Theo khẩu quyết An Thập Nhị Cung Thái Tuế Sát Lộc Quyết (vòng Bác Sĩ theo Lộc Tồn) ở đầu quyển 2 Tử Vi Đẩu Số Toàn Thư, đối chiếu bảng tính chất sao quyển 3 bản Minh Nội Các Văn Khố, Tiểu Hao thuộc Hỏa tọa thủ cung sinh niên/Mệnh chủ việc hao tốn tiền bạc (tiểu hao tiền); mục Vấn Thiên Lương ở quyển 1 cũng chép Tiểu Hao, Đại Hao giao ngộ thì làm việc gì cũng khó thành.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Tiểu Hao (vòng Bác Sĩ khởi từ Lộc Tồn) tọa thủ cung Mệnh.',
    unresolvedOperands: [
      'OPEN:SHENGNIAN-ZUOSHOU-MENH-SCOPE (cụm sinh niên tọa thủ thập nhị sát áp cho cung Mệnh an sao theo năm sinh hay mọi cung)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-SOLO'],
    contradictoryOrVariantReadings: 'Khẩu quyết chỉ ghi ngắn gọn ba chữ tiểu hao tiền (hao hụt tiền bạc nhỏ), nhẹ hơn mức thoái tổ của Đại Hao.',
  },
  // 33. Tấu Thư x Mệnh
  {
    cell: 'tau_thu:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J2_ANXING',
    chapter: '安十二宮太歲殺祿訣',
    locator: '卷二·安十二宮太歲殺祿訣（將軍威武奏書福生年坐守十二殺句）',
    excerptKey: 'J2_AN_BOSHI_SHIER',
    corroboratingRefs: [
      { pathKey: 'w1Juan3K', lineStart: 157, lineEnd: 157, expectedSubstring: '奏書屬金主福祿', note: 'Ming NAJ W1 子060-0001 卷三 frame 84R glosses Tấu Thư thuộc Kim chủ phúc lộc.' },
      { pathKey: 'w1GusuiG', lineStart: 230, lineEnd: 230, expectedSubstring: '奏書博士與流祿盡作吉祥', note: 'Ming NAJ W1 Thái Vi Phú corroborates Tấu Thư, Bác Sĩ, Lưu Lộc đều làm điều cát tường.' },
    ],
    meaningVi: 'Theo khẩu quyết An Thập Nhị Cung Thái Tuế Sát Lộc Quyết ở đầu quyển 2 Tử Vi Đẩu Số Toàn Thư, đối chiếu bản Minh Nội Các Văn Khố quyển 3 và Thái Vi Phú quyển 1, Tấu Thư thuộc Kim tọa thủ cung Mệnh chủ về phúc lộc, đi cùng Bác Sĩ, Lưu Lộc đều làm nên sự cát tường; mục Vấn Thiên Lương quyển 1 còn ghi hội Tấu Thư thì có vinh hiển bất ngờ.',
    polarity: 'FAVOURABLE',
    applicabilityConditions: 'Tấu Thư (vòng Bác Sĩ) tọa thủ cung Mệnh (Lưu ý: mục Luận Tiểu Nhi Mệnh ở bản Minh quyển 5 có câu riêng cho trẻ nhỏ khi Quan Phủ Tấu Thư gặp ác diệu, đã tách biệt với phạm vi người lớn).',
    unresolvedOperands: [
      'OPEN:SHENGNIAN-ZUOSHOU-MENH-SCOPE',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-SOLO'],
    contradictoryOrVariantReadings: 'Trong Thái Vi Phú và bảng sao quyển 3 bản Minh, Tấu Thư nhất quán là cát tinh chủ phúc lộc; chỉ khi luận mệnh trẻ sơ sinh gặp ác diệu mới có vế hung riêng.',
  },
  // 34. Phi Liêm x Mệnh
  {
    cell: 'phi_liem:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J2_ANXING',
    chapter: '安十二宮太歲殺祿訣',
    locator: '卷二·安十二宮太歲殺祿訣（蜚廉主弧喜神延生年坐守十二殺句）',
    excerptKey: 'J2_AN_BOSHI_SHIER',
    corroboratingRefs: [
      { pathKey: 'w1Juan3K', lineStart: 157, lineEnd: 157, expectedSubstring: '飛廉屬火主孤', note: 'Ming NAJ W1 子060-0001 卷三 frame 84R writes 飛廉屬火主孤, confirming Wikisource 弧 is a graphic variant/typo for 孤 (cô độc).' },
    ],
    meaningVi: 'Theo khẩu quyết An Thập Nhị Cung Thái Tuế Sát Lộc Quyết ở đầu quyển 2 Tử Vi Đẩu Số Toàn Thư, đối chiếu bản Minh Nội Các Văn Khố quyển 3 (chép Phi Liêm thuộc Hỏa chủ cô), sao Phi Liêm (vòng Bác Sĩ) tọa thủ cung Mệnh thì sách chép là chủ sự cô đơn, lẻ loi.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Phi Liêm (vòng Bác Sĩ khởi từ Lộc Tồn; phân biệt với Phi Liêm theo chi năm ở một số phái Việt Nam) tọa thủ cung Mệnh.',
    unresolvedOperands: [
      'OPEN:PHI-LIEM-RING-IDENTITY (trong B3 Tử Vi, phi_liem là sao vòng Bác Sĩ, khớp trực tiếp với khẩu quyết Bác Sĩ thập nhị thần của Toàn Thư; cần ghi chú khác biệt với Bạch Hổ/Phi Liêm chi năm của một số tài liệu Việt ngữ)',
      'OPEN:GLYPH-HU-VS-GU (Wikisource in chữ hồ 弧, bản Minh W1 in rõ chữ cô 孤)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-SOLO'],
    contradictoryOrVariantReadings: 'Bản Minh Nội Các Văn Khố xác nhận chữ đúng là chủ cô (cô độc), giải tỏa chữ hồ trên bản Wikisource.',
  },
  // 35. Hỷ Thần x Mệnh
  {
    cell: 'hi_than:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J2_ANXING',
    chapter: '安十二宮太歲殺祿訣',
    locator: '卷二·安十二宮太歲殺祿訣（蜚廉主弧喜神延生年坐守十二殺句）',
    excerptKey: 'J2_AN_BOSHI_SHIER',
    corroboratingRefs: [
      { pathKey: 'w1Juan3K', lineStart: 158, lineEnd: 158, expectedSubstring: '喜神屬火主喜氣', note: 'Ming NAJ W1 子060-0001 卷三 frame 84R glosses Hỷ Thần thuộc Hỏa chủ hỷ khí.' },
    ],
    meaningVi: 'Theo khẩu quyết An Thập Nhị Cung Thái Tuế Sát Lộc Quyết ở đầu quyển 2 Tử Vi Đẩu Số Toàn Thư và bảng tính chất sao quyển 3 bản Minh Nội Các Văn Khố, Hỷ Thần thuộc Hỏa tọa thủ cung Mệnh chủ về hỷ khí, tin vui và sự duyên dài/kéo dài điều lành (hỷ thần diên).',
    polarity: 'FAVOURABLE',
    applicabilityConditions: 'Hỷ Thần (vòng Bác Sĩ) tọa thủ cung Mệnh.',
    unresolvedOperands: [
      'OPEN:YAN-NUANCE-PROLONGATION-VS-DELAY (chữ diên 延 trong khẩu quyết quyển 2 đi kèm chủ hỷ khí của bản Minh quyển 3; một số phái hậu thế diễn thêm nghĩa kéo dài/chậm trễ)',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-SOLO'],
    contradictoryOrVariantReadings: 'Bản Minh quyển 3 ghi rõ Hỷ Thần thuộc Hỏa chủ hỷ khí (thuần cát); cách hiểu chữ diên là dây dưa chậm trễ là suy diễn hậu kỳ chưa thấy trong chú giải bản Minh.',
  },
  // 35. Bệnh Phù x Mệnh
  {
    cell: 'benh_phu:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J2_ANXING',
    chapter: '安十二宮太歲殺祿訣',
    locator: '卷二·安十二宮太歲殺祿訣（病符帶疾耗退祖生年坐守十二殺句）',
    excerptKey: 'J2_AN_BOSHI_SHIER',
    corroboratingRefs: [
      { pathKey: 'w1Juan3K', lineStart: 159, lineEnd: 159, expectedSubstring: '病符主病', note: 'Ming NAJ W1 子060-0001 卷三 frame 84R glosses Bệnh Phù chủ bệnh inside the Bác Sĩ sequence.' },
      { pathKey: 'w1GusuiG', lineStart: 229, lineEnd: 230, expectedSubstring: '符官符皆作禍', note: 'Ming NAJ W1 Thái Vi Phú names the Thái Tuế-ring homonym 病符 alongside 官符 (羊鈴憑太歲以引行，病符官符皆作禍).' },
    ],
    meaningVi: 'Theo khẩu quyết An Thập Nhị Cung Thái Tuế Sát Lộc Quyết (tức vòng Bác Sĩ khởi từ Lộc Tồn) ở đầu quyển 2 Tử Vi Đẩu Số Toàn Thư và bảng tính chất sao quyển 3 bản Minh Nội Các Văn Khố, Bệnh Phù ở vị trí thứ chín vòng Bác Sĩ tọa thủ cung Mệnh thì sách chép là mang tật bệnh (bệnh phù đái tật / chủ bệnh); riêng câu Bệnh Phù Quan Phù giai tác họa trong Thái Vi Phú và mục Vấn Thiên Lương quyển 1 vốn chỉ sao đồng danh Bệnh Phù đi theo vòng Thái Tuế.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Bệnh Phù (vị trí thứ 9 vòng Bác Sĩ khởi từ Lộc Tồn trong engine B3) tọa thủ cung Mệnh; cần tách biệt với sao đồng danh Bệnh Phù thuộc vòng Thái Tuế trong Thái Vi Phú (vị trí thứ 12 vòng Thái Tuế trong engine B3 là Trực Phù).',
    unresolvedOperands: [
      'OPEN:SHENGNIAN-ZUOSHOU-MENH-SCOPE',
      'OPEN:BENH-PHU-BOSHI-DIRECT-MATCH-VS-TAIWEI-THAI-TUE-HOMONYM (trong engine B3, bsArray[8] đặt Bệnh Phù ở đúng vị trí thứ 9 vòng Lộc Tồn / Bác Sĩ khớp trực tiếp với khẩu quyết quyển 2, còn tueArray[11] vị trí thứ 12 vòng Thái Tuế là Trực Phù; không gộp lẫn câu Bệnh Phù vòng Thái Tuế của Thái Vi Phú)',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPCTX/1#SUP-SOLO'],
    contradictoryOrVariantReadings: 'Khẩu quyết vòng Bác Sĩ quyển 2 và bảng sao quyển 3 bản Minh khớp trực tiếp với sao Bệnh Phù vòng Bác Sĩ của B3; còn câu Bệnh Phù, Quan Phù theo Thái Tuế dẫn hành (và được Thiên Lương giải trừ ở Vấn Thiên Lương) thuộc hệ đồng danh vòng Thái Tuế.',
  },
  // 37. Đại Hao x Mệnh
  {
    cell: 'dai_hao:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J2_ANXING',
    chapter: '安十二宮太歲殺祿訣',
    locator: '卷二·安十二宮太歲殺祿訣（病符帶疾耗退祖生年坐守十二殺句）',
    excerptKey: 'J2_AN_BOSHI_SHIER',
    corroboratingRefs: [
      { pathKey: 'w1Juan3K', lineStart: 155, lineEnd: 155, expectedSubstring: '大小耗屬火小耗錢財大耗退祖', note: 'Ming NAJ W1 子060-0001 卷三 frame 84R explicitly names Đại Hao thoái tổ.' },
    ],
    meaningVi: 'Theo khẩu quyết An Thập Nhị Cung Thái Tuế Sát Lộc Quyết ở đầu quyển 2 Tử Vi Đẩu Số Toàn Thư (gọi là Thiên Hao ở câu đầu và Hao thoái tổ ở câu đoán) đối chiếu bản Minh Nội Các Văn Khố quyển 3, Đại Hao thuộc Hỏa tọa thủ cung Mệnh thì sách chép là thoái tổ (hao tán cơ nghiệp tổ tiên để lại).',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Đại Hao (vòng Bác Sĩ khởi từ Lộc Tồn) tọa thủ cung Mệnh.',
    unresolvedOperands: [
      'OPEN:SHENGNIAN-ZUOSHOU-MENH-SCOPE',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-SOLO'],
    contradictoryOrVariantReadings: 'Cả khẩu quyết quyển 2 Wikisource và bảng sao bản Minh quyển 3 đều khớp từng chữ về tính chất Đại Hao thoái tổ.',
  },
  // 38. Phục Binh x Mệnh
  {
    cell: 'phuc_binh:menh',
    sourceId: 'TOAN_THU_WIKISOURCE_J2_ANXING',
    chapter: '安十二宮太歲殺祿訣',
    locator: '卷二·安十二宮太歲殺祿訣（伏兵宮府口舌纏生年坐守十二殺句）',
    excerptKey: 'J2_AN_BOSHI_SHIER',
    corroboratingRefs: [
      { pathKey: 'w1Juan3K', lineStart: 158, lineEnd: 158, expectedSubstring: '伏兵屬火主口舌', note: 'Ming NAJ W1 子060-0001 卷三 frame 84R explicitly glosses Phục Binh thuộc Hỏa chủ khẩu thiệt.' },
    ],
    meaningVi: 'Theo khẩu quyết An Thập Nhị Cung Thái Tuế Sát Lộc Quyết ở đầu quyển 2 Tử Vi Đẩu Số Toàn Thư và bảng tính chất sao quyển 3 bản Minh Nội Các Văn Khố, Phục Binh thuộc Hỏa tọa thủ cung Mệnh thì sách chép là chủ khẩu thiệt, thị phi rắc rối dây dưa.',
    polarity: 'UNFAVOURABLE',
    applicabilityConditions: 'Phục Binh (vòng Bác Sĩ khởi từ Lộc Tồn) tọa thủ cung Mệnh.',
    unresolvedOperands: [
      'OPEN:SHENGNIAN-ZUOSHOU-MENH-SCOPE',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-SOLO'],
    contradictoryOrVariantReadings: 'Bản Minh quyển 3 tách riêng Phục Binh thuộc Hỏa chủ khẩu thiệt và Quan Phủ chủ quan phù, xác nhận nghĩa độc lập của Phục Binh không lệ thuộc vào Quan Phủ.',
  },
  // 39. Đào Hoa x Phu Thê
  {
    cell: 'dao_hoa:phu_the',
    sourceId: 'TOAN_THU_WIKISOURCE_J3',
    chapter: '論男女命同異',
    locator: '卷三·論男女命同異（三看夫君若桃花刑殺要敗絕空亡句）',
    excerptKey: 'J3_NANNV_TONGYI_TAOHUA_XINGSHA',
    corroboratingRefs: [
      { pathKey: 'derivedJuan3', lineStart: 99, lineEnd: 99, expectedSubstring: '若桃花刑殺要敗絕空亡為兇', note: 'Committed Qing J3 line 99 matches Wikisource 卷三 reading 為兇 (hung).' },
      { pathKey: 'w1Juan5aI', lineStart: 66, lineEnd: 69, expectedSubstring: '若桃花刑殺要敗絕空亡為吉', note: 'CRITICAL MING VARIANT: NAJ W1 子060-0001 卷五 frame 32R reads 為吉 (cát) when Đào Hoa Hình Sát meet Bại Tuyệt Không Vong, and 不佳 when諸吉廟旺 meet Bại Tuyệt Không Vong!' },
    ],
    meaningVi: 'Theo thiên Luận Nam Nữ Mệnh Đồng Dị ở quyển 3 Tử Vi Đẩu Số Toàn Thư, luận nữ mệnh thứ ba xét cung Phu Quân (Phu Thê): bản Wikisource và bản Thanh in rằng Đào Hoa, Hình, Sát gặp đất Bại, Tuyệt, Không Vong là hung, còn các cát tinh miếu vượng thì tốt; trái lại bản in Minh Nội Các Văn Khố (quyển 5 tờ 32R) chép ngược hẳn là Đào Hoa, Hình, Sát rất cần gặp Bại, Tuyệt, Không Vong mới thành cát (vì Không Vong triệt tiêu tính dâm/hình sát), còn các cát tinh miếu vượng mà gặp Bại, Tuyệt, Không Vong thì lại không đẹp.',
    polarity: 'DISPUTED',
    applicabilityConditions: 'Đào Hoa (cùng Hình, Sát và trạng thái Bại, Tuyệt, Không Vong) tại cung Phu Thê trong lá số nữ mệnh.',
    unresolvedOperands: [
      'OPEN:W1-WEIJi-VS-QING-WEIXIONG-TEXTUAL-SPLIT (dị văn đối nghịch trực tiếp giữa bản Minh chép vi cát và bản Thanh/Wikisource chép vi hung)',
      'OPEN:TAOHUA-STAR-IDENTITY',
      'OPEN:FEMALE-CHART-SCOPE (nguyên văn đặt trong mục luận nữ mệnh)',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Mâu thuẫn văn bản cốt lõi giữa Minh bản Nội Các Văn Khố (vi cát / bất giai) và Thanh bản / Wikisource (vi hung / tắc giai); bắt buộc giữ hiển thị cả hai bản truyền thừa cho tới khi Owner quyết định.',
  },
  // 40. Đào Hoa x Tử Tức
  {
    cell: 'dao_hoa:tu_tuc',
    sourceId: 'TOAN_THU_WIKISOURCE_J3',
    chapter: '論男女命同異',
    locator: '卷三·論男女命同異（四看子媳財帛田宅若桃花刑殺句）',
    excerptKey: 'J3_NANNV_TONGYI_TAOHUA_XINGSHA',
    corroboratingRefs: [
      { pathKey: 'derivedJuan3', lineStart: 99, lineEnd: 99, expectedSubstring: '四看子媳財帛田宅', note: 'Committed Qing J3 line 99.' },
      { pathKey: 'w1Juan5aI', lineStart: 67, lineEnd: 69, expectedSubstring: '四看子媳', note: 'Ming NAJ W1 子060-0001 卷五 frame 32R reads 為吉 vs Qing 為凶.' },
    ],
    meaningVi: 'Theo thiên Luận Nam Nữ Mệnh Đồng Dị ở quyển 3 Tử Vi Đẩu Số Toàn Thư, luận nữ mệnh thứ tư xét cung Tử Tức (cùng Tài Bạch, Điền Trạch): nếu có Đào Hoa, Hình, Sát gặp Bại, Tuyệt, Không Vong thì bản Thanh và Wikisource chép là hung, trong khi bản Minh Nội Các Văn Khố chép cần gặp Bại, Tuyệt, Không Vong mới hóa cát.',
    polarity: 'DISPUTED',
    applicabilityConditions: 'Đào Hoa (cùng Hình, Sát và Bại, Tuyệt, Không Vong) tại cung Tử Tức trong lá số nữ mệnh.',
    unresolvedOperands: [
      'OPEN:W1-WEIJi-VS-QING-WEIXIONG-TEXTUAL-SPLIT',
      'OPEN:TAOHUA-STAR-IDENTITY',
      'OPEN:FEMALE-CHART-SCOPE',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Giữ nguyên đối chiếu hai chiều giữa bản Minh (vi cát) và bản Thanh/Wikisource (vi hung).',
  },
  // 41. Đào Hoa x Tài Bạch
  {
    cell: 'dao_hoa:tai_bach',
    sourceId: 'TOAN_THU_WIKISOURCE_J3',
    chapter: '論男女命同異',
    locator: '卷三·論男女命同異（四看子媳財帛田宅若桃花刑殺句）',
    excerptKey: 'J3_NANNV_TONGYI_TAOHUA_XINGSHA',
    corroboratingRefs: [
      { pathKey: 'derivedJuan3', lineStart: 99, lineEnd: 99, expectedSubstring: '四看子媳財帛田宅', note: 'Committed Qing J3 line 99.' },
      { pathKey: 'w1Juan5aI', lineStart: 68, lineEnd: 69, expectedSubstring: '財帛田宅若桃花刑殺要敗絕空亡為吉', note: 'Ming NAJ W1 子060-0001 卷五 frame 32R.' },
    ],
    meaningVi: 'Theo thiên Luận Nam Nữ Mệnh Đồng Dị ở quyển 3 Tử Vi Đẩu Số Toàn Thư, khi xét cung Tài Bạch của nữ mệnh có Đào Hoa, Hình, Sát đi với Bại, Tuyệt, Không Vong thì bản Wikisource/Thanh chép là hung, còn bản Minh Nội Các Văn Khố chép Đào Hoa, Hình, Sát cần gặp Bại, Tuyệt, Không Vong để thành cát.',
    polarity: 'DISPUTED',
    applicabilityConditions: 'Đào Hoa (cùng Hình, Sát và Bại, Tuyệt, Không Vong) tại cung Tài Bạch của nữ mệnh.',
    unresolvedOperands: [
      'OPEN:W1-WEIJi-VS-QING-WEIXIONG-TEXTUAL-SPLIT',
      'OPEN:TAOHUA-STAR-IDENTITY',
      'OPEN:FEMALE-CHART-SCOPE',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Đối lập trực tiếp giữa chữ vi cát (bản Minh) và chữ vi hung (bản Thanh/Wikisource).',
  },
  // 42. Đào Hoa x Điền Trạch
  {
    cell: 'dao_hoa:dien_trach',
    sourceId: 'TOAN_THU_WIKISOURCE_J3',
    chapter: '論男女命同異',
    locator: '卷三·論男女命同異（四看子媳財帛田宅若桃花刑殺句）',
    excerptKey: 'J3_NANNV_TONGYI_TAOHUA_XINGSHA',
    corroboratingRefs: [
      { pathKey: 'derivedJuan3', lineStart: 99, lineEnd: 99, expectedSubstring: '四看子媳財帛田宅', note: 'Committed Qing J3 line 99.' },
      { pathKey: 'w1Juan5aI', lineStart: 68, lineEnd: 69, expectedSubstring: '財帛田宅若桃花刑殺要敗絕空亡為吉', note: 'Ming NAJ W1 子060-0001 卷五 frame 32R.' },
    ],
    meaningVi: 'Theo thiên Luận Nam Nữ Mệnh Đồng Dị ở quyển 3 Tử Vi Đẩu Số Toàn Thư, xét cung Điền Trạch của nữ mệnh gặp Đào Hoa, Hình, Sát cùng Bại, Tuyệt, Không Vong: bản Wikisource và bản Thanh luận là hung, trái lại bản Minh Nội Các Văn Khố luận là cần gặp Bại, Tuyệt, Không Vong thì tốt.',
    polarity: 'DISPUTED',
    applicabilityConditions: 'Đào Hoa (cùng Hình, Sát và Bại, Tuyệt, Không Vong) tại cung Điền Trạch của nữ mệnh.',
    unresolvedOperands: [
      'OPEN:W1-WEIJi-VS-QING-WEIXIONG-TEXTUAL-SPLIT',
      'OPEN:TAOHUA-STAR-IDENTITY',
      'OPEN:FEMALE-CHART-SCOPE',
    ],
    candidateRequiredDecisions: ['MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPCTX/1#SUP-ZONE'],
    contradictoryOrVariantReadings: 'Giữ nguyên bất đồng giữa bản Minh (vi cát) và bản Thanh/Wikisource (vi hung).',
  },
  // 43. Thiên Hình x Phu Thê (CAT7F lift!)
  {
    cell: 'thien_hinh:phu_the',
    sourceId: 'TOAN_THU_WIKISOURCE_J3',
    chapter: '論男女命同異',
    locator: '卷三·論男女命同異（三看夫君若桃花刑殺要敗絕空亡句）',
    excerptKey: 'J3_NANNV_TONGYI_TAOHUA_XINGSHA',
    corroboratingRefs: [
      { pathKey: 'derivedJuan3', lineStart: 99, lineEnd: 99, expectedSubstring: '若桃花刑殺要敗絕空亡為兇', note: 'Committed Qing J3 line 99.' },
      { pathKey: 'w1Juan5aI', lineStart: 67, lineEnd: 69, expectedSubstring: '三看夫君', note: 'Ming NAJ W1 子060-0001 卷五 frame 32R.' },
    ],
    meaningVi: 'Theo thiên Luận Nam Nữ Mệnh Đồng Dị ở quyển 3 Tử Vi Đẩu Số Toàn Thư, xét cung Phu Thê (Phu Quân) của nữ mệnh khi có sao Hình đi cùng Đào Hoa, Sát và gặp Bại, Tuyệt, Không Vong: bản Wikisource/Thanh chép là hung, còn bản Minh Nội Các Văn Khố chép cần gặp Bại, Tuyệt, Không Vong để chế hóa tính hình sát thành cát.',
    polarity: 'DISPUTED',
    applicabilityConditions: 'Sao Hình (Thiên Hình) đi cùng Đào Hoa, Sát và Bại, Tuyệt, Không Vong tại cung Phu Thê của nữ mệnh.',
    unresolvedOperands: [
      'OPEN:XING-OPERAND-THIEN-HINH-VS-KINH-DUONG',
      'OPEN:W1-WEIJi-VS-QING-WEIXIONG-TEXTUAL-SPLIT',
      'OPEN:FEMALE-CHART-SCOPE',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-SHA'],
    contradictoryOrVariantReadings: 'Đối lập văn bản giữa Minh bản Nội Các Văn Khố (vi cát) và Thanh bản / Wikisource (vi hung).',
  },
  // 44. Thiên Hình x Tài Bạch
  {
    cell: 'thien_hinh:tai_bach',
    sourceId: 'TOAN_THU_WIKISOURCE_J3',
    chapter: '論男女命同異',
    locator: '卷三·論男女命同異（四看子媳財帛田宅若桃花刑殺句）',
    excerptKey: 'J3_NANNV_TONGYI_TAOHUA_XINGSHA',
    corroboratingRefs: [
      { pathKey: 'derivedJuan3', lineStart: 99, lineEnd: 99, expectedSubstring: '財帛田宅', note: 'Committed Qing J3 line 99.' },
      { pathKey: 'w1Juan5aI', lineStart: 68, lineEnd: 69, expectedSubstring: '財帛田宅若桃花刑殺要敗絕空亡為吉', note: 'Ming NAJ W1 子060-0001 卷五 frame 32R.' },
    ],
    meaningVi: 'Theo thiên Luận Nam Nữ Mệnh Đồng Dị ở quyển 3 Tử Vi Đẩu Số Toàn Thư, xét cung Tài Bạch của nữ mệnh khi sao Hình đi cùng Đào Hoa, Sát gặp Bại, Tuyệt, Không Vong: bản Wikisource/Thanh luận là hung, còn bản Minh Nội Các Văn Khố luận là cần gặp Bại, Tuyệt, Không Vong mới thành cát.',
    polarity: 'DISPUTED',
    applicabilityConditions: 'Sao Hình (Thiên Hình) đi cùng Đào Hoa, Sát và Bại, Tuyệt, Không Vong tại cung Tài Bạch của nữ mệnh.',
    unresolvedOperands: [
      'OPEN:XING-OPERAND-THIEN-HINH-VS-KINH-DUONG',
      'OPEN:W1-WEIJi-VS-QING-WEIXIONG-TEXTUAL-SPLIT',
      'OPEN:FEMALE-CHART-SCOPE',
    ],
    candidateRequiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-SHA'],
    contradictoryOrVariantReadings: 'Giữ nguyên hai bản văn Minh (vi cát) và Thanh/Wikisource (vi hung) theo chính sách bảo toàn bất đồng học phái/ấn bản.',
  },
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const CJK_RE = /[\u3400-\u9FFF\uF900-\uFAFF]/u;
const SNAKE_ID_RE = /\b[a-z]+_[a-z0-9_]+\b/u;

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

function readRepoLf(repoRoot, relPath) {
  const full = path.join(repoRoot, relPath);
  assertCondition(fs.existsSync(full), `Missing required repo file: ${relPath}`);
  const raw = fs.readFileSync(full, 'utf8');
  return lf(raw);
}

function assertNoUndefined(val, keyPath = 'root') {
  assertCondition(val !== undefined, `Undefined value at ${keyPath}`);
  if (Array.isArray(val)) {
    val.forEach((item, i) => assertNoUndefined(item, `${keyPath}[${i}]`));
  } else if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      assertNoUndefined(v, `${keyPath}.${k}`);
    }
  }
}

function serializeCanonicalArtifact(payloadWithoutDigest) {
  assertNoUndefined(payloadWithoutDigest);
  const packageSha256 = sha256Lf(canonicalJson(payloadWithoutDigest));
  const fullPayload = { ...payloadWithoutDigest, packageSha256 };
  return {
    payload: fullPayload,
    text: `${JSON.stringify(fullPayload, null, 2)}\n`,
    packageSha256,
  };
}

export function buildWave12SourceExpansionArtifacts(repoRoot = DEFAULT_REPO_ROOT) {
  // 1. Load and hash-pin all baseline inputs
  const fileCache = new Map();
  const getPinnedFile = (key) => {
    if (!fileCache.has(key)) {
      const relPath = PINNED_INPUT_PATHS[key];
      assertCondition(Boolean(relPath), `Unknown pinned input key: ${key}`);
      const content = readRepoLf(repoRoot, relPath);
      fileCache.set(key, {
        key,
        path: relPath,
        lfSha256: sha256Lf(content),
        lines: content.split('\n'),
        content,
      });
    }
    return fileCache.get(key);
  };

  const partitionFile = getPinnedFile('partition948');
  const partitionDoc = JSON.parse(partitionFile.content);
  const categoryByCell = new Map();
  const pipeline178Set = new Set();
  const barred23Set = new Set();

  for (const entry of partitionDoc.cells) {
    categoryByCell.set(entry.cell, entry.category);
    if (!entry.category.startsWith('CAT7')) {
      pipeline178Set.add(entry.cell);
    } else if (
      entry.category === 'CAT7B_KV_POINT2_BARRED_12'
      || entry.category === 'CAT7C_RETRACTED_QUARANTINED_5'
      || entry.category === 'CAT7D_XIAOER_QUARANTINED_4'
      || entry.category === 'CAT7E_FIXED_SEAT_UNREACHABLE_2'
    ) {
      barred23Set.add(entry.cell);
    }
  }
  assertCondition(categoryByCell.size === 948, `Expected 948 cells in partition, got ${categoryByCell.size}`);
  assertCondition(pipeline178Set.size === 178, `Expected 178 pipeline cells, got ${pipeline178Set.size}`);
  assertCondition(barred23Set.size === 23, `Expected 23 barred/quarantined cells, got ${barred23Set.size}`);

  const sourceCatalogById = new Map(WAVE12_SOURCES_CATALOG.map((s) => [s.sourceId, s]));

  // 2. Build & live-verify all 44 net-new source discoveries sorted deterministically by cell
  const sortedRaw = [...RAW_DISCOVERIES].sort((a, b) => cmpStr(a.cell, b.cell));
  const seenCells = new Set();
  const seenSuggestedUnitIds = new Set();
  const byPartitionCategory = {
    CAT7A_TAN_BIEN_OR_PDF_BARRED_274: 0,
    CAT7F_EXHAUSTED_NO_SOURCE_473: 0,
  };
  const bySourceId = {};
  const byPolarity = {};
  const distinctStarSet = new Set();
  const distinctPalaceSet = new Set();

  const castCache = new Map();
  const getVerifiedCastFacts = (input) => {
    const key = JSON.stringify(input);
    if (!castCache.has(key)) {
      const v = validateChartInput(input);
      assertCondition(v.ok === true, `Invalid ENGINE_CAST input ${key}: ${JSON.stringify(v)}`);
      assertCondition(input.gender === 1 || input.gender === -1, `Non-numeric gender in ${key}`);
      const cast = normalizedChartCastOf(input);
      const facts = factsForChart(cast.chart);
      assertCondition(facts.ok === true, `factsForChart failed on ${key}`);
      castCache.set(key, facts);
    }
    return castCache.get(key);
  };

  const discoveries = sortedRaw.map((raw, idx) => {
    assertCondition(!seenCells.has(raw.cell), `Duplicate discovery cell: ${raw.cell}`);
    seenCells.add(raw.cell);

    const [starId, palaceId] = raw.cell.split(':');
    const starMeta = getStarById(starId);
    const palaceMeta = getPalaceById(palaceId);
    assertCondition(starMeta && starMeta.category === 'phu_tinh', `Invalid supporting starId: ${starId}`);
    assertCondition(palaceMeta && palaceMeta.kind === 'function', `Invalid function palaceId: ${palaceId}`);

    const partitionCategory = categoryByCell.get(raw.cell);
    assertCondition(
      partitionCategory === 'CAT7A_TAN_BIEN_OR_PDF_BARRED_274'
        || partitionCategory === 'CAT7F_EXHAUSTED_NO_SOURCE_473',
      `Cell ${raw.cell} is not in CAT7A or CAT7F (found ${partitionCategory})`,
    );
    assertCondition(!pipeline178Set.has(raw.cell), `Cell ${raw.cell} overlaps existing 178-cell pipeline!`);
    assertCondition(!barred23Set.has(raw.cell), `Cell ${raw.cell} overlaps barred/quarantined 23 cells!`);

    const srcMeta = sourceCatalogById.get(raw.sourceId);
    assertCondition(Boolean(srcMeta), `Unknown sourceId ${raw.sourceId} on ${raw.cell}`);

    const verbatimExcerptZh = EXCERPTS[raw.excerptKey];
    assertCondition(typeof verbatimExcerptZh === 'string' && CJK_RE.test(verbatimExcerptZh), `Invalid excerpt on ${raw.cell}`);
    const excerptLfSha256 = sha256Lf(verbatimExcerptZh);

    // Editorial / policy hygiene checks on meaningVi
    assertCondition(typeof raw.meaningVi === 'string' && raw.meaningVi.length >= 40, `meaningVi too short on ${raw.cell}`);
    assertCondition(!CJK_RE.test(raw.meaningVi), `meaningVi contains CJK characters on ${raw.cell}`);
    assertCondition(!SNAKE_ID_RE.test(raw.meaningVi), `meaningVi contains internal snake_case token on ${raw.cell}`);
    assertCondition(rightsWordingIn(raw.meaningVi) === false, `meaningVi contains rights overclaim wording on ${raw.cell}`);
    const ppHits = personalPredictionHits(raw.meaningVi);
    assertCondition(ppHits.length === 0, `meaningVi triggered personalPredictionHits on ${raw.cell}: ${JSON.stringify(ppHits)}`);

    // Verify local corroborating witnesses on disk
    const corroboratingWitnesses = raw.corroboratingRefs.map((ref) => {
      const f = getPinnedFile(ref.pathKey);
      assertCondition(
        ref.lineStart >= 1 && ref.lineEnd >= ref.lineStart && ref.lineEnd <= f.lines.length,
        `Invalid corroborating line range ${ref.lineStart}-${ref.lineEnd} in ${f.path}`,
      );
      const spanText = f.lines.slice(ref.lineStart - 1, ref.lineEnd).join('\n');
      assertCondition(
        spanText.includes(ref.expectedSubstring),
        `Expected substring "${ref.expectedSubstring}" missing in ${f.path}:${ref.lineStart}-${ref.lineEnd}`,
      );
      return {
        path: f.path,
        lineStart: ref.lineStart,
        lineEnd: ref.lineEnd,
        fileLfSha256: f.lfSha256,
        spanLfSha256: sha256Lf(spanText),
        verbatimSpan: spanText,
        note: ref.note,
      };
    });

    // Live ENGINE_CAST natal reachability verification
    const wSpec = RAW_WITNESS_MAP[raw.cell];
    assertCondition(Boolean(wSpec), `Missing witness entry for ${raw.cell}`);
    const facts = getVerifiedCastFacts(wSpec.input);
    const palFact = facts.palaces.find((p) => p.functionId === palaceId);
    assertCondition(Boolean(palFact), `Palace ${palaceId} missing in cast facts for ${raw.cell}`);
    assertCondition(
      palFact.starIds.includes(starId),
      `Witness chart ${JSON.stringify(wSpec.input)} does not place ${starId} in ${palaceId}`,
    );
    assertCondition(
      palFact.branchId === wSpec.branchId,
      `Branch mismatch on ${raw.cell}: expected ${wSpec.branchId}, got ${palFact.branchId}`,
    );

    const suggestedUnitId = `P2:${starId}:${palaceId}:1`;
    assertCondition(!seenSuggestedUnitIds.has(suggestedUnitId), `Duplicate suggestedUnitId ${suggestedUnitId}`);
    seenSuggestedUnitIds.add(suggestedUnitId);

    byPartitionCategory[partitionCategory] += 1;
    bySourceId[raw.sourceId] = (bySourceId[raw.sourceId] ?? 0) + 1;
    byPolarity[raw.polarity] = (byPolarity[raw.polarity] ?? 0) + 1;
    distinctStarSet.add(starId);
    distinctPalaceSet.add(palaceId);

    const discoveryId = `W12-SRC-${String(idx + 1).padStart(2, '0')}`;
    const starNameHan = STAR_HAN_MAP[starId];
    assertCondition(Boolean(starNameHan), `Missing STAR_HAN_MAP for ${starId}`);

    return {
      discoveryId,
      suggestedUnitId,
      cell: raw.cell,
      starId,
      starNameVi: starMeta.displayName,
      starNameHan,
      palaceId,
      palaceNameVi: palaceMeta.canonicalName,
      partitionCategory,
      sourceId: raw.sourceId,
      parentSourceId: srcMeta.parentSourceId,
      rightsEntryId: srcMeta.rightsEntryId,
      editionTitle: srcMeta.editionTitle,
      url: srcMeta.url,
      pinnedRevisionUrl: srcMeta.pinnedRevisionUrl,
      chapter: raw.chapter,
      locator: raw.locator,
      retrievalMethod: 'search_web',
      verbatimExcerptZh,
      excerptLfSha256,
      corroboratingWitnesses,
      meaningVi: raw.meaningVi,
      polarity: raw.polarity,
      applicabilityConditions: raw.applicabilityConditions,
      unresolvedOperands: raw.unresolvedOperands,
      candidateRequiredDecisions: raw.candidateRequiredDecisions,
      contradictoryOrVariantReadings: raw.contradictoryOrVariantReadings,
      schoolAttribution: {
        primaryTraditionId: 'ziwei-quanshu-tradition',
        primaryTraditionLabelVi: 'Hệ Tử Vi Đẩu Số Toàn Thư (đối chiếu truyền bản Wikisource và bản in Minh Nội Các Văn Khố nơi có chứng cứ)',
        isolationRule: 'DO_NOT_MERGE_WITH_TAN_BIEN_OR_COPYRIGHTED_TRUNG_CHAU_LECTURES',
      },
      natalReachabilityWitness: {
        witnessType: 'ENGINE_CAST',
        input: wSpec.input,
        verifiedFunctionPalaceId: palaceId,
        verifiedBranchId: palFact.branchId,
        verifiedBranchChi: DIA_CHI[palFact.branchId],
        hostStarPresent: true,
      },
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      editorialReviewStatus: 'NOT_SUBMITTED_SOURCE_DISCOVERY_ONLY',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    };
  });

  const discoveriesPayloadWithoutDigest = {
    schema: 'b3.supporting-wave12-source-discoveries/1',
    wave: 'WAVE_12',
    track: 'TRACK_A_P0_CLASSICAL_SOURCE_EXPANSION',
    status: 'INERT_SOURCE_DISCOVERY_NO_REGISTRATION_NO_REVIEW_NO_RELEASE',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    rightsAndAuthDisclaimer: 'All discovered excerpts, editions, and URLs record verifiable textual witnesses retrieved via search_web and cross-checked against committed Ming/Qing research files where available. Neither historical edition authentication nor redistribution/adaptation licensing is cleared here; sourceAuthentication and rights remain strictly UNRESOLVED.',
    baselinePins: {
      partition948: {
        path: partitionFile.path,
        lfSha256: partitionFile.lfSha256,
      },
      sourcesJson: {
        path: getPinnedFile('sourcesJson').path,
        lfSha256: getPinnedFile('sourcesJson').lfSha256,
      },
      rightsMatrix: {
        path: getPinnedFile('rightsMatrix').path,
        lfSha256: getPinnedFile('rightsMatrix').lfSha256,
      },
      corroboratingRepoFiles: [
        { path: getPinnedFile('w1GusuiG').path, lfSha256: getPinnedFile('w1GusuiG').lfSha256 },
        { path: getPinnedFile('w1Juan3K').path, lfSha256: getPinnedFile('w1Juan3K').lfSha256 },
        { path: getPinnedFile('w1Juan5aI').path, lfSha256: getPinnedFile('w1Juan5aI').lfSha256 },
        { path: getPinnedFile('derivedJuan3').path, lfSha256: getPinnedFile('derivedJuan3').lfSha256 },
      ],
    },
    summary: {
      totalDistinctNetNewCells: discoveries.length,
      distinctSupportingStarsCount: distinctStarSet.size,
      distinctFunctionalPalacesCount: distinctPalaceSet.size,
      byPartitionCategory,
      bySourceId,
      byPolarity,
      corroboratedByMingW1OrQingJ3Count: discoveries.filter((d) => d.corroboratingWitnesses.length > 0).length,
      liveVerifiedEngineCastWitnessCount: discoveries.length,
      overlapWith178PipelineCount: 0,
      overlapWith23BarredOrQuarantinedCount: 0,
      excludedFalseFriendsAndContaminatedLeadsCount: EXCLUDED_FALSE_FRIENDS_AND_CONTAMINATED_LEADS.length,
    },
    sourcesCatalog: WAVE12_SOURCES_CATALOG,
    excludedFalseFriendsAndContaminatedLeads: EXCLUDED_FALSE_FRIENDS_AND_CONTAMINATED_LEADS,
    discoveries,
  };

  const builtDiscoveries = serializeCanonicalArtifact(discoveriesPayloadWithoutDigest);

  // 3. Build P1 Source Authentication & Rights Triage (`wave12-source-rights-triage.v1.json`)
  const tier1AuditFile = getPinnedFile('tier1Audit28');
  const tier1AuditDoc = JSON.parse(tier1AuditFile.content);
  assertCondition(Array.isArray(tier1AuditDoc.units) && tier1AuditDoc.units.length === 28, 'Expected 28 units in tier1-28 audit');

  const tier1dFile = getPinnedFile('tier1dStage4');
  const tier1dDoc = JSON.parse(tier1dFile.content);
  assertCondition(Array.isArray(tier1dDoc.candidates) && tier1dDoc.candidates.length === 3, 'Expected 3 candidates in tier1d stage4');

  const rightsMatrixFile = getPinnedFile('rightsMatrix');
  const rightsMatrixDoc = JSON.parse(rightsMatrixFile.content);
  const rightsEntryById = new Map(rightsMatrixDoc.entries.map((e) => [e.entryId, e]));
  for (const reqId of ['QS-WORK', 'WS-CONTRIB', 'IZ-TRANSCRIPTION', 'NAJ-OBJECT', 'NAJ-IMAGES', 'NAJ-METADATA', 'T1-WORK', 'T1-PDF2014', 'REPO-DISTRIBUTION']) {
    assertCondition(rightsEntryById.has(reqId), `Missing expected RIGHTS_MATRIX entryId: ${reqId}`);
  }

  const tier1CellsTriage = tier1AuditDoc.units.map((u) => {
    const isIztroJ2 = u.sourceAudit.rightsEntryId === 'IZ-TRANSCRIPTION';
    const isWsJ1Qa = u.sourceAudit.rightsEntryId === 'WS-CONTRIB';
    assertCondition(isIztroJ2 || isWsJ1Qa, `Unexpected rightsEntryId ${u.sourceAudit.rightsEntryId} on ${u.unitId}`);

    return {
      unitId: u.unitId,
      cell: u.cell,
      starId: u.starId,
      palaceId: u.palace,
      batchId: u.batchId,
      tier1Subgroup: u.tier1Subgroup,
      sourceId: u.sourceAudit.sourceId,
      committedTextPath: u.sourceAudit.sourcePath,
      verifiedDiskLfSha256: u.sourceAudit.verifiedDiskLfSha256,
      rightsMatrixEntryIds: isIztroJ2 ? ['QS-WORK', 'IZ-TRANSCRIPTION', 'REPO-DISTRIBUTION'] : ['QS-WORK', 'WS-CONTRIB', 'REPO-DISTRIBUTION'],
      editionAndTransmissionChain: isIztroJ2
        ? 'Underlying Ming/Qing Quanshu juan 2 palace verses (QS-WORK) -> SylarLong/iztro commit 2f00e2ab0c80b1632e55bc362f2ae26e121245cb docs/zh_TW/learn/ancientBook-2.html (sha256 438d8a20...443a) -> repo derived-juan2.txt (sha256 b824c61e...d4a7).'
        : 'Underlying Quanshu juan 1 Chư Tinh Vấn Đáp Luận Khốc/Hư entry (QS-WORK) -> Chinese Wikisource 紫微斗數全書/卷一 rev 7913704 -> repo qing-ku-xu.txt (sha256 5b944e50...27b).',
      provenanceGaps: isIztroJ2
        ? [
            'UNIDENTIFIED_BASE_PRINT_EDITION: iztro ancientBook-2.html does not identify which physical Qing/modern typeset print it transcribed.',
            'UNCOLLATED_PUNCTUATION_LAYER: modern punctuation and character normalization in iztro HTML are not collated page-by-page against an authenticated woodblock print (except where separately cross-checked against NAJ W1).',
          ]
        : [
            'UNIDENTIFIED_BASE_PRINT_EDITION: Wikisource 卷一 rev 7913704 carries no PD scan link or base woodblock colophon.',
            'NO_PAGE_LEVEL_FACSIMILE_PIN: text is contributor-keyed wikitext without linked scan frames.',
          ],
      rightsEvidenceSummary: isIztroJ2
        ? 'Root repository LICENSE grants permissive MIT ("software and associated documentation files", sha256 e6c7b6e3...48b36), whereas ancientBook-2.html page footer states "© 2025 iztro.com All rights reserved" (sha256 438d8a20...443a). Bounded classical spans + original Vietnamese analysis only.'
        : 'Wikimedia Terms of Use & zh.wikisource footer license contributor transcription/punctuation under CC BY-SA 4.0 and GFDL (EV-WS1-RENDER sha256 77f24993...07ec; EV-WMF-TOU sha256 c96ef93b...8832), requiring revision URL attribution and share-alike evaluation if adapted.',
      humanReviewFlags: isIztroJ2
        ? ['OWNER_IZTRO_MIT_VS_FOOTER_ACCEPTANCE', 'DOMAIN_CONTRACT_ADOPTION_REQUIRED']
        : ['OWNER_WIKISOURCE_CC_BY_SA_ATTRIBUTION_AND_SHAREALIKE_SCOPE', 'DOMAIN_CONTRACT_ADOPTION_REQUIRED'],
      requiredDomainDecisions: u.semanticAudit.requiredDecisions,
      sourcePolicyStatus: 'POLICY_ELIGIBLE_UPON_OWNER_ADOPTION_RIGHTS_AND_AUTH_UNRESOLVED',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      releaseAuthorized: false,
    };
  });

  const stage4PlateGatedTriage = tier1dDoc.candidates.map((c) => {
    const sp = c.sourceProvenance;
    const sourceId = sp.sourceId ?? sp.originSourceTag;
    const committedTextPath = sp.path ?? sp.sourceFile;
    const verifiedDiskLfSha256 = sp.fileLfSha256 ?? sp.sourceFileSha256;
    const spanLfSha256 = sp.lfSpanSha256 ?? sp.lineSha256;
    return {
      unitId: c.unitId,
      cell: c.cell,
      starId: c.starId,
      palaceId: c.palace,
      sourceId,
      committedTextPath,
      verifiedDiskLfSha256,
      spanLfSha256,
      rightsMatrixEntryIds: sourceId === 'W1_NAJ'
        ? ['QS-WORK', 'NAJ-OBJECT', 'NAJ-IMAGES', 'NAJ-METADATA', 'REPO-DISTRIBUTION']
        : ['QS-WORK', 'IZ-TRANSCRIPTION', 'NAJ-IMAGES', 'REPO-DISTRIBUTION'],
      editionAndTransmissionChain: c.unitId === 'P2:van_khuc:phuc_duc:1'
        ? 'NAJ 内閣文庫 Ming print 新鋟希夷陳先生紫微斗數全書 (子060-0001) 冊2 frame v2_f0025.jpg (sha256 prefix 63a473e8936c6ead) vs Qing J2:806-807 lacuna — gated on human paleographic sign-off HW-02.'
        : 'Quanshu 卷三 verse (derived-juan3.txt:518) + Ming NAJ W1 冊2 frame v2_f0006.jpg (sha256 prefix 470fa0ebc8bfa336, w1_juan4_restorations_wave13.txt:52) — gated on human paleographic sign-off HW-06 and non-J2 locator policy.',
      provenanceGaps: [
        'HUMAN_PALEOGRAPHIC_SIGNOFF_PENDING: expertVerified remains false on external NAJ IIIF plate crop (HW-02 / HW-06).',
        'NON_J2_LOCATOR_SCOPE_GATED: requires explicit Owner authorization for J3 / W1 Juan 4 restoration locators.',
      ],
      rightsEvidenceSummary: 'NAJ Digital Archive catalogue metadata is CC0 1.0 (EV-NAJ-ITEM-1078787 sha256 79445143...ba3b) and digitised material images allow free commercial/non-commercial reproduction and redistribution without application (EV-NAJ-SECONDARY-USE sha256 ad98ef4a...dd1e), with recommended credit 「国立公文書館所蔵」; source-identity.json remains frozen until Owner addendum.',
      humanReviewFlags: [
        c.unitId === 'P2:van_khuc:phuc_duc:1' ? 'HUMAN_PLATE_VERIFICATION_HW_02' : 'HUMAN_PLATE_VERIFICATION_HW_06',
        'OWNER_NON_J2_LOCATOR_AUTHORIZATION',
        'OWNER_NAJ_ATTRIBUTION_ADDENDUM',
      ],
      sourcePolicyStatus: 'BLOCKED_ON_HUMAN_PLATE_SIGNOFF_AND_OWNER_SCOPE_GATE',
      expertVerified: false,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      releaseAuthorized: false,
    };
  });

  const wave12SourceStreamsTriage = [
    {
      streamId: 'TOAN_THU_WIKISOURCE_J1',
      coveredWave12CellCount: bySourceId.TOAN_THU_WIKISOURCE_J1 ?? 0,
      coveredCells: discoveries.filter((d) => d.sourceId === 'TOAN_THU_WIKISOURCE_J1').map((d) => d.cell),
      rightsMatrixEntryIds: ['QS-WORK', 'WS-CONTRIB', 'REPO-DISTRIBUTION'],
      editionAndTransmissionChain: 'Classical 紫微斗數全書 卷一 fu verses, treatises, and star Q&A (QS-WORK, Luo Hongxian preface dated Jiajing Gengxu 1550; attribution debated per Chen Chao-Yin 2021 sha256 17d0089c...e63e) -> Chinese Wikisource 紫微斗數全書/卷一 (oldid=7913704, MediaWiki sha1 b13e1db3...e206). Cross-collated against NAJ Ming W1 w1_gusui_G.txt and Qing derived-juan3.txt on overlapping verses.',
      corroboratingBibliographicEvidence: [
        'RIGHTS_MATRIX EV-WS1-RENDER (oldid=7913704, sha256 77f249936290ee265615ec5ebb1352b49f7c03bb9875f5bb87e7d0702504b7ec)',
        'NAJ Ming W1 子060-0001 w1_gusui_G.txt lines 169-170, 223, 226 (corroborating Thái Vi Phú & Cốt Tủy Phú clauses, exposing 官府 vs 官符 glyph variant)',
        'Chen Chao-Yin (2021) 成大中文學報 75:33-74 (7502.pdf sha256 17d0089c...e63e) on Ming/Qing Quanshu edition lineage',
      ],
      provenanceGaps: [
        'UNIDENTIFIED_WIKISOURCE_EXEMPLAR: Wikisource 卷一 does not name the modern or Qing print exemplar transcribed by contributors and carries no scan-backed proofread layer.',
        'VARIANT_DIVERGENCE_WITH_MING_W1: minor lexical differences (e.g. 官符 vs W1 官府; Đẩu Số Chuẩn Thằng 逢之則喜 crux) require edition-priority ruling.',
      ],
      rightsEvidenceSummary: 'Wikisource contributor transcription/punctuation is offered under CC BY-SA 4.0 and GFDL (EV-WS-COPYRIGHT sha256 03342144...ffd0; EV-WMF-TOU sha256 c96ef93b...8832). Public GitHub repo (EV-GH-REPO: visibility=public, license=null) requires Owner decision on CC BY-SA attribution notice and share-alike boundary between segregated classical excerpts and original Vietnamese prose.',
      humanReviewFlags: [
        'OWNER_WIKISOURCE_CC_BY_SA_ATTRIBUTION_AND_SHAREALIKE_DECISION',
        'OWNER_RECONCILE_SOURCES_JSON_KHONG_CHEP_NGUYEN_VAN_NOTE',
        'HUMAN_TEXTUAL_COLLATION_ON_ZHUNSHENG_XI_CRUX',
      ],
      sourcePolicyStatus: 'DISCOVERED_INERT_AWAITING_OWNER_SOURCE_AND_CONTRACT_RULING',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      releaseAuthorized: false,
    },
    {
      streamId: 'TOAN_THU_WIKISOURCE_J2_ANXING',
      coveredWave12CellCount: bySourceId.TOAN_THU_WIKISOURCE_J2_ANXING ?? 0,
      coveredCells: discoveries.filter((d) => d.sourceId === 'TOAN_THU_WIKISOURCE_J2_ANXING').map((d) => d.cell),
      rightsMatrixEntryIds: ['QS-WORK', 'WS-CONTRIB', 'NAJ-OBJECT', 'REPO-DISTRIBUTION'],
      editionAndTransmissionChain: 'Classical 紫微斗數全書 卷二 pre-palace placement verses 〈安紅鸞天喜訣〉 & 〈安十二宮太歲殺祿訣〉 (omitted from derived-juan2.txt J2:553-847 palace section) -> Chinese Wikisource 紫微斗數全書/卷二 (oldid=1963110, 2020-09-04, MediaWiki sha1 0e567caa...b400), corroborated star-by-star against Ming NAJ W1 子060-0001 卷三 frame 84R (w1_juan3_K.txt:153-161).',
      corroboratingBibliographicEvidence: [
        'RIGHTS_MATRIX EV-WS2-RENDER (oldid=1963110, sha256 747e6f43a6cd689dbf4ded77aa563e772f3d8671094baf5e50b5cb284fced45f)',
        'Ming NAJ W1 子060-0001 w1_juan3_K.txt lines 153-161 (confirming 飛廉屬火主孤 for Wikisource 蜚廉主弧, 小耗錢財大耗退祖, 奏書屬金主福祿, 喜神屬火主喜氣, 伏兵屬火主口舌, 病符主病)',
      ],
      provenanceGaps: [
        'PRE_2023_WMF_TOU_REVISION: oldid=1963110 was edited 2020-09-04 under the 2014-2023 Wikimedia Terms of Use (CC BY-SA 3.0 + GFDL at contribution time vs current 4.0 site footer).',
        'BENH_PHU_HOMONYM_ISOLATION: Quanshu 卷二 places 病符 at position 9 of the Lộc Tồn / Bác Sĩ 12-star ring — matching B3 bsArray[8] (tuviRules.mjs:142-154) directly, while B3 tueArray[11] (position 12 of Thái Tuế) is Trực Phù (truc_phu) and Thái Vi Phú (病符官符皆作禍) refers to the Thái Tuế-ring 病符 homonym.',
      ],
      rightsEvidenceSummary: 'Governed by RIGHTS_MATRIX WS-CONTRIB (CC BY-SA 3.0/4.0 + GFDL contributor layer); Ming W1 corroborating witness is governed by NAJ-OBJECT / NAJ-IMAGES / NAJ-METADATA.',
      humanReviewFlags: [
        'OWNER_WIKISOURCE_CC_BY_SA_ATTRIBUTION_AND_SHAREALIKE_DECISION',
        'OWNER_BOSHI_RING_MENH_SCOPE_AND_BENH_PHU_RING_IDENTITY',
      ],
      sourcePolicyStatus: 'DISCOVERED_INERT_AWAITING_OWNER_SOURCE_AND_CONTRACT_RULING',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      releaseAuthorized: false,
    },
    {
      streamId: 'TOAN_THU_WIKISOURCE_J3',
      coveredWave12CellCount: bySourceId.TOAN_THU_WIKISOURCE_J3 ?? 0,
      coveredCells: discoveries.filter((d) => d.sourceId === 'TOAN_THU_WIKISOURCE_J3').map((d) => d.cell),
      rightsMatrixEntryIds: ['QS-WORK', 'WS-CONTRIB', 'IZ-TRANSCRIPTION', 'NAJ-OBJECT', 'NAJ-IMAGES', 'REPO-DISTRIBUTION'],
      editionAndTransmissionChain: 'Classical 紫微斗數全書 卷三 〈論男女命同異〉 -> Chinese Wikisource 紫微斗數全書/卷三 (oldid=2268626, 2023-03-15, MediaWiki sha1 c66d7a54...f4a3), cross-collated against Qing derived-juan3.txt:99 and Ming NAJ W1 子060-0001 卷五 frame 32R (w1_juan5a_I.txt:66-71).',
      corroboratingBibliographicEvidence: [
        'RIGHTS_MATRIX EV-WS3-RENDER (oldid=2268626, sha256 4aef15d2629d7f6d2d290e50fd15e9f8bc2582aa933ee170caf220edcc3ff5f4)',
        `Qing derived-juan3.txt line 99 (lfSha256 ${getPinnedFile('derivedJuan3').lfSha256}, reading 若桃花刑殺要敗絕空亡為兇)`,
        `Ming NAJ W1 w1_juan5a_I.txt lines 66-71 (lfSha256 ${getPinnedFile('w1Juan5aI').lfSha256}, reading 若桃花刑殺要敗絕空亡為吉若諸吉廟旺不佳)`,
      ],
      provenanceGaps: [
        'POLARITY_REVERSING_EDITION_SPLIT: Ming NAJ W1 reads 為吉 / 不佳 whereas Qing J3 & Wikisource read 為凶(兇) / 則佳 on the exact same clause.',
        'PRE_2023_WMF_TOU_REVISION: oldid=2268626 (2023-03-15) predates the June 7, 2023 Wikimedia ToU update.',
      ],
      rightsEvidenceSummary: 'Wikisource layer governed by WS-CONTRIB (CC BY-SA 3.0/4.0 + GFDL); Qing J3 governed by IZ-TRANSCRIPTION; Ming W1 governed by NAJ-OBJECT / NAJ-IMAGES.',
      humanReviewFlags: [
        'OWNER_MING_W1_VS_QING_J3_EDITION_PRECEDENCE_DECISION',
        'OWNER_WIKISOURCE_CC_BY_SA_ATTRIBUTION_AND_SHAREALIKE_DECISION',
      ],
      sourcePolicyStatus: 'DISCOVERED_INERT_DISPUTED_MING_VS_QING_VARIANT',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      releaseAuthorized: false,
    },
  ];

  const comparativeBoundarySourcesTriage = [
    {
      boundarySourceId: 'SHIDIANGUJI_SDZJ0170_BAOHETANG',
      title: '識典古籍 SDZJ0170《紫微斗數全書》（題明・葆和堂本粗校 OCR）',
      url: 'https://www.shidianguji.com/book/SDZJ0170',
      editionAndTransmission: '4-juan structure matching Qing Quanshu (NOT 7-juan NAJ Ming W1); platform labels text as 粗校 (rough unverified OCR) with inaccessible/blurred underlying scan verification in WAVE2_RESEARCH_2026-11-13.md.',
      rightsAndTermsObservation: 'Platform Terms of Use & modern rough-OCR layer unverified; zero verbatim text copied into Wave 12 discoveries.',
      triageDisposition: 'BOUNDARY_REFERENCE_ONLY_NOT_USED_AS_PRIMARY_WITNESS',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    {
      boundarySourceId: 'TOYO_BUNKO_VII_3_157_QUANJI',
      title: '東洋文庫漢籍分類目錄 VII-3-157（106001887）《紫微斗數全集》不分卷一冊（鈔本）',
      url: 'https://kanseki.toyobunko.or.jp/',
      editionAndTransmission: 'Resolved in toyo-bunko-jielan-research-v2 (REC-TB-02): manuscript copy (鈔本), 1 volume, hasImage=false; physical identity link to Chen Chao-Yin (2021) p. 60 Row 3 remains unverified.',
      rightsAndTermsObservation: 'Toyo Bunko site notice states 無断利用禁止 (unauthorized reproduction prohibited); metadata cited only.',
      triageDisposition: 'CATALOG_METADATA_ONLY_NO_FULLTEXT_ACCESS',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    {
      boundarySourceId: 'HEART_ONE_HALL_2016_JIELAN_WEB_CHAIN',
      title: '《紫微斗數捷覽》心一堂 2016 點校合刊本（ISBN 9789888317127）及衍生網頁（shixingji.club / qiankunyoushu.com）',
      url: 'https://www.shixingji.club/doc/124.html',
      editionAndTransmission: 'Modern punctuated 2-volume commercial edition by SunZhun/Heart-One Hall (Hong Kong, 2016) supplementing a 卷五 from another collection; mirrored downstream on shixingji.club and qiankunyoushu.com (contains 《天魁》：利見大人 / 《天鉞》：得朋之助 under 遷移).',
      rightsAndTermsObservation: 'Modern editorial punctuation, collation, and supplemented compilation carry active commercial publisher claims (ISBN 9789888317127).',
      triageDisposition: 'QUARANTINED_FROM_VERBATIM_INGESTION_NEEDS_PHYSICAL_FACSIMILE_INSPECTION',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    {
      boundarySourceId: 'DESTINY_TO_122653_QUANJI_J3_FORUM_TRANSCRIPTION',
      title: 'DestinyNet 命理網 2009 工作轉錄帖《紫微斗數全集卷三》（post 1135494）',
      url: 'https://destiny.to/ubbthreads/ubbthreads.php/topics/122653',
      editionAndTransmission: '2009 forum transcription by user ILOVELIYU of〈論身命十二宮吉凶星訣便覽〉; lacks facsimile images or verifiable woodblock colophon.',
      rightsAndTermsObservation: 'Forum user contribution + site terms unverified; not used for any of the 43 Wave 12 cell claims.',
      triageDisposition: 'SECONDARY_WORKING_LEAD_EXCLUDED_FROM_CANONICAL_DISCOVERIES',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    {
      boundarySourceId: 'WIKISOURCE_DZ1485_XU_DAOZANG',
      title: '明萬曆《續道藏》本《紫微斗數》三卷（DZ1485，十八飛星體系）',
      url: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
      editionAndTransmission: 'Ming Wanli Daoist Canon 3-juan text belonging to the 18-flying-star (十八飛星) system rather than the Chen Xiyi Quanshu 14-major-star system.',
      rightsAndTermsObservation: 'Wikisource CC BY-SA 4.0 / GFDL contributor layer, but doctrinally incompatible star formulas.',
      triageDisposition: 'HARD_BARRED_BY_DOMAIN_SYSTEM_MISMATCH',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    {
      boundarySourceId: 'TAN_BIEN_AND_TRUNG_CHAU_MODERN_SECONDARY',
      title: 'Vân Đằng Thái Thứ Lang《Tử Vi Đẩu Số Tân Biên》(T1) & 王亭之《中州派紫微斗數講義》',
      url: 'https://tuvisonkhiem.vn/thu-vien/sach/tu-vi-dau-so-tan-bien/',
      editionAndTransmission: 'Mid-20th-century Vietnamese textbook (1956 cover / 1981 Đại Nam / 2012 NXB Thời đại / 2014 InDesign PDF) and late-20th-century Hong Kong/Taiwanese Zhongzhou lectures (OCLC 25352777 / 25352894).',
      rightsAndTermsObservation: 'Governed by RIGHTS_MATRIX T1-WORK / T1-PDF2014 / T1-ED2012 / T1-IA2017 ("Không chép nguyên văn", OD-SRC-TB-01) and modern copyright on Vương Đình Chi publications.',
      triageDisposition: 'BARRED_FROM_VERBATIM_EXTRACTION_METADATA_COMPARISON_ONLY',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
  ];

  const triagePayloadWithoutDigest = {
    schema: 'b3.supporting-wave12-source-rights-triage/1',
    wave: 'WAVE_12',
    track: 'TRACK_A_P1_SOURCE_AUTHENTICATION_AND_RIGHTS_TRIAGE',
    status: 'INERT_EVIDENCE_DRIVEN_TRIAGE_NO_LEGAL_OR_RELEASE_CLEARANCE',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    impersonatesRightsHolderOrPaleographer: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    releaseAuthorized: false,
    notLegalAdvice: 'This artifact synthesizes verifiable repository hashes, edition transmission chains, observed platform terms, and provenance gaps without making legal conclusions, clearing copyright, or impersonating paleographers or rights holders.',
    pinnedEvidenceInputs: [
      { path: getPinnedFile('sourcesJson').path, lfSha256: getPinnedFile('sourcesJson').lfSha256 },
      { path: rightsMatrixFile.path, lfSha256: rightsMatrixFile.lfSha256 },
      { path: tier1AuditFile.path, lfSha256: tier1AuditFile.lfSha256 },
      { path: tier1dFile.path, lfSha256: tier1dFile.lfSha256 },
      { path: getPinnedFile('toyoBunkoV2').path, lfSha256: getPinnedFile('toyoBunkoV2').lfSha256 },
      { path: getPinnedFile('luoScholarshipV1').path, lfSha256: getPinnedFile('luoScholarshipV1').lfSha256 },
      { path: getPinnedFile('vnProvenanceV2').path, lfSha256: getPinnedFile('vnProvenanceV2').lfSha256 },
      { path: getPinnedFile('derivedJuan2').path, lfSha256: getPinnedFile('derivedJuan2').lfSha256 },
      { path: getPinnedFile('qingKuXu').path, lfSha256: getPinnedFile('qingKuXu').lfSha256 },
      {
        path: `${OUT_DIR_REL}/${DISCOVERIES_FILE}`,
        packageSha256: builtDiscoveries.packageSha256,
        lfSha256: sha256Lf(builtDiscoveries.text),
      },
    ],
    antiDoubleCountingLock: {
      tier1Clean28CellsDisjointFromStage4: true,
      tier1Clean28CellsDisjointFromWave12Discoveries: tier1CellsTriage.every((c) => !seenCells.has(c.cell)),
      stage4CellsDisjointFromWave12Discoveries: stage4PlateGatedTriage.every((c) => !seenCells.has(c.cell)),
      tier1Clean28Count: tier1CellsTriage.length,
      stage4PlateGatedUnitCount: stage4PlateGatedTriage.length,
      stage4PlateGatedCellCount: new Set(stage4PlateGatedTriage.map((c) => c.cell)).size,
      wave12NewlyDiscoveredCellCount: discoveries.length,
      totalDistinctCellsTriagedAcrossCohorts:
        tier1CellsTriage.length + new Set(stage4PlateGatedTriage.map((c) => c.cell)).size + discoveries.length,
    },
    summaryCounts: {
      tier1Clean28ByRightsEntry: {
        'IZ-TRANSCRIPTION': tier1CellsTriage.filter((x) => x.rightsMatrixEntryIds.includes('IZ-TRANSCRIPTION')).length,
        'WS-CONTRIB': tier1CellsTriage.filter((x) => x.rightsMatrixEntryIds.includes('WS-CONTRIB')).length,
      },
      stage4PlateGatedUnits: stage4PlateGatedTriage.length,
      wave12NewlyDiscoveredCellsByStream: bySourceId,
      comparativeBoundarySourcesCount: comparativeBoundarySourcesTriage.length,
      authenticatedSourcesCount: 0,
      clearedRightsCount: 0,
    },
    ownerAndHumanDecisionGates: [
      {
        gateId: 'GATE-RIGHTS-IZTRO-01',
        actor: 'OWNER_AND_LEGAL',
        affects: '24 Tier-1 J2 cells + existing J2/J3 pipeline transcriptions',
        decisionNeeded: 'Resolve whether bounded classical Quanshu spans transcribed via SylarLong/iztro (2f00e2ab0c80) are acceptable for public repo distribution given root MIT LICENSE vs page footer "© 2025 iztro.com All rights reserved" (RIGHTS_MATRIX IZ-TRANSCRIPTION).',
      },
      {
        gateId: 'GATE-RIGHTS-WIKISOURCE-02',
        actor: 'OWNER_AND_LEGAL',
        affects: '4 Tier-1 Khốc/Hư J1 Q&A cells + 43 Wave 12 newly discovered J1/J2-Anxing/J3 cells',
        decisionNeeded: 'Decide CC BY-SA 4.0 (and pre-2023 CC BY-SA 3.0 / GFDL on J2 rev 1963110 & J3 rev 2268626) attribution notice placement, share-alike boundary for segregated classical excerpts vs original Vietnamese prose, and reconciliation of sources.json "Không chép nguyên văn" note on ziwei-quanshu-tradition (RIGHTS_MATRIX WS-CONTRIB & QS-WORK).',
      },
      {
        gateId: 'GATE-PLATE-NAJ-03',
        actor: 'HUMAN_PALEOGRAPHER_AND_OWNER',
        affects: 'Stage 4 Tier-1D units P2:van_khuc:phuc_duc:1 (HW-02) and P2:thien_ma:phu_the:1,:2 (HW-06)',
        decisionNeeded: 'Inspect NAJ 子060-0001 frames v2_f0025.jpg and v2_f0006.jpg directly to sign off glyph readings (setting expertVerified) and record NAJ attribution addendum (「国立公文書館所蔵」).',
      },
      {
        gateId: 'GATE-EDITION-VARIANT-04',
        actor: 'OWNER',
        affects: 'Wave 12 J3 〈論男女命同異〉 6 cells + J1 〈斗數準繩〉 2 Song Hao cells',
        decisionNeeded: 'Rule on edition display/precedence where Ming NAJ W1 (為吉 / 不佳) reverses Qing J3 & Wikisource (為凶 / 則佳), and where 〈斗數準繩〉 prints 逢之則喜 on 擎囚耗殺.',
      },
    ],
    tier1Clean28Triage: tier1CellsTriage,
    stage4PlateGatedTriage,
    wave12SourceStreamsTriage,
    comparativeBoundarySourcesTriage,
  };

  assertCondition(
    triagePayloadWithoutDigest.antiDoubleCountingLock.tier1Clean28CellsDisjointFromWave12Discoveries === true,
    'Tier-1 28 cells must be disjoint from Wave 12 discoveries',
  );
  assertCondition(
    triagePayloadWithoutDigest.antiDoubleCountingLock.stage4CellsDisjointFromWave12Discoveries === true,
    'Stage 4 cells must be disjoint from Wave 12 discoveries',
  );
  assertCondition(
    triagePayloadWithoutDigest.summaryCounts.tier1Clean28ByRightsEntry['IZ-TRANSCRIPTION'] === 24
      && triagePayloadWithoutDigest.summaryCounts.tier1Clean28ByRightsEntry['WS-CONTRIB'] === 4,
    'Expected 24 IZ-TRANSCRIPTION + 4 WS-CONTRIB in Tier-1 28 triage',
  );

  const builtTriage = serializeCanonicalArtifact(triagePayloadWithoutDigest);

  return {
    discoveries: builtDiscoveries,
    triage: builtTriage,
  };
}

function assertLfOnlyBuffer(buf, relPath) {
  assertCondition(!buf.includes(0x0d), `CR (\\r) byte forbidden in ${relPath}`);
}

export function runCli(argv = process.argv.slice(2), repoRoot = DEFAULT_REPO_ROOT) {
  const mode = argv[0] ?? '--check';
  assertCondition(mode === '--write' || mode === '--check', `Usage: node ${BUILD_SCRIPT_FILE} [--write|--check]`);

  const outDir = path.join(repoRoot, OUT_DIR_REL);
  const built = buildWave12SourceExpansionArtifacts(repoRoot);

  const jsonTargets = [
    { rel: `${OUT_DIR_REL}/${DISCOVERIES_FILE}`, content: built.discoveries.text, sha: built.discoveries.packageSha256 },
    { rel: `${OUT_DIR_REL}/${TRIAGE_FILE}`, content: built.triage.text, sha: built.triage.packageSha256 },
  ];

  if (mode === '--write') {
    fs.mkdirSync(outDir, { recursive: true });
    for (const t of jsonTargets) {
      const full = path.join(repoRoot, t.rel);
      fs.writeFileSync(full, Buffer.from(t.content, 'utf8'));
      assertLfOnlyBuffer(fs.readFileSync(full), t.rel);
    }
    console.log(JSON.stringify({
      mode: 'WRITE_OK',
      netNewCellsCount: built.discoveries.payload.summary.totalDistinctNetNewCells,
      byPartitionCategory: built.discoveries.payload.summary.byPartitionCategory,
      discoveriesPackageSha256: built.discoveries.packageSha256,
      discoveriesFileLfSha256: sha256Lf(built.discoveries.text),
      triagePackageSha256: built.triage.packageSha256,
      triageFileLfSha256: sha256Lf(built.triage.text),
    }, null, 2));
    return;
  }

  // --check mode: verify JSON byte-for-byte parity AND LF-only hygiene on all 5 owned files
  for (const t of jsonTargets) {
    const full = path.join(repoRoot, t.rel);
    assertCondition(fs.existsSync(full), `Missing generated file: ${t.rel}`);
    const diskBuf = fs.readFileSync(full);
    assertLfOnlyBuffer(diskBuf, t.rel);
    const diskText = diskBuf.toString('utf8');
    assertCondition(diskText === t.content, `Out-of-date artifact: ${t.rel} (run --write)`);
  }

  const requiredDocs = [
    `${OUT_DIR_REL}/${BUILD_SCRIPT_FILE}`,
    `${OUT_DIR_REL}/${README_FILE}`,
    `${OUT_DIR_REL}/${TRIAGE_MD_FILE}`,
  ];
  for (const rel of requiredDocs) {
    const full = path.join(repoRoot, rel);
    assertCondition(fs.existsSync(full), `Missing required Track A file: ${rel}`);
    const buf = fs.readFileSync(full);
    assertLfOnlyBuffer(buf, rel);
    const txt = buf.toString('utf8');
    if (rel.endsWith('.md')) {
      assertCondition(txt.includes(built.discoveries.packageSha256), `${rel} must pin discoveries packageSha256 ${built.discoveries.packageSha256}`);
      assertCondition(txt.includes(built.triage.packageSha256), `${rel} must pin triage packageSha256 ${built.triage.packageSha256}`);
    }
  }

  console.log(JSON.stringify({
    mode: 'CHECK_OK',
    netNewCellsCount: built.discoveries.payload.summary.totalDistinctNetNewCells,
    byPartitionCategory: built.discoveries.payload.summary.byPartitionCategory,
    tier1TriagedCount: built.triage.payload.antiDoubleCountingLock.tier1Clean28Count,
    stage4TriagedUnitCount: built.triage.payload.antiDoubleCountingLock.stage4PlateGatedUnitCount,
    discoveriesPackageSha256: built.discoveries.packageSha256,
    discoveriesFileLfSha256: sha256Lf(built.discoveries.text),
    triagePackageSha256: built.triage.packageSha256,
    triageFileLfSha256: sha256Lf(built.triage.text),
    lfOnlyVerifiedFiles: 5,
  }, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli();
}
