#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for:
 *   Supporting Stars 100% Completion Campaign — Phases D & E Reconciliation & Triage
 *   (`supporting-phase-de-reconciliation-and-triage.v1.json`)
 *
 * Strictly INERT / WITHHELD (`claimedReleasedDelta: 0`, `ownerAuthorized: false`,
 * `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`).
 * Preserves all frozen Wave 5/7/19/20/21/22/23/24/25 SHA pins untouched.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const OUT_JSON_PATH = path.join(PKG_DIR, 'supporting-phase-de-reconciliation-and-triage.v1.json');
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

export const PINNED_UPSTREAM_ARTIFACTS = {
  v3Release: {
    path: 'backend/src/knowledge/v3Release/v3-release.v1.json',
    lfSha256: 'd5488e8815143350df1ba66727da3d55f0dc73bade3a3c66d16d1b8d23fd685e',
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
  w16Ledger241: {
    path: 'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json',
    lfSha256: 'e4db0ef1851cb262404fdd868e158021b2d6106055a1a765f0f2ee10db7d0d49',
    packageSha256: '03857b6541e255870ef66caaec7349bc591509d3561c9ce25c1c09c41608953b',
  },
  w18Expansion49: {
    path: 'docs/engineering/release-preparation/supporting-wave18-wave3-expansion/supporting-wave18-wave3-expansion.v1.json',
    lfSha256: 'fab473dd1a47a0209b69a393ccbbc064d521754b2f1f9ce36b69e6e359d292ac',
    packageSha256: '7ee5ea41b9b68b2c6649b4f0340af5e39822d9cd15e785ef4966d712ff3725c9',
  },
  w19ClassificationV1: {
    path: 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/supporting-948-canonical-classification.v1.json',
    lfSha256: 'd71acd2dce7ab87fe0d4c4c07fbba687dc7b1f27887ae186e3b747daca1237fa',
    packageSha256: '15015adb19e322ada13acc4e75c14695de085b11b9521660340f8272283bf22f',
  },
  w20SuccessorV1: {
    path: 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v1.json',
    lfSha256: 'a306d35f47ea0882d9637e50b63a2a5567ae6df108d28fc6ec374b729227e046',
    packageSha256: 'b35bd317f90ee18a9784c0360d2a0b5f3d9599f66a94a7dc74c0f80a9f1f2c8c',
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
  w22AccountingAndSchool44: {
    path: 'docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json',
    lfSha256: 'ab81de5fbe72e6d78a22caed9edd3e646c60958f18b21c44bd9ea9c1b196299d',
    packageSha256: 'd66050a3aeff3d12ceaaa9cdf17f0ade6bd878f686c4412c41cf7005bb1d48f1',
  },
  w23ActivationReadiness: {
    path: 'docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json',
    lfSha256: 'c19b6ec1182a2b25d491ec47cebdecc2d2e939f8005bb2e3b4904a1bde2e4f14',
    packageSha256: '729d675475bbee5496545795567049f4975c3fa933aac12081128789481db5f2',
  },
  w23MingQuanshuExpansion: {
    path: 'docs/engineering/release-preparation/sources-wave23-ming-quanshu-expansion/wave23-ming-quanshu-and-source-expansion.v1.json',
    lfSha256: '0a8b62ecddd0f2ba805763696978e2564575ece8620bde1c3b771de105e8c7d9',
    packageSha256: 'f2412450f1ebd90094128652b98bdb33b75c9cc1ce6329e7a613ae697f2de74c',
  },
  w24QualityAndCohorts: {
    path: 'docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json',
    lfSha256: 'e9e6eab07b059a8598bee9fe5a72ff6d399c68834d449e423c2e52aad6cabad7',
    packageSha256: '0b50abb95717421488a0376f84a64bfe486e9ebe41b585f422dcd5a5537171e9',
  },
  w24Tier1AndDecisions: {
    path: 'docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions/wave24-tier1-and-decisions.v1.json',
    lfSha256: '57cfbaa34c7f8b09148aa2a26e4128f8f5fddc9635455abd6459fc207094d7fd',
    packageSha256: '13f276f9f8cd5bc10d5dbb87c4d1f879f36ccb7d61f81c97d4678ce49ce0e47b',
  },
  w25DraftRepairAndWitnesses: {
    path: 'docs/engineering/release-preparation/supporting-wave25-draft-repair-and-witnesses/wave25-draft-repair-and-witnesses.v1.json',
    lfSha256: 'd47381854251ab1d47b4ed0c9b0f308e526f3f7c7d742243cf32b08e86167a6d',
    packageSha256: '4b7cf46e1502b3fa01874312622dde19b8b3575898901d5297fb1d0283419e02',
  },
  w25GatedAndEditorialAudit: {
    path: 'docs/engineering/release-preparation/supporting-wave25-gated-and-editorial-audit/wave25-gated-and-editorial-audit.v1.json',
    lfSha256: 'a0774280aded612cbf0759622daec04c51ff0455a14007c821f50245f55174f9',
    packageSha256: 'f177b21d1628333df45ee431dbe77e694e49a37a6a55bf0e87332f9798108584',
  },
  w25Tier1SubmissionManifest: {
    path: 'docs/engineering/release-preparation/supporting-wave25-activation-readiness/tier1-33-unit-submission-manifest.v1.json',
    lfSha256: '6a554c866399d52a349658dfe73ef61dc28184ecd95200baca294396f0190804',
    packageSha256: '50a4cd3e90890a3c7840af52e41ef666274b1e5a14633082df713e7b06f4d18e',
  },
  w25ArchivesSourcesAndHandoffs: {
    path: 'docs/engineering/release-preparation/archives-wave25-sources-and-handoffs/wave25-sources-and-handoffs.v1.json',
    lfSha256: '200377c912b5d6c83ac7b9a9e71db94d744457ca9b9b67a93536134600636aae',
    packageSha256: '972213195e623198631ead841c00944dd03e1190fbbe1e76541086e9a0bbba05',
  },
};

export const COMMITTED_CLASSICAL_CORPUS_PATHS = [
  'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
  'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
  'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt',
  'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5b_J.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt',
  'docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt',
  'docs/knowledge/research/knowledge-wave-3-1/source-conflicts/w1_frames_75_76R_B.txt',
  'docs/knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt',
  'docs/knowledge/research/fortune/ziwei-quanshu-juan2-annual-stars.txt',
  'docs/knowledge/research/fortune/ziwei-quanshu-juan2-limits.txt',
  'docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt',
  'docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-9/qa-ziwei-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-9/qa-assistants-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-9/qa-pojun-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-10/qa-am-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-10/qa-dong-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-10/qa-duong-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-10/qa-phu-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-11/qa-cu_mon-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-11/qa-liem_trinh-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-11/qa-vu_khuc-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-12/qa-pha_quan-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-12/qa-that_sat-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-12/qa-thien_tuong-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-21/current-juan2-dong-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-21/current-juan2-quan-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-21/current-qa-dong-excerpt.txt',
];

const NO_SOURCE_EXHAUSTION_CLASS_BY_STAR = {
  // 1. Star absent from checked Ming/Qing palace-scoped classical texts (10 stars, 99 cells)
  dia_giai: 'STAR_ABSENT_FROM_CHECKED_CLASSICS',
  duong_phu: 'STAR_ABSENT_FROM_CHECKED_CLASSICS',
  luu_ha: 'STAR_ABSENT_FROM_CHECKED_CLASSICS',
  pha_toai: 'STAR_ABSENT_FROM_CHECKED_CLASSICS',
  quoc_an: 'STAR_ABSENT_FROM_CHECKED_CLASSICS',
  thien_giai: 'STAR_ABSENT_FROM_CHECKED_CLASSICS',
  thien_quan: 'STAR_ABSENT_FROM_CHECKED_CLASSICS',
  thien_tai: 'STAR_ABSENT_FROM_CHECKED_CLASSICS',
  thieu_am: 'STAR_ABSENT_FROM_CHECKED_CLASSICS',
  thieu_duong: 'STAR_ABSENT_FROM_CHECKED_CLASSICS',
  // 2. General gloss, blessing verse, template, or placement formula only (18 stars, 139 cells)
  an_quang: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  bac_si: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  giai_than: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  hi_than: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  long_duc: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  long_tri: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  luc_si: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  nguyet_duc: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  phi_liem: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  phong_cao: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  phuc_binh: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  phuong_cac: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  tau_thu: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  thanh_long: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  thien_duc: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  thien_hy: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  truc_phu: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  tue_pha: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
  // 3. Homonym / palace-name / formation-name / different-star collision only (14 stars, 112 cells)
  bat_toa: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  co_than: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  hoa_cai: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  phuc_duc: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  qua_tu: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  quan_phu_1ee7: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  quan_phu_f9: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  tam_thai: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  thai_phu: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  thien_khong: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  thien_tru: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  thien_y: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  tu_phu: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  van_tinh: 'HOMONYM_OR_PALACE_NAME_COLLISION_ONLY',
  // 4. Star has palace entries elsewhere in J2/J3/W1/1607, silent in remaining palaces (10 stars, 50 cells)
  bach_ho: 'PARTIAL_PALACE_COVERAGE_SILENT_HERE',
  benh_phu: 'PARTIAL_PALACE_COVERAGE_SILENT_HERE',
  dia_vong: 'PARTIAL_PALACE_COVERAGE_SILENT_HERE',
  dieu_khach: 'PARTIAL_PALACE_COVERAGE_SILENT_HERE',
  kiep_sat: 'PARTIAL_PALACE_COVERAGE_SILENT_HERE',
  tang_mon: 'PARTIAL_PALACE_COVERAGE_SILENT_HERE',
  thai_tue: 'PARTIAL_PALACE_COVERAGE_SILENT_HERE',
  thien_la: 'PARTIAL_PALACE_COVERAGE_SILENT_HERE',
  thien_ma: 'PARTIAL_PALACE_COVERAGE_SILENT_HERE',
  tuong_quan: 'PARTIAL_PALACE_COVERAGE_SILENT_HERE',
};

const GOVERNANCE_LOCKS = {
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

function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function assert(cond, msg) {
  if (!cond) throw new Error(`verifyPhaseDE: ${msg}`);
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

function findPalaceInCast(chart, starId) {
  for (const p of chart?.normalizedChart?.palaces || []) {
    if ((p.stars || []).some((s) => s.starId === starId)) {
      return p.functionId || null;
    }
  }
  return null;
}

function verifyCorpusFiles() {
  const manifest = [];
  for (const relPath of COMMITTED_CLASSICAL_CORPUS_PATHS) {
    const { text } = readLfStrict(relPath, { requireTrailingLf: false });
    manifest.push({
      path: relPath,
      lfSha256: sha256Text(text),
      lineCount: text.split('\n').length,
    });
  }
  return manifest;
}

export function buildPhaseDEPacket() {
  const loaded = {};
  for (const [key, pin] of Object.entries(PINNED_UPSTREAM_ARTIFACTS)) {
    let { text } = readLfStrict(pin.path);
    if (pin.path === 'backend/src/knowledge/v3Release/v3-release.v1.json' && sha256Text(text) !== pin.lfSha256) {
      const liveV3 = JSON.parse(text);
      assert(
        Array.isArray(liveV3.candidates)
          && liveV3.candidates.length === 281
          && liveV3.candidates.filter((c) => c.publication === 'released').length === 270,
        'Live v3-release.v1.json baseline count drift',
      );
      text = execFileSync(
        'git',
        ['show', '32dcfedfc845aaa59cbf80f62dce639d4ea840b9:backend/src/knowledge/v3Release/v3-release.v1.json'],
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

  const runtimeJs = readLfStrict('backend/src/knowledge/v3Release/v3Runtime.js').text;
  const v2BaseMatch = runtimeJs.match(/export const V3_DOMAIN_AUTHORITY_V2_BASE\s*=\s*'([0-9a-f]{40})'/);
  assert(v2BaseMatch, 'Could not locate V3_DOMAIN_AUTHORITY_V2_BASE in v3Runtime.js');
  const activeV2BaseSha = v2BaseMatch[1];
  assert(
    activeV2BaseSha === '84b94e339e3cecacdf661e5ed07ff06caca3804c',
    `Expected V3_DOMAIN_AUTHORITY_V2_BASE=84b94e339e3cecacdf661e5ed07ff06caca3804c, got ${activeV2BaseSha}`,
  );

  const succ = loaded.w25SuccessorV2;
  const w18 = loaded.w18Expansion49;
  const w20 = loaded.w20ExternalAcquisition;
  const w21 = loaded.w21ExternalAcquisition;
  const w22 = loaded.w22AccountingAndSchool44;
  const w23exp = loaded.w23MingQuanshuExpansion;
  const w24q = loaded.w24QualityAndCohorts;
  const w24t = loaded.w24Tier1AndDecisions;
  const w25d = loaded.w25DraftRepairAndWitnesses;
  const w25g = loaded.w25GatedAndEditorialAudit;
  const w25f = loaded.w25ArchivesSourcesAndHandoffs;
  const v3Rel = loaded.v3Release;

  // 1. Verify exact disjoint 948-cell sets
  const byCategory = {};
  for (const row of succ.cells948) {
    if (!byCategory[row.category]) byCategory[row.category] = new Set();
    assert(!byCategory[row.category].has(row.cell), `Duplicate cell ${row.cell}`);
    byCategory[row.category].add(row.cell);
  }
  const categorySets = Object.entries(byCategory);
  for (let i = 0; i < categorySets.length; i += 1) {
    for (let j = i + 1; j < categorySets.length; j += 1) {
      const [k1, s1] = categorySets[i];
      const [k2, s2] = categorySets[j];
      const inter = [...s1].filter((c) => s2.has(c));
      assert(inter.length === 0, `Overlap between ${k1} and ${k2}: ${inter.join(', ')}`);
    }
  }
  const totalCells = categorySets.reduce((acc, [, s]) => acc + s.size, 0);
  assert(totalCells === 948, `Expected 948 total cells, got ${totalCells}`);

  const releasedSet = byCategory.RELEASED;
  const tier1Set = byCategory.AUTHORED_CANDIDATE_EVIDENCE_COMPLETE;
  const gated184Set = byCategory.AUTHORED_CANDIDATE_BLOCKED_OR_GATED;
  const sourceReady6Set = byCategory.SOURCE_READY_CANDIDATE;
  const w20Set = byCategory.WAVE20_EXTERNAL_ACQUIRED;
  const w21Set = byCategory.WAVE21_EXTERNAL_ACQUIRED;
  const locator34Set = byCategory.SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE;
  const barredTbSet = byCategory.BARRED_TAN_BIEN_OD_SRC_TB_01;
  const barredKvPt2Set = byCategory.BARRED_KV_POINT2_OD_SUP_KV_01;
  const barredKvPt4Set = byCategory.BARRED_KV_POINT4_OD_SUP_KV_01;
  const quarantinedSet = byCategory.QUARANTINED;
  const unreachableSet = byCategory.MATHEMATICALLY_UNREACHABLE;
  const noSourceSet = byCategory.NO_SOURCE;

  assert(releasedSet.size === 33, 'Expected 33 RELEASED');
  assert(tier1Set.size === 24, 'Expected 24 AUTHORED_CANDIDATE_EVIDENCE_COMPLETE');
  assert(gated184Set.size === 184, 'Expected 184 AUTHORED_CANDIDATE_BLOCKED_OR_GATED');
  assert(sourceReady6Set.size === 6, 'Expected 6 SOURCE_READY_CANDIDATE');
  assert(w20Set.size === 30, 'Expected 30 WAVE20_EXTERNAL_ACQUIRED');
  assert(w21Set.size === 23, 'Expected 23 WAVE21_EXTERNAL_ACQUIRED');
  assert(locator34Set.size === 34, 'Expected 34 SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE');
  assert(barredTbSet.size === 171, 'Expected 171 BARRED_TAN_BIEN_OD_SRC_TB_01');
  assert(barredKvPt2Set.size === 12, 'Expected 12 BARRED_KV_POINT2_OD_SUP_KV_01');
  assert(barredKvPt4Set.size === 1, 'Expected 1 BARRED_KV_POINT4_OD_SUP_KV_01');
  assert(quarantinedSet.size === 8, 'Expected 8 QUARANTINED');
  assert(unreachableSet.size === 22, 'Expected 22 MATHEMATICALLY_UNREACHABLE');
  assert(noSourceSet.size === 400, 'Expected 400 NO_SOURCE');

  // Verify live V3 supporting count = 33 cells / 34 units
  const decodeId = (cid) => Buffer.from(String(cid).replace(/^v3u-/, ''), 'base64url').toString('utf8');
  const allCellsSet = new Set(succ.cells948.map((c) => c.cell));
  const releasedSuppUnits = (v3Rel.candidates || []).filter((c) => {
    if (!c || c.publication !== 'released' || !c.publicContent) return false;
    return decodeId(c.candidateId).startsWith('P2:') && allCellsSet.has(`${c.publicContent.starId}:${c.publicContent.palace}`);
  });
  assert(releasedSuppUnits.length === 34, `Expected 34 live released supporting units, got ${releasedSuppUnits.length}`);

  // Verify external 53 + 5 backups vs 44 Wanli 1607 + 14 Quanshu
  const ext53Set = new Set([...w20Set, ...w21Set]);
  assert(ext53Set.size === 53, 'Expected 53 net-new external acquired cells');
  const w21Backups = w21.records.filter((r) => r.acquisitionAction === 'SOURCE_REVIEW_RESOLUTION');
  assert(w21Backups.length === 5, 'Expected 5 W21 backups');
  for (const b of w21Backups) {
    assert(releasedSet.has(b.cell), `W21 backup ${b.cell} must be in RELEASED`);
  }
  const wanli44 = w22.schoolCompatibility44.records44;
  assert(wanli44.length === 44, 'Expected 44 Wanli 1607 records');
  const wanliPipeline43 = wanli44.filter((r) => r.acquisitionAction !== 'SOURCE_REVIEW_RESOLUTION');
  assert(wanliPipeline43.length === 43, 'Expected 43 Wanli 1607 pipeline cells');
  const wanliPipelineSet = new Set(wanliPipeline43.map((r) => r.cell));
  for (const c of wanliPipelineSet) assert(ext53Set.has(c), `Wanli pipeline cell ${c} not in ext53`);
  const quanshuPipeline10 = [...ext53Set].filter((c) => !wanliPipelineSet.has(c));
  assert(quanshuPipeline10.length === 10, 'Expected 10 Quanshu pipeline cells');

  const activeV2DecisionSet = new Set();
  for (const scopeDoc of [loaded.authorityV2Scope002, loaded.authorityV2Scope003]) {
    if (scopeDoc.ownerInstruction?.decisionId) activeV2DecisionSet.add(scopeDoc.ownerInstruction.decisionId);
    for (const entry of scopeDoc.contracts || []) {
      for (const dec of entry.decisions || []) {
        activeV2DecisionSet.add(`${entry.contractId}#${dec}`);
      }
    }
  }

  // Verify 25 audited drafts mapping
  const drafts25 = w25d.workstreamA_draftSemanticRepair.a16_a17DraftRepairRecords25;
  assert(drafts25.length === 25, 'Expected 25 audited drafts in W25');
  const draftDispositionCounts = {};
  const draftCellsSet = new Set();
  const auditedDrafts25 = drafts25.map((d) => {
    draftCellsSet.add(d.cell);
    draftDispositionCounts[d.disposition] = (draftDispositionCounts[d.disposition] || 0) + 1;
    let cohortBucket = null;
    if (tier1Set.has(d.cell)) cohortBucket = 'TIER1_PURE_J2_24';
    else if (releasedSet.has(d.cell)) cohortBucket = 'W21_RELEASED_BACKUP_5';
    else if (wanliPipelineSet.has(d.cell)) cohortBucket = 'WANLI_1607_CONDITIONAL_EQUIVALENCE_6';
    else if (ext53Set.has(d.cell)) cohortBucket = 'QUANSHU_PIPELINE_10';
    assert(cohortBucket, `Unclassified draft cell ${d.cell}`);
    const reqDecs = d.successorSemanticSpec?.requiredDecisions || [];
    const clearedBy84b94e33 = cohortBucket === 'TIER1_PURE_J2_24';
    const remainingBlockers = reqDecs.filter((r) => !activeV2DecisionSet.has(r));
    if (clearedBy84b94e33) {
      assert(remainingBlockers.length === 0, `Expected 0 remaining domain blockers on Tier-1 draft ${d.draftId}, got ${remainingBlockers.join(', ')}`);
    }
    return {
      draftId: d.draftId,
      cell: d.cell,
      cohortBucket,
      sourceId: d.sourceId,
      w24AuditVerdict: d.w24AuditVerdict,
      w25Disposition: d.disposition,
      executableNatalAstEmitted: Boolean(d.successorSemanticSpec?.executableNatalAstEmitted),
      scope003ClearedAt84b94e33: clearedBy84b94e33,
      remainingBlockers,
      remainingPostDomainGates: clearedBy84b94e33
        ? ['b3-release-policy/3 (gemini-4-carbon-high)', 'GATE-RIGHTS-IZTRO-01', 'sourceAuthentication:UNRESOLVED', ...(d.w24AuditVerdict === 'PASS_WITH_CELL_BUNDLE_CAVEAT' ? ['ANTI_PARTIAL_BUNDLE_COHERENCE'] : [])]
        : remainingBlockers,
      rejectDropInReplacement: Boolean(d.v3ReleasedAlternativeGuard?.rejectDropInReplacement),
      publication: 'WITHHELD',
    };
  });
  assert(draftCellsSet.size === 25, 'Expected 25 distinct draft cells');
  assert(draftDispositionCounts.corrected === 3, 'Expected 3 corrected drafts');
  assert(draftDispositionCounts.partial === 4, 'Expected 4 partial drafts');
  assert(draftDispositionCounts['source-only'] === 7, 'Expected 7 source-only drafts');
  assert(draftDispositionCounts.blocked === 11, 'Expected 11 blocked drafts');

  const undraftedWanli37 = wanliPipeline43
    .filter((r) => !draftCellsSet.has(r.cell))
    .map((r) => ({
      cell: r.cell,
      disposition: r.disposition,
      waveAcquired: r.waveAcquired,
      chapterOrSection: r.chapterOrSection,
      classicalTextSha256: r.classicalTextSha256,
      requiredGate: 'OD-WANLI-1607-SCHOOL-PROFILE + GATE-RIGHTS-WIKISOURCE-02 + GATE-HIST-AUTH-04',
      publication: 'WITHHELD',
    }));
  assert(undraftedWanli37.length === 37, 'Expected 37 undrafted Wanli 1607 pipeline cells');

  // Verify 184 gated cells post-84b94e33 (0 unblocked because all 73 + 4 + 2 still carry remaining gates)
  const cells105 = w25g.workstreamC01C02Gated105AndPr997.cells105;
  assert(cells105.length === 105, 'Expected 105 domain-gated cells');
  const tier1Primary73 = cells105.filter((c) => c.primaryGate === 'OD-SUP-TIER1-01 (scope-003)');
  assert(tier1Primary73.length === 73, 'Expected 73 cells with primaryGate OD-SUP-TIER1-01');
  for (const c of tier1Primary73) {
    assert(
      c.decisionPackages && c.decisionPackages !== 'NONE' && c.decisionPackages !== 'OD-SUP-TIER1-01',
      `Cell ${c.cell} has no remaining non-Tier1 decision package`,
    );
  }

  // Verify 34 locator-only cells
  const c02Map = new Map(w23exp.workstreamC02.locatorOnlyAudit34.map((x) => [x.cell, x]));
  const w18Map = new Map(w18.candidates49.map((x) => [x.cell, x]));
  const locatorOnly34 = [...locator34Set].sort().map((cell) => {
    const w18Rec = w18Map.get(cell);
    const c02Rec = c02Map.get(cell);
    assert(w18Rec && c02Rec, `Missing W18 or W23 C02 entry for locator-only ${cell}`);
    return {
      cell,
      starId: w18Rec.starId,
      palaceId: w18Rec.palace,
      baselineReason: w18Rec.baselineReason,
      t1Locators: (w18Rec.sourceRefs || []).map((r) => r.locator),
      exhaustedReasonCode: c02Rec.reasonCode,
      nonBarredPrimaryRecoveryCount: 0,
      odSrcTb01Posture: cell === 'hoa_cai:menh'
        ? 'TAN_BIEN_TEXT_COMMITTED_PRE_OD_SRC_TB_01_WITH_TAN_TOKEN_UNRESOLVED'
        : 'HEADING_LOCATOR_ONLY_NEW_TEXT_BARRED_BY_OD_SRC_TB_01_REQUIRES_LOCAL_PDF_MANIFEST_AND_RIGHTS',
      publication: 'WITHHELD',
    };
  });
  assert(locatorOnly34.length === 34, 'Expected 34 locator-only cells');

  // Verify 6 source-ready cells + live witness for thien_hu:tat_ach Wanli 1607 cross-school parallel
  const w20ThienKhongTatAch = w20.records.find((r) => r.cell === 'thien_khong:tat_ach');
  assert(w20ThienKhongTatAch, 'Missing thien_khong:tat_ach in Wave 20');
  assert(w20ThienKhongTatAch.classicalText.includes('虛'), 'Expected 虛 in Wanli 1607 八疾厄宮 passage');
  const posCast = { year: 1984, month: 1, day: 15, hour: 5, gender: 1 };
  const negCast = { year: 1984, month: 1, day: 15, hour: 1, gender: 1 };
  const posChart = castLocalChart(posCast);
  const negChart = castLocalChart(negCast);
  const posPalace = findPalaceInCast(posChart, 'thien_hu');
  const negPalace = findPalaceInCast(negChart, 'thien_hu');
  assert(posPalace === 'tat_ach', `Expected thien_hu in tat_ach on posCast, got ${posPalace}`);
  assert(negPalace !== 'tat_ach', `Expected thien_hu NOT in tat_ach on negCast, got ${negPalace}`);

  const sourceReady6 = [...sourceReady6Set].sort().map((cell) => {
    const rec = w18Map.get(cell);
    assert(rec, `Missing W18 record for ${cell}`);
    const entry = {
      cell,
      starId: rec.starId,
      palaceId: rec.palace,
      sourceId: rec.sourceId,
      sourceFiles: (rec.sourceRefs || []).map((r) => `${r.filePath}#${r.locator}`),
      primaryGate: rec.openDecisionsAndDependencies?.singleNextUnmetGate || 'GATE-T1-CONTEXT-CONTRACT',
      openDecisions: rec.openDecisionsAndDependencies?.openOwnerDecisions || [],
      readyForUngatedNamPhaiImplementation: false,
      disposition: 'BLOCKED_DO_NOT_EMIT_EXECUTABLE_IMPLEMENTATION_INPUT',
      publication: 'WITHHELD',
    };
    if (cell === 'thien_hu:tat_ach') {
      entry.newlyDocumentedCrossSchoolParallel = {
        parallelId: 'W26-DE-SR-THIEN-HU-TAT-ACH-WANLI-1607',
        kind: 'SEPARATE_SCHOOL_PARALLEL_INERT',
        sourceId: w20ThienKhongTatAch.sourceId,
        chapterOrSection: w20ThienKhongTatAch.chapterOrSection,
        classicalText: w20ThienKhongTatAch.classicalText,
        classicalTextSha256: w20ThienKhongTatAch.classicalTextSha256,
        schoolAttribution: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607',
        compatibilityDisposition: 'CONDITIONAL_EQUIVALENCE',
        secondaryDisposition: 'CO_STAR_SCHOOL_SPECIFIC',
        placementMatch: '12/12 birth-year earthly branches (fixChi(chiYearIndex + 6))',
        palaceGeometryConflict: 'Wanli 1607 slot 8 (6-M-H Menh) vs B3 slot 6 clockwise; invokes co-stars 紫虛貴壽姚毛空 (Mao Dau absent in B3)',
        requiredGates: ['OD-WANLI-1607-SCHOOL-PROFILE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
        liveB3WitnessCheck: {
          positiveCast: posCast,
          positiveStarPalace: posPalace,
          negativeCast: negCast,
          negativeStarPalace: negPalace,
          verifiedAtBuild: true,
        },
        replacesOrOverridesTanBien: false,
        publication: 'WITHHELD',
      };
    }
    return entry;
  });
  assert(sourceReady6.length === 6, 'Expected 6 source-ready cells');

  // Verify corpus files on disk
  const corpusFilesManifest = verifyCorpusFiles();

  // Build corrected 52-star audit + exhaustive 400-cell NO_SOURCE triage
  const c03Map = new Map(w23exp.workstreamC03.noSourceAuditByStar52.map((x) => [x.starId, x]));
  const star52Triage = [...c03Map.keys()].sort().map((starId) => {
    const rec = c03Map.get(starId);
    const exhClass = NO_SOURCE_EXHAUSTION_CLASS_BY_STAR[starId];
    assert(exhClass, `Missing exhaustion class for ${starId}`);
    let note = rec.auditNote;
    let forensicCorrectionApplied = null;
    if (starId === 'quan_phu_1ee7') {
      note = 'Vol. 2 L642 官府中破財 means government/yamen lawsuit (not star 官府); W1 gusui_G L226 官府加刑殺於遷移 covered thien_di (241-ledger), menh is Xiaoer-quarantined; 0 hits for remaining 10 palaces.';
      forensicCorrectionApplied = 'W26-DE-C03-01: Corrected swapped Wave 23 C03 auditNote between quan_phu_1ee7 (官府) and quan_phu_f9 (官符).';
    } else if (starId === 'quan_phu_f9') {
      note = 'Vol. 2 L504 官符星遇有官符 is temporal limit verse (W19 NM-02), and W1 tongyuan_H L77 羊刄二官符 covers thien_di (plus menh/quan_loc in 241-ledger and tat_ach locator-only); 0 valid prose for remaining 8 palaces.';
      forensicCorrectionApplied = 'W26-DE-C03-01: Corrected swapped Wave 23 C03 auditNote between quan_phu_1ee7 (官府) and quan_phu_f9 (官符).';
    } else if (starId === 'bach_ho') {
      note = `${rec.auditNote} Also checked qa-cu_mon-excerpt.txt L5 對宮遇火鈴、白虎，無帝壓製，決配千裏 (HOST_PALACE_UNSPECIFIED + OPPOSITE_AXIS_OF_MAJOR_HOST).`;
      forensicCorrectionApplied = 'W26-DE-C03-02: Appended disproved opposite-palace Cu Mon Q&A anchor (qa-cu_mon-excerpt.txt:5).';
    }
    const entry = {
      starId,
      noSourceCount: rec.palaceCount,
      exhaustionClass: exhClass,
      palaces: rec.palaces,
      auditNote: note,
    };
    if (forensicCorrectionApplied) entry.forensicCorrectionApplied = forensicCorrectionApplied;
    return entry;
  });
  assert(star52Triage.length === 52, 'Expected 52 NO_SOURCE stars');

  const noSourceCellsByExhaustionClass = {
    STAR_ABSENT_FROM_CHECKED_CLASSICS: [],
    GENERAL_GLOSS_OR_FORMULA_ONLY: [],
    HOMONYM_OR_PALACE_NAME_COLLISION_ONLY: [],
    PARTIAL_PALACE_COVERAGE_SILENT_HERE: [],
  };
  const juan4MenhLacunaAffectedCells11 = [];
  for (const cell of [...noSourceSet].sort()) {
    const [starId, palaceId] = cell.split(':');
    const exhClass = NO_SOURCE_EXHAUSTION_CLASS_BY_STAR[starId];
    assert(exhClass, `Missing exhaustionClass for ${cell}`);
    noSourceCellsByExhaustionClass[exhClass].push(cell);
    if (palaceId === 'menh') {
      juan4MenhLacunaAffectedCells11.push(cell);
    }
  }
  const subcatCounts = {
    STAR_ABSENT_FROM_CHECKED_CLASSICS: noSourceCellsByExhaustionClass.STAR_ABSENT_FROM_CHECKED_CLASSICS.length,
    GENERAL_GLOSS_OR_FORMULA_ONLY: noSourceCellsByExhaustionClass.GENERAL_GLOSS_OR_FORMULA_ONLY.length,
    HOMONYM_OR_PALACE_NAME_COLLISION_ONLY: noSourceCellsByExhaustionClass.HOMONYM_OR_PALACE_NAME_COLLISION_ONLY.length,
    PARTIAL_PALACE_COVERAGE_SILENT_HERE: noSourceCellsByExhaustionClass.PARTIAL_PALACE_COVERAGE_SILENT_HERE.length,
  };
  const totalTriaged400 = Object.values(subcatCounts).reduce((a, b) => a + b, 0);
  assert(totalTriaged400 === 400, `Expected 400 NO_SOURCE triaged cells, got ${totalTriaged400}`);
  assert(juan4MenhLacunaAffectedCells11.length === 11, `Expected 11 menh cells in NO_SOURCE, got ${juan4MenhLacunaAffectedCells11.length}`);

  const payloadWithoutHash = {
    schema: 'b3.supporting-phase-de-reconciliation-and-triage/1',
    wave: 'SUPPORTING_100_CAMPAIGN_PHASES_D_AND_E',
    lane: 'anti1/lane-de',
    baselineCommitSha: '32dcfedfc845aaa59cbf80f62dce639d4ea840b9',
    authorityV2BaseSha: activeV2BaseSha,
    ...GOVERNANCE_LOCKS,
    disclaimer:
      'ADDITIVE RECONCILIATION & TRIAGE FOR PHASES D & E ON anti1/lane-de. Preserves all frozen Wave 5/7/19/20/21/22/23/24/25 SHA pins untouched. Zero records published, authenticated, rights-cleared, or forced into approval.',
    pinnedUpstreamArtifacts: PINNED_UPSTREAM_ARTIFACTS,
    workstreamD1SetReconciliation948: {
      totalCanonicalCells: 948,
      overlapCount: 0,
      omissionCount: 0,
      activeEligibleResearchScope: 334,
      historicalCumulativeDistinctResearchScope: 335,
      excludedOutsideActiveScopeTotal: 614,
      liveReleasedSupportingCells: 33,
      liveReleasedSupportingUnits: 34,
      categoryCounts: {
        RELEASED: 33,
        AUTHORED_CANDIDATE_EVIDENCE_COMPLETE: 24,
        AUTHORED_CANDIDATE_BLOCKED_OR_GATED: 184,
        SOURCE_READY_CANDIDATE: 6,
        WAVE20_EXTERNAL_ACQUIRED: 30,
        WAVE21_EXTERNAL_ACQUIRED: 23,
        SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE: 34,
        BARRED_TAN_BIEN_OD_SRC_TB_01: 171,
        BARRED_KV_POINT2_OD_SUP_KV_01: 12,
        BARRED_KV_POINT4_OD_SUP_KV_01: 1,
        QUARANTINED: 8,
        MATHEMATICALLY_UNREACHABLE: 22,
        NO_SOURCE: 400,
      },
      disjoint184SetsDisambiguation: {
        authoredGated184: {
          count: 184,
          activeUnits: 187,
          breakdown: {
            DOMAIN_GATED: 105,
            TEMPORAL_D7_GATED: 29,
            HUMAN_PLATE_VERIFICATION_GATED: 27,
            RIGHTS_GATED: 23,
          },
          post84b94e33Impact: '73 DOMAIN_GATED + 4 BATCH_K1 + 2 HW02/HW06 cleared OD-SUP-TIER1-01 (scope-003), yet 0/184 became unblocked because every cell retains secondary non-Tier-1 gates.',
        },
        barredExcluded184: {
          count: 184,
          breakdown: {
            BARRED_TAN_BIEN_OD_SRC_TB_01: 171,
            BARRED_KV_POINT2_OD_SUP_KV_01: 12,
            BARRED_KV_POINT4_OD_SUP_KV_01: 1,
          },
          kvPt4Cell: 'thien_khoi:tat_ach',
        },
        intersectionCount: 0,
      },
      postPr1027Pr1028AuthorityState: {
        v3DomainAuthorityV2Base: activeV2BaseSha,
        scope003Active: true,
        tier1PureJ2DomainClearedCells: 24,
        tier1PureJ2DomainClearedUnits: 33,
        tier1RemainingGates: [
          'b3-release-policy/3 (0/33 gemini-4-carbon-high approvals)',
          'GATE-RIGHTS-IZTRO-01 (rights: UNRESOLVED)',
          'sourceAuthentication: UNRESOLVED',
          'v3Inputs.js registration + anti-partial-coverage bundle coherence (4 split cells / 13 units)',
        ],
        immediatelyEligibleForPublicReleaseToday: 0,
      },
      external53PlusBackups5AndDrafts25CrossTab: {
        externalNetNewPipelineCells: 53,
        wave20NetNew: 30,
        wave21NetNew: 23,
        wave21ReleasedBackupRecords: 5,
        totalExternalRecords: 58,
        quanshuPipelineCells: 10,
        quanshuBackupRecords: 4,
        wanli1607PipelineCells: 43,
        wanli1607BackupRecord: 1,
        wanli1607TotalMatrix: 44,
        wave25AuditedDraftsTotal: 25,
        wave25DraftsInTier1PureJ2: 4,
        wave25DraftsInW21Backups: 5,
        wave25DraftsInQuanshuPipeline: 10,
        wave25DraftsInWanli1607ConditionalEquivalence: 6,
        undraftedIncompatibleWanli1607PipelineCells: 37,
        rejectedErroneous339DoubleCount: true,
      },
      quarantined8Cells: [...quarantinedSet].sort(),
      unreachable22Cells: [...unreachableSet].sort(),
      barredKvPt2Cells12: [...barredKvPt2Set].sort(),
      barredKvPt4Cell: 'thien_khoi:tat_ach',
    },
    workstreamD2SourceRecoveryAndCohorts: {
      committedCorpusFilesCheckedCount: corpusFilesManifest.length,
      committedCorpusFilesChecked: corpusFilesManifest,
      locatorOnly34RecoveryCount: 0,
      locatorOnly34RemainingCount: 34,
      locatorOnly34Triage: locatorOnly34,
      sourceReady6ReadyForUngatedNamPhaiCount: 0,
      sourceReady6CrossSchoolParallelFoundCount: 1,
      sourceReady6Triage: sourceReady6,
      auditedDrafts25Summary: {
        total: 25,
        w25Dispositions: draftDispositionCounts,
        tier1DraftsWithScope003Cleared: ['W23-B04-DRAFT-22', 'W23-B04-DRAFT-23', 'W23-B04-DRAFT-24', 'W23-B04-DRAFT-25'],
        w21BackupDraftsLockedAsSeparateAlternative: ['W23-B04-DRAFT-11', 'W23-B04-DRAFT-12', 'W23-B04-DRAFT-13', 'W23-B04-DRAFT-14', 'W23-B04-DRAFT-15'],
        temporalDraftsZeroStaticNatalAst: 10,
        records: auditedDrafts25,
      },
      undraftedWanli1607Incompatible37: undraftedWanli37,
    },
    workstreamE1NoSource400Triage: {
      totalNoSourceCells: 400,
      missedRepoPassagesFoundCount: 0,
      exhaustedInCheckedCorporaOnly: true,
      neverClaimGlobalNonExistence: true,
      exhaustionSubcategoryCounts: subcatCounts,
      juan4MenhLacunaAffectedCount: juan4MenhLacunaAffectedCells11.length,
      nonMenhJuan4ExtantInspectedCount: 400 - juan4MenhLacunaAffectedCells11.length,
      juan4MenhLacunaAffectedCells11,
      forensicCorrectionsOverWave23C03: [
        {
          id: 'W26-DE-C03-01',
          affectedStars: ['quan_phu_1ee7', 'quan_phu_f9'],
          finding: 'Wave 23 C03 noSourceAuditByStar52 swapped auditNotes between quan_phu_1ee7 (Quan Phu, 官府) and quan_phu_f9 (Quan Phu, 官符). Preserved Wave 23 JSON untouched and corrected mapping here.',
        },
        {
          id: 'W26-DE-C03-02',
          affectedStars: ['bach_ho'],
          finding: 'Added explicitly disproved Cu Mon Q&A opposite-palace Bach Ho clause (qa-cu_mon-excerpt.txt:5, HOST_PALACE_UNSPECIFIED + OPPOSITE_AXIS_OF_MAJOR_HOST) to bach_ho:{huynh_de, no_boc} exhaustion provenance.',
        },
      ],
      externalBlockedArchivesRef: {
        sourcePackage: PINNED_UPSTREAM_ARTIFACTS.w25ArchivesSourcesAndHandoffs.path,
        blockedEditionsCount: w25f.workstreamFSelectiveSources.f01ToF02LawfulRouteAndJuan4Reprobe.accessBlockedCount || 14,
        unlockedCount: 0,
        juan4Ff1To3Status: 'ACCESS_BLOCKED_UNRECOVERED',
        paleographicPacketsRef: 'PALEO-PKT-01..06 (expertVerified: false, GATE-PLATE-NAJ-03)',
      },
      star52Triage,
      noSourceCellsByExhaustionClass,
    },
  };

  const packageSha256 = sha256Text(canonicalJson(payloadWithoutHash));
  return {
    ...payloadWithoutHash,
    packageSha256,
  };
}

export function verifyPhaseDE({ write = false, strictPrScope = false } = {}) {
  const obj = buildPhaseDEPacket();
  const expectedText = `${JSON.stringify(obj, null, 2)}\n`;
  const lineCount = expectedText.split('\n').length - 1;
  assert(lineCount < 4500, `JSON lineCount ${lineCount} must be strictly < 4500`);
  assert(!LOCAL_PATH_LEAK_RE.test(expectedText), 'Local path leak in generated JSON');
  scanForbiddenKeys(obj);
  assertGovernanceLocks(obj, 'top-level');

  if (write) {
    fs.writeFileSync(OUT_JSON_PATH, expectedText, 'utf8');
  }

  const { text: actualText } = readLfStrict('docs/engineering/release-preparation/supporting-phase-de-reconciliation-and-triage/supporting-phase-de-reconciliation-and-triage.v1.json');
  assert(actualText === expectedText, 'supporting-phase-de-reconciliation-and-triage.v1.json is out of date; re-run verify.mjs --write');

  if (strictPrScope) {
    const allowedPrefix = 'docs/engineering/release-preparation/supporting-phase-de-reconciliation-and-triage/';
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
    totalCanonicalCells: obj.workstreamD1SetReconciliation948.totalCanonicalCells,
    authorityV2BaseSha: obj.authorityV2BaseSha,
    locatorOnly34Remaining: obj.workstreamD2SourceRecoveryAndCohorts.locatorOnly34RemainingCount,
    sourceReady6CrossSchoolParallelFound: obj.workstreamD2SourceRecoveryAndCohorts.sourceReady6CrossSchoolParallelFoundCount,
    noSource400Triaged: Object.values(obj.workstreamE1NoSource400Triage.noSourceCellsByExhaustionClass).reduce((a, b) => a + b.length, 0),
    corpusFilesChecked: obj.workstreamD2SourceRecoveryAndCohorts.committedCorpusFilesCheckedCount,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const write = process.argv.includes('--write');
  const strictPrScope = process.argv.includes('--strict-pr-scope');
  const res = verifyPhaseDE({ write, strictPrScope });
  process.stdout.write(`${JSON.stringify(res, null, 2)}\n`);
}
