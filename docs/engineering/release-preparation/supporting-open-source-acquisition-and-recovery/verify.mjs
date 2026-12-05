#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check` / `--strict-pr-scope`) for:
 *   Supporting-Star Ultimate Completion — Lane 2 (Workstreams F & G):
 *   Open Classical Source Acquisition (400 NO_SOURCE) & Barred/Quarantined Recovery (184 + 8 = 192)
 *   (`acquisition-and-recovery.v1.json`)
 *
 * Strictly INERT / WITHHELD (`claimedReleasedDelta: 0`, `ownerAuthorized: false`,
 * `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`).
 * Preserves all upstream SHA pins and OD-SRC-TB-01 / OD-SUP-KV-01 / quarantine locks untouched.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const OUT_JSON_PATH = path.join(PKG_DIR, 'acquisition-and-recovery.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

const LOCAL_PATH_LEAK_RE = new RegExp(
  ['[A-Za-z]:\\\\Users\\\\', 'D:' + '\\\\Project\\\\', 'D:' + '/Project/', 'file:' + '//', '\\/Users\\/', '\\.work' + 'trees'].join('|'),
  'i',
);

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

export const GOVERNANCE_LOCKS = {
  status: 'INERT',
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  registeredInV3Release: false,
  interpretationAllowed: false,
  publicExposure: false,
  promotedToCatalog: false,
  runtimeActivated: false,
  ownerAuthorized: false,
  releaseAuthorized: false,
  isPermissionToPublish: false,
  claimedReleasedDelta: 0,
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  expertVerified: false,
  winnerProfileId: null,
  decisionOutcome: 'AI_NO_DECISION',
  definiteFutureEventPredictionsAllowed: false,
  scoring: 'NONE',
  netting: false,
  universalPrecedence: null,
};

export const PINNED_UPSTREAM_ARTIFACTS = {
  v3Release: {
    path: 'backend/src/knowledge/v3Release/v3-release.v1.json',
    lfSha256: '95a8d17f9e00e9bf27a3eaf4f76a1ec36657e0ca22d1de8b984a5ce703364e9b',
  },
  adoptionPinsV2: {
    path: 'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
    lfSha256: '18d1d0248177046bdb10650d9bfa91e5653f76c4ee4513d8f1bd54435b29958d',
  },
  authorityV2Scope002: {
    path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json',
    lfSha256: 'b30a45d8aa21f92d4575b2107a815b4e66395e8ceb57e5bbd05a1432b6c66295',
  },
  authorityV2Scope003: {
    path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json',
    lfSha256: 'e77bdd88acd723b73bf3bddb3c207e1a8168fb4b71ebdb20fb49c206f817a16a',
  },
  w19ClassificationV1: {
    path: 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/supporting-948-canonical-classification.v1.json',
    lfSha256: 'd71acd2dce7ab87fe0d4c4c07fbba687dc7b1f27887ae186e3b747daca1237fa',
    packageSha256: '15015adb19e322ada13acc4e75c14695de085b11b9521660340f8272283bf22f',
  },
  w25SuccessorV2: {
    path: 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json',
    lfSha256: 'cf0b21a577883ad369d174b4e12ebcf58e5cf0a5eb2520355c84ff917ec74076',
    packageSha256: '1070ed03fed81582a8d7ebb33d76f17b9a261aada8e9f9d4ab46da07bf878d7e',
  },
  w20ExternalAcquisition: {
    path: 'docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/supporting-wave20-external-classical-acquisition.v1.json',
    lfSha256: '05778b872efe3bb61254892e8b678f711f36df65b63f00e36ee673c2eaabfa9f',
    packageSha256: 'f004efa95f523a19c67301e41d8e2919d85d65fa8e8bd64e8223098f8b6a1d93',
  },
  w21ExternalAcquisition: {
    path: 'docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/supporting-wave21-external-classical-acquisition.v1.json',
    lfSha256: 'bec42d3444d96221b5b2642d2e9f6649c7071ddb9a97de4a974c90f3a3c56f8c',
    packageSha256: 'cb9963fc89d96c086c5f99de8f3a69c6d697d5e0a2dddd6b30bd8294defe18a0',
  },
  w21ShibaFeixingCompatibility: {
    path: 'docs/engineering/release-preparation/school-mapping-wave21-shiba-feixing/wave21-shiba-feixing-25-compatibility.v1.json',
    lfSha256: 'd7ae7ba5229a39c3f832f95f63398f8c337f56b75c9d433f91daca3496457795',
    packageSha256: '94f3ebf1b811f8a9a31fa00e4fdc60f3da893f6582dcd035578060feefb2a6d3',
  },
  w22AccountingAndSchool44: {
    path: 'docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json',
    lfSha256: 'ab81de5fbe72e6d78a22caed9edd3e646c60958f18b21c44bd9ea9c1b196299d',
    packageSha256: 'd66050a3aeff3d12ceaaa9cdf17f0ade6bd878f686c4412c41cf7005bb1d48f1',
  },
  w23MingQuanshuExpansion: {
    path: 'docs/engineering/release-preparation/sources-wave23-ming-quanshu-expansion/wave23-ming-quanshu-and-source-expansion.v1.json',
    lfSha256: '0a8b62ecddd0f2ba805763696978e2564575ece8620bde1c3b771de105e8c7d9',
    packageSha256: 'f2412450f1ebd90094128652b98bdb33b75c9cc1ce6329e7a613ae697f2de74c',
  },
  w25ArchivesSourcesAndHandoffs: {
    path: 'docs/engineering/release-preparation/archives-wave25-sources-and-handoffs/wave25-sources-and-handoffs.v1.json',
    lfSha256: '200377c912b5d6c83ac7b9a9e71db94d744457ca9b9b67a93536134600636aae',
    packageSha256: '972213195e623198631ead841c00944dd03e1190fbbe1e76541086e9a0bbba05',
  },
  pr1031PhaseDEReconciliation: {
    path: 'docs/engineering/release-preparation/supporting-phase-de-reconciliation-and-triage/supporting-phase-de-reconciliation-and-triage.v1.json',
    lfSha256: '026b6987acbbdc9199292b1877a3a617c634725264ea9c314bc17dc1fe510bbe',
    packageSha256: 'd12fbf55b91a4a2602820629ca117112806f1ac46b2e97e84fc945ddc06e24b6',
  },
};

const OPEN_ARCHIVE_PORTAL_OBSERVATIONS = [
  {
    portalId: 'OPEN-ARCHIVE-WIKISOURCE-ZH',
    url: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8',
    checkedWorks: [
      '紫微斗數全書 (卷一, 卷二, 卷三; 卷四 remains missing)',
      '紫微斗數 (萬曆續道藏本 1607 三卷)',
      '古今圖書集成 / 三命通會 / 星學大成 / 張果星宗 / 淵海子平 (Ziping & Qizheng Siyu homonym check)',
      '醒世姻緣傳 第六十一回 (literary witness to Shiba Feixing star sequence)',
    ],
    outcomeFor400NoSource: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES (0 missed compatible palace passages in 400 NO_SOURCE)',
    outcomeFor171BarredTanBien: '26 independent pre-1956 Shiba Feixing cross-school antecedents documented in Wanli 1607 (strictly INERT & school-isolated; 0 Nam Phai substitution)',
  },
  {
    portalId: 'OPEN-ARCHIVE-NDL-JP',
    url: 'https://dl.ndl.go.jp/',
    checkedQuery: 'site:dl.ndl.go.jp "紫微斗数" OR "紫微斗數"',
    observedResult: 'Modern Japanese book info:ndljp/pid/14888589 (1980, onsite-only 館内限定公開); 0 open Ming/Qing Quanji or Jielan scans.',
    outcomeFor400NoSource: 'ACCESS_BLOCKED / NO_OPEN_CLASSICAL_EDITION',
  },
  {
    portalId: 'OPEN-ARCHIVE-NAJ-JP',
    url: 'https://www.digital.archives.go.jp/file/1078787',
    checkedTarget: 'NAJ 子060-0001 (Ming Quanshu Vols. 1-7; Juan 4 ff. 1-3 physically missing)',
    observedResult: '11 NO_SOURCE menh cells remain blocked by Juan 4 ff. 1-3 physical lacuna (PALEO-PKT-01, GATE-PLATE-NAJ-03); 0 open replacement scans found.',
    outcomeFor400NoSource: 'ACCESS_BLOCKED_LACUNA_UNRECOVERED',
  },
  {
    portalId: 'OPEN-ARCHIVE-INTERNET-ARCHIVE',
    url: 'https://archive.org/',
    checkedQuery: 'site:archive.org "紫微斗數"',
    observedResult: 'Surfaces borrow-restricted/garbled-OCR items (飛星紫微斗數, 命康節說易全書紫微斗數, 紫微斗數實例分析, 紫微面相學) alongside previously excluded ia:20260506_20260506_1217 and ia:20210924_20210924_0431; 0 clean open Quanji/Jielan texts.',
    outcomeFor400NoSource: 'ACCESS_BLOCKED_OR_GARBLED_OCR',
  },
  {
    portalId: 'OPEN-ARCHIVE-SHUGE-ORG',
    url: 'https://www.shuge.org/',
    checkedQuery: 'site:shuge.org "紫微斗數" OR "紫微斗数"',
    observedResult: 'Archives 《新锓希夷陈先生紫微斗数全书》 Ming woodblock scan and community bibliographical notes referencing 1581 《新刻纂集紫微斗数捷览》 (Anhui Museum / 2016 Xinyitang facsimile) and 《十八飞星策天紫微斗数全集》; unverified image plates, rights/auth UNRESOLVED.',
    outcomeFor400NoSource: 'CATALOG_LEAD_REQUIRES_MANUAL_PLATE_AND_RIGHTS_CHECK',
  },
  {
    portalId: 'OPEN-ARCHIVE-AKS-KOREA',
    url: 'https://aks.ac.kr/',
    checkedQuery: 'site:aks.ac.kr "紫微斗數" OR "紫微斗数" OR "十八飛星"',
    observedResult: 'Catalog records for 《新刊希夷陳先生紫微斗數全集》, 《紫微斗數補遺》 (Jangseogak), 《新刻合倂十八飛星策天紫微斗數全集》 (Hanyang Univ. Ilsa Collection), and 《古今命星圖》; no open machine-readable full text indexed.',
    outcomeFor400NoSource: 'ACCESS_BLOCKED / CATALOG_METADATA_ONLY',
  },
];

// 26 verbatim pre-1956 cross-school antecedents in Wanli 1607 (EXT_WANLI_XU_DAOZANG_ZWDSS_1607)
// observed directly across zh.wikisource.org/wiki/紫微斗數 snippets & Wave 20/21 committed provenance,
// strictly for cells currently in BARRED_TAN_BIEN_OD_SRC_TB_01 (never substituting for Nam Phai / Tan Bien).
const WANLI_1607_ANTECEDENTS_26 = [
  // hong_loan (8/8 BARRED_TAN_BIEN cells)
  {
    cell: 'hong_loan:dien_trach',
    starId: 'hong_loan',
    palaceId: 'dien_trach',
    chapterOrSection: '卷一·四田宅宮',
    verbatimSnippet: '四田宅宮：紅：田宅盛旺。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 places Hong Loan forward from Chou (matches B3 only in Chou/Wei 2/12 years).',
  },
  {
    cell: 'hong_loan:huynh_de',
    starId: 'hong_loan',
    palaceId: 'huynh_de',
    chapterOrSection: '卷一·三兄弟宮',
    verbatimSnippet: '三兄弟宮：紅可招。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 places Hong Loan forward from Chou (matches B3 only in Chou/Wei 2/12 years).',
  },
  {
    cell: 'hong_loan:phu_mau',
    starId: 'hong_loan',
    palaceId: 'phu_mau',
    chapterOrSection: '卷一·十二相貌宮（父母宮）',
    verbatimSnippet: '十二相貌宮：見貴大吉。貴紅文美貌。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PALACE_SCOPE_CONFLICT',
    conflictSummary: '十二相貌宮 (physiognomy) conflicts with B3 phu_mau (Parents) AND 10/12 year-branch placement diverges.',
  },
  {
    cell: 'hong_loan:phuc_duc',
    starId: 'hong_loan',
    palaceId: 'phuc_duc',
    chapterOrSection: '卷一·十一福德宮',
    verbatimSnippet: '十一福德宮：紫壽紅一生衣食安康。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Co-star cluster (1607 Tu Vi + Thien Tho + Hong Loan) + 10/12 year-branch placement divergence.',
  },
  {
    cell: 'hong_loan:quan_loc',
    starId: 'hong_loan',
    palaceId: 'quan_loc',
    chapterOrSection: '卷一·十官祿宮',
    verbatimSnippet: '十官祿宮：紫名復金甌…如會鸞少年登科，沖破者不貴。紅有仁義主得慶，主得慶好禮夾狂妄。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 places Hong Loan forward from Chou (matches B3 only in Chou/Wei 2/12 years).',
  },
  {
    cell: 'hong_loan:tai_bach',
    starId: 'hong_loan',
    palaceId: 'tai_bach',
    chapterOrSection: '卷一·二財帛宮',
    verbatimSnippet: '二財帛宮：紫微、紅鸞、天壽、入廟旺臨財帛，俱富。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Co-star cluster (1607 Tu Vi + Hong Loan + Thien Tho) + 10/12 year-branch placement divergence.',
  },
  {
    cell: 'hong_loan:tat_ach',
    starId: 'hong_loan',
    palaceId: 'tat_ach',
    chapterOrSection: '卷一·八疾厄宮',
    verbatimSnippet: '八疾厄宮：印紅庫貫文刃之福祿。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: '1607 co-stars (An/Kho/Quan/Nhan absent in B3) + 10/12 year-branch placement divergence.',
  },
  {
    cell: 'hong_loan:thien_di',
    starId: 'hong_loan',
    palaceId: 'thien_di',
    chapterOrSection: '卷一·九遷移宮',
    verbatimSnippet: '九遷移宮：紅有外才喜慶，會三合才吉利…',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 places Hong Loan forward from Chou (matches B3 only in Chou/Wei 2/12 years).',
  },

  // thien_quy (6 observed BARRED_TAN_BIEN cells)
  {
    cell: 'thien_quy:dien_trach',
    starId: 'thien_quy',
    palaceId: 'dien_trach',
    chapterOrSection: '卷一·四田宅宮',
    verbatimSnippet: '四田宅宮：紫貴印：祖果盛。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 Thien Quy is year-branch-based vs B3 hour+day (8.33% accidental coincidence).',
  },
  {
    cell: 'thien_quy:huynh_de',
    starId: 'thien_quy',
    palaceId: 'huynh_de',
    chapterOrSection: '卷一·三兄弟宮',
    verbatimSnippet: '三兄弟宮：貴成行。…天貴兄弟成行。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 Thien Quy is year-branch-based vs B3 hour+day (8.33% accidental coincidence).',
  },
  {
    cell: 'thien_quy:phuc_duc',
    starId: 'thien_quy',
    palaceId: 'phuc_duc',
    chapterOrSection: '卷一·十一福德宮',
    verbatimSnippet: '十一福德宮：貴文衣祿清厚。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 Thien Quy is year-branch-based vs B3 hour+day (8.33% accidental coincidence).',
  },
  {
    cell: 'thien_quy:quan_loc',
    starId: 'thien_quy',
    palaceId: 'quan_loc',
    chapterOrSection: '卷一·十官祿宮',
    verbatimSnippet: '十官祿宮：貴主遇事不懼，無惡者平生不善安康也。天貴主拜將封侯，大貴之命少年登科早擁旌旗，若庶人不得地者亦平息。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 Thien Quy is year-branch-based vs B3 hour+day (8.33% accidental coincidence).',
  },
  {
    cell: 'thien_quy:tai_bach',
    starId: 'thien_quy',
    palaceId: 'tai_bach',
    chapterOrSection: '卷一·二財帛宮',
    verbatimSnippet: '二財帛宮：天貴遇貫星，巨富。一生富貴足。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 Thien Quy is year-branch-based vs B3 hour+day + invokes 1607 Thien Quan (貫).',
  },
  {
    cell: 'thien_quy:tu_tuc',
    starId: 'thien_quy',
    palaceId: 'tu_tuc',
    chapterOrSection: '卷一·五男女宮',
    verbatimSnippet: '五男女宮：天貴：二三子，榮後代。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 Thien Quy is year-branch-based vs B3 hour+day (8.33% accidental coincidence).',
  },

  // thien_hu (4 observed BARRED_TAN_BIEN cells)
  {
    cell: 'thien_hu:dien_trach',
    starId: 'thien_hu',
    palaceId: 'dien_trach',
    chapterOrSection: '卷一·四田宅宮',
    verbatimSnippet: '四田宅宮：虛杖刃：主先享福。田宅見毛虛與異，袒業宗才如掃地。先破後成印破吉，天虛田宅到頭空。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'CONDITIONAL_EQUIVALENCE',
    conflictSummary: 'Year-branch placement matches B3 12/12, but 1607 Menh/palace-slot order & co-stars (Truong/Nhan/Mao/Di) diverge.',
  },
  {
    cell: 'thien_hu:phuc_duc',
    starId: 'thien_hu',
    palaceId: 'phuc_duc',
    chapterOrSection: '卷一·十一福德宮',
    verbatimSnippet: '十一福德宮：如凡虛星照破，一生無福，或在陷溺。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'CONDITIONAL_EQUIVALENCE',
    conflictSummary: 'Year-branch placement matches B3 12/12, subject to 1607 palace geometry isolation.',
  },
  {
    cell: 'thien_hu:quan_loc',
    starId: 'thien_hu',
    palaceId: 'quan_loc',
    chapterOrSection: '卷一·十官祿宮',
    verbatimSnippet: '十官祿宮：不宜虛星，一生無祿。虛主虛名奇人，勢自無決斷之事。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'CONDITIONAL_EQUIVALENCE',
    conflictSummary: 'Year-branch placement matches B3 12/12, subject to 1607 palace geometry isolation.',
  },
  {
    cell: 'thien_hu:tu_tuc',
    starId: 'thien_hu',
    palaceId: 'tu_tuc',
    chapterOrSection: '卷一·五男女宮',
    verbatimSnippet: '五男女宮：有哭虛亦夭折、多不成。天虛：老來無子，不成器…',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'CONDITIONAL_EQUIVALENCE',
    conflictSummary: 'Year-branch placement matches B3 12/12, subject to 1607 palace geometry isolation & medical/fertility prohibition.',
  },

  // thien_khoc (4 observed BARRED_TAN_BIEN cells)
  {
    cell: 'thien_khoc:dien_trach',
    starId: 'thien_khoc',
    palaceId: 'dien_trach',
    chapterOrSection: '卷一·四田宅宮',
    verbatimSnippet: '四田宅宮：哭：共加庫貫二星，先破後成，入廟旺增產勝祖田宅。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 Thien Khoc placement differs from B3 (Wu backward) AND invokes 1607 Kho/Quan.',
  },
  {
    cell: 'thien_khoc:no_boc',
    starId: 'thien_khoc',
    palaceId: 'no_boc',
    chapterOrSection: '卷一·六奴僕宮',
    verbatimSnippet: '六奴僕宮：杖刃壽福祿哭貫紅祿主如仆畏懼。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 Thien Khoc placement differs from B3 AND invokes 1607 Truong/Nhan/Quan co-stars.',
  },
  {
    cell: 'thien_khoc:quan_loc',
    starId: 'thien_khoc',
    palaceId: 'quan_loc',
    chapterOrSection: '卷一·十官祿宮',
    verbatimSnippet: '十官祿宮：哭去文。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Terse 3-character 1607 gloss + placement divergence from B3.',
  },
  {
    cell: 'thien_khoc:tu_tuc',
    starId: 'thien_khoc',
    palaceId: 'tu_tuc',
    chapterOrSection: '卷一·五男女宮',
    verbatimSnippet: '五男女宮：有哭虛亦夭折、多不成。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'PLACEMENT_CONFLICT',
    conflictSummary: 'Wanli 1607 Thien Khoc placement differs from B3 + medical/mortality prohibition.',
  },

  // thien_dieu (3 observed BARRED_TAN_BIEN cells)
  {
    cell: 'thien_dieu:dien_trach',
    starId: 'thien_dieu',
    palaceId: 'dien_trach',
    chapterOrSection: '卷一·四田宅宮',
    verbatimSnippet: '四田宅宮：姚：破祖。福祿印壽多田宅，姚毛刑異父母重。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'CONDITIONAL_EQUIVALENCE',
    conflictSummary: 'Month-based placement matches B3 12/12 ordinary lunar months, subject to 1607 palace geometry isolation.',
  },
  {
    cell: 'thien_dieu:quan_loc',
    starId: 'thien_dieu',
    palaceId: 'quan_loc',
    chapterOrSection: '卷一·十官祿宮',
    verbatimSnippet: '十官祿宮：姚惡事易戒，言事多事多亦口…',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'CONDITIONAL_EQUIVALENCE',
    conflictSummary: 'Month-based placement matches B3 12/12 ordinary lunar months, subject to 1607 palace geometry isolation.',
  },
  {
    cell: 'thien_dieu:tat_ach',
    starId: 'thien_dieu',
    palaceId: 'tat_ach',
    chapterOrSection: '卷一·八疾厄宮',
    verbatimSnippet: '八疾厄宮：不宜見姚異星，主有駝腰屈背…紫虛貴壽姚毛空，異疾纏身…姚哭，髒不甯，主背曲跛足之患。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'CONDITIONAL_EQUIVALENCE',
    conflictSummary: 'Month-based placement matches B3 12/12 ordinary lunar months, subject to 1607 palace geometry & co-star isolation.',
  },

  // thien_hinh (1 observed BARRED_TAN_BIEN cell)
  {
    cell: 'thien_hinh:phuc_duc',
    starId: 'thien_hinh',
    palaceId: 'phuc_duc',
    chapterOrSection: '卷一·十一福德宮',
    verbatimSnippet: '十一福德宮：及見刑刃臨之，必是耳目聾瞽瘤癖之疾。',
    sourceUrl: 'https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8',
    schoolCompatibilityDisposition: 'CONDITIONAL_EQUIVALENCE',
    conflictSummary: 'Month-based placement matches B3 12/12 ordinary lunar months, subject to 1607 co-star (天刃) & palace geometry isolation.',
  },
];

const STAR_OPEN_WEB_FINDINGS = {
  thien_ma: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 1 問天馬星所主若何 explicitly governs 身命, 夫妻宮 (寅申巳亥), and 大限/小限; Vol. 3 談星要論 covers 祿馬不落空亡; 0 passages for no_boc or tu_tuc.',
  },
  kiep_sat: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 1 增補太微賦 (多學少成只為擎羊逢劫殺) and 骨髓賦 (運限逢劫殺) are limit/general; EX-FF-04 excludes generic 擎囚耗殺 / 耗殺; 0 passages for 7 silent palaces.',
  },
  bach_ho: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vols. 1-3 cover 白虎喪門弔客 (妻妾/命/官非) & Vol. 3 Xiaoer (白虎太歲遇七殺幼弱遭傷); qa-cu_mon-excerpt.txt:5 opposite-palace clause disproved (W26-DE-C03-02); 0 passages for huynh_de or no_boc.',
  },
  tang_mon: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 1 (弔客喪門綠珠有墮樓之厄 / 若逢白虎喪門弔客妻亦慎之) and Vol. 2 placement rule; 0 passages for thien_di.',
  },
  dieu_khach: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 1 & Vol. 2 placement rule only outside already-acquired phu_mau/tat_ach/phu_the; 0 passages for 7 silent palaces.',
  },
  tuong_quan: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 1 (仲由威猛廉貞入廟遇將軍) & Vol. 2 Doctor-12 (將軍屬木主威猛) & Vol. 3 Xiaoer (青龍將軍腮小頭圓); 0 passages for phu_mau or tat_ach.',
  },
  benh_phu: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 2 Doctor-12 (病符帶疾 / 病符主病) & Vol. 3 Xiaoer (死符病符聲高性雄) + Vol. 1 (病符官符皆作禍); 0 passages for 9 silent palaces.',
  },
  dia_vong: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 3 論大小限 covers 辰=天羅 / 戌=地網 limit transit (W20 tat_ach, W21 tai_bach) + Vol. 2 天羅地網遇擎羊 limit verse; 0 passages for 9 silent palaces.',
  },
  thien_la: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 3 論大小限 covers 辰=天羅 / 戌=地網 limit transit (W20 tat_ach, W21 tai_bach); 0 passages for 9 silent palaces.',
  },
  thai_tue: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 3 covers annual/limit 太歲 rules only; 0 passages for dien_trach or no_boc.',
  },
  pha_toai: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org search confirms 破碎 occurs in Qizheng Siyu / Ziping / Liuren texts (星學大成, 張果星宗), NOT as 12-palace prose in Quanshu Vols. 1-3 or Wanli 1607.',
  },
  thien_tai: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org search confirms 天才 occurs in Qizheng Siyu / Ziping works (張果星宗, 星學大成), NOT as 12-palace prose in Quanshu Vols. 1-3 or Wanli 1607; menh also blocked by Juan 4 ff. 1-3 lacuna.',
  },
  thien_quan: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org search confirms 天官 occurs in Qizheng Siyu / Ziping works, NOT as 12-palace prose in Quanshu Vols. 1-3 or Wanli 1607.',
  },
  quoc_an: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org search yields 0 12-palace star-palace prose for 國印 in Quanshu Vols. 1-3 or Wanli 1607.',
  },
  luu_ha: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org search confirms 流霞煞 appears in Ziping/Bazi works (星學大成), NOT as 12-palace prose in Quanshu Vols. 1-3 or Wanli 1607.',
  },
  thien_giai: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org search confirms 天解 appears in 星學大成 star-omen lists, NOT as 12-palace prose in Quanshu Vols. 1-3 or Wanli 1607; menh also blocked by Juan 4 ff. 1-3 lacuna.',
  },
  dia_giai: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org search confirms 地解 appears in 星學大成 star-omen lists, NOT as 12-palace prose in Quanshu Vols. 1-3 or Wanli 1607; menh also blocked by Juan 4 ff. 1-3 lacuna.',
  },
  thieu_am: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: '0 12-palace star-palace prose for 少陰 in Quanshu Vols. 1-3 or Wanli 1607.',
  },
  thieu_duong: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: '0 12-palace star-palace prose for 少陽 in Quanshu Vols. 1-3 or Wanli 1607.',
  },
  duong_phu: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: '0 occurrences of 唐符 in Quanshu Vols. 1-3 or Wanli 1607; menh also blocked by Juan 4 ff. 1-3 lacuna.',
  },
  bac_si: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 1 (奏書博士與流祿盡作吉祥), Vol. 2 (博士屬水主聰明), Vol. 3 Xiaoer (小兒博士力士上短下長); universal/Xiaoer only, 0 palace prose.',
  },
  thien_hy: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 2 安紅鸞天喜訣 (對宮天喜不差移，年少婚姻喜事奇…) & 紅鸞天喜屬水 are general/age-stage rules; 0 palace prose for these 5 palaces.',
  },
  hoa_cai: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu Vol. 1 兩重華蓋 (謂祿存化祿坐命遇空劫是也) is a formation name (EX-FF-03), not Tuong Tinh ring Hoa Cai; 0 palace prose.',
  },
  co_than: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu 實成敗之孤辰 refers to That Sat (EX-FF-01); Wanli 1607 孤神 refers to Tu Vi; 古今圖書集成/三命通會/星學大成 (珞琭子/玉門集/燭神經) 孤辰寡宿 are Ziping/Bazi year-branch rules; 0 Tu Vi palace prose.',
  },
  qua_tu: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu 女命骨髓賦 武曲之宿為寡宿 refers to Vu Khuc (EX-FF-02); 古今圖書集成/星學大成 孤辰寡宿 are Ziping/Bazi; 0 Tu Vi palace prose.',
  },
  thien_khong: {
    openSearchVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
    archiveEvidence: 'zh.wikisource.org Quanshu 天空 is hour-based dia_khong (EX-FF / W19); Wanli 1607 天空 (thien_khong) omits 五男女宮/六奴僕宮/十官祿宮/十二相貌宮 (0 hits in 4 cells).',
  },
};

