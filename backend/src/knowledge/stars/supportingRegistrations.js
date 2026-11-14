// Explicit additive registration; historical 12-record source packet stays frozen.
export const SUPPORTING_ADDITION_IDS = Object.freeze(['quoc_an', 'thien_thuong', 'thien_su', 'thien_tru', 'thien_tho', 'dai_hao', 'duong_phu', 'hoa_cai', 'thieu_duong', 'tue_pha', 'dieu_khach', 'thien_hinh', 'thien_dieu', 'thien_hy', 'bac_si', 'luc_si', 'thanh_long', 'tau_thu', 'phi_liem', 'hi_than', 'phuc_binh', 'benh_phu', 'thien_y', 'kiep_sat', 'van_tinh', 'thien_tai', 'giai_than', 'thai_tue', 'quan_phu_f9', 'thieu_am', 'tuong_quan', 'dau_quan', 'pha_toai', 'thien_quan', 'phuong_cac', 'long_tri', 'thien_phuc', 'thien_khong', 'dao_hoa', 'luu_ha', 'thien_khoi', 'thien_viet', 'tieu_hao', 'tang_mon', 'bach_ho', 'thien_khoc', 'thien_hu', 'tam_thai', 'bat_toa', 'an_quang', 'thien_quy', 'hong_loan', 'thai_phu', 'phong_cao', 'thien_giai', 'dia_giai', 'thien_duc', 'nguyet_duc', 'co_than', 'qua_tu', 'thien_la', 'dia_vong', 'tu_phu', 'truc_phu', 'long_duc', 'phuc_duc', 'quan_phu_1ee7']);
export const SUPPORTING_ADDITION_PATH = 'docs/engineering/release-preparation/supporting-blessing-1/registration.json';
export const SUPPORTING_ADDITION_SHA256 = '65f224199bb3bac5702e06c5472863f6d7f61463408e2913c0f1cba9125a10a0';
export const SUPPORTING_ADDITION_SOURCE = 'docs/engineering/release-preparation/supporting-blessing-1/evidence/t1-quoc-an.txt';

// Explicit, digest-pinned C2 cohort; no dynamic research discovery.
export const SUPPORTING_C2_PATH = 'docs/knowledge/research/supporting-stars-c2/ADDITIONS-1.json';
export const SUPPORTING_C2_SHA256 = '7dab6fe99365f6d2844c345156e43e89133412215ec32d41419b7db2960441f6';
export const SUPPORTING_C2_SOURCE_IDS = Object.freeze(["C2-M-SHANG-ADVERSE", "C2-NAMES-vi-VN", "C2-NAMES-zh-TW", "C2-Q-SHANG-ADVERSE", "C2-Q-SHANG-SHI", "C2-Q-SPELLING", "C2-T1-PALACE"]);
const PRIOR_SUPPORTING_ADDITION_FILES = Object.freeze([SUPPORTING_ADDITION_PATH, SUPPORTING_ADDITION_SOURCE, SUPPORTING_C2_PATH,
    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt',
    'docs/knowledge/research/supporting-stars-c2/evidence/names-vi-VN.txt',
    'docs/knowledge/research/supporting-stars-c2/evidence/names-zh-TW.txt',
    'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
    'docs/knowledge/research/supporting-stars-c2/evidence/qing-shang-shi.txt',
    'docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt',
    'docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-palace.txt'
]);

// Agent 1: serialize after C2. Reuse exact #379 file, never overwrite its candidates.
export const SUPPORTING_TRU_THO_PATH = 'docs/engineering/release-preparation/supporting-tru-tho-1/candidates.authored.json';
export const SUPPORTING_TRU_THO_SHA256 = '449d645f66463599a9ee707de1f416032c5f1871d7c8f131def59b33eba8647a';
export const SUPPORTING_TRU_THO_SOURCES = Object.freeze({
    THIEN_TRU:'docs/engineering/release-preparation/supporting-tru-tho-1/evidence/thien_tru.txt',
    THIEN_THO:'docs/engineering/release-preparation/supporting-tru-tho-1/evidence/thien_tho.txt'
});
const THROUGH_TRU_THO_FILES = Object.freeze([...PRIOR_SUPPORTING_ADDITION_FILES,
    SUPPORTING_TRU_THO_PATH,...Object.values(SUPPORTING_TRU_THO_SOURCES)]);

