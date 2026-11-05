// Explicit additive registration; historical 12-record source packet stays frozen.
export const SUPPORTING_ADDITION_IDS = Object.freeze(['quoc_an', 'thien_thuong', 'thien_su']);
export const SUPPORTING_ADDITION_PATH = 'docs/engineering/release-preparation/supporting-blessing-1/registration.json';
export const SUPPORTING_ADDITION_SHA256 = '65f224199bb3bac5702e06c5472863f6d7f61463408e2913c0f1cba9125a10a0';
export const SUPPORTING_ADDITION_SOURCE = 'docs/engineering/release-preparation/supporting-blessing-1/evidence/t1-quoc-an.txt';

// Explicit, digest-pinned C2 cohort; no dynamic research discovery.
export const SUPPORTING_C2_PATH = 'docs/knowledge/research/supporting-stars-c2/ADDITIONS-1.json';
export const SUPPORTING_C2_SHA256 = '7dab6fe99365f6d2844c345156e43e89133412215ec32d41419b7db2960441f6';
export const SUPPORTING_C2_SOURCE_IDS = Object.freeze(["C2-M-SHANG-ADVERSE", "C2-NAMES-vi-VN", "C2-NAMES-zh-TW", "C2-Q-SHANG-ADVERSE", "C2-Q-SHANG-SHI", "C2-Q-SPELLING", "C2-T1-PALACE"]);
export const SUPPORTING_ADDITION_FILES = Object.freeze([SUPPORTING_ADDITION_PATH, SUPPORTING_ADDITION_SOURCE, SUPPORTING_C2_PATH,
    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt',
    'docs/knowledge/research/supporting-stars-c2/evidence/names-vi-VN.txt',
    'docs/knowledge/research/supporting-stars-c2/evidence/names-zh-TW.txt',
    'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
    'docs/knowledge/research/supporting-stars-c2/evidence/qing-shang-shi.txt',
    'docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt',
    'docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-palace.txt'
]);