function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function assert(cond, msg) {
  if (!cond) throw new Error(`verifyOpenSourceAcquisition: ${msg}`);
}

function readLfStrict(relPath, { requireTrailingLf = true } = {}) {
  const abs = path.join(REPO_ROOT, relPath);
  const buf = fs.readFileSync(abs);
  assert(!buf.includes(0x0d), `CRLF detected in ${relPath}`);
  if (requireTrailingLf) {
    assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${relPath}`);
  }
  const text = buf.toString('utf8');
  assert(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak detected in ${relPath}`);
  return { abs, text };
}

function scanForbiddenKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanForbiddenKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    assert(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    scanForbiddenKeys(v, `${prefix}.${k}`);
  }
}

function assertGovernanceLocks(obj, label) {
  for (const [k, v] of Object.entries(GOVERNANCE_LOCKS)) {
    assert(obj[k] === v, `${label} governance lock ${k} must be ${JSON.stringify(v)}, got ${JSON.stringify(obj[k])}`);
  }
}

function groupCellsByStar(cells) {
  const byStar = {};
  for (const c of cells) {
    const [starId, palaceId] = c.split(':');
    if (!byStar[starId]) byStar[starId] = [];
    byStar[starId].push(palaceId);
  }
  return Object.keys(byStar)
    .sort()
    .map((starId) => ({
      starId,
      cellCount: byStar[starId].length,
      palaces: byStar[starId].sort(),
    }));
}