// Only the source-ready natal Đại Hao record is registered from this proposal.
export const SUPPORTING_DAI_HAO_PATH = 'docs/engineering/release-preparation/supporting-hao-tang-bach-1/candidates.authored.json';
export const SUPPORTING_DAI_HAO_SHA256 = 'd5418d10a0c1aec880e535c09fab170c415f3d84e2bb1228db35e2ddc78116fb';
export const SUPPORTING_DAI_HAO_SOURCES = Object.freeze({
    'Q-HAO':'docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt',
    'T1-BAC':'docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-bac.txt'
});
const THROUGH_DAI_HAO_FILES = Object.freeze([...new Set([...THROUGH_TRU_THO_FILES, SUPPORTING_DAI_HAO_PATH, ...Object.values(SUPPORTING_DAI_HAO_SOURCES)])]);

// Cohort C: explicit two-record source-ready registry; eight shared-source siblings stay out.
export const SUPPORTING_COHORT_C = Object.freeze({
    path:'docs/engineering/release-preparation/supporting-cohort-c-1/candidates.authored.json',
    sha256:'12173a4bf0be1a1550187b36551a9038ec9155cf06f98b817357ce5b90ef7ad3',
    ids:Object.freeze(['duong_phu','hoa_cai']),
    prefix:'proposal.supporting-cohort-c.',
    sources:Object.freeze({"C_DUONG": "docs/engineering/release-preparation/supporting-cohort-c-1/evidence/duong-phu.txt", "C_HOA": "docs/engineering/release-preparation/supporting-cohort-c-1/evidence/hoa-cai-core.txt", "C_PLACE_DUONG": "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-an-giai.txt", "C_PLACE_HOA": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-hoa-cai.txt"})
});
// Cohort D: bounded individually attributable clauses; other seven identities are not registered here.
export const SUPPORTING_COHORT_D = Object.freeze({
    path:'docs/engineering/release-preparation/supporting-cohort-d-1/candidates.authored.json',
    sha256:'3b371e3bf3129d02090b6f56f670ae242824973d09ebecd85db65acde8fdef83',
    ids:Object.freeze(['thieu_duong','tue_pha','dieu_khach']),
    sources:Object.freeze({"D_TUE_PHA": "docs/engineering/release-preparation/supporting-cohort-d-1/evidence/tue-pha.txt", "D_DIEU_KHACH": "docs/engineering/release-preparation/supporting-cohort-d-1/evidence/dieu-khach.txt", "D_NATAL_RING": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-tue.txt", "D_THIEU_DUONG": "docs/engineering/release-preparation/supporting-cohort-d-1/evidence/thieu-duong-clause.txt"})
});
export const SUPPORTING_FIVE_CORE = Object.freeze({
    path:'docs/engineering/release-preparation/supporting-five-canonical/candidates.authored.json',
    sha256:"4c24af64d977572c7d931a7e4ac638a9694872b041e7a577fad0b46a60c0cbf8",
    ids:Object.freeze(["thien_hinh", "thien_dieu", "thien_hy"]),
    recordPrefix:'proposal.supporting-five-canonical.',
    sources:Object.freeze({"MONTH-HINH-YAO": "docs/knowledge/research/fortune/modern-minor/review-context.txt", "T1-MONTH": "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-p12.txt", "Q-HINH": "docs/engineering/release-preparation/supporting-five-foundation/evidence/qing-hinh.txt", "Q-YAO": "docs/engineering/release-preparation/supporting-five-foundation/evidence/qing-dieu.txt", "modern-vi-names.txt": "docs/engineering/release-preparation/supporting-five-foundation/evidence/modern-vi-names.txt", "modern-zh-names.txt": "docs/engineering/release-preparation/supporting-five-foundation/evidence/modern-zh-names.txt", "t1-hy-joy.txt": "docs/engineering/release-preparation/supporting-five-foundation/evidence/t1-hy-joy.txt", "T1-OBS": "docs/engineering/release-preparation/supporting-five-knowledge/evidence/t1-observations.txt"})
});
export const SUPPORTING_LOC_RING_1 = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-loc-ring-1/candidates.authored.json",
  "sha256": "62959027364de9373e191f57a894d3fad5992a70e16fbcf79babd778f806f4fc",
  "ids": [
    "bac_si",
    "luc_si",
    "thanh_long",
    "tau_thu"
  ],
  "recordPrefix": "proposal.supporting-loc-ring.",
  "sources": {
    "Q-bac_si": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "Q-luc_si": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "Q-thanh_long": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "Q-tau_thu": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "LR1-BAC": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-bac.txt",
    "LR1-BAC-ANCHOR": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-bac-anchor.txt",
    "MING-AI-THANH-LONG": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt"
  }
});
export const SUPPORTING_LOC_RING_2 = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-loc-ring-2/candidates.authored.json",
  "sha256": "358e702eb7f483db4109cbe8bc3a2611a93f1b9d1bbdd90c2a9e78c48f1c992d",
  "ids": [
    "tuong_quan",
    "phi_liem",
    "hi_than",
    "phuc_binh"
  ],
  "recordPrefix": "proposal.supporting-loc-ring-2.",
  "sources": {
    "Q-tuong_quan": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "Q-phi_liem": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "Q-hi_than": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "Q-phuc_binh": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "LR2-BAC": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-bac.txt",
    "M-ZH": "docs/knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/locales/zh-TW/star.ts",
    "M-VI": "docs/knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/locales/vi-VN/star.ts",
    "M-ALIASES": "docs/knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/starAliases.ts",
    "M-TIANXI": "docs/knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/locales/zh-TW/star.ts",
    "MING-AI-TUONG-QUAN": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY",
  "registeredIds": [
    "phi_liem",
    "hi_than",
    "phuc_binh"
  ]
});
export const SUPPORTING_LOC_RING_3 = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-loc-ring-3/candidates.authored.json",
  "sha256": "f6285b63af5ada2d31d2b632af95837ceb5d5e7f625da098ea22b0b994156ca3",
  "ids": [
    "benh_phu"
  ],
  "recordPrefix": "proposal.supporting-loc-ring-3.",
  "sources": {
    "LR3-Q-BENH": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "LR3-Q-QUAN": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "LR3-T1-BAC": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-bac.txt",
    "LR3-M-ZH": "docs/knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/locales/zh-TW/star.ts",
    "LR3-M-VI": "docs/knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/locales/vi-VN/star.ts",
    "LR3-F01-DISPUTE": "docs/knowledge/research/v3-f01-supporting-placement-audit/SOURCE_RULES.md"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY",
  "cohortIds": [
    "benh_phu",
    "quan_phu_1ee7"
  ]
});
export const SUPPORTING_Y_KIEP = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-y-kiep-1/candidates.authored.json",
  "sha256": "131646865ec1e59feb88494ea3b83223cdac27df8a692db2c7eb5458f6e84c53",
  "ids": [
    "thien_y",
    "kiep_sat"
  ],
  "recordPrefix": "proposal.supporting-y-kiep.",
  "sources": {
    "YK1-T1-Y": "docs/engineering/release-preparation/supporting-y-kiep-1/evidence/thien-y.txt",
    "YK1-T1-KIEP": "docs/engineering/release-preparation/supporting-y-kiep-1/evidence/kiep-sat.txt",
    "YK1-P-Y": "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-p12.txt",
    "YK1-P-KIEP": "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-kiep-pha.txt"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY"
});
export const SUPPORTING_VAN_TINH = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-van-tinh-1/candidates.authored.json",
  "sha256": "1d8fd4c6fae8efde92d76b75e3908c3e20e779bde234cedfbf00a7e431097f7b",
  "ids": [
    "van_tinh"
  ],
  "recordPrefix": "proposal.supporting-van-tinh.",
  "sources": {
    "VT1-T1-MEANING": "docs/engineering/release-preparation/supporting-van-tinh-1/evidence/van-tinh.txt",
    "VT1-T1-PLACEMENT": "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-stem.txt",
    "VT1-F01-IDENTITY": "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/rules.authored.json"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY"
});
// Bounded Cohort A source capture. Full original PDF context is mandatory for review.
export const SUPPORTING_COHORT_A_PATH = 'docs/engineering/release-preparation/cohort-a-tai-giai-canonical/registration.json';
export const SUPPORTING_COHORT_A_SHA256 = '6e7eb1a5e52a066c077e3c61cbc2f62bc70daf79da0498e604b8962c1e5b43c3';
export const SUPPORTING_COHORT_A_SOURCES = Object.freeze({
    "T1_TAI_HEADER": "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/evidence/t1-tai-anchors.txt",
    "T1_TAI_C1": "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/evidence/t1-tai-anchors.txt",
    "T1_TAI_C2": "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/evidence/t1-tai-anchors.txt",
    "T1_TAI_C3": "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/evidence/t1-tai-anchors.txt",
    "T1_TAI_C4": "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/evidence/t1-tai-anchors.txt",
    "T1_TAI_C5": "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/evidence/t1-tai-anchors.txt",
    "T1_GIAI_HEADER": "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/evidence/t1-giai-anchors.txt",
    "T1_GIAI_C1": "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/evidence/t1-giai-anchors.txt",
    "T1_GIAI_C2": "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/evidence/t1-giai-anchors.txt",
    "T1_GIAI_C3": "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/evidence/t1-giai-anchors.txt",
    "T1_GIAI_PLACEMENT": "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-an-giai.txt"
});

export const SUPPORTING_COHORT_A = Object.freeze({path:SUPPORTING_COHORT_A_PATH,sha256:SUPPORTING_COHORT_A_SHA256,ids:Object.freeze(['thien_tai','giai_than']),recordPrefix:'proposal.cohort-a.',sources:SUPPORTING_COHORT_A_SOURCES});
export const SUPPORTING_D_COMPLETION = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-d-canonical-completion/registration.json",
  "sha256": "bfb47432f263f0b5c7bbfb3b273a900b594a37292970d36649d247612cc68c39",
  "ids": [
    "thai_tue",
    "quan_phu_f9",
    "thieu_am"
  ],
  "recordPrefix": "proposal.supporting-d-completion.",
  "sources": {
    "D4-TUE-0": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/thai_tue-anchors.txt",
    "D4-TUE-1": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/thai_tue-anchors.txt",
    "D4-TUE-2": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/thai_tue-anchors.txt",
    "D4-TUE-3": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/thai_tue-anchors.txt",
    "D4-TUE-4": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/thai_tue-anchors.txt",
    "D4-TUE-5": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/thai_tue-anchors.txt",
    "D4-TUE-6": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/thai_tue-anchors.txt",
    "D4-PHU-0": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/quan_phu_f9-anchors.txt",
    "D4-PHU-1": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/quan_phu_f9-anchors.txt",
    "D4-PHU-2": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/quan_phu_f9-anchors.txt",
    "D4-PHU-3": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/quan_phu_f9-anchors.txt",
    "D4-PHU-4": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/quan_phu_f9-anchors.txt",
    "D4-PHU-5": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/quan_phu_f9-anchors.txt",
    "D4-PHU-6": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/quan_phu_f9-anchors.txt",
    "D4-AM-0": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/thieu_am-anchors.txt",
    "D4-AM-1": "docs/engineering/release-preparation/supporting-d-canonical-completion/evidence/thieu_am-anchors.txt",
    "D4-NATAL-RING": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-tue.txt"
  }
});
export const SUPPORTING_INDIVIDUAL_SUCCESSORS = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-individual-successors/registration.json",
  "sha256": "a33f917a09d568adc2791bf11c8db4d8f037c77c86ed37c364b549a78b323d94",
  "ids": [
    "tuong_quan",
    "dau_quan",
    "pha_toai"
  ],
  "recordPrefix": "proposal.supporting-individual-successors.",
  "sources": {
    "IS-TUONG-0": "docs/engineering/release-preparation/supporting-individual-successors/evidence/tuong_quan-anchors.txt",
    "IS-TUONG-1": "docs/engineering/release-preparation/supporting-individual-successors/evidence/tuong_quan-anchors.txt",
    "IS-TUONG-2": "docs/engineering/release-preparation/supporting-individual-successors/evidence/tuong_quan-anchors.txt",
    "IS-TUONG-3": "docs/engineering/release-preparation/supporting-individual-successors/evidence/tuong_quan-anchors.txt",
    "IS-TUONG-4": "docs/engineering/release-preparation/supporting-individual-successors/evidence/tuong_quan-anchors.txt",
    "IS-Q-tuong_quan": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "IS-LR2-BAC": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-bac.txt",
    "IS-M-ZH": "docs/knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/locales/zh-TW/star.ts",
    "IS-M-VI": "docs/knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/locales/vi-VN/star.ts",
    "IS-MING-AI-TUONG-QUAN": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt",
    "IS-DAU-0": "docs/engineering/release-preparation/supporting-individual-successors/evidence/dau_quan-anchors.txt",
    "IS-DAU-1": "docs/engineering/release-preparation/supporting-individual-successors/evidence/dau_quan-anchors.txt",
    "IS-DAU-2": "docs/engineering/release-preparation/supporting-individual-successors/evidence/dau_quan-anchors.txt",
    "IS-DAU-3": "docs/engineering/release-preparation/supporting-individual-successors/evidence/dau_quan-anchors.txt",
    "IS-PLACEMENT-dau_quan": "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-dau.txt",
    "IS-PHA-0": "docs/engineering/release-preparation/supporting-individual-successors/evidence/pha_toai-anchors.txt",
    "IS-PHA-1": "docs/engineering/release-preparation/supporting-individual-successors/evidence/pha_toai-anchors.txt",
    "IS-PHA-2": "docs/engineering/release-preparation/supporting-individual-successors/evidence/pha_toai-anchors.txt",
    "IS-PLACEMENT-pha_toai": "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-kiep-pha.txt"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY"
});
export const SUPPORTING_SOURCE_CLOSURE_1 = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-source-closure-1/registration.json",
  "sha256": "d75b4be9f5569da0cb8f95ab2d426115bae6228204fd299969cddfbd6f5a1316",
  "ids": [
    "thien_quan",
    "phuong_cac",
    "long_tri",
    "thien_phuc"
  ],
  "recordPrefix": "proposal.supporting-source-closure-1.",
  "sources": {
    "SC1-LP": "docs/engineering/release-preparation/supporting-source-closure-1/evidence/long-phuong.txt",
    "SC1-QUAN": "docs/engineering/release-preparation/supporting-source-closure-1/evidence/thien-quan.txt",
    "SC1-PHUC": "docs/engineering/release-preparation/supporting-source-closure-1/evidence/thien-phuc.txt",
    "SC1-T1-LP": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-long.txt",
    "SC1-T1-QUAN-PHUC": "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-quan-co.txt"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY"
});
export const SUPPORTING_SOURCE_CLOSURE_2 = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-source-closure-2/registration.json",
  "sha256": "04d9f135b52d19bf73ff02a5e94f528549459ab081344b5da26c61edfc492a22",
  "ids": [
    "thien_khong",
    "dao_hoa"
  ],
  "recordPrefix": "proposal.supporting-source-closure-2.",
  "sources": {
    "SC2-Q-KHONG": "docs/engineering/release-preparation/supporting-source-closure-2/evidence/quanji-khong.txt",
    "SC2-Q-DAO": "docs/engineering/release-preparation/supporting-source-closure-2/evidence/quanji-dao.txt",
    "SC2-T1-KHONG": "docs/engineering/release-preparation/supporting-source-closure-2/evidence/t1-khong.txt",
    "SC2-P-KHONG": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-thien-khong.txt",
    "SC2-P-DAO": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-dao.txt"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY"
});
export const SUPPORTING_LUU_HA = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-luu-ha-1/registration.json",
  "sha256": "142d938f707771d987ab0dd39d1a38a5a069850ab6b70bac1aabe4fa25589fbd",
  "ids": [
    "luu_ha"
  ],
  "recordPrefix": "proposal.supporting-luu-ha.",
  "sources": {
    "LH1-T1-MEANING": "docs/engineering/release-preparation/supporting-luu-ha-1/evidence/luu-ha.txt",
    "LH1-T1-EXCEPTION": "docs/engineering/release-preparation/supporting-luu-ha-1/evidence/pha-toai-context.txt",
    "LH1-T1-PLACEMENT": "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-stem.txt"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY"
});
// OD-SUP-KV-01 point 1: Thiên Khôi and Thiên Việt each carry the same joint 魁鉞 text of the 全書 (the source treats
// the two stars only as a pair). Palace lines are not encoded (point 2); no pair identity (point 3).
export const SUPPORTING_KHOI_VIET_JOINT = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-khoi-viet-joint/registration.json",
  "sha256": "8e2f911e8f0df57732af8dfced8019e60c380921cbfbe1668658b43fff45424b",
  "ids": [
    "thien_khoi",
    "thien_viet"
  ],
  "recordPrefix": "proposal.supporting-khoi-viet-joint.",
  "sources": {
    "KV-J2": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "KV-J3": "docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt",
    "KV-WS1": "docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt",
    "KV-W1-GUSUI": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY"
});
// OD-SUP-PAIR-01: stars that Tân Biên treats only as a pair or group carry that section's joint text (one evidence file
// per complete bounded section, byte-identical extraction to the committed §3.54 evidence).
export const SUPPORTING_TANBIEN_PAIRS_1 = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/registration.json",
  "sha256": "dfff76aa780e34bf4e0091fdf294500f9f061303a39ca79c32cd51b70bf6ec36",
  "ids": [
    "tieu_hao",
    "tang_mon",
    "bach_ho",
    "thien_khoc",
    "thien_hu",
    "tam_thai",
    "bat_toa",
    "an_quang",
    "thien_quy",
    "hong_loan",
    "thai_phu",
    "phong_cao",
    "thien_giai",
    "dia_giai",
    "thien_duc",
    "nguyet_duc",
    "co_than",
    "qua_tu",
    "thien_la",
    "dia_vong",
    "tu_phu",
    "truc_phu",
    "long_duc",
    "phuc_duc"
  ],
  "recordPrefix": "proposal.supporting-tanbien-pairs-1.",
  "sources": {
    "TB-3-27": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-27.txt",
    "TB-3-28": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-28.txt",
    "TB-3-29": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-29.txt",
    "TB-3-34": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-34.txt",
    "TB-3-35": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-35.txt",
    "TB-3-63": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-63.txt",
    "TB-3-36": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-36.txt",
    "TB-3-38": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-38.txt",
    "TB-3-47": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-47.txt",
    "TB-3-48": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-48.txt",
    "TB-3-50": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-50.txt",
    "TB-3-57": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-57.txt",
    "TB-3-61": "docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-61.txt"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY"
});
// OD-SUP-QPHU-01: Quan Phủ (Bác Sĩ ring, last star) from the 全書 element list and Tân Biên §3.73 (taken by ring position).
export const SUPPORTING_QUAN_PHU_1 = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-quan-phu-1/registration.json",
  "sha256": "4bdd29b81b02f7886a0043715fe0c5c4490a2e8c4a283bcaad56af1f40c270bf",
  "ids": [
    "quan_phu_1ee7"
  ],
  "recordPrefix": "proposal.supporting-quan-phu-1.",
  "sources": {
    "QP-QING": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "QP-MING-1": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt",
    "QP-TB-3-73": "docs/engineering/release-preparation/supporting-quan-phu-1/evidence/t1-3-73.txt",
    "QP-PLACEMENT": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-bac.txt"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY"
});
// OD-SUP-TQ-01: a separate general record of Tướng Quân bound solely to the 全書 element-list entry. It is the star's
// secondary record `supporting-stars-v1.tuong_quan.toan_thu`; the Tân Biên §3.67 primary record is not revised.
export const SUPPORTING_TOAN_THU_TUONG_QUAN = Object.freeze({
  "path": "docs/engineering/release-preparation/supporting-toan-thu-tuong-quan/registration.json",
  "sha256": "9ef44637ab1458052355cdf406f993689f54a4adb4a6df38b632182d8dfeb5bd",
  "ids": [
    "tuong_quan"
  ],
  "recordPrefix": "proposal.supporting-toan-thu-tuong-quan.",
  "recordScope": "toan_thu",
  "sources": {
    "TT-TQ-QING": "docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt",
    "TT-TQ-MING-1": "docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt",
    "TT-TQ-MING-2": "docs/engineering/release-preparation/supporting-toan-thu-tuong-quan/evidence/w1-f0084-second-read.txt",
    "TT-TQ-PLACEMENT": "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-bac.txt"
  },
  "requiredMeaning": "BOUNDED_SOURCE_READY"
});
export const SUPPORTING_ADDITION_FILES = Object.freeze([...new Set([...THROUGH_DAI_HAO_FILES, SUPPORTING_COHORT_C.path, ...Object.values(SUPPORTING_COHORT_C.sources), SUPPORTING_COHORT_D.path, ...Object.values(SUPPORTING_COHORT_D.sources), SUPPORTING_FIVE_CORE.path, ...Object.values(SUPPORTING_FIVE_CORE.sources), SUPPORTING_LOC_RING_1.path, ...Object.values(SUPPORTING_LOC_RING_1.sources),SUPPORTING_LOC_RING_2.path,...Object.values(SUPPORTING_LOC_RING_2.sources),SUPPORTING_LOC_RING_3.path,...Object.values(SUPPORTING_LOC_RING_3.sources),SUPPORTING_Y_KIEP.path,...Object.values(SUPPORTING_Y_KIEP.sources),SUPPORTING_VAN_TINH.path,...Object.values(SUPPORTING_VAN_TINH.sources),SUPPORTING_COHORT_A_PATH,...Object.values(SUPPORTING_COHORT_A_SOURCES),SUPPORTING_D_COMPLETION.path,...Object.values(SUPPORTING_D_COMPLETION.sources),SUPPORTING_INDIVIDUAL_SUCCESSORS.path,...Object.values(SUPPORTING_INDIVIDUAL_SUCCESSORS.sources),SUPPORTING_SOURCE_CLOSURE_1.path,...Object.values(SUPPORTING_SOURCE_CLOSURE_1.sources),SUPPORTING_SOURCE_CLOSURE_2.path,...Object.values(SUPPORTING_SOURCE_CLOSURE_2.sources),SUPPORTING_LUU_HA.path,...Object.values(SUPPORTING_LUU_HA.sources),SUPPORTING_KHOI_VIET_JOINT.path,...Object.values(SUPPORTING_KHOI_VIET_JOINT.sources),SUPPORTING_TANBIEN_PAIRS_1.path,...Object.values(SUPPORTING_TANBIEN_PAIRS_1.sources),SUPPORTING_QUAN_PHU_1.path,...Object.values(SUPPORTING_QUAN_PHU_1.sources),SUPPORTING_TOAN_THU_TUONG_QUAN.path,...Object.values(SUPPORTING_TOAN_THU_TUONG_QUAN.sources)])]);