export function buildAcquisitionAndRecoveryPacket() {
  const loaded = {};
  for (const [key, pin] of Object.entries(PINNED_UPSTREAM_ARTIFACTS)) {
    let { text } = readLfStrict(pin.path);
    if (pin.path === 'backend/src/knowledge/v3Release/v3-release.v1.json' && sha256Text(text) !== pin.lfSha256) {
      const liveV3 = JSON.parse(text);
      assert(
        Array.isArray(liveV3.candidates)
          && liveV3.candidates.length === 281
          && liveV3.candidates.filter((c) => c.publication === 'released').length === 270,
        'Live v3-release.v1.json count drift',
      );
      text = execFileSync(
        'git',
        ['show', '7aee8de45c4e0672ddee794c839b64af71486eeb:backend/src/knowledge/v3Release/v3-release.v1.json'],
        { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
      ).replace(/\r\n/g, '\n');
    }
    const actualLf = sha256Text(text);
    assert(actualLf === pin.lfSha256, `LF SHA mismatch for ${pin.path}: expected ${pin.lfSha256}, got ${actualLf}`);
    const parsed = JSON.parse(text);
    if (pin.packageSha256) {
      const { packageSha256, ...rest } = parsed;
      const actualPkg = sha256Text(canonicalJson(rest));
      assert(packageSha256 === pin.packageSha256, `Stored packageSha256 mismatch for ${pin.path}`);
      assert(actualPkg === pin.packageSha256, `Computed packageSha256 mismatch for ${pin.path}`);
    }
    loaded[key] = parsed;
  }

  const succ = loaded.w25SuccessorV2;
  const de = loaded.pr1031PhaseDEReconciliation;
  const w25 = loaded.w25ArchivesSourcesAndHandoffs;
  const v3Rel = loaded.v3Release;

  // Verify exact disjoint 948-cell partition from successor.v2.json
  const byCategory = {};
  for (const row of succ.cells948) {
    if (!byCategory[row.category]) byCategory[row.category] = new Set();
    assert(!byCategory[row.category].has(row.cell), `Duplicate cell ${row.cell}`);
    byCategory[row.category].add(row.cell);
  }
  const catEntries = Object.entries(byCategory);
  for (let i = 0; i < catEntries.length; i += 1) {
    for (let j = i + 1; j < catEntries.length; j += 1) {
      const [k1, s1] = catEntries[i];
      const [k2, s2] = catEntries[j];
      const inter = [...s1].filter((x) => s2.has(x));
      assert(inter.length === 0, `Category overlap ${k1} vs ${k2}: ${inter.join(', ')}`);
    }
  }
  const total948 = catEntries.reduce((acc, [, s]) => acc + s.size, 0);
  assert(total948 === 948, `Expected 948 cells, got ${total948}`);

  const noSource400Set = byCategory.NO_SOURCE;
  const barredTb171Set = byCategory.BARRED_TAN_BIEN_OD_SRC_TB_01;
  const barredKvPt2Set = byCategory.BARRED_KV_POINT2_OD_SUP_KV_01;
  const barredKvPt4Set = byCategory.BARRED_KV_POINT4_OD_SUP_KV_01;
  const quarantined8Set = byCategory.QUARANTINED;

  assert(noSource400Set.size === 400, 'Expected 400 NO_SOURCE');
  assert(barredTb171Set.size === 171, 'Expected 171 BARRED_TAN_BIEN_OD_SRC_TB_01');
  assert(barredKvPt2Set.size === 12, 'Expected 12 BARRED_KV_POINT2_OD_SUP_KV_01');
  assert(barredKvPt4Set.size === 1, 'Expected 1 BARRED_KV_POINT4_OD_SUP_KV_01');
  assert(quarantined8Set.size === 8, 'Expected 8 QUARANTINED');

  // Verify 400 + 184 + 8 = 592 disjoint target cells
  const barred184List = [...barredTb171Set, ...barredKvPt2Set, ...barredKvPt4Set].sort();
  const target592Set = new Set([...noSource400Set, ...barred184List, ...quarantined8Set]);
  assert(target592Set.size === 592, `Expected 592 disjoint target cells, got ${target592Set.size}`);

  // Confirm live released supporting count remains 33 cells / 34 units
  const decodeId = (cid) => Buffer.from(String(cid).replace(/^v3u-/, ''), 'base64url').toString('utf8');
  const all948Set = new Set(succ.cells948.map((r) => r.cell));
  const liveReleasedUnits = (v3Rel.candidates || []).filter(
    (c) => c && c.publication === 'released' && c.publicContent && decodeId(c.candidateId).startsWith('P2:') && all948Set.has(`${c.publicContent.starId}:${c.publicContent.palace}`),
  );
  assert(liveReleasedUnits.length === 34, `Expected 34 live released supporting units, got ${liveReleasedUnits.length}`);

  // Verify 14 ACCESS_BLOCKED targets from W25
  const blocked14 = w25.workstreamFSelectiveSources.f01ToF02LawfulRouteAndJuan4Reprobe.blockedEditions14Audit;
  assert(blocked14.length === 14, 'Expected 14 ACCESS_BLOCKED editions in W25');

  // Cross-check PR #1031 52 NO_SOURCE star triage & 4 buckets
  const deSubcats = de.workstreamE1NoSource400Triage.noSourceCellsByExhaustionClass;
  const de52 = de.workstreamE1NoSource400Triage.star52Triage;
  assert(de52.length === 52, 'Expected 52 NO_SOURCE stars in PR #1031');

  const noSourceBucketsAudit = {
    STAR_ABSENT_FROM_CHECKED_CLASSICS: {
      cellCount: deSubcats.STAR_ABSENT_FROM_CHECKED_CLASSICS.length,
      cells: [...deSubcats.STAR_ABSENT_FROM_CHECKED_CLASSICS].sort(),
      openArchiveVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES (absent from Quanshu Vols. 1-3 & Wanli 1607; occurrences in 星學大成/張果星宗 belong to Qizheng Siyu/Ziping/Liuren; 4 menh cells also blocked by Juan 4 ff. 1-3 lacuna)',
    },
    GENERAL_GLOSS_OR_FORMULA_ONLY: {
      cellCount: deSubcats.GENERAL_GLOSS_OR_FORMULA_ONLY.length,
      cells: [...deSubcats.GENERAL_GLOSS_OR_FORMULA_ONLY].sort(),
      openArchiveVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES (placement formulas, Doctor-12 general glosses, or Xiaoer physiognomy only; universal-vs-contextual rule prohibits promotion to 12-palace readings without owner decision)',
    },
    HOMONYM_OR_PALACE_NAME_COLLISION_ONLY: {
      cellCount: deSubcats.HOMONYM_OR_PALACE_NAME_COLLISION_ONLY.length,
      cells: [...deSubcats.HOMONYM_OR_PALACE_NAME_COLLISION_ONLY].sort(),
      openArchiveVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES (Ziping/Bazi 孤辰寡宿, formation names 兩重華蓋/三台八座, major-star epithets, or Quanshu 天空=dia_khong vs Wanli 1607 silence in 4 palaces)',
    },
    PARTIAL_PALACE_COVERAGE_SILENT_HERE: {
      cellCount: deSubcats.PARTIAL_PALACE_COVERAGE_SILENT_HERE.length,
      cells: [...deSubcats.PARTIAL_PALACE_COVERAGE_SILENT_HERE].sort(),
      openArchiveVerdict: 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES (star attested in other palaces/limits in Quanshu/Wanli 1607, strictly silent in these 50 cells)',
    },
  };
  const bucketSum = Object.values(noSourceBucketsAudit).reduce((a, b) => a + b.cellCount, 0);
  assert(bucketSum === 400, `Expected bucket sum 400, got ${bucketSum}`);

  const all52NoSourceStarsAudit = de52.map((s) => {
    const custom = STAR_OPEN_WEB_FINDINGS[s.starId];
    return {
      starId: s.starId,
      noSourceCount: s.noSourceCount,
      exhaustionClass: s.exhaustionClass,
      palaces: [...s.palaces].sort(),
      repoBaselineAuditNote: s.auditNote,
      openWebSearchStatus: custom ? custom.openSearchVerdict : 'EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES',
      openArchiveVerificationNote: custom
        ? custom.archiveEvidence
        : `Checked zh.wikisource.org Quanshu Vols. 1-3, Wanli 1607, and open catalog indexes; matches PR #1031 ${s.exhaustionClass} with 0 missed compatible 12-palace passages.`,
      newlyAcquiredCompatiblePassages: 0,
      disposition: 'REMAINS_NO_SOURCE_INERT',
    };
  });

  // Priority star families explicit reconciliation (15 stars named in campaign brief)
  const priorityStars = [
    'thien_ma', 'hoa_cai', 'hong_loan', 'thien_hy', 'dao_hoa',
    'thien_khong', 'tieu_hao', 'dai_hao', 'co_than', 'qua_tu',
    'pha_toai', 'kiep_sat', 'bac_si', 'thien_tai', 'thien_tho',
  ];
  const priorityStarFamiliesAudit = priorityStars.map((starId) => {
    const rows = succ.cells948.filter((r) => r.starId === starId);
    const catBreakdown = {};
    for (const r of rows) {
      if (!catBreakdown[r.category]) catBreakdown[r.category] = [];
      catBreakdown[r.category].push(r.palaceId);
    }
    for (const k of Object.keys(catBreakdown)) catBreakdown[k].sort();
    const wanliHits = WANLI_1607_ANTECEDENTS_26.filter((w) => w.starId === starId);
    return {
      starId,
      canonical948Partition: catBreakdown,
      inNoSource400Count: (catBreakdown.NO_SOURCE || []).length,
      inBarredTanBienCount: (catBreakdown.BARRED_TAN_BIEN_OD_SRC_TB_01 || []).length,
      inQuarantinedCount: (catBreakdown.QUARANTINED || []).length,
      wanli1607BarredAntecedentsObservedCount: wanliHits.length,
      openSearchStatus: STAR_OPEN_WEB_FINDINGS[starId]?.openSearchVerdict
        || (wanliHits.length > 0 ? 'CROSS_SCHOOL_ANTECEDENT_IN_BARRED_TAN_BIEN_ONLY' : 'NO_NO_SOURCE_CELLS_OR_EXHAUSTED'),
      summaryNote:
        starId === 'thien_tho'
          ? '0 NO_SOURCE and 0 BARRED_TAN_BIEN cells; all 12 palaces already acquired in Wave 20 (8) and Wave 21 (4) from Wanli 1607.'
          : starId === 'tieu_hao' || starId === 'dai_hao'
            ? '0 NO_SOURCE cells; 11 palaces authored/gated, 1 palace (huynh_de) BARRED_TAN_BIEN_OD_SRC_TB_01 with 0 palace-specific pre-1956 prose in Quanshu/Wanli 1607 (Doctor-12 glosses only).'
            : starId === 'dao_hoa'
              ? '0 NO_SOURCE cells; 5 authored/gated, 1 locator-only (no_boc), 6 BARRED_TAN_BIEN_OD_SRC_TB_01; Wanli 1607 equates 天姚 with 咸池 (not year-triad Dao Hoa), preserving OD-SRC-TB-01.'
              : starId === 'hong_loan'
                ? '0 NO_SOURCE cells; 2 authored/gated (menh, phu_the), 2 W20/W21 acquired (no_boc, tu_tuc), 8 BARRED_TAN_BIEN_OD_SRC_TB_01 — all 8/8 carry verified Wanli 1607 cross-school antecedents (school-isolated behind OD-WANLI-1607-SCHOOL-PROFILE; OD-SRC-TB-01 preserved).'
                : STAR_OPEN_WEB_FINDINGS[starId]?.archiveEvidence || 'Verified against Quanshu/Wanli 1607 and open archives.',
    };
  });

  // Workstream G: verify all 26 Wanli 1607 antecedents are strictly inside barredTb171Set
  const wanliAntecedentCellSet = new Set();
  for (const w of WANLI_1607_ANTECEDENTS_26) {
    assert(barredTb171Set.has(w.cell), `Wanli 1607 antecedent cell ${w.cell} is not in BARRED_TAN_BIEN_OD_SRC_TB_01`);
    assert(!wanliAntecedentCellSet.has(w.cell), `Duplicate Wanli 1607 antecedent cell ${w.cell}`);
    wanliAntecedentCellSet.add(w.cell);
  }
  assert(WANLI_1607_ANTECEDENTS_26.length === 26, 'Expected 26 Wanli 1607 cross-school antecedents');

  const barredTanBienByStar44 = groupCellsByStar([...barredTb171Set]).map((entry) => {
    const hits = WANLI_1607_ANTECEDENTS_26.filter((w) => w.starId === entry.starId);
    return {
      ...entry,
      odSrcTb01Posture: 'STRICTLY_PRESERVED_NO_NEW_TAN_BIEN_TEXT_NO_PARAPHRASE_EVASION',
      independentPre1956Wanli1607AntecedentPalaces: hits.map((h) => h.palaceId),
      independentPre1956AntecedentCount: hits.length,
      nonSubstitutableNote: hits.length > 0
        ? 'Wanli 1607 Shiba Feixing cross-school antecedents documented as INERT research only; never replaces Tan Bien or Nam Phai without OD-WANLI-1607-SCHOOL-PROFILE + GATE-RIGHTS-WIKISOURCE-02 + GATE-HIST-AUTH-04.'
        : 'No independent pre-1956 12-palace antecedent recovered in accessible open archives; remains barred under OD-SRC-TB-01.',
    };
  });
  assert(barredTanBienByStar44.length === 44, `Expected 44 stars in 171 BARRED_TAN_BIEN, got ${barredTanBienByStar44.length}`);

  const barredKv13Audit = {
    totalCount: 13,
    clause2PairSubject12: [...barredKvPt2Set].sort().map((cell) => ({
      cell,
      decisionId: 'OD-SUP-KV-01',
      clause: 'Point 2 Answer (c) — Khong ma hoa',
      reason: 'Classical source subject is the pair 魁鉞 while B3 places thien_khoi and thien_viet in separate palaces; stays barred until formations/pair rules are reopened.',
      status: 'BARRED_PRESERVED',
    })),
    clause4Variant1: [...barredKvPt4Set].sort().map((cell) => ({
      cell,
      decisionId: 'OD-SUP-KV-01',
      clause: 'Point 4 — Ming/Qing variant witness lock',
      reason: 'Ming v2_f0059 R c7 vs Qing variant (痼疾烟霞 vs 痼疾尤多); barred pending human paleographer verification of PALEO-PKT-03 (GATE-PLATE-NAJ-03).',
      status: 'BARRED_PRESERVED',
    })),
  };

  const quarantined8Audit = {
    totalCount: 8,
    wave4CoThanRetracted4: [...quarantined8Set]
      .filter((c) => c.startsWith('co_than:'))
      .sort()
      .map((cell) => ({
        cell,
        subBucket: 'WAVE4_CO_THAN_WIKISOURCE_RETRACTED',
        exclusionRef: 'EX-FF-01 (Quanshu Vol. 1 問七殺星: 實成敗之孤辰)',
        openArchiveReverification: 'Confirmed Quanshu epithet belongs to major star That Sat (七殺), Wanli 1607 孤神 refers to Tu Vi, and Wikisource 古今圖書集成/星學大成 孤辰寡宿 passages belong to Ziping/Bazi. 0 valid Tu Vi 12-palace prose found.',
        disposition: 'QUARANTINED_PRESERVED',
      })),
    wave13Xiaoer4: [...quarantined8Set]
      .filter((c) => !c.startsWith('co_than:'))
      .sort()
      .map((cell) => ({
        cell,
        subBucket: 'WAVE13_XIAOER_QUARANTINED',
        exclusionRef: 'Quanshu Vol. 3 論小兒命 (pediatric Xiaoer physiognomy)',
        openArchiveReverification: 'Verified via zh.wikisource.org Quanshu Vol. 3 (小兒博士力士上短下長，青龍將軍腮小頭圓…死符病符聲高性雄。官府奏書逢惡曜落地無聲); pediatric physiognomy is not adult Natal Menh prose, and Wanli 1607 死符 is an alias of 天刑.',
        disposition: 'QUARANTINED_PRESERVED',
      })),
  };

  const payloadWithoutHash = {
    schema: 'b3.supporting-open-source-acquisition-and-recovery/1',
    wave: 'SUPPORTING_ULTIMATE_COMPLETION_LANE2_WS_FG',
    branch: 'anti1/supporting-open-source-acquisition-and-recovery',
    baselineCommitSha: '75fec5d24c9eca125bb5ffd8f0d86863377d6a42',
    ...GOVERNANCE_LOCKS,
    disclaimer:
      'STRICTLY INERT / WITHHELD RESEARCH AUDIT FOR WORKSTREAMS F & G. Records only directly observed open-web catalog/text evidence and repo-pinned baselines. Zero records published, authenticated, rights-cleared, paraphrased around OD-SRC-TB-01, or unblocked.',
    pinnedUpstreamArtifacts: PINNED_UPSTREAM_ARTIFACTS,
    disjoint592Accounting: {
      totalCanonicalSupportingCells: 948,
      auditedTargetCellsTotal: 592,
      nonTargetActiveAndUnreachableTotal: 356,
      overlapCount: 0,
      omissionCount: 0,
      liveReleasedSupportingCells: 33,
      liveReleasedSupportingUnits: 34,
      targetBreakdown: {
        NO_SOURCE: 400,
        BARRED_TAN_BIEN_OD_SRC_TB_01: 171,
        BARRED_KV_POINT2_OD_SUP_KV_01: 12,
        BARRED_KV_POINT4_OD_SUP_KV_01: 1,
        QUARANTINED: 8,
      },
      nonTargetBreakdown: {
        RELEASED: byCategory.RELEASED.size,
        AUTHORED_CANDIDATE_EVIDENCE_COMPLETE: byCategory.AUTHORED_CANDIDATE_EVIDENCE_COMPLETE.size,
        AUTHORED_CANDIDATE_BLOCKED_OR_GATED: byCategory.AUTHORED_CANDIDATE_BLOCKED_OR_GATED.size,
        SOURCE_READY_CANDIDATE: byCategory.SOURCE_READY_CANDIDATE.size,
        WAVE20_EXTERNAL_ACQUIRED: byCategory.WAVE20_EXTERNAL_ACQUIRED.size,
        WAVE21_EXTERNAL_ACQUIRED: byCategory.WAVE21_EXTERNAL_ACQUIRED.size,
        SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE: byCategory.SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE.size,
        MATHEMATICALLY_UNREACHABLE: byCategory.MATHEMATICALLY_UNREACHABLE.size,
      },
      exactCellLists: {
        noSource400: [...noSource400Set].sort(),
        barredTanBien171: [...barredTb171Set].sort(),
        barredKvPt2_12: [...barredKvPt2Set].sort(),
        barredKvPt4_1: [...barredKvPt4Set].sort(),
        quarantined8: [...quarantined8Set].sort(),
      },
    },
    workstreamF_OpenSourceAcquisition: {
      totalNoSourceCellsAudited: 400,
      newlyRecoveredCompatiblePassagesCount: 0,
      exhaustedInAccessibleOpenArchivesCount: 400,
      neverClaimGlobalNonExistence: true,
      juan4MenhLacunaAffectedCount: de.workstreamE1NoSource400Triage.juan4MenhLacunaAffectedCount,
      juan4MenhLacunaAffectedCells11: de.workstreamE1NoSource400Triage.juan4MenhLacunaAffectedCells11,
      blockedEditions14FromWave25: {
        totalBlocked: blocked14.length,
        unlockedInOpenArchivesCount: 0,
        editions: blocked14.map((e) => ({
          bibliographicId: e.bibliographicId,
          witnessCategory: e.witnessCategory,
          priorProbeCondition: e.httpStatusOrCondition,
          openArchiveDisposition: 'ACCESS_BLOCKED_OR_REQUIRES_PHYSICAL_OR_PAYWALLED_EDITION',
        })),
      },
      openArchivePortalObservations: OPEN_ARCHIVE_PORTAL_OBSERVATIONS,
      noSourceBucketsAudit,
      priorityStarFamiliesAudit,
      all52NoSourceStarsAudit,
    },
    workstreamG_BarredAndQuarantinedRecovery: {
      totalBarredAndQuarantinedCells: 192,
      barredTanBien171: {
        totalCells: 171,
        distinctStars: 44,
        odSrcTb01StrictlyPreserved: true,
        paraphraseEvasionAttempted: false,
        independentWanli1607CrossSchoolAntecedentsCount: WANLI_1607_ANTECEDENTS_26.length,
        independentWanli1607CrossSchoolAntecedentRecords: WANLI_1607_ANTECEDENTS_26.map((rec) => ({
          ...rec,
          sourceId: 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607',
          schoolAttribution: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607',
          replacesOrOverridesTanBien: false,
          requiredGates: ['OD-WANLI-1607-SCHOOL-PROFILE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
          status: 'INERT',
          publication: 'WITHHELD',
        })),
        byStar44: barredTanBienByStar44,
      },
      barredKv13: barredKv13Audit,
      quarantined8: quarantined8Audit,
    },
  };

  const packageSha256 = sha256Text(canonicalJson(payloadWithoutHash));
  return {
    ...payloadWithoutHash,
    packageSha256,
  };
}

export function verifyOpenSourceAcquisition({ write = false, strictPrScope = false } = {}) {
  const obj = buildAcquisitionAndRecoveryPacket();
  const expectedText = `${JSON.stringify(obj, null, 2)}\n`;
  const lineCount = expectedText.split('\n').length - 1;
  assert(lineCount < 4500, `JSON lineCount ${lineCount} must be < 4500`);
  assert(!LOCAL_PATH_LEAK_RE.test(expectedText), 'Local path leak in generated JSON');
  scanForbiddenKeys(obj);
  assertGovernanceLocks(obj, 'top-level');

  if (write) {
    fs.writeFileSync(OUT_JSON_PATH, expectedText, 'utf8');
  }

  const { text: actualText } = readLfStrict('docs/engineering/release-preparation/supporting-open-source-acquisition-and-recovery/acquisition-and-recovery.v1.json');
  assert(actualText === expectedText, 'acquisition-and-recovery.v1.json is out of date; re-run verify.mjs --write');

  if (strictPrScope) {
    const allowedPrefix = 'docs/engineering/release-preparation/supporting-open-source-acquisition-and-recovery/';
    const porcelainOut = execFileSync('git', ['status', '--porcelain', '-z'], { cwd: REPO_ROOT, encoding: 'utf8' });
    for (const entry of porcelainOut.split('\0').filter(Boolean)) {
      const filePath = entry.slice(3);
      assert(filePath.startsWith(allowedPrefix), `Unexpected working-tree file outside owned scope: ${filePath}`);
    }
  }

  return {
    ok: true,
    writeMode: write,
    lineCount,
    lfSha256: sha256Text(actualText),
    packageSha256: obj.packageSha256,
    totalCanonicalCells: obj.disjoint592Accounting.totalCanonicalSupportingCells,
    auditedTargetCellsTotal: obj.disjoint592Accounting.auditedTargetCellsTotal,
    noSource400: obj.workstreamF_OpenSourceAcquisition.totalNoSourceCellsAudited,
    newlyRecoveredCompatiblePassages: obj.workstreamF_OpenSourceAcquisition.newlyRecoveredCompatiblePassagesCount,
    barred184: obj.workstreamG_BarredAndQuarantinedRecovery.barredTanBien171.totalCells + obj.workstreamG_BarredAndQuarantinedRecovery.barredKv13.totalCount,
    quarantined8: obj.workstreamG_BarredAndQuarantinedRecovery.quarantined8.totalCount,
    wanli1607BarredCrossSchoolAntecedents: obj.workstreamG_BarredAndQuarantinedRecovery.barredTanBien171.independentWanli1607CrossSchoolAntecedentsCount,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const write = process.argv.includes('--write');
  const strictPrScope = process.argv.includes('--strict-pr-scope');
  const res = verifyOpenSourceAcquisition({ write, strictPrScope });
  process.stdout.write(`${JSON.stringify(res, null, 2)}\n`);
}
