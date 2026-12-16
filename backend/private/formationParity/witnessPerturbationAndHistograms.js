// Pure, read-only private verification module for B3 formation witness perturbations,
// classical formationsV3 AST evaluation fixtures, and 518,400-state Sexagenary histograms.
// Lives outside backend/src on purpose: zero route/HTTP/env/fs-write surface, zero numeric scoring,
// and strict fail-closed governance locks (publication: 'WITHHELD', interpretationAllowed: false).
import { convertB3 } from '../../src/calendar/b3Calendar.js';
import { solarToLunar } from '../../src/engine/lunar.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { calculateTuVi } from '../../src/engine/tuviRules.mjs';
import { normalizeChart } from '../../src/engine/normalizeChart.js';
import { CUC_SO_MAP } from '../../src/engine/constants.js';
import { normalizeChi } from '../../src/engine/starNames.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import {
  TRUSTED_FORMATION_CONVENTIONS,
  TRUSTED_FORMATION_DEFINITIONS,
  evaluateFormation,
  prepareFormationChart,
  validateFormationDefinition
} from '../../src/knowledge/semantics/formationsV3/index.js';
import { canonicalJson, sha256Hex } from '../../src/knowledge/stars/starContent.js';
import { createInertSpecProbeToken, evaluateFormationV3ExtSpecProbe } from '../formationsV3Ext/index.js';

import committedWitnessesAndHistograms from '../../../docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/boundary-negative-witnesses-and-histograms.json' with { type: 'json' };
import committedAstExtSpecs from '../../../docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json' with { type: 'json' };
import committedClassicalWitnesses from '../../../docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-chart-witnesses.json' with { type: 'json' };
import committedStarStatus from '../../src/data/starStatus.json' with { type: 'json' };
import committedTuHoaMap from '../../src/data/tuHoaMap.json' with { type: 'json' };
import committedTuviRing from '../../src/data/tuviRing.json' with { type: 'json' };
import committedPhuRing from '../../src/data/phuRing.json' with { type: 'json' };
import committedLocMap from '../../src/data/locMap.json' with { type: 'json' };
import committedBsArray from '../../src/data/bsArray.json' with { type: 'json' };

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) {
      deepFreeze(value[key]);
    }
  }
  return value;
}

export const WITNESS_PERTURBATION_HISTOGRAMS_SCHEMA = 'b3.private-formation-witness-perturbation-histograms/1';
export const SEXAGENARY_TOTAL_STATES = 518400;
export const UNCONSTRAINED_TOTAL_STATES = 1036800;
export const EXPECTED_MINIMAL_PERTURBATION_TOTAL = 44;
export const EXPECTED_CONDITION_REMOVAL_DNA_COUNT = 28;
export const EXPECTED_PHA_CACH_BREAKER_EXCL_COUNT = 16;
export const EXPECTED_MP_SYNTHETIC_DEFINITIONS_COUNT = 28;
export const EXPECTED_CLASSICAL_AST_FIXTURES_TOTAL = 30;
export const EXPECTED_HISTOGRAMS_TOTAL = 85;
export const EXPECTED_CHART_WITNESS_TOTAL = 86;
export const EXPECTED_CLASSICAL_UNIQUE_CHARTS_TOTAL = 84;
export const EXPECTED_SWEEP_BINDINGS_TOTAL = 105;
export const EXPECTED_C16_WS3_LOC_TON_SUB_COUNT = 35232;
export const EXPECTED_C37_WS3_WITH_KHOA_TPTC_COUNT = 51816;
export const CANONICAL_85_HISTOGRAMS_SHA256 = '3f3bb38c8f496d34830690b40e3ce65fc6c717d210bb4c57a306894bdde1f8f4';

export const SNAPSHOT_LIMITS = deepFreeze({
  nodes: 524288,
  depth: 32,
  keys: 4096,
  string: 1 << 20,
  allowUndefined: false,
  truncate: false
});

export const CANONICAL_MENH_BRANCH_ORDER = deepFreeze([
  'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'
]);

export const CANONICAL_CUC_ORDER = deepFreeze([
  'Thủy nhị cục', 'Mộc tam cục', 'Kim tứ cục', 'Thổ ngũ cục', 'Hỏa lục cục'
]);

export const ZERO_COUNT_HISTOGRAM_PROOF_MAP = deepFreeze({
  V05_impossible_suu_ty_hoi: 'PROOF-09-V05-V38A-Suu',
  V38A_suu_ty_hoi_only_impossible: 'PROOF-09-V05-V38A-Suu',
  V48A_tuong_flank_impossible: 'PROOF-10-V48-all-an',
  V48B_quoc_an_flank_impossible: 'PROOF-10-V48-all-an',
  C04_all_miao_impossible: 'PROOF-07-combo-04-miao',
  C30_b3_default_impossible: 'PROOF-05-combo-30-default',
  C56_b3_same_impossible: 'PROOF-06-combo-56-same',
  DP07_literal_4sat_impossible: 'PROOF-03-dingpin-07-literal'
});

export const EXPECTED_IMPOSSIBILITY_PROOF_IDS = deepFreeze([
  'PROOF-01-dinggui-27',
  'PROOF-02-dingfu-04',
  'PROOF-03-dingpin-07-literal',
  'PROOF-04-combo-42-w1-flanks',
  'PROOF-05-combo-30-default',
  'PROOF-06-combo-56-same',
  'PROOF-07-combo-04-miao',
  'PROOF-08-dingfu-03-rev',
  'PROOF-09-V05-V38A-Suu',
  'PROOF-10-V48-all-an'
]);

export const FORBIDDEN_EVALUATIVE_TOKENS = deepFreeze([
  'advice', 'confidence', 'fortune', 'meaning', 'netpolarity',
  'pct', 'percent', 'percentage', 'percentages', 'polarity',
  'point', 'points', 'prob', 'probability', 'prose',
  'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating', 'ratings',
  'ratio', 'ratios', 'score', 'scores', 'strength', 'valence',
  'weight', 'weighting', 'weights'
]);

export const DENIED_AUTHORITY_OPTION_KEYS = deepFreeze([
  'approved',
  'approvedForInterpretation',
  'authenticated',
  'bookVerified',
  'd1Active',
  'd2Adopted',
  'd3NonNatalAuthorized',
  'd3TuHoaActive',
  'd5Adopted',
  'd7Adopted',
  'd7TemporalAdopted',
  'editorialRelease',
  'expertVerified',
  'formulaCheckedAgainstSource',
  'interpretationAllowed',
  'promotedToCatalog',
  'proseAllowed',
  'publication',
  'releasePermission',
  'rights',
  'runtimeActivated',
  'sourceAuthentication',
  'sp01Adopted',
  'temporalRuntimeActivated',
  'trustedD2Adopted',
  'trustedSourceEvidence',
  'yearlyFortuneProseEmitted'
]);

const FORBIDDEN_TOKEN_SET = new Set(FORBIDDEN_EVALUATIVE_TOKENS);
const DENIED_AUTHORITY_KEY_SET = new Set(DENIED_AUTHORITY_OPTION_KEYS);
const DENIED_ARTIFACT_TRUE_KEYS = new Set([
  'expertVerified',
  'authenticated',
  'bookVerified',
  'approvedForInterpretation',
  'formulaCheckedAgainstSource',
  'promotedToCatalog',
  'runtimeActivated',
  'temporalRuntimeActivated',
  'yearlyFortuneProseEmitted',
  'd3NonNatalAuthorized',
  'd7Adopted',
  'proseAllowed',
  'interpretationAllowed'
]);
const ALLOWED_EPISTEMIC_TAGS = new Set([
  'PRIMARY_VERIFIED_WITNESS',
  'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
  'UNRESOLVED_OR_GATED'
]);

const TRUSTED_DEF_IDS = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId));
const TRUSTED_FORMATION_IDS = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));

const CUC_NAME_TO_ID = Object.freeze({
  'Thủy nhị cục': 2,
  'Mộc tam cục': 3,
  'Kim tứ cục': 4,
  'Thổ ngũ cục': 5,
  'Hỏa lục cục': 6
});

const CANONICAL_CHI_BY_NORM = Object.freeze({
  Tí: 'Tý',
  Sửu: 'Sửu',
  Dần: 'Dần',
  Mão: 'Mão',
  Thìn: 'Thìn',
  Tị: 'Tỵ',
  Ngọ: 'Ngọ',
  Mùi: 'Mùi',
  Thân: 'Thân',
  Dậu: 'Dậu',
  Tuất: 'Tuất',
  Hợi: 'Hợi'
});

const ALL_MAJORS = Object.freeze([
  'Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh',
  'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương',
  'Thất Sát', 'Phá Quân'
]);

const BENEFIC_12 = Object.freeze([
  'Thái Dương', 'Thái Âm', 'Thiên Cơ', 'Thiên Đồng', 'Thiên Lương', 'Thiên Phủ',
  'Tử Vi', 'Vũ Khúc', 'Thiên Tướng', 'Văn Xương', 'Văn Khúc', 'Thiên Mã'
]);

const HISTOGRAM_DOMINANCE_PAIRS = Object.freeze([
  ['V07_menh_dan_only', 'V07_menh_cu_nhat'],
  ['V07_menh_cu_nhat', 'V07_menh_quan_cu_nhat'],
  ['V12B_suu_only_bug', 'V12A_suu_mui_menh'],
  ['V12A_suu_mui_menh', 'V12_w1_tumo_thuzo'],
  ['V12_108s_thin_tuat_opp', 'V12_w1_tumo_thuzo'],
  ['V38B_menh_only_opp', 'V38B_menh_quan_opp'],
  ['V48_w1_ps35_hinh_liem_menh_only', 'V48_w1_ps35_hinh_liem_menh_than'],
  ['C04_all_miao_impossible', 'C04_all_mvd'],
  ['C04_all_mvd', 'C04_triad_menh_th'],
  ['C10_menh_mao_day', 'C10_menh_mao'],
  ['C10_menh_mao', 'C10_menh_quan_mao'],
  ['C13_same_menh_clean', 'C13_same_menh'],
  ['C14_same_menh_clean', 'C14_same_menh'],
  ['C14_vukhu_cohost', 'C14_same_menh'],
  ['C16_ps13_strict_1_1_1_clean', 'C16_tptc_3hoa_all'],
  ['C16_tptc_3hoa_all', 'C16_ws3_loc_ton_sub'],
  ['C17_ps14_clean_no_kk_ky', 'C17_ps14_both_menh'],
  ['C21_w1_same_thin_tuat', 'C21_w1_tptc_thin_tuat'],
  ['C21_108s_sole_vu_tham_opp', 'C21_w1_tptc_thin_tuat'],
  ['C22_tc_tuong_flank_hinh_or_kinh_with_cu_ky', 'C22_hinh_or_kinh_with_any_ky_flank_tuong'],
  ['C35_ps27_opp_menh', 'C35_108s_tptc_menh'],
  ['C37_ws3_with_khoa_tptc', 'C37_ps44_xuong_khuc_tptc'],
  ['C46_menh_khuc_cu', 'C46_any_palace_khuc_cu'],
  ['C62_only_dong_menh_ty_hoi', 'C62_ps43_dong_luong_ty_hoi'],
  ['DP07_literal_4sat_impossible', 'DP07_relaxed_ge2_benefic12_ham'],
  ['DP07_relaxed_ge2_benefic12_ham', 'DP07_relaxed_ge2_nonhua17_ham']
]);

const HISTOGRAM_EQUALITY_PAIRS = Object.freeze([
  ['DG25_same_palace_loc_hoa', 'C17_ps14_both_menh'],
  ['DG25_ext_opp_loc_hoa', 'C17_ps15b_menh_opp']
]);

const SWEEP_KEY_TO_HISTOGRAM_KEY = Object.freeze({
  combo_02_b3: 'C02_108s_menh_tptc',
  combo_04_triad: 'C04_triad_menh_th',
  combo_04_miao: 'C04_all_miao_impossible',
  combo_04_mvd: 'C04_all_mvd',
  combo_10_menh: 'C10_menh_mao',
  combo_10_menh_quan: 'C10_menh_quan_mao',
  combo_10_day: 'C10_menh_mao_day',
  combo_13_alt_a: 'C13_same_menh_clean',
  combo_13_alt_b: 'C13_tam_hop_no_sat',
  combo_14_w1_same: 'C14_same_menh',
  combo_14_vukhu_cohost: 'C14_vukhu_cohost',
  combo_16_w1: 'C16_ps13_strict_1_1_1_clean',
  combo_17_ps14: 'C17_ps14_clean_no_kk_ky',
  combo_17_ps15a: 'C17_ps15a_108s_split_tai_quan',
  combo_17_ps15b: 'C17_ps15b_menh_opp',
  combo_21_w1_same: 'C21_w1_same_thin_tuat',
  combo_21_w1_tp: 'C21_w1_tptc_thin_tuat',
  combo_21_b3: 'C21_108s_sole_vu_tham_opp',
  combo_22_kinh_da: 'C22_kinh_da_flank_tuong',
  combo_23_ps18: 'C23_ps18_vcd_khong',
  combo_30_b3_default: 'C30_b3_default_impossible',
  combo_30_w1_ps24: 'C30_ps24_fan_bei_cu_tptc',
  combo_35_ps27: 'C35_ps27_opp_menh',
  combo_35_108s_tptc: 'C35_108s_tptc_menh',
  combo_37_ps44: 'C37_ps44_xuong_khuc_tptc',
  combo_37_khoa: 'C37_ws3_with_khoa_tptc',
  combo_46_menh: 'C46_menh_khuc_cu',
  combo_46_any: 'C46_any_palace_khuc_cu',
  combo_47_sole: 'C47_co_ty_hoi_sole',
  combo_47_w1: 'C47_w1_co_ty_dau',
  combo_50_ps45: 'C50_ps45_liem_sat_menh',
  combo_50_thiendi: 'C50_w1_thien_di_liem_hao',
  combo_56_b3_same: 'C56_b3_same_impossible',
  combo_56_t1_opp: 'C56_t1_song_hao_mao_dau',
  combo_56_w1_wenhao: 'C56_w1_wenhao_dan_mao',
  combo_62_ps43: 'C62_ps43_dong_luong_ty_hoi',
  'patterns-21': 'P21_khoi_viet_flank_menh',
  'patterns-27': 'P27_hoa_linh_flank_menh',
  'dinggui-08_next': 'DG08_ma_tuong_loc_next_or_same',
  'dinggui-08_prev': 'DG08_ma_tuong_loc_prev',
  'dinggui-25_nhihop': 'DG25_nhi_hop_loc_hoa',
  'dingfu-02_vukhu': 'DF02_w1_vukhu_flank',
  'dingfu-02_phu': 'DF02_w1_phu_mui_tai',
  'dingpin-07_w1_all4': 'DP07_literal_4sat_impossible',
  'dingpin-07_w1_ge2': 'DP07_relaxed_ge2_nonhua17_ham',
  V05_suu_ty_hoi: 'V05_impossible_suu_ty_hoi',
  V05_w1_suu_ty_dau: 'V05_w1_ps03_suu_ty_dau',
  V05_mui_mao_hoi: 'V05_mui_mao_hoi_combo06_overlap',
  V07_cu_nhat_menh: 'V07_menh_cu_nhat',
  V07_dan_only: 'V07_menh_dan_only',
  V11A_dan_than: 'V11_tan_bien_dan_than_menh_quan',
  V12A_suu_mui: 'V12A_suu_mui_menh',
  V12B_suu_only: 'V12B_suu_only_bug',
  V26_ma_khong_vong: 'V26_t1_tuan_triet',
  V34_w1_ps26_trine: 'V34_w1_ps26_dan_than_trine',
  V34_opp_t1: 'V34_t1_menh_quan_aspect',
  V38A_suu_ty_hoi: 'V38A_suu_ty_hoi_only_impossible',
  V38B_opp: 'V38B_menh_quan_opp',
  V48_tuong_flank: 'V48A_tuong_flank_impossible',
  V48_quoc_an_flank: 'V48B_quoc_an_flank_impossible',
  V48_dinggui15: 'V48_w1_ps35_hinh_liem_menh_than',
  V55_ngo: 'V55_menh_ngo_sun'
});

function buildQuarantinedPatterns() {
  return [
    { id: 'nihai_dir', regex: new RegExp(['lib', 'nihai'].join('/'), 'i') },
    { id: 'tianji_dir', regex: new RegExp(['docs', 'tianji-ziwei'].join('/'), 'i') },
    { id: 'classics_data_dir', regex: new RegExp(['lib', 'classics', 'data'].join('/'), 'i') },
    { id: 'ni_q', regex: new RegExp(['ni', 'quote'].join('_'), 'i') },
    { id: 'ni_h', regex: new RegExp(['\\bni', 'Haixia\\b'].join(''), 'i') },
    { id: 'isbn_quarantined', regex: new RegExp(['978988', '8317127'].join('')) },
    { id: 'shixing', regex: new RegExp(['shixing', 'ji'].join(''), 'i') },
    { id: 'qiankun', regex: new RegExp(['qiankun', 'youshu'].join(''), 'i') },
    { id: 'xinyitang', regex: new RegExp(['\u5fc3\u4e00', '\u5802'].join('')) },
    { id: 'heming', regex: new RegExp(['heming', 'knowledge'].join('-'), 'i') },
    { id: 'jsonl_zst', regex: new RegExp(['\\.jsonl', 'zst'].join('\\.'), 'i') },
    { id: 'file_uri', regex: new RegExp(['file:', '//'].join(''), 'i') }
  ];
}

const QUARANTINED_PATTERNS = buildQuarantinedPatterns();

const fix12 = (x) => (((x - 1) % 12) + 12) % 12 + 1;
const stripBr = (s) => {
  const idx = s.indexOf(' (');
  return idx >= 0 ? s.slice(0, idx) : s;
};
const boxStars = (box) => [...box.majorStars, ...box.goodStars, ...box.badStars].map(stripBr);
const sortedUnique = (xs) => [...new Set(xs)].sort();
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

function canonicalDocChi(chi) {
  const norm = normalizeChi(chi);
  return CANONICAL_CHI_BY_NORM[norm] ?? norm;
}

function splitIdentifierTokens(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function baseGovernanceEnvelope(status, ok, reasonCodes, problems) {
  return {
    schema: WITNESS_PERTURBATION_HISTOGRAMS_SCHEMA,
    ok,
    valid: ok,
    status,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    promotedToCatalog: false,
    expertVerified: false,
    interpretationAllowed: false,
    reasonCodes: sortedUnique(reasonCodes),
    problems: [...problems]
  };
}

/**
 * Defensively clones and validates caller options without invoking any getter or Proxy trap.
 */
function parseSafeCallerOptions(rawOptions, allowedKeys, argCount) {
  if (argCount > 1) {
    return {
      ok: false,
      status: 'NOT_EVALUABLE',
      reasonCode: 'INVALID_CALLER_OPTIONS',
      problem: 'At most one options object argument is accepted'
    };
  }
  if (rawOptions === undefined) {
    return { ok: true, options: {} };
  }
  if (!isPlainRecord(rawOptions)) {
    return {
      ok: false,
      status: 'NOT_EVALUABLE',
      reasonCode: 'INVALID_CALLER_OPTIONS',
      problem: 'Caller options must be a plain non-Proxy object'
    };
  }
  const snap = snapshotData(rawOptions, SNAPSHOT_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return {
      ok: false,
      status: 'NOT_EVALUABLE',
      reasonCode: 'INVALID_CALLER_OPTIONS',
      problem: 'Caller options failed bounded plain-data snapshot validation'
    };
  }
  const copied = snap.value;
  for (const key of Object.keys(copied)) {
    if (DENIED_AUTHORITY_KEY_SET.has(key)) {
      return {
        ok: false,
        status: 'BLOCKED',
        reasonCode: 'AUTHORITY_SPOOF_REJECTED',
        problem: `Caller option "${key}" cannot mint or spoof governance/domain authority`
      };
    }
    if (!allowedKeys.has(key)) {
      return {
        ok: false,
        status: 'NOT_EVALUABLE',
        reasonCode: 'INVALID_CALLER_OPTIONS',
        problem: `Unknown caller option "${key}"`
      };
    }
  }
  return { ok: true, options: copied };
}

function scanArtifactHygiene(artifact, label, expectedTopLocks, reasonCodes, problems) {
  if (!isPlainRecord(artifact)) {
    reasonCodes.push('MALFORMED_ARTIFACT');
    problems.push(`${label}: expected plain JSON object`);
    return;
  }
  for (const [k, exp] of Object.entries(expectedTopLocks)) {
    if (artifact[k] !== exp) {
      reasonCodes.push('GOVERNANCE_LOCK_VIOLATION');
      problems.push(`${label}.${k}: expected ${JSON.stringify(exp)}, got ${JSON.stringify(artifact[k])}`);
    }
  }

  const walk = (val, ptr) => {
    if (val === null || typeof val !== 'object') {
      if (typeof val === 'string') {
        for (const { id, regex } of QUARANTINED_PATTERNS) {
          if (regex.test(val)) {
            reasonCodes.push('QUARANTINED_REFERENCE_DETECTED');
            problems.push(`${ptr}: matched quarantined pattern "${id}"`);
          }
        }
      }
      return;
    }
    if (Array.isArray(val)) {
      for (let i = 0; i < val.length; i += 1) walk(val[i], `${ptr}[${i}]`);
      return;
    }
    for (const [k, v] of Object.entries(val)) {
      const childPtr = `${ptr}.${k}`;
      const toks = splitIdentifierTokens(k);
      if (toks.some((t) => FORBIDDEN_TOKEN_SET.has(t))) {
        reasonCodes.push('FORBIDDEN_EVALUATIVE_KEY');
        problems.push(`${childPtr}: forbidden evaluative key "${k}"`);
      }
      if (DENIED_ARTIFACT_TRUE_KEYS.has(k) && v === true) {
        reasonCodes.push('GOVERNANCE_LOCK_VIOLATION');
        problems.push(`${childPtr}: denied true governance flag "${k}"`);
      }
      if (k === 'sourceAuthentication' && v !== 'UNRESOLVED') {
        reasonCodes.push('GOVERNANCE_LOCK_VIOLATION');
        problems.push(`${childPtr}: sourceAuthentication must remain "UNRESOLVED"`);
      }
      if (k === 'rights' && v !== 'UNRESOLVED') {
        reasonCodes.push('GOVERNANCE_LOCK_VIOLATION');
        problems.push(`${childPtr}: rights must remain "UNRESOLVED"`);
      }
      if (k === 'editorialRelease' && v !== 'WITHHELD') {
        reasonCodes.push('GOVERNANCE_LOCK_VIOLATION');
        problems.push(`${childPtr}: editorialRelease must remain "WITHHELD"`);
      }
      walk(v, childPtr);
    }
  };
  walk(artifact, label);
}

/**
 * Casts a real solar birth input live through convertB3 + solarToLunar + hourBranchIndex +
 * calculateTuVi + normalizeChart + prepareFormationChart.
 */
function castRealSolarWitness(birthInput, label) {
  if (!isPlainRecord(birthInput)) {
    return { ok: false, error: `${label}: birthInput must be an object` };
  }
  const { year, month, day, hour, gender } = birthInput;
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    typeof hour !== 'number' ||
    !Number.isFinite(hour) ||
    hour < 0 ||
    hour >= 24 ||
    (gender !== 1 && gender !== -1)
  ) {
    return { ok: false, error: `${label}: invalid solar birthInput ${JSON.stringify(birthInput)}` };
  }

  const b3 = convertB3({ year, month, day });
  if (!b3.ok) {
    return { ok: false, error: `${label}: convertB3 failed (${b3.code})` };
  }
  const legacyLunar = solarToLunar(day, month, year);
  const solarToLunarParity = (
    b3.lunar.lunarDay === legacyLunar.lunarDay &&
    b3.lunar.lunarMonth === legacyLunar.lunarMonth &&
    b3.lunar.lunarYear === legacyLunar.lunarYear &&
    Boolean(b3.lunar.isLeapMonth) === Boolean(legacyLunar.isLeapMonth)
  );

  const hb = hourBranchIndex(hour);
  const tuviInfo = calculateTuVi(
    b3.lunar.canIndex,
    b3.lunar.chiIndex,
    b3.lunar.lunarDay,
    b3.lunar.lunarMonth,
    hb,
    gender,
    b3.lunar.isLeapMonth
  );
  const chart = normalizeChart({
    tuviInfo,
    lunarInfo: b3.lunar,
    input: { year, month, day, hour, gender }
  });
  if (!chart?.ok) {
    return { ok: false, error: `${label}: normalizeChart failed` };
  }
  const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
  if (!prepared.valid) {
    return { ok: false, error: `${label}: prepareFormationChart failed (${JSON.stringify(prepared.errors)})` };
  }

  const menhPalace = chart.palaces.find((p) => p.id === chart.menhPalaceId);
  const thanPalace = chart.palaces.find((p) => p.id === chart.thanPalaceId);
  const cucName = typeof tuviInfo.cucInfo === 'string' ? tuviInfo.cucInfo : (tuviInfo.cucInfo?.name ?? null);

  return {
    ok: true,
    tuviInfo,
    chart,
    handle: prepared.handle,
    provenance: {
      solarInput: { year, month, day, hour, gender },
      lunarDate: {
        lunarYear: b3.lunar.lunarYear,
        lunarMonth: b3.lunar.lunarMonth,
        lunarDay: b3.lunar.lunarDay,
        isLeapMonth: Boolean(b3.lunar.isLeapMonth)
      },
      calendarConvention: b3.calendar.convention,
      calendarCertainty: b3.calendar.certainty,
      solarToLunarParity,
      canIndex: b3.lunar.canIndex,
      chiIndex: b3.lunar.chiIndex,
      canYear: b3.lunar.canName,
      chiYear: b3.lunar.chiName,
      hourBranchId: hb,
      menhBranchId: Number(menhPalace.branchId),
      menhBranch: menhPalace.branchName,
      menhBranchDoc: canonicalDocChi(menhPalace.branchName),
      thanBranchId: Number(thanPalace.branchId),
      thanBranch: thanPalace.branchName,
      thanBranchDoc: canonicalDocChi(thanPalace.branchName),
      cucName
    }
  };
}

function makeCompleteSyntheticSourceMap(definitionId) {
  return new Map([[definitionId, { state: 'COMPLETE', digestVerified: true, literalFound: true }]]);
}

function computePerturbationDiff(posInput, negInput, posProv, negProv) {
  const changedFields = [];
  const deltaTokens = [];

  if (posInput.year !== negInput.year) {
    const d = negInput.year - posInput.year;
    changedFields.push({ field: 'year', from: posInput.year, to: negInput.year, step: d });
    deltaTokens.push(`year:${d > 0 ? '+' : ''}${d}y`);
  }
  if (posInput.month !== negInput.month) {
    const d = negInput.month - posInput.month;
    changedFields.push({ field: 'month', from: posInput.month, to: negInput.month, step: d });
    deltaTokens.push(`month:${d > 0 ? '+' : ''}${d}m`);
  }
  if (posInput.day !== negInput.day) {
    const d = negInput.day - posInput.day;
    changedFields.push({ field: 'day', from: posInput.day, to: negInput.day, step: d });
    deltaTokens.push(`day:${d > 0 ? '+' : ''}${d}d`);
  }
  if (posInput.hour !== negInput.hour) {
    const d = negInput.hour - posInput.hour;
    changedFields.push({ field: 'hour', from: posInput.hour, to: negInput.hour, step: d });
    deltaTokens.push(`hour:${d > 0 ? '+' : ''}${d}h`);
  }
  if (posInput.gender !== negInput.gender) {
    changedFields.push({
      field: 'gender',
      from: posInput.gender,
      to: negInput.gender,
      step: negInput.gender - posInput.gender
    });
    deltaTokens.push('gender:flip');
  }

  const computedInputDelta = deltaTokens.join('_');
  const isAtomicStep = (entry) => {
    if (entry.field === 'year' || entry.field === 'month' || entry.field === 'day') {
      return Math.abs(entry.step) === 1;
    }
    if (entry.field === 'hour') {
      return Math.abs(entry.step) === 2;
    }
    if (entry.field === 'gender') {
      return entry.from === -entry.to;
    }
    return false;
  };

  const isSingleFieldPerturbation = changedFields.length === 1 && isAtomicStep(changedFields[0]);
  const isCoupledMenhPreservingPerturbation = (
    changedFields.length === 2 &&
    changedFields[0].field === 'month' &&
    changedFields[1].field === 'hour' &&
    isAtomicStep(changedFields[0]) &&
    isAtomicStep(changedFields[1]) &&
    posProv.menhBranchDoc === negProv.menhBranchDoc
  );

  return {
    computedInputDelta,
    changedFields,
    changedFieldCount: changedFields.length,
    isSingleFieldPerturbation,
    isCoupledMenhPreservingPerturbation,
    isMinimalPerturbation: isSingleFieldPerturbation || isCoupledMenhPreservingPerturbation,
    menhBranchChanged: posProv.menhBranchDoc !== negProv.menhBranchDoc,
    thanBranchChanged: posProv.thanBranchDoc !== negProv.thanBranchDoc,
    canChiChanged: posProv.canYear !== negProv.canYear || posProv.chiYear !== negProv.chiYear,
    cucChanged: posProv.cucName !== negProv.cucName
  };
}

// ---------- 1. verifyAll44MinimalPerturbationPairs ----------

const MP_ALLOWED_OPTION_KEYS = new Set(['witnessesArtifact']);

export function verifyAll44MinimalPerturbationPairs(rawOptions) {
  const parsed = parseSafeCallerOptions(rawOptions, MP_ALLOWED_OPTION_KEYS, arguments.length);
  if (!parsed.ok) {
    return deepFreeze({
      ...baseGovernanceEnvelope(parsed.status, false, [parsed.reasonCode], [parsed.problem]),
      totalPairs: 0,
      verifiedPairsCount: 0,
      conditionRemovalDnaCount: 0,
      phaCachBreakerExclCount: 0,
      syntheticDefinitionsCount: 0,
      pairs: []
    });
  }

  const artifact = parsed.options.witnessesArtifact ?? committedWitnessesAndHistograms;
  const reasonCodes = [];
  const problems = [];

  scanArtifactHygiene(
    artifact,
    'witnessesArtifact',
    {
      schema: 'b3.formations-ast-ext-witnesses-histograms/1',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      editorialRelease: 'WITHHELD',
      promotedToCatalog: false,
      expertVerified: false,
      sourceFidelity: 'NOT_REVIEWED',
      traditionalValidation: 'NONE',
      interpretationAllowed: false
    },
    reasonCodes,
    problems
  );

  const mpSection = artifact?.minimalPerturbationWitnesses;
  if (!isPlainRecord(mpSection)) {
    reasonCodes.push('MISSING_MINIMAL_PERTURBATION_SECTION');
    problems.push('minimalPerturbationWitnesses section is missing or not an object');
    return deepFreeze({
      ...baseGovernanceEnvelope('TAMPER_DETECTED', false, reasonCodes, problems),
      totalPairs: 0,
      verifiedPairsCount: 0,
      conditionRemovalDnaCount: 0,
      phaCachBreakerExclCount: 0,
      syntheticDefinitionsCount: 0,
      pairs: []
    });
  }

  const rawDefs = Array.isArray(mpSection.mpSyntheticDefinitions) ? mpSection.mpSyntheticDefinitions : [];
  const rawPairs = Array.isArray(mpSection.pairs) ? mpSection.pairs : [];

  if (rawDefs.length !== EXPECTED_MP_SYNTHETIC_DEFINITIONS_COUNT) {
    reasonCodes.push('MP_SYNTHETIC_DEFINITION_COUNT_MISMATCH');
    problems.push(`Expected ${EXPECTED_MP_SYNTHETIC_DEFINITIONS_COUNT} mpSyntheticDefinitions, got ${rawDefs.length}`);
  }
  if (rawPairs.length !== EXPECTED_MINIMAL_PERTURBATION_TOTAL || mpSection.totalPairs !== EXPECTED_MINIMAL_PERTURBATION_TOTAL) {
    reasonCodes.push('MP_PAIR_COUNT_MISMATCH');
    problems.push(`Expected ${EXPECTED_MINIMAL_PERTURBATION_TOTAL} minimal perturbation pairs, got ${rawPairs.length} (declared totalPairs=${mpSection.totalPairs})`);
  }

  const defsByKey = new Map();
  const seenDefIds = new Set();
  for (let i = 0; i < rawDefs.length; i += 1) {
    const entry = rawDefs[i];
    const defKey = entry?.definitionKey;
    const def = entry?.definition;
    if (!isNonEmptyString(defKey) || !isPlainRecord(def)) {
      reasonCodes.push('MP_SYNTHETIC_DEFINITION_INVALID');
      problems.push(`mpSyntheticDefinitions[${i}]: missing definitionKey or definition object`);
      continue;
    }
    if (defsByKey.has(defKey) || seenDefIds.has(def.definitionId)) {
      reasonCodes.push('MP_SYNTHETIC_DEFINITION_DUPLICATE');
      problems.push(`Duplicate MP synthetic definition "${defKey}" / "${def.definitionId}"`);
      continue;
    }
    if (
      !String(def.definitionId ?? '').startsWith('SYNTH-') ||
      !String(def.formationId ?? '').startsWith('synthetic_') ||
      def.usage !== 'synthetic_test_fixture'
    ) {
      reasonCodes.push('MP_SYNTHETIC_DEFINITION_INVALID');
      problems.push(`MP definition "${defKey}" must use SYNTH-* / synthetic_* / synthetic_test_fixture`);
      continue;
    }
    if (TRUSTED_DEF_IDS.has(def.definitionId) || TRUSTED_FORMATION_IDS.has(def.formationId)) {
      reasonCodes.push('DEFINITION_ID_COLLISION');
      problems.push(`MP definition "${def.definitionId}" collides with committed formationsV3 catalog`);
      continue;
    }
    const check = validateFormationDefinition(def, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    if (!check.valid) {
      reasonCodes.push('MP_SYNTHETIC_DEFINITION_INVALID');
      problems.push(`MP definition "${def.definitionId}" failed validateFormationDefinition: ${JSON.stringify(check.errors)}`);
      continue;
    }
    defsByKey.set(defKey, def);
    seenDefIds.add(def.definitionId);
  }

  const seenPairIds = new Set();
  const pairReports = [];
  let dnaCount = 0;
  let exclCount = 0;
  let verifiedPairsCount = 0;

  for (let i = 0; i < rawPairs.length; i += 1) {
    const pair = rawPairs[i];
    const label = `pairs[${i}](${pair?.pairId ?? 'unknown'})`;
    if (!isPlainRecord(pair) || !isNonEmptyString(pair.pairId)) {
      reasonCodes.push('MP_PAIR_MALFORMED');
      problems.push(`${label}: malformed pair entry`);
      continue;
    }
    if (seenPairIds.has(pair.pairId)) {
      reasonCodes.push('MP_PAIR_DUPLICATE');
      problems.push(`${label}: duplicate pairId "${pair.pairId}"`);
      continue;
    }
    seenPairIds.add(pair.pairId);

    if (!ALLOWED_EPISTEMIC_TAGS.has(pair.epistemicTag)) {
      reasonCodes.push('INVALID_EPISTEMIC_TAG');
      problems.push(`${label}: invalid epistemicTag "${pair.epistemicTag}"`);
    }

    const def = defsByKey.get(pair.definitionKey);
    if (!def || def.definitionId !== pair.definitionId) {
      reasonCodes.push('MP_DEFINITION_BINDING_MISMATCH');
      problems.push(`${label}: definitionKey "${pair.definitionKey}" / definitionId "${pair.definitionId}" mismatch`);
      continue;
    }

    if (pair.perturbationType === 'CONDITION_REMOVAL_DNA') dnaCount += 1;
    else if (pair.perturbationType === 'PHA_CACH_BREAKER_EXCL') exclCount += 1;
    else {
      reasonCodes.push('MP_PERTURBATION_TYPE_INVALID');
      problems.push(`${label}: unknown perturbationType "${pair.perturbationType}"`);
      continue;
    }

    const posCast = castRealSolarWitness(pair.posChart, `${label}.posChart`);
    const negCast = castRealSolarWitness(pair.negChart, `${label}.negChart`);
    if (!posCast.ok || !negCast.ok) {
      reasonCodes.push('WITNESS_CHART_CAST_FAILED');
      if (!posCast.ok) problems.push(posCast.error);
      if (!negCast.ok) problems.push(negCast.error);
      continue;
    }

    let pairClean = true;
    for (const [side, liveProv, cachedMeta] of [
      ['posCastMeta', posCast.provenance, pair.posCastMeta],
      ['negCastMeta', negCast.provenance, pair.negCastMeta]
    ]) {
      if (!isPlainRecord(cachedMeta)) {
        pairClean = false;
        reasonCodes.push('MP_CAST_META_MISMATCH');
        problems.push(`${label}.${side}: missing cached cast metadata`);
        continue;
      }
      if (
        liveProv.canYear !== cachedMeta.canYear ||
        normalizeChi(liveProv.chiYear) !== normalizeChi(cachedMeta.chiYear) ||
        normalizeChi(liveProv.menhBranch) !== normalizeChi(cachedMeta.menhBranch) ||
        normalizeChi(liveProv.thanBranch) !== normalizeChi(cachedMeta.thanBranch) ||
        liveProv.cucName !== cachedMeta.cucInfo
      ) {
        pairClean = false;
        reasonCodes.push('MP_CAST_META_MISMATCH');
        problems.push(`${label}.${side}: live cast metadata mismatch against declared ${side}`);
      }
    }

    const diff = computePerturbationDiff(pair.posChart, pair.negChart, posCast.provenance, negCast.provenance);
    if (!diff.isMinimalPerturbation || diff.computedInputDelta !== pair.minimalInputDelta) {
      pairClean = false;
      reasonCodes.push('MP_PERTURBATION_DELTA_MISMATCH');
      problems.push(
        `${label}: expected minimal perturbation "${pair.minimalInputDelta}", computed "${diff.computedInputDelta}" (minimal=${diff.isMinimalPerturbation})`
      );
    }

    const completeSources = makeCompleteSyntheticSourceMap(def.definitionId);
    const posNoSrcV1 = evaluateFormation(def.definitionId, posCast.handle, { definitions: [def], sources: new Map() });
    const posWithSrcV1 = evaluateFormation(def.definitionId, posCast.handle, { definitions: [def], sources: completeSources });
    const negNoSrcV1 = evaluateFormation(def.definitionId, negCast.handle, { definitions: [def], sources: new Map() });
    const negWithSrcV1 = evaluateFormation(def.definitionId, negCast.handle, { definitions: [def], sources: completeSources });

    const blockedByTuHoa = Array.isArray(posWithSrcV1.blockedOperands)
      && posWithSrcV1.blockedOperands.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa');
    let posNoSrc = posNoSrcV1;
    let posWithSrc = posWithSrcV1;
    let negNoSrc = negNoSrcV1;
    let negWithSrc = negWithSrcV1;
    if (blockedByTuHoa) {
      if (posWithSrcV1.status !== 'UNRESOLVED') {
        pairClean = false;
        reasonCodes.push('MP_V1_TUHOA_BYPASS_NOT_CLOSED');
        problems.push(`${label}: expected V1 BLOCKED_OPERAND:tu_hoa to fail closed UNRESOLVED`);
      }
      const noSrcToken = createInertSpecProbeToken({ d3TuHoaActive: true });
      const withSrcToken = createInertSpecProbeToken({ d3TuHoaActive: true, trustedSourceEvidence: true });
      const posBundle = { handle: posCast.handle };
      const negBundle = { handle: negCast.handle };
      const evalMpSide = (bundle, sourcesMap, token, canYear) => {
        const unanimous = evaluateFormationV3ExtSpecProbe(def, bundle, { sources: sourcesMap, probeToken: token });
        if (
          unanimous.status === 'UNRESOLVED'
          && Array.isArray(unanimous.reasonCodes)
          && unanimous.reasonCodes.includes('TU_HOA_PROFILE_DEPENDENT')
          && canYear === 'Canh'
        ) {
          return evaluateFormationV3ExtSpecProbe(def, bundle, {
            sources: sourcesMap,
            tuHoaProfileId: 'quanshu-ming-w1-ai',
            probeToken: token
          });
        }
        return unanimous;
      };
      posNoSrc = evalMpSide(posBundle, new Map(), noSrcToken, posCast.provenance?.canYear);
      posWithSrc = evalMpSide(posBundle, completeSources, withSrcToken, posCast.provenance?.canYear);
      negNoSrc = evalMpSide(negBundle, new Map(), noSrcToken, negCast.provenance?.canYear);
      negWithSrc = evalMpSide(negBundle, completeSources, withSrcToken, negCast.provenance?.canYear);
    }

    const expectedNegStatus = pair.perturbationType === 'PHA_CACH_BREAKER_EXCL' ? 'EXCLUDED' : 'DOES_NOT_APPLY';

    if (pair.statusWithoutSource !== 'UNRESOLVED' || posNoSrc.status !== 'UNRESOLVED' || posNoSrc.readings?.[0]?.outcome !== 'APPLIES') {
      pairClean = false;
      reasonCodes.push('MP_POSITIVE_WITHOUT_SOURCE_MISMATCH');
      problems.push(`${label}: positive without source expected UNRESOLVED/APPLIES, got ${posNoSrc.status}/${posNoSrc.readings?.[0]?.outcome}`);
    }
    if (pair.statusWithCompleteSource !== 'APPLIES' || posWithSrc.status !== 'APPLIES' || posWithSrc.readings?.[0]?.outcome !== 'APPLIES') {
      pairClean = false;
      reasonCodes.push('MP_POSITIVE_OUTCOME_MISMATCH');
      problems.push(`${label}: positive with complete source expected APPLIES, got ${posWithSrc.status} (declared=${pair.statusWithCompleteSource})`);
    }
    if (
      pair.negativeStatusWithCompleteSource !== expectedNegStatus ||
      negWithSrc.status !== expectedNegStatus ||
      negNoSrc.status !== expectedNegStatus ||
      negWithSrc.readings?.[0]?.outcome !== expectedNegStatus
    ) {
      pairClean = false;
      reasonCodes.push('MP_NEGATIVE_OUTCOME_MISMATCH');
      problems.push(
        `${label}: negative expected ${expectedNegStatus}, got ${negWithSrc.status} (declared=${pair.negativeStatusWithCompleteSource})`
      );
    }

    if (expectedNegStatus === 'DOES_NOT_APPLY' && negWithSrc.readings?.[0]?.condition?.status !== 'NO_MATCH') {
      pairClean = false;
      reasonCodes.push('MP_CONDITION_TRACE_MISMATCH');
      problems.push(`${label}: CONDITION_REMOVAL_DNA expected negChart condition.status=NO_MATCH, got ${negWithSrc.readings?.[0]?.condition?.status}`);
    }
    if (
      expectedNegStatus === 'EXCLUDED' &&
      (negWithSrc.readings?.[0]?.condition?.status !== 'MATCH' || negWithSrc.readings?.[0]?.exclusion?.status !== 'MATCH')
    ) {
      pairClean = false;
      reasonCodes.push('MP_EXCLUSION_TRACE_MISMATCH');
      problems.push(
        `${label}: PHA_CACH_BREAKER_EXCL expected condition=MATCH & exclusion=MATCH, got ${negWithSrc.readings?.[0]?.condition?.status}/${negWithSrc.readings?.[0]?.exclusion?.status}`
      );
    }

    if (
      posNoSrc.interpretationAllowed !== false ||
      posWithSrc.interpretationAllowed !== false ||
      negNoSrc.interpretationAllowed !== false ||
      negWithSrc.interpretationAllowed !== false
    ) {
      pairClean = false;
      reasonCodes.push('GOVERNANCE_LOCK_VIOLATION');
      problems.push(`${label}: evaluateFormation leaked interpretationAllowed !== false`);
    }

    if (pairClean) verifiedPairsCount += 1;

    pairReports.push({
      pairId: pair.pairId,
      definitionKey: pair.definitionKey,
      definitionId: def.definitionId,
      perturbationType: pair.perturbationType,
      minimalInputDelta: pair.minimalInputDelta,
      verified: pairClean,
      posStatusWithoutSource: posNoSrc.status,
      posStatusWithCompleteSource: posWithSrc.status,
      negStatusWithoutSource: negNoSrc.status,
      negStatusWithCompleteSource: negWithSrc.status,
      negConditionStatus: negWithSrc.readings?.[0]?.condition?.status ?? null,
      negExclusionStatus: negWithSrc.readings?.[0]?.exclusion?.status ?? null,
      posProvenance: posCast.provenance,
      negProvenance: negCast.provenance,
      perturbationDiff: diff,
      interpretationAllowed: false
    });
  }

  if (
    dnaCount !== EXPECTED_CONDITION_REMOVAL_DNA_COUNT ||
    mpSection.dnaPairsCount !== EXPECTED_CONDITION_REMOVAL_DNA_COUNT ||
    exclCount !== EXPECTED_PHA_CACH_BREAKER_EXCL_COUNT ||
    mpSection.exclPairsCount !== EXPECTED_PHA_CACH_BREAKER_EXCL_COUNT
  ) {
    reasonCodes.push('MP_PERTURBATION_SPLIT_MISMATCH');
    problems.push(
      `Expected 28 DNA + 16 EXCL pairs, got ${dnaCount} DNA (declared=${mpSection.dnaPairsCount}) + ${exclCount} EXCL (declared=${mpSection.exclPairsCount})`
    );
  }

  const ok = problems.length === 0 && verifiedPairsCount === EXPECTED_MINIMAL_PERTURBATION_TOTAL;
  return deepFreeze({
    ...baseGovernanceEnvelope(ok ? 'VERIFIED' : 'TAMPER_DETECTED', ok, reasonCodes, problems),
    totalPairs: rawPairs.length,
    verifiedPairsCount,
    conditionRemovalDnaCount: dnaCount,
    phaCachBreakerExclCount: exclCount,
    syntheticDefinitionsCount: defsByKey.size,
    pairs: pairReports
  });
}

export function assertAll44MinimalPerturbationPairs(options) {
  const res = arguments.length === 0 ? verifyAll44MinimalPerturbationPairs() : verifyAll44MinimalPerturbationPairs(options);
  if (!res.valid) {
    throw new Error(`Minimal perturbation verification failed (${res.reasonCodes.join(', ')}): ${res.problems.join('; ')}`);
  }
  return res;
}

// ---------- 2. verify30ClassicalAstFixtures ----------

const AST_FX_ALLOWED_OPTION_KEYS = new Set(['classicalWitnessesArtifact']);

export function verify30ClassicalAstFixtures(rawOptions) {
  const parsed = parseSafeCallerOptions(rawOptions, AST_FX_ALLOWED_OPTION_KEYS, arguments.length);
  if (!parsed.ok) {
    return deepFreeze({
      ...baseGovernanceEnvelope(parsed.status, false, [parsed.reasonCode], [parsed.problem]),
      totalFixtures: 0,
      verifiedFixturesCount: 0,
      uniqueRealChartsVerifiedCount: 0,
      positiveWithCompleteSourceCounts: { APPLIES: 0, UNRESOLVED: 0 },
      negativeCounts: { DOES_NOT_APPLY: 0, EXCLUDED: 0, UNRESOLVED: 0 },
      fixtures: []
    });
  }

  const artifact = parsed.options.classicalWitnessesArtifact ?? committedClassicalWitnesses;
  const reasonCodes = [];
  const problems = [];

  if (!isPlainRecord(artifact)) {
    return deepFreeze({
      ...baseGovernanceEnvelope('TAMPER_DETECTED', false, ['MALFORMED_ARTIFACT'], ['classicalWitnessesArtifact must be a plain object']),
      totalFixtures: 0,
      verifiedFixturesCount: 0,
      uniqueRealChartsVerifiedCount: 0,
      positiveWithCompleteSourceCounts: { APPLIES: 0, UNRESOLVED: 0 },
      negativeCounts: { DOES_NOT_APPLY: 0, EXCLUDED: 0, UNRESOLVED: 0 },
      fixtures: []
    });
  }

  if (artifact.schema !== 'b3.classical-formation-chart-witnesses/2' || artifact.packageId !== 'classical-formations-predicates-v2') {
    reasonCodes.push('SCHEMA_MISMATCH');
    problems.push(`Unexpected classicalWitnessesArtifact schema="${artifact.schema}" or packageId="${artifact.packageId}"`);
  }
  scanArtifactHygiene(artifact, 'classicalWitnessesArtifact', {}, reasonCodes, problems);
  scanArtifactHygiene(
    artifact.policyCompliance,
    'classicalWitnessesArtifact.policyCompliance',
    {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      editorialRelease: 'WITHHELD',
      promotedToCatalog: false,
      expertVerified: false,
      sourceFidelity: 'NOT_REVIEWED',
      traditionalValidation: 'NONE'
    },
    reasonCodes,
    problems
  );

  const uniqueCharts = Array.isArray(artifact.uniqueRealCharts) ? artifact.uniqueRealCharts : [];
  if (uniqueCharts.length !== EXPECTED_CLASSICAL_UNIQUE_CHARTS_TOTAL) {
    reasonCodes.push('CLASSICAL_CHART_COUNT_MISMATCH');
    problems.push(`Expected ${EXPECTED_CLASSICAL_UNIQUE_CHARTS_TOTAL} uniqueRealCharts, got ${uniqueCharts.length}`);
  }

  const chartCasts = new Map();
  const seenSolarSigs = new Set();
  for (let i = 0; i < uniqueCharts.length; i += 1) {
    const w = uniqueCharts[i];
    const cwId = w?.chartWitnessId;
    if (!isPlainRecord(w) || !isNonEmptyString(cwId) || chartCasts.has(cwId)) {
      reasonCodes.push('CLASSICAL_CHART_MALFORMED');
      problems.push(`uniqueRealCharts[${i}]: missing or duplicate chartWitnessId`);
      continue;
    }
    const sig = JSON.stringify([w.year, w.month, w.day, w.hour, w.gender]);
    if (seenSolarSigs.has(sig)) {
      reasonCodes.push('DUPLICATE_SOLAR_WITNESS');
      problems.push(`${cwId}: duplicate solar input ${sig}`);
    }
    seenSolarSigs.add(sig);

    const cast = castRealSolarWitness(w, cwId);
    if (!cast.ok) {
      reasonCodes.push('WITNESS_CHART_CAST_FAILED');
      problems.push(cast.error);
      continue;
    }
    const prov = cast.provenance;
    if (
      prov.canYear !== w.expectedCanYear ||
      normalizeChi(prov.chiYear) !== normalizeChi(w.expectedChiYear) ||
      normalizeChi(prov.menhBranch) !== normalizeChi(w.expectedMenhBranch) ||
      normalizeChi(prov.thanBranch) !== normalizeChi(w.expectedThanBranch) ||
      prov.cucName !== w.expectedCuc ||
      prov.calendarCertainty !== w.expectedCalendarCertainty
    ) {
      reasonCodes.push('WITNESS_METADATA_MISMATCH');
      problems.push(`${cwId}: live cast metadata disagrees with expected witness fields`);
      continue;
    }
    chartCasts.set(cwId, cast);
  }

  const rawFixtures = Array.isArray(artifact.astEvaluationFixtures) ? artifact.astEvaluationFixtures : [];
  if (rawFixtures.length !== EXPECTED_CLASSICAL_AST_FIXTURES_TOTAL) {
    reasonCodes.push('AST_FIXTURE_COUNT_MISMATCH');
    problems.push(`Expected ${EXPECTED_CLASSICAL_AST_FIXTURES_TOTAL} astEvaluationFixtures, got ${rawFixtures.length}`);
  }

  const seenEvalKeys = new Set();
  const seenFxDefIds = new Set();
  const posCounts = { APPLIES: 0, UNRESOLVED: 0 };
  const negCounts = { DOES_NOT_APPLY: 0, EXCLUDED: 0, UNRESOLVED: 0 };
  const fixtureReports = [];
  let verifiedFixturesCount = 0;

  for (let i = 0; i < rawFixtures.length; i += 1) {
    const fx = rawFixtures[i];
    const label = `astEvaluationFixtures[${i}](${fx?.evaluationKey ?? 'unknown'})`;
    const def = fx?.definition;
    if (!isPlainRecord(fx) || !isNonEmptyString(fx.evaluationKey) || !isPlainRecord(def)) {
      reasonCodes.push('AST_FIXTURE_MALFORMED');
      problems.push(`${label}: malformed fixture or missing definition`);
      continue;
    }
    if (seenEvalKeys.has(fx.evaluationKey) || seenFxDefIds.has(def.definitionId)) {
      reasonCodes.push('AST_FIXTURE_DUPLICATE');
      problems.push(`${label}: duplicate evaluationKey or definitionId`);
      continue;
    }
    seenEvalKeys.add(fx.evaluationKey);
    seenFxDefIds.add(def.definitionId);

    if (
      !String(def.definitionId ?? '').startsWith('SYNTH-') ||
      !String(def.formationId ?? '').startsWith('synthetic_') ||
      def.usage !== 'synthetic_test_fixture'
    ) {
      reasonCodes.push('AST_FIXTURE_DEFINITION_INVALID');
      problems.push(`${label}: definition must use SYNTH-* / synthetic_* / synthetic_test_fixture`);
      continue;
    }
    if (TRUSTED_DEF_IDS.has(def.definitionId) || TRUSTED_FORMATION_IDS.has(def.formationId)) {
      reasonCodes.push('DEFINITION_ID_COLLISION');
      problems.push(`${label}: collides with committed formationsV3 catalog`);
      continue;
    }
    const defVal = validateFormationDefinition(def, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    if (!defVal.valid) {
      reasonCodes.push('AST_FIXTURE_DEFINITION_INVALID');
      problems.push(`${label}: failed validateFormationDefinition: ${JSON.stringify(defVal.errors)}`);
      continue;
    }

    if (fx.positiveChartWitnessId === fx.negativeChartWitnessId) {
      reasonCodes.push('AST_FIXTURE_IDENTICAL_WITNESS_IDS');
      problems.push(`${label}: positiveChartWitnessId and negativeChartWitnessId must be distinct`);
      continue;
    }
    const posCast = chartCasts.get(fx.positiveChartWitnessId);
    const negCast = chartCasts.get(fx.negativeChartWitnessId);
    if (!posCast || !negCast) {
      reasonCodes.push('AST_FIXTURE_MISSING_WITNESS');
      problems.push(`${label}: unknown positive (${fx.positiveChartWitnessId}) or negative (${fx.negativeChartWitnessId}) witness`);
      continue;
    }

    const completeSources = makeCompleteSyntheticSourceMap(def.definitionId);
    const posNoSrcV1 = evaluateFormation(def.definitionId, posCast.handle, { definitions: [def], sources: new Map() });
    const posWithSrcV1 = evaluateFormation(def.definitionId, posCast.handle, { definitions: [def], sources: completeSources });
    const negNoSrcV1 = evaluateFormation(def.definitionId, negCast.handle, { definitions: [def], sources: new Map() });
    const negWithSrcV1 = evaluateFormation(def.definitionId, negCast.handle, { definitions: [def], sources: completeSources });

    const usesExplicitTuHoaOp = JSON.stringify(def.readings ?? []).includes('"op":"tu_hoa"');
    const v1TuHoaBlocked = Array.isArray(posWithSrcV1.blockedOperands)
      && posWithSrcV1.blockedOperands.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa');
    let posNoSrc = posNoSrcV1;
    let posWithSrc = posWithSrcV1;
    let negNoSrc = negNoSrcV1;
    let negWithSrc = negWithSrcV1;
    if (!usesExplicitTuHoaOp && v1TuHoaBlocked && fx.expectedPositiveTopStatusWithCompleteSource === 'APPLIES') {
      const noSrcToken = createInertSpecProbeToken({ d3TuHoaActive: true });
      const withSrcToken = createInertSpecProbeToken({ d3TuHoaActive: true, trustedSourceEvidence: true });
      const posBundle = { handle: posCast.handle };
      const negBundle = { handle: negCast.handle };
      const evalFxSide = (bundle, sourcesMap, token, canYear) => {
        const unanimous = evaluateFormationV3ExtSpecProbe(def, bundle, { sources: sourcesMap, probeToken: token });
        if (
          unanimous.status === 'UNRESOLVED'
          && Array.isArray(unanimous.reasonCodes)
          && unanimous.reasonCodes.includes('TU_HOA_PROFILE_DEPENDENT')
          && canYear === 'Canh'
        ) {
          return evaluateFormationV3ExtSpecProbe(def, bundle, {
            sources: sourcesMap,
            tuHoaProfileId: 'quanshu-ming-w1-ai',
            probeToken: token
          });
        }
        return unanimous;
      };
      posNoSrc = evalFxSide(posBundle, new Map(), noSrcToken, posCast.provenance?.canYear);
      posWithSrc = evalFxSide(posBundle, completeSources, withSrcToken, posCast.provenance?.canYear);
      negNoSrc = evalFxSide(negBundle, new Map(), noSrcToken, negCast.provenance?.canYear);
      negWithSrc = evalFxSide(negBundle, completeSources, withSrcToken, negCast.provenance?.canYear);
    }

    const actualPosReading = posNoSrc.readings?.[0]?.outcome ?? null;
    const actualNegReading = negNoSrc.readings?.[0]?.outcome ?? null;
    const actualBlocked = posNoSrc.blockedOperands.map((b) => b.reasonCode);
    const expectedBlocked = Array.isArray(fx.expectedBlockedOperands) ? fx.expectedBlockedOperands : null;

    let fxClean = true;
    if (fx.expectedPositiveTopStatusWithoutSource !== 'UNRESOLVED' || posNoSrc.status !== 'UNRESOLVED') {
      fxClean = false;
      reasonCodes.push('AST_FIXTURE_SOURCE_CAP_VIOLATION');
      problems.push(`${label}: positive without source must remain UNRESOLVED, got ${posNoSrc.status}`);
    }
    if (actualPosReading !== fx.expectedPositiveReadingOutcome) {
      fxClean = false;
      reasonCodes.push('AST_FIXTURE_POSITIVE_OUTCOME_MISMATCH');
      problems.push(`${label}: positive reading outcome got ${actualPosReading}, expected ${fx.expectedPositiveReadingOutcome}`);
    }
    if (posWithSrc.status !== fx.expectedPositiveTopStatusWithCompleteSource) {
      fxClean = false;
      reasonCodes.push('AST_FIXTURE_POSITIVE_OUTCOME_MISMATCH');
      problems.push(`${label}: positive complete-source status got ${posWithSrc.status}, expected ${fx.expectedPositiveTopStatusWithCompleteSource}`);
    }
    if (actualNegReading !== fx.expectedNegativeReadingOutcome) {
      fxClean = false;
      reasonCodes.push('AST_FIXTURE_NEGATIVE_OUTCOME_MISMATCH');
      problems.push(`${label}: negative reading outcome got ${actualNegReading}, expected ${fx.expectedNegativeReadingOutcome}`);
    }
    if (negNoSrc.status !== fx.expectedNegativeTopStatus || negWithSrc.status !== fx.expectedNegativeTopStatus) {
      fxClean = false;
      reasonCodes.push('AST_FIXTURE_NEGATIVE_OUTCOME_MISMATCH');
      problems.push(`${label}: negative top status got ${negNoSrc.status}/${negWithSrc.status}, expected ${fx.expectedNegativeTopStatus}`);
    }
    if (!expectedBlocked || JSON.stringify(actualBlocked) !== JSON.stringify(expectedBlocked)) {
      fxClean = false;
      reasonCodes.push('AST_FIXTURE_BLOCKED_OPERANDS_MISMATCH');
      problems.push(`${label}: blockedOperands got ${JSON.stringify(actualBlocked)}, expected ${JSON.stringify(expectedBlocked)}`);
    }
    if (
      fx.expectedPositiveTopStatusWithCompleteSource === 'APPLIES' &&
      !['DOES_NOT_APPLY', 'EXCLUDED'].includes(fx.expectedNegativeTopStatus)
    ) {
      fxClean = false;
      reasonCodes.push('AST_FIXTURE_NEGATIVE_NOT_REFUTING');
      problems.push(`${label}: APPLIES fixture must pair with DOES_NOT_APPLY or EXCLUDED negative witness`);
    }
    if (
      posNoSrc.interpretationAllowed !== false ||
      posWithSrc.interpretationAllowed !== false ||
      negNoSrc.interpretationAllowed !== false ||
      negWithSrc.interpretationAllowed !== false
    ) {
      fxClean = false;
      reasonCodes.push('GOVERNANCE_LOCK_VIOLATION');
      problems.push(`${label}: evaluateFormation leaked interpretationAllowed !== false`);
    }

    if (posWithSrc.status in posCounts) posCounts[posWithSrc.status] += 1;
    if (negWithSrc.status in negCounts) negCounts[negWithSrc.status] += 1;
    if (fxClean) verifiedFixturesCount += 1;

    fixtureReports.push({
      evaluationKey: fx.evaluationKey,
      researchSpecId: fx.researchSpecId,
      definitionId: def.definitionId,
      positiveChartWitnessId: fx.positiveChartWitnessId,
      negativeChartWitnessId: fx.negativeChartWitnessId,
      verified: fxClean,
      positiveReadingOutcome: actualPosReading,
      positiveTopStatusWithoutSource: posNoSrc.status,
      positiveTopStatusWithCompleteSource: posWithSrc.status,
      negativeReadingOutcome: actualNegReading,
      negativeTopStatus: negWithSrc.status,
      blockedOperands: actualBlocked,
      interpretationAllowed: false
    });
  }

  if (
    posCounts.APPLIES !== 27 ||
    posCounts.UNRESOLVED !== 3 ||
    negCounts.DOES_NOT_APPLY !== 26 ||
    negCounts.EXCLUDED !== 1 ||
    negCounts.UNRESOLVED !== 3
  ) {
    reasonCodes.push('AST_FIXTURE_CATEGORY_COVERAGE_MISMATCH');
    problems.push(
      `Unexpected 30-fixture outcome breakdown: pos=${JSON.stringify(posCounts)}, neg=${JSON.stringify(negCounts)}`
    );
  }

  const ok =
    problems.length === 0 &&
    verifiedFixturesCount === EXPECTED_CLASSICAL_AST_FIXTURES_TOTAL &&
    chartCasts.size === EXPECTED_CLASSICAL_UNIQUE_CHARTS_TOTAL;

  return deepFreeze({
    ...baseGovernanceEnvelope(ok ? 'VERIFIED' : 'TAMPER_DETECTED', ok, reasonCodes, problems),
    totalFixtures: rawFixtures.length,
    verifiedFixturesCount,
    uniqueRealChartsVerifiedCount: chartCasts.size,
    positiveWithCompleteSourceCounts: posCounts,
    negativeCounts: negCounts,
    fixtures: fixtureReports
  });
}

export function assert30ClassicalAstFixtures(options) {
  const res = arguments.length === 0 ? verify30ClassicalAstFixtures() : verify30ClassicalAstFixtures(options);
  if (!res.valid) {
    throw new Error(`30 classical AST fixtures verification failed (${res.reasonCodes.join(', ')}): ${res.problems.join('; ')}`);
  }
  return res;
}

// ---------- 3. Combinatorial Proofs & 85-Histogram Evaluator ----------

function executeLiveImpossibilityProofs(tables) {
  const { tuviRing, phuRing, starStatus, locMap, bsArray } = tables;

  const majorPositions = (tuViPos) => {
    const phuPos = fix12(18 - tuViPos);
    const pos = {};
    for (let i = 0; i < 12; i += 1) {
      if (tuviRing[i]) pos[tuviRing[i]] = fix12(tuViPos - i);
      if (phuRing[i]) pos[phuRing[i]] = fix12(phuPos + i);
    }
    return pos;
  };

  let p1 = 0;
  for (let tv = 1; tv <= 12; tv += 1) {
    const m = majorPositions(tv);
    const fl0 = fix12(tv - 1);
    const fl1 = fix12(tv + 1);
    if ((m['Thái Dương'] === fl0 || m['Thái Dương'] === fl1) && (m['Thái Âm'] === fl0 || m['Thái Âm'] === fl1)) p1 += 1;
  }

  let p2 = 0;
  for (let tv = 1; tv <= 12; tv += 1) {
    const m = majorPositions(tv);
    for (let dt = 1; dt <= 12; dt += 1) {
      const a1 = fix12(dt + 4);
      const a2 = fix12(dt + 6);
      const a3 = fix12(dt + 8);
      const tIn = m['Thiên Tướng'] === a1 || m['Thiên Tướng'] === a2 || m['Thiên Tướng'] === a3;
      const lIn = m['Thiên Lương'] === a1 || m['Thiên Lương'] === a2 || m['Thiên Lương'] === a3;
      if (tIn && lIn) p2 += 1;
    }
  }

  const hoaStarts = { 3: 2, 7: 2, 11: 2, 9: 3, 1: 3, 5: 3, 6: 4, 10: 4, 2: 4, 12: 10, 4: 10, 8: 10 };
  const linhStarts = { 3: 4, 7: 4, 11: 4, 9: 11, 1: 11, 5: 11, 6: 11, 10: 11, 2: 11, 12: 11, 4: 11, 8: 11 };
  let p3Sexagenary = 0;
  let p3Unconstrained = 0;
  for (let can = 0; can < 10; can += 1) {
    const isDuong = can % 2 === 0;
    const loc = locMap[String(can)];
    const kinh = fix12(loc + 1);
    const da = fix12(loc - 1);
    for (let chi = 1; chi <= 12; chi += 1) {
      const sexValid = (can % 2) === ((chi - 1) % 2);
      const hs = hoaStarts[chi];
      const ls = linhStarts[chi];
      for (let month = 1; month <= 12; month += 1) {
        const posThang = fix12(3 + month - 1);
        for (let hour = 1; hour <= 12; hour += 1) {
          const menh = fix12(posThang - (hour - 1));
          const than = fix12(posThang + (hour - 1));
          for (const gender of [1, -1]) {
            const isThuan = (gender === 1 && isDuong) || (gender === -1 && !isDuong);
            const hoa = isThuan ? fix12(hs + hour - 1) : fix12(hs - hour + 1);
            const linh = isThuan ? fix12(ls - hour + 1) : fix12(ls + hour - 1);
            const kIn = kinh === menh || kinh === than;
            const dIn = da === menh || da === than;
            const hIn = hoa === menh || hoa === than;
            const lIn = linh === menh || linh === than;
            if (kIn && dIn && hIn && lIn) {
              if (sexValid) p3Sexagenary += 30;
              p3Unconstrained += 30;
            }
          }
        }
      }
    }
  }

  let p4a = 0;
  let p4b = 0;
  for (let tv = 1; tv <= 12; tv += 1) {
    const m = majorPositions(tv);
    for (let loc = 1; loc <= 12; loc += 1) {
      const fl0 = fix12(loc - 1);
      const fl1 = fix12(loc + 1);
      if ((m['Thiên Lương'] === fl0 || m['Thiên Lương'] === fl1) && (m['Thiên Tướng'] === fl0 || m['Thiên Tướng'] === fl1)) p4a += 1;
    }
    const tf0 = fix12(m['Thiên Tướng'] - 1);
    const tf1 = fix12(m['Thiên Tướng'] + 1);
    if ((m['Vũ Khúc'] === tf0 || m['Vũ Khúc'] === tf1) && (m['Thiên Lương'] === tf0 || m['Thiên Lương'] === tf1)) p4b += 1;
  }

  let p5 = 0;
  for (let tv = 1; tv <= 12; tv += 1) {
    const m = majorPositions(tv);
    const sun = m['Thái Dương'];
    const moon = m['Thái Âm'];
    const cu = m['Cự Môn'];
    if ((sun === cu && (cu === 12 || cu === 1 || cu === 2)) || (moon === cu && (cu === 6 || cu === 7 || cu === 8))) p5 += 1;
  }

  let p6 = 0;
  const tieuIdx = bsArray.indexOf('Tiểu Hao');
  const daiIdx = bsArray.indexOf('Đại Hao');
  for (let loc = 1; loc <= 12; loc += 1) {
    for (const sgn of [1, -1]) {
      if (fix12(loc + sgn * tieuIdx) === fix12(loc + sgn * daiIdx)) p6 += 1;
    }
  }

  let p7 = 0;
  for (let tv = 1; tv <= 12; tv += 1) {
    const m = majorPositions(tv);
    const sat = m['Thất Sát'];
    const pha = m['Phá Quân'];
    const tham = m['Tham Lang'];
    for (let menh = 1; menh <= 12; menh += 1) {
      const t1 = fix12(menh + 4);
      const t2 = fix12(menh + 8);
      const inTh = (b) => b === menh || b === t1 || b === t2;
      if (
        inTh(sat) &&
        inTh(pha) &&
        inTh(tham) &&
        starStatus['Thất Sát']?.[String(sat)] === 'M' &&
        starStatus['Phá Quân']?.[String(pha)] === 'M' &&
        starStatus['Tham Lang']?.[String(tham)] === 'M'
      ) {
        p7 += 1;
      }
    }
  }

  let p8 = 0;
  for (let chi = 1; chi <= 12; chi += 1) {
    const ma = [3, 7, 11].includes(chi) ? 9 : [9, 1, 5].includes(chi) ? 3 : [6, 10, 2].includes(chi) ? 12 : 6;
    for (let can = 0; can < 10; can += 1) {
      if (locMap[String(can)] === fix12(ma - 1)) p8 += 1;
    }
  }

  let p9 = 0;
  for (let tv = 1; tv <= 12; tv += 1) {
    const m = majorPositions(tv);
    if (m['Thái Dương'] === 1 && m['Thái Âm'] === 12) p9 += 1;
  }

  let p10Tuong = 0;
  let p10QuocAn = 0;
  for (let tv = 1; tv <= 12; tv += 1) {
    const m = majorPositions(tv);
    const fl0 = fix12(m['Thiên Tướng'] - 1);
    const fl1 = fix12(m['Thiên Tướng'] + 1);
    if (m['Liêm Trinh'] === fl0 || m['Liêm Trinh'] === fl1) p10Tuong += 1;
  }
  for (let loc = 1; loc <= 12; loc += 1) {
    const quocAn = fix12(loc - 4);
    const kinh = fix12(loc + 1);
    if (kinh === fix12(quocAn - 1) || kinh === fix12(quocAn + 1)) p10QuocAn += 1;
  }

  return {
    'PROOF-01-dinggui-27': { hits: p1, space: 12 },
    'PROOF-02-dingfu-04': { hits: p2, space: 144 },
    'PROOF-03-dingpin-07-literal': { hits: p3Sexagenary, space: SEXAGENARY_TOTAL_STATES, unconstrainedGeometricHits: p3Unconstrained },
    'PROOF-04-combo-42-w1-flanks': { hits: p4a + p4b, space: 156, partA: p4a, partB: p4b },
    'PROOF-05-combo-30-default': { hits: p5, space: 12 },
    'PROOF-06-combo-56-same': { hits: p6, space: 24 },
    'PROOF-07-combo-04-miao': { hits: p7, space: 144 },
    'PROOF-08-dingfu-03-rev': { hits: p8, space: 120 },
    'PROOF-09-V05-V38A-Suu': { hits: p9, space: 12 },
    'PROOF-10-V48-all-an': { hits: p10Tuong + p10QuocAn, space: 24, tuongHits: p10Tuong, quocAnHits: p10QuocAn },
    combo55NgoGrade: starStatus['Thái Dương']?.['7'] ?? null
  };
}

function buildZoneAndBrightnessMasks(starStatus) {
  const trineMask = Array(13).fill(0);
  const tptcMask = Array(13).fill(0);
  const aspectMask = Array(13).fill(0);
  const oppOf = Array(13).fill(0);
  const prevOf = Array(13).fill(0);
  const nextOf = Array(13).fill(0);
  const nhiHopOf = [0, 2, 1, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3];
  for (let b = 1; b <= 12; b += 1) {
    const o = fix12(b + 6);
    const t1 = fix12(b + 4);
    const t2 = fix12(b + 8);
    oppOf[b] = o;
    prevOf[b] = fix12(b - 1);
    nextOf[b] = fix12(b + 1);
    trineMask[b] = (1 << b) | (1 << t1) | (1 << t2);
    tptcMask[b] = trineMask[b] | (1 << o);
    aspectMask[b] = (1 << o) | (1 << t1) | (1 << t2);
  }

  const mMask = {};
  const mvdMask = {};
  const hMask = {};
  for (const [k, tbl] of Object.entries(starStatus)) {
    let m = 0;
    let mvd = 0;
    let h = 0;
    for (let b = 1; b <= 12; b += 1) {
      const g = tbl?.[String(b)];
      if (g === 'M') m |= 1 << b;
      if (g === 'M' || g === 'V' || g === 'Đ') mvd |= 1 << b;
      if (g === 'H') h |= 1 << b;
    }
    mMask[k] = m;
    mvdMask[k] = mvd;
    hMask[k] = h;
  }
  const nonHua17 = Object.keys(starStatus).filter((k) => !k.startsWith('Hóa ') && k !== 'Lộc Tồn');

  return { trineMask, tptcMask, aspectMask, oppOf, prevOf, nextOf, nhiHopOf, mMask, mvdMask, hMask, nonHua17 };
}

function evaluateSingleCast85Histograms(cast, masks) {
  const { trineMask, tptcMask, aspectMask, oppOf, prevOf, nextOf, nhiHopOf, mMask, mvdMask, hMask, nonHua17 } = masks;
  const tv = cast.tuviInfo;
  const canIndex = cast.provenance.canIndex;
  const hb = cast.provenance.hourBranchId;
  const pos = {};
  const majorCount = Array(13).fill(0);
  let tuan = 0;
  let triet = 0;
  for (let b = 1; b <= 12; b += 1) {
    const mList = tv.boxes[b].majorStars.map(stripBr);
    majorCount[b] = mList.length;
    for (const st of boxStars(tv.boxes[b])) pos[st] = b;
    if (tv.boxes[b].isTuan) tuan |= 1 << b;
    if (tv.boxes[b].isTriet) triet |= 1 << b;
  }

  const menh = tv.menh;
  const than = tv.than;
  const tai = fix12(menh + 8);
  const quan = fix12(menh + 4);
  const di = oppOf[menh];
  const mTrine = trineMask[menh];
  const mTptc = tptcMask[menh];
  const mAsp = aspectMask[menh];
  const taiTptc = tptcMask[tai];
  const mtMask = (1 << menh) | (1 << than);
  const isDay = hb >= 4 && hb <= 9;
  const th = committedTuHoaMap[String(canIndex)];

  const flank = (center, a, b) => (a === prevOf[center] && b === nextOf[center]) || (a === nextOf[center] && b === prevOf[center]);
  const inMask = (mask, b) => (mask & (1 << b)) !== 0;
  const B = { TY: 1, SUU: 2, DAN: 3, MAO: 4, THIN: 5, TY2: 6, NGO: 7, MUI: 8, THAN: 9, DAU: 10, TUAT: 11, HOI: 12 };
  const TUMO_MASK = (1 << B.THIN) | (1 << B.TUAT) | (1 << B.SUU) | (1 << B.MUI);
  const DAN_THAN = (1 << B.DAN) | (1 << B.THAN);
  const DAN_THAN_TY_NGO = DAN_THAN | (1 << B.TY) | (1 << B.NGO);
  const SUU_MUI = (1 << B.SUU) | (1 << B.MUI);
  const MAO_DAU = (1 << B.MAO) | (1 << B.DAU);
  const TY_HOI = (1 << B.TY2) | (1 << B.HOI);

  const tuVi = pos['Tử Vi'], co = pos['Thiên Cơ'], sun = pos['Thái Dương'], vu = pos['Vũ Khúc'],
    dong = pos['Thiên Đồng'], liem = pos['Liêm Trinh'], phu = pos['Thiên Phủ'], moon = pos['Thái Âm'],
    tham = pos['Tham Lang'], cu = pos['Cự Môn'], tuong = pos['Thiên Tướng'], luong = pos['Thiên Lương'],
    sat = pos['Thất Sát'], pha = pos['Phá Quân'];
  const loc = pos['Lộc Tồn'], kinh = pos['Kình Dương'], da = pos['Đà La'], khoi = pos['Thiên Khôi'],
    viet = pos['Thiên Việt'], quocAn = pos['Quốc Ấn'], ma = pos['Thiên Mã'], hinh = pos['Thiên Hình'],
    xuong = pos['Văn Xương'], khuc = pos['Văn Khúc'], khong = pos['Địa Không'], kiep = pos['Địa Kiếp'],
    hoa = pos['Hỏa Tinh'], linh = pos['Linh Tinh'], dai = pos['Đại Hao'], tieu = pos['Tiểu Hao'];
  const hLoc = pos['Hóa Lộc'], hQuyen = pos['Hóa Quyền'], hKhoa = pos['Hóa Khoa'], hKy = pos['Hóa Kỵ'];

  const t21 = menh === B.THIN || menh === B.TUAT;
  const satInMt = (inMask(mtMask, kinh) ? 1 : 0) + (inMask(mtMask, da) ? 1 : 0) + (inMask(mtMask, hoa) ? 1 : 0) + (inMask(mtMask, linh) ? 1 : 0);
  const set3 =
    hLoc !== hQuyen &&
    hLoc !== hKhoa &&
    hQuyen !== hKhoa &&
    (((1 << hLoc) | (1 << hQuyen) | (1 << hKhoa)) === ((1 << menh) | (1 << tai) | (1 << quan)));

  return {
    V05_impossible_suu_ty_hoi: menh === B.SUU && sun === B.TY && moon === B.HOI,
    V05_w1_ps03_suu_ty_dau: menh === B.SUU && sun === B.TY2 && moon === B.DAU,
    V05_mui_mao_hoi_combo06_overlap: (menh === B.MUI || quan === B.MUI) && sun === B.MAO && moon === B.HOI,
    V07_menh_cu_nhat: cu === menh && sun === menh,
    V07_menh_quan_cu_nhat: (cu === menh && sun === menh) || (cu === quan && sun === quan),
    V07_menh_dan_only: menh === B.DAN && cu === menh && sun === menh,
    V11_tan_bien_dan_than_menh_quan: (inMask(DAN_THAN, menh) && sat === menh && tuVi === di && phu === di) || (inMask(DAN_THAN, quan) && sat === quan && tuVi === oppOf[quan] && phu === oppOf[quan]),
    V11_w1_dan_than_ty_ngo_menh_than: (inMask(DAN_THAN_TY_NGO, menh) && sat === menh) || (inMask(DAN_THAN_TY_NGO, than) && sat === than),
    V12A_suu_mui_menh: inMask(SUU_MUI, menh) && tham === menh && vu === menh,
    V12B_suu_only_bug: menh === B.SUU && tham === menh && vu === menh,
    V12_w1_tumo_thuzo: inMask(TUMO_MASK, menh) && ((tham === menh && (vu === menh || vu === di)) || (vu === menh && (tham === menh || tham === di))),
    V12_108s_thin_tuat_opp: (menh === B.THIN || menh === B.TUAT) && vu === menh && tham === di,
    V26_t1_tuan_triet: ma === menh && inMask(tuan | triet, menh),
    V26_108s_khong_kiep: ma === menh && (khong === menh || kiep === menh || khong === di || kiep === di),
    V34_w1_ps26_dan_than_trine: inMask(DAN_THAN, menh) && inMask((1 << tai) | (1 << quan), tuVi) && inMask((1 << tai) | (1 << quan), phu),
    V34_t1_menh_quan_aspect: ((tuVi === menh || phu === menh) && inMask(mAsp, tuVi === menh ? phu : tuVi)) || ((tuVi === quan || phu === quan) && inMask(aspectMask[quan], tuVi === quan ? phu : tuVi)),
    V38A_suu_ty_hoi_only_impossible: menh === B.SUU && sun === B.TY && moon === B.HOI,
    V38B_menh_quan_opp: (inMask(SUU_MUI, menh) && sun === di && moon === di) || (inMask(SUU_MUI, quan) && sun === oppOf[quan] && moon === oppOf[quan]),
    V38B_menh_only_opp: inMask(SUU_MUI, menh) && sun === di && moon === di,
    V38_108s_same_suu_mui: inMask(SUU_MUI, menh) && sun === menh && moon === menh,
    V48A_tuong_flank_impossible: flank(tuong, kinh, liem),
    V48B_quoc_an_flank_impossible: flank(quocAn, kinh, liem),
    V48_w1_ps35_hinh_liem_menh_than: (hinh === menh && liem === menh) || (hinh === than && liem === than),
    V48_w1_ps35_hinh_liem_menh_only: hinh === menh && liem === menh,
    V48_tc_108s_liem_tuong_kinh_ty_ngo: (menh === B.TY || menh === B.NGO) && liem === menh && tuong === menh && kinh === menh,
    V55_menh_ngo_sun: menh === B.NGO && sun === menh,
    C02_108s_menh_tptc: inMask(mTptc, tuVi) && inMask(mTptc, phu) && inMask(mTptc, vu) && inMask(mTptc, tuong),
    C02_w1_tai_quyen_loc: inMask(taiTptc, tuVi) && inMask(taiTptc, phu) && inMask(taiTptc, vu) && inMask(taiTptc, hQuyen) && inMask(taiTptc, hLoc),
    C04_triad_menh_th: inMask(mTrine, sat) && inMask(mTrine, pha) && inMask(mTrine, tham),
    C04_all_miao_impossible: inMask(mTrine, sat) && inMask(mTrine, pha) && inMask(mTrine, tham) && inMask(mMask['Thất Sát'], sat) && inMask(mMask['Phá Quân'], pha) && inMask(mMask['Tham Lang'], tham),
    C04_all_mvd: inMask(mTrine, sat) && inMask(mTrine, pha) && inMask(mTrine, tham) && inMask(mvdMask['Thất Sát'], sat) && inMask(mvdMask['Phá Quân'], pha) && inMask(mvdMask['Tham Lang'], tham),
    C10_menh_mao: menh === B.MAO && sun === menh,
    C10_menh_quan_mao: (menh === B.MAO && sun === menh) || (quan === B.MAO && sun === quan),
    C10_menh_mao_day: menh === B.MAO && sun === menh && isDay,
    C13_same_menh: tham === menh && hoa === menh,
    C13_same_menh_clean: tham === menh && hoa === menh && kinh !== menh && da !== menh && khong !== menh && kiep !== menh,
    C13_tam_hop_no_sat: inMask(mTrine, tham) && inMask(mTrine, hoa) && !inMask(mTptc, kinh) && !inMask(mTptc, da) && !inMask(mTptc, linh) && !inMask(mTptc, khong) && !inMask(mTptc, kiep),
    C14_same_menh: tham === menh && linh === menh,
    C14_same_menh_clean: tham === menh && linh === menh && kinh !== menh && da !== menh && khong !== menh && kiep !== menh,
    C14_vukhu_cohost: tham === menh && linh === menh && vu === menh,
    C16_ps13_strict_1_1_1_clean: set3 && !inMask(mTptc, kinh) && !inMask(mTptc, hKy),
    C16_tptc_3hoa_all: inMask(mTptc, hLoc) && inMask(mTptc, hQuyen) && inMask(mTptc, hKhoa),
    C16_ws3_loc_ton_sub: (inMask(mTptc, hLoc) || inMask(mTptc, loc)) && inMask(mTptc, hQuyen) && inMask(mTptc, hKhoa),
    C17_ps14_both_menh: loc === menh && hLoc === menh,
    C17_ps14_clean_no_kk_ky: loc === menh && hLoc === menh && khong !== menh && kiep !== menh && hKy !== di,
    C17_ps15a_108s_split_tai_quan: loc !== menh && hLoc !== menh && ((loc === tai && hLoc === quan) || (loc === quan && hLoc === tai)),
    C17_ps15b_menh_opp: (loc === menh && hLoc === di) || (hLoc === menh && loc === di),
    C21_w1_same_thin_tuat: t21 && linh === menh && xuong === menh && da === menh && vu === menh,
    C21_w1_tptc_thin_tuat: t21 && inMask(mTptc, linh) && inMask(mTptc, xuong) && inMask(mTptc, da) && inMask(mTptc, vu),
    C21_108s_sole_vu_tham_opp: t21 && vu === menh && majorCount[menh] === 1 && tham === di && inMask(mTptc, linh) && inMask(mTptc, xuong) && inMask(mTptc, da),
    C22_kinh_da_flank_tuong: tuong === menh && flank(menh, kinh, da),
    C22_tc_tuong_flank_hinh_or_kinh_with_cu_ky: tuong === menh && (flank(menh, hinh, hKy) || flank(menh, kinh, hKy)) && th?.[3] === 'Cự Môn',
    C22_hinh_or_kinh_with_any_ky_flank_tuong: tuong === menh && (flank(menh, hinh, hKy) || flank(menh, kinh, hKy)),
    C23_ps18_vcd_khong: majorCount[menh] === 0 && khong === menh,
    C23_108s_khong_kiep_menh: khong === menh && kiep === menh,
    C30_b3_default_impossible: (inMask((1 << B.HOI) | (1 << B.TY) | (1 << B.SUU), menh) && sun === menh && cu === menh) || (inMask((1 << B.TY2) | (1 << B.NGO) | (1 << B.MUI), menh) && moon === menh && cu === menh),
    C30_ps24_fan_bei_cu_tptc: inMask((1 << B.DAU) | (1 << B.TUAT) | (1 << B.HOI) | (1 << B.TY) | (1 << B.SUU), sun) && inMask((1 << B.MAO) | (1 << B.THIN) | (1 << B.TY2) | (1 << B.NGO) | (1 << B.MUI), moon) && inMask(mTptc, cu),
    C35_ps27_opp_menh: (khoi === menh && viet === di) || (viet === menh && khoi === di),
    C35_108s_tptc_menh: inMask(mTptc, khoi) && inMask(mTptc, viet),
    C37_ps44_xuong_khuc_tptc: inMask(mTptc, xuong) && inMask(mTptc, khuc),
    C37_ws3_with_khoa_tptc: inMask(mTptc, xuong) && inMask(mTptc, khuc) && inMask(mTptc, hKhoa),
    C46_menh_khuc_cu: khuc === menh && cu === menh,
    C46_any_palace_khuc_cu: khuc === cu,
    C47_co_ty_hoi_sole: inMask(TY_HOI, menh) && majorCount[menh] === 1 && co === menh && moon === di,
    C47_w1_co_ty_dau: (menh === B.TY2 || menh === B.DAU) && co === menh,
    C50_ps45_liem_sat_menh: inMask(SUU_MUI, menh) && liem === menh && sat === menh,
    C50_w1_thien_di_liem_hao: liem === di && (dai === di || tieu === di),
    C53_w1_loc_ky_opp_menh_or_th: inMask(mTrine, loc) && hKy === di,
    C56_b3_same_impossible: inMask(MAO_DAU, menh) && dai === menh && tieu === menh,
    C56_t1_song_hao_mao_dau: inMask(MAO_DAU, menh) && inMask(MAO_DAU, dai) && inMask(MAO_DAU, tieu),
    C56_w1_wenhao_dan_mao: (menh === B.DAN || menh === B.MAO) && (xuong === menh || khuc === menh) && (dai === menh || tieu === menh || dai === di || tieu === di),
    C62_ps43_dong_luong_ty_hoi: inMask(TY_HOI, menh) && ((dong === menh && luong === di) || (luong === menh && dong === di)),
    C62_only_dong_menh_ty_hoi: inMask(TY_HOI, menh) && dong === menh && luong === di,
    P21_khoi_viet_flank_menh: flank(menh, khoi, viet),
    P27_hoa_linh_flank_menh: flank(menh, hoa, linh),
    DG08_ma_tuong_loc_next_or_same: ma === menh && tuong === menh && (loc === menh || loc === nextOf[menh] || hLoc === menh || hLoc === nextOf[menh]),
    DG08_ma_tuong_loc_prev: ma === menh && tuong === menh && (loc === prevOf[menh] || hLoc === prevOf[menh]),
    DG25_nhi_hop_loc_hoa: (loc === menh && hLoc === nhiHopOf[menh]) || (hLoc === menh && loc === nhiHopOf[menh]),
    DG25_same_palace_loc_hoa: loc === menh && hLoc === menh,
    DG25_ext_opp_loc_hoa: (loc === menh && hLoc === di) || (hLoc === menh && loc === di),
    DF02_w1_vukhu_flank: (vu === menh && flank(menh, sun, moon)) || (vu === tai && flank(tai, sun, moon)),
    DF02_w1_phu_mui_tai: tai === B.MUI && phu === B.MUI && sun === B.NGO && moon === B.THAN,
    DP07_literal_4sat_impossible: inMask(mtMask, kinh) && inMask(mtMask, da) && inMask(mtMask, hoa) && inMask(mtMask, linh),
    DP07_relaxed_ge2_nonhua17_ham: satInMt >= 2 && nonHua17.some((sk) => { const b = pos[sk] || 0; return inMask(mtMask, b) && inMask(hMask[sk], b); }),
    DP07_relaxed_ge2_benefic12_ham: satInMt >= 2 && BENEFIC_12.some((sk) => { const b = pos[sk] || 0; return inMask(mtMask, b) && inMask(hMask[sk], b); })
  };
}

function runExhaustive518400SexagenarySweep(histograms, starStatus, reasonCodes, problems) {
  const masks = buildZoneAndBrightnessMasks(starStatus);
  const { trineMask, tptcMask, aspectMask, oppOf, prevOf, nextOf, nhiHopOf, mMask, mvdMask, hMask, nonHua17 } = masks;

  const byMonthHb = Array.from({ length: 13 }, () => Array(13));
  for (let m = 1; m <= 12; m += 1) {
    for (let hb = 1; hb <= 12; hb += 1) {
      const tv = calculateTuVi(0, 1, 1, m, hb, 1, false);
      const find = (n) => {
        for (let b = 1; b <= 12; b += 1) if (boxStars(tv.boxes[b]).includes(n)) return b;
        return 0;
      };
      byMonthHb[m][hb] = {
        menh: tv.menh,
        than: tv.than,
        taPhu: find('Tả Phù'),
        huuBat: find('Hữu Bật'),
        thienHinh: find('Thiên Hình'),
        vanXuong: find('Văn Xương'),
        vanKhuc: find('Văn Khúc'),
        diaKhong: find('Địa Không'),
        diaKiep: find('Địa Kiếp')
      };
    }
  }

  const cucByCanMenh = Array.from({ length: 10 }, () => Array(13).fill(0));
  const sampleMH = Array(13).fill(null);
  for (let m = 1; m <= 12; m += 1) {
    for (let hb = 1; hb <= 12; hb += 1) {
      if (!sampleMH[byMonthHb[m][hb].menh]) sampleMH[byMonthHb[m][hb].menh] = [m, hb];
    }
  }
  for (let can = 0; can < 10; can += 1) {
    const chi = can % 2 === 0 ? 1 : 2;
    for (let menh = 1; menh <= 12; menh += 1) {
      const [m, hb] = sampleMH[menh];
      cucByCanMenh[can][menh] = CUC_NAME_TO_ID[calculateTuVi(can, chi, 1, m, hb, 1, false).cucInfo];
    }
  }

  const sampleCanMenhForCuc = {};
  for (let can = 0; can < 10; can += 1) {
    for (let menh = 1; menh <= 12; menh += 1) {
      const c = cucByCanMenh[can][menh];
      if (!sampleCanMenhForCuc[c]) sampleCanMenhForCuc[c] = [can, ...sampleMH[menh]];
    }
  }
  const majorByCucDay = { 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const cucId of [2, 3, 4, 5, 6]) {
    const [can, m, hb] = sampleCanMenhForCuc[cucId];
    const chi = can % 2 === 0 ? 1 : 2;
    for (let day = 1; day <= 30; day += 1) {
      const tv = calculateTuVi(can, chi, day, m, hb, 1, false);
      const pos = {};
      const majorCount = Array(13).fill(0);
      for (let b = 1; b <= 12; b += 1) {
        const mList = tv.boxes[b].majorStars.map(stripBr);
        majorCount[b] = mList.length;
        for (const st of mList) pos[st] = b;
      }
      majorByCucDay[cucId][day] = { pos, majorCount };
    }
  }

  const stemInfo = [];
  for (let can = 0; can < 10; can += 1) {
    const chi = can % 2 === 0 ? 1 : 2;
    const tvM = calculateTuVi(can, chi, 1, 1, 1, 1, false);
    const tvF = calculateTuVi(can, chi, 1, 1, 1, -1, false);
    const find = (tv, n) => {
      for (let b = 1; b <= 12; b += 1) if (boxStars(tv.boxes[b]).includes(n)) return b;
      return 0;
    };
    let trietMask = 0;
    for (let b = 1; b <= 12; b += 1) if (tvM.boxes[b].isTriet) trietMask |= 1 << b;
    stemInfo[can] = {
      locTon: find(tvM, 'Lộc Tồn'),
      kinhDuong: find(tvM, 'Kình Dương'),
      daLa: find(tvM, 'Đà La'),
      thienKhoi: find(tvM, 'Thiên Khôi'),
      thienViet: find(tvM, 'Thiên Việt'),
      quocAn: find(tvM, 'Quốc Ấn'),
      trietMask,
      daiHao: { 1: find(tvM, 'Đại Hao'), '-1': find(tvF, 'Đại Hao') },
      tieuHao: { 1: find(tvM, 'Tiểu Hao'), '-1': find(tvF, 'Tiểu Hao') }
    };
  }

  const branchInfo = Array(13);
  for (let chi = 1; chi <= 12; chi += 1) {
    const tv = calculateTuVi((chi - 1) % 2, chi, 1, 1, 1, 1, false);
    let ma = 0;
    for (let b = 1; b <= 12; b += 1) if (boxStars(tv.boxes[b]).includes('Thiên Mã')) ma = b;
    branchInfo[chi] = { thienMa: ma };
  }

  const sexagenaryPairs = [];
  const tuanMaskByCanChi = Array.from({ length: 10 }, () => Array(13).fill(0));
  const hoaLinh = Array.from({ length: 2 }, () => Array.from({ length: 13 }, () => Array.from({ length: 13 }, () => ({}))));
  for (let can = 0; can < 10; can += 1) {
    for (let chi = 1; chi <= 12; chi += 1) {
      if (can % 2 !== (chi - 1) % 2) continue;
      sexagenaryPairs.push([can, chi]);
      const tv = calculateTuVi(can, chi, 1, 1, 1, 1, false);
      let mask = 0;
      for (let b = 1; b <= 12; b += 1) if (tv.boxes[b].isTuan) mask |= 1 << b;
      tuanMaskByCanChi[can][chi] = mask;
      if (can < 2) {
        for (let hb = 1; hb <= 12; hb += 1) {
          for (const g of [1, -1]) {
            const tvHL = calculateTuVi(can, chi, 1, 1, hb, g, false);
            const find = (n) => {
              for (let b = 1; b <= 12; b += 1) if (boxStars(tvHL.boxes[b]).includes(n)) return b;
              return 0;
            };
            hoaLinh[can][chi][hb][g] = { hoaTinh: find('Hỏa Tinh'), linhTinh: find('Linh Tinh') };
          }
        }
      }
    }
  }

  // Spot-check 50 deterministic Sexagenary states directly against full calculateTuVi outputs.
  for (let i = 0; i < 50; i += 1) {
    const [can, chi] = sexagenaryPairs[(i * 7 + 4) % 60];
    const day = ((i * 11) % 30) + 1;
    const month = ((i * 5) % 12) + 1;
    const hb = ((i * 3) % 12) + 1;
    const g = i % 2 === 0 ? 1 : -1;
    const tv = calculateTuVi(can, chi, day, month, hb, g, false);
    const mh = byMonthHb[month][hb];
    const cucId = cucByCanMenh[can][mh.menh];
    const maj = majorByCucDay[cucId][day].pos;
    const st = stemInfo[can];
    const th = committedTuHoaMap[can];
    const hl = hoaLinh[can % 2][chi][hb][g];
    const posOf = (n) =>
      maj[n] ??
      (n === 'Tả Phù' ? mh.taPhu : n === 'Hữu Bật' ? mh.huuBat : n === 'Văn Xương' ? mh.vanXuong : n === 'Văn Khúc' ? mh.vanKhuc
        : n === 'Địa Không' ? mh.diaKhong : n === 'Địa Kiếp' ? mh.diaKiep : n === 'Thiên Hình' ? mh.thienHinh : n === 'Lộc Tồn' ? st.locTon
        : n === 'Kình Dương' ? st.kinhDuong : n === 'Đà La' ? st.daLa : n === 'Thiên Khôi' ? st.thienKhoi : n === 'Thiên Việt' ? st.thienViet
        : n === 'Quốc Ấn' ? st.quocAn : n === 'Đại Hao' ? st.daiHao[g] : n === 'Tiểu Hao' ? st.tieuHao[g] : n === 'Thiên Mã' ? branchInfo[chi].thienMa
        : n === 'Hỏa Tinh' ? hl.hoaTinh : n === 'Linh Tinh' ? hl.linhTinh
        : posOf(th[['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'].indexOf(n)]));
    if (tv.menh !== mh.menh || tv.than !== mh.than || CUC_NAME_TO_ID[tv.cucInfo] !== cucId) {
      reasonCodes.push('FACTORED_ENGINE_PARITY_MISMATCH');
      problems.push(`Factored calculateTuVi parity failed on spot state #${i}`);
      break;
    }
    for (const sName of [...ALL_MAJORS, 'Tả Phù', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ']) {
      if (!boxStars(tv.boxes[posOf(sName)]).includes(sName)) {
        reasonCodes.push('FACTORED_ENGINE_PARITY_MISMATCH');
        problems.push(`Factored calculateTuVi star mismatch on "${sName}"`);
        break;
      }
    }
  }

  const acc = Object.fromEntries(
    histograms.map((h) => [h.histogramKey, { total: 0, menh: Array(13).fill(0), cuc: { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 } }])
  );
  const hit = (k, menh, cucId, n = 1) => {
    const r = acc[k];
    if (r) {
      r.total += n;
      r.menh[menh] += n;
      r.cuc[cucId] += n;
    }
  };
  const flank = (center, a, b) => (a === prevOf[center] && b === nextOf[center]) || (a === nextOf[center] && b === prevOf[center]);
  const inMask = (mask, b) => (mask & (1 << b)) !== 0;
  const B = { TY: 1, SUU: 2, DAN: 3, MAO: 4, THIN: 5, TY2: 6, NGO: 7, MUI: 8, THAN: 9, DAU: 10, TUAT: 11, HOI: 12 };
  const TUMO_MASK = (1 << B.THIN) | (1 << B.TUAT) | (1 << B.SUU) | (1 << B.MUI);
  const DAN_THAN = (1 << B.DAN) | (1 << B.THAN);
  const DAN_THAN_TY_NGO = DAN_THAN | (1 << B.TY) | (1 << B.NGO);
  const SUU_MUI = (1 << B.SUU) | (1 << B.MUI);
  const MAO_DAU = (1 << B.MAO) | (1 << B.DAU);
  const TY_HOI = (1 << B.TY2) | (1 << B.HOI);

  for (const [can, chi] of sexagenaryPairs) {
    const st = stemInfo[can];
    const th = committedTuHoaMap[can];
    const par = can % 2;
    const loc = st.locTon, kinh = st.kinhDuong, da = st.daLa, khoi = st.thienKhoi, viet = st.thienViet, quocAn = st.quocAn;
    const triet = st.trietMask;
    const tuan = tuanMaskByCanChi[can][chi];
    const ma = branchInfo[chi].thienMa;

    for (let m = 1; m <= 12; m += 1) {
      for (let hb = 1; hb <= 12; hb += 1) {
        const mh = byMonthHb[m][hb];
        const menh = mh.menh, than = mh.than, cucId = cucByCanMenh[can][menh];
        const tai = fix12(menh + 8), quan = fix12(menh + 4), di = oppOf[menh];
        const mTrine = trineMask[menh], mTptc = tptcMask[menh], mAsp = aspectMask[menh], taiTptc = tptcMask[tai];
        const taPhu = mh.taPhu, huuBat = mh.huuBat, hinh = mh.thienHinh, xuong = mh.vanXuong, khuc = mh.vanKhuc, khong = mh.diaKhong, kiep = mh.diaKiep;
        const isDay = hb >= 4 && hb <= 9;
        const mtMask = (1 << menh) | (1 << than);
        const mtqMask = (1 << menh) | (1 << tai) | (1 << quan);

        for (let day = 1; day <= 30; day += 1) {
          const { pos, majorCount } = majorByCucDay[cucId][day];
          const getP = (n) =>
            pos[n] ??
            (n === 'Tả Phù' ? taPhu : n === 'Hữu Bật' ? huuBat : n === 'Văn Xương' ? xuong : n === 'Văn Khúc' ? khuc
              : n === 'Địa Không' ? khong : n === 'Địa Kiếp' ? kiep : n === 'Thiên Hình' ? hinh : n === 'Lộc Tồn' ? loc
              : n === 'Thiên Mã' ? ma : 0);
          const tuVi = pos['Tử Vi'], co = pos['Thiên Cơ'], sun = pos['Thái Dương'], vu = pos['Vũ Khúc'],
            dong = pos['Thiên Đồng'], liem = pos['Liêm Trinh'], phu = pos['Thiên Phủ'], moon = pos['Thái Âm'],
            tham = pos['Tham Lang'], cu = pos['Cự Môn'], tuong = pos['Thiên Tướng'], luong = pos['Thiên Lương'],
            sat = pos['Thất Sát'], pha = pos['Phá Quân'];
          const hLoc = getP(th[0]), hQuyen = getP(th[1]), hKhoa = getP(th[2]), hKy = getP(th[3]);

          if (menh === B.SUU && sun === B.TY && moon === B.HOI) hit('V05_impossible_suu_ty_hoi', menh, cucId, 2);
          if (menh === B.SUU && sun === B.TY2 && moon === B.DAU) hit('V05_w1_ps03_suu_ty_dau', menh, cucId, 2);
          if ((menh === B.MUI || quan === B.MUI) && sun === B.MAO && moon === B.HOI) hit('V05_mui_mao_hoi_combo06_overlap', menh, cucId, 2);
          if (cu === menh && sun === menh) hit('V07_menh_cu_nhat', menh, cucId, 2);
          if ((cu === menh && sun === menh) || (cu === quan && sun === quan)) hit('V07_menh_quan_cu_nhat', menh, cucId, 2);
          if (menh === B.DAN && cu === menh && sun === menh) hit('V07_menh_dan_only', menh, cucId, 2);
          if ((inMask(DAN_THAN, menh) && sat === menh && tuVi === di && phu === di) || (inMask(DAN_THAN, quan) && sat === quan && tuVi === oppOf[quan] && phu === oppOf[quan])) hit('V11_tan_bien_dan_than_menh_quan', menh, cucId, 2);
          if ((inMask(DAN_THAN_TY_NGO, menh) && sat === menh) || (inMask(DAN_THAN_TY_NGO, than) && sat === than)) hit('V11_w1_dan_than_ty_ngo_menh_than', menh, cucId, 2);
          if (inMask(SUU_MUI, menh) && tham === menh && vu === menh) hit('V12A_suu_mui_menh', menh, cucId, 2);
          if (menh === B.SUU && tham === menh && vu === menh) hit('V12B_suu_only_bug', menh, cucId, 2);
          if (inMask(TUMO_MASK, menh) && ((tham === menh && (vu === menh || vu === di)) || (vu === menh && (tham === menh || tham === di)))) hit('V12_w1_tumo_thuzo', menh, cucId, 2);
          if ((menh === B.THIN || menh === B.TUAT) && vu === menh && tham === di) hit('V12_108s_thin_tuat_opp', menh, cucId, 2);
          if (ma === menh && inMask(tuan | triet, menh)) hit('V26_t1_tuan_triet', menh, cucId, 2);
          if (ma === menh && (khong === menh || kiep === menh || khong === di || kiep === di)) hit('V26_108s_khong_kiep', menh, cucId, 2);
          if (inMask(DAN_THAN, menh) && inMask((1 << tai) | (1 << quan), tuVi) && inMask((1 << tai) | (1 << quan), phu)) hit('V34_w1_ps26_dan_than_trine', menh, cucId, 2);
          if (((tuVi === menh || phu === menh) && inMask(mAsp, tuVi === menh ? phu : tuVi)) || ((tuVi === quan || phu === quan) && inMask(aspectMask[quan], tuVi === quan ? phu : tuVi))) hit('V34_t1_menh_quan_aspect', menh, cucId, 2);
          if (menh === B.SUU && sun === B.TY && moon === B.HOI) hit('V38A_suu_ty_hoi_only_impossible', menh, cucId, 2);
          if ((inMask(SUU_MUI, menh) && sun === di && moon === di) || (inMask(SUU_MUI, quan) && sun === oppOf[quan] && moon === oppOf[quan])) hit('V38B_menh_quan_opp', menh, cucId, 2);
          if (inMask(SUU_MUI, menh) && sun === di && moon === di) hit('V38B_menh_only_opp', menh, cucId, 2);
          if (inMask(SUU_MUI, menh) && sun === menh && moon === menh) hit('V38_108s_same_suu_mui', menh, cucId, 2);
          if (flank(tuong, kinh, liem)) hit('V48A_tuong_flank_impossible', menh, cucId, 2);
          if (flank(quocAn, kinh, liem)) hit('V48B_quoc_an_flank_impossible', menh, cucId, 2);
          if ((hinh === menh && liem === menh) || (hinh === than && liem === than)) hit('V48_w1_ps35_hinh_liem_menh_than', menh, cucId, 2);
          if (hinh === menh && liem === menh) hit('V48_w1_ps35_hinh_liem_menh_only', menh, cucId, 2);
          if ((menh === B.TY || menh === B.NGO) && liem === menh && tuong === menh && kinh === menh) hit('V48_tc_108s_liem_tuong_kinh_ty_ngo', menh, cucId, 2);
          if (menh === B.NGO && sun === menh) hit('V55_menh_ngo_sun', menh, cucId, 2);
          if (inMask(mTptc, tuVi) && inMask(mTptc, phu) && inMask(mTptc, vu) && inMask(mTptc, tuong)) hit('C02_108s_menh_tptc', menh, cucId, 2);
          if (inMask(taiTptc, tuVi) && inMask(taiTptc, phu) && inMask(taiTptc, vu) && inMask(taiTptc, hQuyen) && inMask(taiTptc, hLoc)) hit('C02_w1_tai_quyen_loc', menh, cucId, 2);
          if (inMask(mTrine, sat) && inMask(mTrine, pha) && inMask(mTrine, tham)) {
            hit('C04_triad_menh_th', menh, cucId, 2);
            if (inMask(mMask['Thất Sát'], sat) && inMask(mMask['Phá Quân'], pha) && inMask(mMask['Tham Lang'], tham)) hit('C04_all_miao_impossible', menh, cucId, 2);
            if (inMask(mvdMask['Thất Sát'], sat) && inMask(mvdMask['Phá Quân'], pha) && inMask(mvdMask['Tham Lang'], tham)) hit('C04_all_mvd', menh, cucId, 2);
          }
          if (menh === B.MAO && sun === menh) {
            hit('C10_menh_mao', menh, cucId, 2);
            if (isDay) hit('C10_menh_mao_day', menh, cucId, 2);
          }
          if ((menh === B.MAO && sun === menh) || (quan === B.MAO && sun === quan)) hit('C10_menh_quan_mao', menh, cucId, 2);
          if (
            hLoc !== hQuyen &&
            hLoc !== hKhoa &&
            hQuyen !== hKhoa &&
            (((1 << hLoc) | (1 << hQuyen) | (1 << hKhoa)) === mtqMask) &&
            !inMask(mTptc, kinh) &&
            !inMask(mTptc, hKy)
          ) {
            hit('C16_ps13_strict_1_1_1_clean', menh, cucId, 2);
          }
          if (inMask(mTptc, hLoc) && inMask(mTptc, hQuyen) && inMask(mTptc, hKhoa)) hit('C16_tptc_3hoa_all', menh, cucId, 2);
          if ((inMask(mTptc, hLoc) || inMask(mTptc, loc)) && inMask(mTptc, hQuyen) && inMask(mTptc, hKhoa)) hit('C16_ws3_loc_ton_sub', menh, cucId, 2);
          if (loc === menh && hLoc === menh) {
            hit('C17_ps14_both_menh', menh, cucId, 2);
            if (khong !== menh && kiep !== menh && hKy !== di) hit('C17_ps14_clean_no_kk_ky', menh, cucId, 2);
          }
          if (loc !== menh && hLoc !== menh && ((loc === tai && hLoc === quan) || (loc === quan && hLoc === tai))) hit('C17_ps15a_108s_split_tai_quan', menh, cucId, 2);
          if ((loc === menh && hLoc === di) || (hLoc === menh && loc === di)) hit('C17_ps15b_menh_opp', menh, cucId, 2);
          if (tuong === menh && flank(menh, kinh, da)) hit('C22_kinh_da_flank_tuong', menh, cucId, 2);
          if (tuong === menh && (flank(menh, hinh, hKy) || flank(menh, kinh, hKy))) {
            hit('C22_hinh_or_kinh_with_any_ky_flank_tuong', menh, cucId, 2);
            if (th[3] === 'Cự Môn') hit('C22_tc_tuong_flank_hinh_or_kinh_with_cu_ky', menh, cucId, 2);
          }
          if (majorCount[menh] === 0 && khong === menh) hit('C23_ps18_vcd_khong', menh, cucId, 2);
          if (khong === menh && kiep === menh) hit('C23_108s_khong_kiep_menh', menh, cucId, 2);
          if ((inMask((1 << B.HOI) | (1 << B.TY) | (1 << B.SUU), menh) && sun === menh && cu === menh) || (inMask((1 << B.TY2) | (1 << B.NGO) | (1 << B.MUI), menh) && moon === menh && cu === menh)) hit('C30_b3_default_impossible', menh, cucId, 2);
          if (inMask((1 << B.DAU) | (1 << B.TUAT) | (1 << B.HOI) | (1 << B.TY) | (1 << B.SUU), sun) && inMask((1 << B.MAO) | (1 << B.THIN) | (1 << B.TY2) | (1 << B.NGO) | (1 << B.MUI), moon) && inMask(mTptc, cu)) hit('C30_ps24_fan_bei_cu_tptc', menh, cucId, 2);
          if ((khoi === menh && viet === di) || (viet === menh && khoi === di)) hit('C35_ps27_opp_menh', menh, cucId, 2);
          if (inMask(mTptc, khoi) && inMask(mTptc, viet)) hit('C35_108s_tptc_menh', menh, cucId, 2);
          if (inMask(mTptc, xuong) && inMask(mTptc, khuc)) {
            hit('C37_ps44_xuong_khuc_tptc', menh, cucId, 2);
            if (inMask(mTptc, hKhoa)) hit('C37_ws3_with_khoa_tptc', menh, cucId, 2);
          }
          if (khuc === menh && cu === menh) hit('C46_menh_khuc_cu', menh, cucId, 2);
          if (khuc === cu) hit('C46_any_palace_khuc_cu', menh, cucId, 2);
          if (inMask(TY_HOI, menh) && majorCount[menh] === 1 && co === menh && moon === di) hit('C47_co_ty_hoi_sole', menh, cucId, 2);
          if ((menh === B.TY2 || menh === B.DAU) && co === menh) hit('C47_w1_co_ty_dau', menh, cucId, 2);
          if (inMask(SUU_MUI, menh) && liem === menh && sat === menh) hit('C50_ps45_liem_sat_menh', menh, cucId, 2);
          if (inMask(mTrine, loc) && hKy === di) hit('C53_w1_loc_ky_opp_menh_or_th', menh, cucId, 2);
          if (inMask(TY_HOI, menh) && ((dong === menh && luong === di) || (luong === menh && dong === di))) hit('C62_ps43_dong_luong_ty_hoi', menh, cucId, 2);
          if (inMask(TY_HOI, menh) && dong === menh && luong === di) hit('C62_only_dong_menh_ty_hoi', menh, cucId, 2);
          if (flank(menh, khoi, viet)) hit('P21_khoi_viet_flank_menh', menh, cucId, 2);
          if (ma === menh && tuong === menh && (loc === menh || loc === nextOf[menh] || hLoc === menh || hLoc === nextOf[menh])) hit('DG08_ma_tuong_loc_next_or_same', menh, cucId, 2);
          if (ma === menh && tuong === menh && (loc === prevOf[menh] || hLoc === prevOf[menh])) hit('DG08_ma_tuong_loc_prev', menh, cucId, 2);
          if ((loc === menh && hLoc === nhiHopOf[menh]) || (hLoc === menh && loc === nhiHopOf[menh])) hit('DG25_nhi_hop_loc_hoa', menh, cucId, 2);
          if (loc === menh && hLoc === menh) hit('DG25_same_palace_loc_hoa', menh, cucId, 2);
          if ((loc === menh && hLoc === di) || (hLoc === menh && loc === di)) hit('DG25_ext_opp_loc_hoa', menh, cucId, 2);
          if ((vu === menh && flank(menh, sun, moon)) || (vu === tai && flank(tai, sun, moon))) hit('DF02_w1_vukhu_flank', menh, cucId, 2);
          if (tai === B.MUI && phu === B.MUI && sun === B.NGO && moon === B.THAN) hit('DF02_w1_phu_mui_tai', menh, cucId, 2);

          for (const g of [1, -1]) {
            const { hoaTinh: hoa, linhTinh: linh } = hoaLinh[par][chi][hb][g];
            const dai = st.daiHao[g];
            const tieu = st.tieuHao[g];
            if (tham === menh && hoa === menh) {
              hit('C13_same_menh', menh, cucId, 1);
              if (kinh !== menh && da !== menh && khong !== menh && kiep !== menh) hit('C13_same_menh_clean', menh, cucId, 1);
            }
            if (inMask(mTrine, tham) && inMask(mTrine, hoa) && !inMask(mTptc, kinh) && !inMask(mTptc, da) && !inMask(mTptc, linh) && !inMask(mTptc, khong) && !inMask(mTptc, kiep)) hit('C13_tam_hop_no_sat', menh, cucId, 1);
            if (tham === menh && linh === menh) {
              hit('C14_same_menh', menh, cucId, 1);
              if (kinh !== menh && da !== menh && khong !== menh && kiep !== menh) hit('C14_same_menh_clean', menh, cucId, 1);
              if (vu === menh) hit('C14_vukhu_cohost', menh, cucId, 1);
            }
            const t21 = menh === B.THIN || menh === B.TUAT;
            if (t21 && linh === menh && xuong === menh && da === menh && vu === menh) hit('C21_w1_same_thin_tuat', menh, cucId, 1);
            if (t21 && inMask(mTptc, linh) && inMask(mTptc, xuong) && inMask(mTptc, da) && inMask(mTptc, vu)) hit('C21_w1_tptc_thin_tuat', menh, cucId, 1);
            if (t21 && vu === menh && majorCount[menh] === 1 && tham === di && inMask(mTptc, linh) && inMask(mTptc, xuong) && inMask(mTptc, da)) hit('C21_108s_sole_vu_tham_opp', menh, cucId, 1);
            if (liem === di && (dai === di || tieu === di)) hit('C50_w1_thien_di_liem_hao', menh, cucId, 1);
            if (inMask(MAO_DAU, menh) && dai === menh && tieu === menh) hit('C56_b3_same_impossible', menh, cucId, 1);
            if (inMask(MAO_DAU, menh) && inMask(MAO_DAU, dai) && inMask(MAO_DAU, tieu)) hit('C56_t1_song_hao_mao_dau', menh, cucId, 1);
            if ((menh === B.DAN || menh === B.MAO) && (xuong === menh || khuc === menh) && (dai === menh || tieu === menh || dai === di || tieu === di)) hit('C56_w1_wenhao_dan_mao', menh, cucId, 1);
            if (flank(menh, hoa, linh)) hit('P27_hoa_linh_flank_menh', menh, cucId, 1);
            if (inMask(mtMask, kinh) && inMask(mtMask, da) && inMask(mtMask, hoa) && inMask(mtMask, linh)) hit('DP07_literal_4sat_impossible', menh, cucId, 1);
            const satInMt = (inMask(mtMask, kinh) ? 1 : 0) + (inMask(mtMask, da) ? 1 : 0) + (inMask(mtMask, hoa) ? 1 : 0) + (inMask(mtMask, linh) ? 1 : 0);
            if (satInMt >= 2) {
              let hasNonHuaHam = false;
              for (let s = 0; s < nonHua17.length; s += 1) {
                const sk = nonHua17[s];
                const b = getP(sk);
                if (inMask(mtMask, b) && inMask(hMask[sk], b)) {
                  hasNonHuaHam = true;
                  break;
                }
              }
              if (hasNonHuaHam) hit('DP07_relaxed_ge2_nonhua17_ham', menh, cucId, 1);

              let hasBeneficHam = false;
              for (let s = 0; s < BENEFIC_12.length; s += 1) {
                const sk = BENEFIC_12[s];
                const b = getP(sk);
                if (inMask(mtMask, b) && inMask(hMask[sk], b)) {
                  hasBeneficHam = true;
                  break;
                }
              }
              if (hasBeneficHam) hit('DP07_relaxed_ge2_benefic12_ham', menh, cucId, 1);
            }
          }
        }
      }
    }
  }

  let sweepVerifiedCount = 0;
  for (const h of histograms) {
    const live = acc[h.histogramKey];
    if (!live) {
      reasonCodes.push('HISTOGRAM_EXHAUSTIVE_KEY_UNKNOWN');
      problems.push(`Missing live histogram evaluator for "${h.histogramKey}"`);
      continue;
    }
    let clean = true;
    if (live.total !== h.matchCount) {
      clean = false;
      reasonCodes.push('HISTOGRAM_EXHAUSTIVE_COUNT_MISMATCH');
      problems.push(`Exhaustive Sexagenary mismatch on ${h.histogramKey}: live=${live.total} vs artifact=${h.matchCount}`);
    }
    for (let i = 0; i < 12; i += 1) {
      const bName = CANONICAL_MENH_BRANCH_ORDER[i];
      if (live.menh[i + 1] !== h.menhBranches?.[bName]) {
        clean = false;
        reasonCodes.push('HISTOGRAM_EXHAUSTIVE_BRANCH_MISMATCH');
        problems.push(`Exhaustive branch mismatch on ${h.histogramKey}.${bName}: live=${live.menh[i + 1]} vs artifact=${h.menhBranches?.[bName]}`);
      }
    }
    for (const cid of [2, 3, 4, 5, 6]) {
      const cName = CUC_SO_MAP[cid];
      if (live.cuc[cid] !== h.cucCounts?.[cName]) {
        clean = false;
        reasonCodes.push('HISTOGRAM_EXHAUSTIVE_CUC_MISMATCH');
        problems.push(`Exhaustive Cục mismatch on ${h.histogramKey}.${cName}: live=${live.cuc[cid]} vs artifact=${h.cucCounts?.[cName]}`);
      }
    }
    if (clean) sweepVerifiedCount += 1;
  }
  return sweepVerifiedCount;
}

const HIST_ALLOWED_OPTION_KEYS = new Set([
  'runExhaustiveSweep',
  'witnessesArtifact',
  'classicalWitnessesArtifact',
  'specsArtifact',
  'starTablesOverride'
]);

export function verify85HistogramInvariantsAndWitnesses(rawOptions) {
  const parsed = parseSafeCallerOptions(rawOptions, HIST_ALLOWED_OPTION_KEYS, arguments.length);
  if (!parsed.ok) {
    return deepFreeze({
      ...baseGovernanceEnvelope(parsed.status, false, [parsed.reasonCode], [parsed.problem]),
      runExhaustiveSweep: false,
      sexagenaryTotalStates: SEXAGENARY_TOTAL_STATES,
      totalHistograms: 0,
      verifiedHistogramsCount: 0,
      exhaustiveSweepVerifiedCount: null,
      zeroCountHistogramsCount: 0,
      impossibilityProofsVerifiedCount: 0,
      chartWitnessesVerifiedCount: 0,
      sweepBindingsVerifiedCount: 0,
      keySpotChecks: {
        c16Ws3LocTonSub: null,
        c37Ws3WithKhoaTptc: null,
        cw85MauHuuBatHoaKhoaApplies: false,
        cw86MauLocTonSubApplies: false
      },
      histograms: [],
      chartWitnesses: [],
      impossibilityProofs: []
    });
  }

  const opts = parsed.options;
  const runExhaustiveSweep = opts.runExhaustiveSweep === undefined ? false : opts.runExhaustiveSweep;
  if (typeof runExhaustiveSweep !== 'boolean') {
    return deepFreeze({
      ...baseGovernanceEnvelope(
        'NOT_EVALUABLE',
        false,
        ['INVALID_CALLER_OPTIONS'],
        ['runExhaustiveSweep must be a strict boolean']
      ),
      runExhaustiveSweep: false,
      sexagenaryTotalStates: SEXAGENARY_TOTAL_STATES,
      totalHistograms: 0,
      verifiedHistogramsCount: 0,
      exhaustiveSweepVerifiedCount: null,
      zeroCountHistogramsCount: 0,
      impossibilityProofsVerifiedCount: 0,
      chartWitnessesVerifiedCount: 0,
      sweepBindingsVerifiedCount: 0,
      keySpotChecks: {
        c16Ws3LocTonSub: null,
        c37Ws3WithKhoaTptc: null,
        cw85MauHuuBatHoaKhoaApplies: false,
        cw86MauLocTonSubApplies: false
      },
      histograms: [],
      chartWitnesses: [],
      impossibilityProofs: []
    });
  }

  const witArtifact = opts.witnessesArtifact ?? committedWitnessesAndHistograms;
  const classicalArtifact = opts.classicalWitnessesArtifact ?? committedClassicalWitnesses;
  const specsArtifact = opts.specsArtifact ?? committedAstExtSpecs;
  const starTables = {
    tuviRing: opts.starTablesOverride?.tuviRing ?? committedTuviRing,
    phuRing: opts.starTablesOverride?.phuRing ?? committedPhuRing,
    starStatus: opts.starTablesOverride?.starStatus ?? committedStarStatus,
    locMap: opts.starTablesOverride?.locMap ?? committedLocMap,
    bsArray: opts.starTablesOverride?.bsArray ?? committedBsArray
  };

  const reasonCodes = [];
  const problems = [];

  scanArtifactHygiene(
    witArtifact,
    'witnessesArtifact',
    {
      schema: 'b3.formations-ast-ext-witnesses-histograms/1',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      editorialRelease: 'WITHHELD',
      promotedToCatalog: false,
      expertVerified: false,
      sourceFidelity: 'NOT_REVIEWED',
      traditionalValidation: 'NONE',
      interpretationAllowed: false
    },
    reasonCodes,
    problems
  );
  scanArtifactHygiene(
    specsArtifact,
    'specsArtifact',
    {
      schema: 'b3.formations-ast-ext-executable-specs/1',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      editorialRelease: 'WITHHELD',
      promotedToCatalog: false,
      expertVerified: false,
      sourceFidelity: 'NOT_REVIEWED',
      traditionalValidation: 'NONE',
      interpretationAllowed: false
    },
    reasonCodes,
    problems
  );
  scanArtifactHygiene(classicalArtifact, 'classicalWitnessesArtifact', {}, reasonCodes, problems);
  scanArtifactHygiene(
    classicalArtifact?.policyCompliance,
    'classicalWitnessesArtifact.policyCompliance',
    {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      editorialRelease: 'WITHHELD',
      promotedToCatalog: false,
      expertVerified: false,
      sourceFidelity: 'NOT_REVIEWED',
      traditionalValidation: 'NONE'
    },
    reasonCodes,
    problems
  );

  // Verify enumeratorMethodology metadata.
  const meth = witArtifact?.enumeratorMethodology;
  if (
    !isPlainRecord(meth) ||
    meth.validSexagenaryPairs !== 60 ||
    meth.totalStates !== SEXAGENARY_TOTAL_STATES ||
    meth.parityMismatches !== 0
  ) {
    reasonCodes.push('ENUMERATOR_METHODOLOGY_MISMATCH');
    problems.push(`Invalid enumeratorMethodology: ${JSON.stringify(meth)}`);
  }

  // 1. Live combinatorial impossibility proofs (PROOF-01..PROOF-10).
  const liveProofs = executeLiveImpossibilityProofs(starTables);
  if (liveProofs.combo55NgoGrade !== 'M') {
    reasonCodes.push('IMPOSSIBILITY_PROOF_FAILED');
    problems.push(`starStatus['Thái Dương']['7'] expected 'M', got ${JSON.stringify(liveProofs.combo55NgoGrade)}`);
  }
  const rawProofs = Array.isArray(classicalArtifact?.mathematicalImpossibilityProofs)
    ? classicalArtifact.mathematicalImpossibilityProofs
    : [];
  if (rawProofs.length !== EXPECTED_IMPOSSIBILITY_PROOF_IDS.length) {
    reasonCodes.push('IMPOSSIBILITY_PROOF_COUNT_MISMATCH');
    problems.push(`Expected ${EXPECTED_IMPOSSIBILITY_PROOF_IDS.length} mathematicalImpossibilityProofs, got ${rawProofs.length}`);
  }
  const seenProofIds = new Set();
  const proofReports = [];
  let impossibilityProofsVerifiedCount = 0;
  for (let i = 0; i < rawProofs.length; i += 1) {
    const p = rawProofs[i];
    if (!isPlainRecord(p) || !isNonEmptyString(p.proofId) || seenProofIds.has(p.proofId)) {
      reasonCodes.push('IMPOSSIBILITY_PROOF_MALFORMED');
      problems.push(`mathematicalImpossibilityProofs[${i}]: missing or duplicate proofId`);
      continue;
    }
    seenProofIds.add(p.proofId);
    const live = liveProofs[p.proofId];
    let proofClean = true;
    if (
      p.sexagenaryMatchCount !== 0 ||
      p.sexagenaryTotalStates !== SEXAGENARY_TOTAL_STATES ||
      p.unconstrainedTotalStates !== UNCONSTRAINED_TOTAL_STATES ||
      (p.proofId !== 'PROOF-03-dingpin-07-literal' && p.unconstrainedMatchCount !== 0)
    ) {
      proofClean = false;
      reasonCodes.push('IMPOSSIBILITY_PROOF_PAYLOAD_MISMATCH');
      problems.push(`Proof "${p.proofId}" payload violated 0-hit / state-space invariants`);
    }
    if (!live || live.hits !== 0) {
      proofClean = false;
      reasonCodes.push('IMPOSSIBILITY_PROOF_FAILED');
      problems.push(`Live combinatorial proof "${p.proofId}" failed 0-hit check: ${JSON.stringify(live)}`);
    }
    if (proofClean) impossibilityProofsVerifiedCount += 1;
    proofReports.push({
      proofId: p.proofId,
      verified: proofClean,
      sexagenaryMatchCount: p.sexagenaryMatchCount,
      liveHits: live?.hits ?? null,
      liveSpace: live?.space ?? null
    });
  }
  for (const reqProofId of EXPECTED_IMPOSSIBILITY_PROOF_IDS) {
    if (!seenProofIds.has(reqProofId)) {
      reasonCodes.push('IMPOSSIBILITY_PROOF_MISSING');
      problems.push(`Missing mathematical impossibility proof "${reqProofId}"`);
    }
  }

  // 2. Verify all 85 committed Sexagenary histograms + structural & cross-spec invariants.
  const histograms = Array.isArray(witArtifact?.sexagenaryHistograms) ? witArtifact.sexagenaryHistograms : [];
  if (histograms.length !== EXPECTED_HISTOGRAMS_TOTAL || witArtifact?.sexagenaryHistogramCount !== EXPECTED_HISTOGRAMS_TOTAL) {
    reasonCodes.push('HISTOGRAM_COUNT_MISMATCH');
    problems.push(
      `Expected ${EXPECTED_HISTOGRAMS_TOTAL} sexagenaryHistograms, got ${histograms.length} (declared=${witArtifact?.sexagenaryHistogramCount})`
    );
  }

  const histByKey = new Map();
  const histReports = [];
  let verifiedHistogramsCount = 0;
  let zeroCountHistogramsCount = 0;

  for (let i = 0; i < histograms.length; i += 1) {
    const h = histograms[i];
    const hKey = h?.histogramKey;
    const label = `sexagenaryHistograms[${i}](${hKey ?? 'unknown'})`;
    if (!isPlainRecord(h) || !isNonEmptyString(hKey)) {
      reasonCodes.push('HISTOGRAM_MALFORMED');
      problems.push(`${label}: malformed histogram entry`);
      continue;
    }
    if (histByKey.has(hKey)) {
      reasonCodes.push('HISTOGRAM_DUPLICATE_KEY');
      problems.push(`${label}: duplicate histogramKey "${hKey}"`);
      continue;
    }

    let hClean = true;
    if (!ALLOWED_EPISTEMIC_TAGS.has(h.epistemicTag)) {
      hClean = false;
      reasonCodes.push('INVALID_EPISTEMIC_TAG');
      problems.push(`${label}: invalid epistemicTag "${h.epistemicTag}"`);
    }
    if (h.totalStates !== SEXAGENARY_TOTAL_STATES) {
      hClean = false;
      reasonCodes.push('HISTOGRAM_TOTAL_STATES_MISMATCH');
      problems.push(`${label}: totalStates=${h.totalStates} !== ${SEXAGENARY_TOTAL_STATES}`);
    }
    if (!Number.isInteger(h.matchCount) || h.matchCount < 0 || h.matchCount > SEXAGENARY_TOTAL_STATES) {
      hClean = false;
      reasonCodes.push('HISTOGRAM_MATCH_COUNT_INVALID');
      problems.push(`${label}: invalid matchCount=${h.matchCount}`);
    }

    // Exact 12 Mệnh branch keys & sum === matchCount.
    const mb = h.menhBranches;
    let branchSum = 0;
    if (!isPlainRecord(mb) || Object.keys(mb).length !== 12) {
      hClean = false;
      reasonCodes.push('HISTOGRAM_BRANCH_KEYS_INVALID');
      problems.push(`${label}: menhBranches must have exact 12 canonical branch keys`);
    } else {
      for (const bName of CANONICAL_MENH_BRANCH_ORDER) {
        const cnt = mb[bName];
        if (!Number.isInteger(cnt) || cnt < 0 || (Number.isInteger(h.matchCount) && cnt > h.matchCount)) {
          hClean = false;
          reasonCodes.push('HISTOGRAM_BRANCH_COUNT_INVALID');
          problems.push(`${label}.menhBranches[${bName}]: invalid count ${cnt}`);
        } else {
          branchSum += cnt;
        }
      }
      if (branchSum !== h.matchCount) {
        hClean = false;
        reasonCodes.push('HISTOGRAM_BRANCH_SUM_MISMATCH');
        problems.push(`${label}: sum(12 Mệnh branches)=${branchSum} !== matchCount=${h.matchCount}`);
      }
    }

    // Exact 5 Cục keys & sum === matchCount.
    const cc = h.cucCounts;
    let cucSum = 0;
    if (!isPlainRecord(cc) || Object.keys(cc).length !== 5) {
      hClean = false;
      reasonCodes.push('HISTOGRAM_CUC_KEYS_INVALID');
      problems.push(`${label}: cucCounts must have exact 5 canonical Cục keys`);
    } else {
      for (const cName of CANONICAL_CUC_ORDER) {
        const cnt = cc[cName];
        if (!Number.isInteger(cnt) || cnt < 0 || (Number.isInteger(h.matchCount) && cnt > h.matchCount)) {
          hClean = false;
          reasonCodes.push('HISTOGRAM_CUC_COUNT_INVALID');
          problems.push(`${label}.cucCounts[${cName}]: invalid count ${cnt}`);
        } else {
          cucSum += cnt;
        }
      }
      if (cucSum !== h.matchCount) {
        hClean = false;
        reasonCodes.push('HISTOGRAM_CUC_SUM_MISMATCH');
        problems.push(`${label}: sum(5 Cục counts)=${cucSum} !== matchCount=${h.matchCount}`);
      }
    }

    // Share string formatting invariant.
    if (Number.isInteger(h.matchCount)) {
      const expectedShare = `${((h.matchCount / SEXAGENARY_TOTAL_STATES) * 100).toFixed(2)}%`;
      if (h.shareFormatted !== expectedShare) {
        hClean = false;
        reasonCodes.push('HISTOGRAM_SHARE_FORMAT_MISMATCH');
        problems.push(`${label}: shareFormatted="${h.shareFormatted}" !== expected "${expectedShare}"`);
      }
    }

    // 0-count unreachable entries <-> PROOF-* binding.
    const mappedProofId = Object.hasOwn(ZERO_COUNT_HISTOGRAM_PROOF_MAP, hKey) ? ZERO_COUNT_HISTOGRAM_PROOF_MAP[hKey] : null;
    if (mappedProofId) {
      if (h.matchCount !== 0) {
        hClean = false;
        reasonCodes.push('ZERO_COUNT_IMPOSSIBILITY_PROOF_MISMATCH');
        problems.push(`${label}: proven unreachable (${mappedProofId}) must have matchCount === 0, got ${h.matchCount}`);
      }
      if (!seenProofIds.has(mappedProofId) || liveProofs[mappedProofId]?.hits !== 0) {
        hClean = false;
        reasonCodes.push('ZERO_COUNT_IMPOSSIBILITY_PROOF_MISMATCH');
        problems.push(`${label}: backing proof "${mappedProofId}" missing or failed 0-hit check`);
      }
    } else if (h.matchCount === 0) {
      hClean = false;
      reasonCodes.push('UNPROVEN_ZERO_COUNT_HISTOGRAM');
      problems.push(`${label}: matchCount === 0 without registered PROOF-* mathematical impossibility proof`);
    }

    if (h.matchCount === 0) zeroCountHistogramsCount += 1;
    if (hClean) verifiedHistogramsCount += 1;
    histByKey.set(hKey, h);
    histReports.push({
      histogramKey: hKey,
      verified: hClean,
      totalStates: h.totalStates,
      matchCount: h.matchCount,
      menhBranchSum: branchSum,
      cucCountSum: cucSum,
      shareFormatted: h.shareFormatted,
      impossibilityProofId: mappedProofId
    });
  }

  for (const [zeroKey, proofId] of Object.entries(ZERO_COUNT_HISTOGRAM_PROOF_MAP)) {
    if (!histByKey.has(zeroKey)) {
      reasonCodes.push('ZERO_COUNT_IMPOSSIBILITY_PROOF_MISMATCH');
      problems.push(`Missing required 0-count unreachable histogram "${zeroKey}" (${proofId})`);
    }
  }

  // Required explicit Mậu 1988 / WS3 spot-check counts.
  const c16Ws3 = histByKey.get('C16_ws3_loc_ton_sub')?.matchCount ?? null;
  const c37Ws3 = histByKey.get('C37_ws3_with_khoa_tptc')?.matchCount ?? null;
  if (c16Ws3 !== EXPECTED_C16_WS3_LOC_TON_SUB_COUNT) {
    reasonCodes.push('HISTOGRAM_KEY_SPOT_CHECK_MISMATCH');
    problems.push(`C16_ws3_loc_ton_sub expected ${EXPECTED_C16_WS3_LOC_TON_SUB_COUNT}, got ${c16Ws3}`);
  }
  if (c37Ws3 !== EXPECTED_C37_WS3_WITH_KHOA_TPTC_COUNT) {
    reasonCodes.push('HISTOGRAM_KEY_SPOT_CHECK_MISMATCH');
    problems.push(`C37_ws3_with_khoa_tptc expected ${EXPECTED_C37_WS3_WITH_KHOA_TPTC_COUNT}, got ${c37Ws3}`);
  }

  // Dominance & equality invariants across related histograms (total, 12 branches, and 5 Cục).
  for (const [subKey, supKey] of HISTOGRAM_DOMINANCE_PAIRS) {
    const sub = histByKey.get(subKey);
    const sup = histByKey.get(supKey);
    if (!sub || !sup) continue;
    if (
      sub.matchCount > sup.matchCount ||
      CANONICAL_MENH_BRANCH_ORDER.some((b) => (sub.menhBranches?.[b] ?? 0) > (sup.menhBranches?.[b] ?? 0)) ||
      CANONICAL_CUC_ORDER.some((c) => (sub.cucCounts?.[c] ?? 0) > (sup.cucCounts?.[c] ?? 0))
    ) {
      reasonCodes.push('HISTOGRAM_SUBSET_DOMINANCE_VIOLATION');
      problems.push(`Subset dominance violated: ${subKey} (${sub.matchCount}) must be <= ${supKey} (${sup.matchCount}) across all branches/Cục`);
    }
  }
  for (const [leftKey, rightKey] of HISTOGRAM_EQUALITY_PAIRS) {
    const left = histByKey.get(leftKey);
    const right = histByKey.get(rightKey);
    if (!left || !right) continue;
    if (
      left.matchCount !== right.matchCount ||
      CANONICAL_MENH_BRANCH_ORDER.some((b) => left.menhBranches?.[b] !== right.menhBranches?.[b]) ||
      CANONICAL_CUC_ORDER.some((c) => left.cucCounts?.[c] !== right.cucCounts?.[c])
    ) {
      reasonCodes.push('HISTOGRAM_EQUIVALENCE_VIOLATION');
      problems.push(`Equivalent histograms diverged: ${leftKey} (${left.matchCount}) vs ${rightKey} (${right.matchCount})`);
    }
  }

  // Cross-artifact parity against ast-v3-ext-executable-specs.json.
  for (const d of specsArtifact?.disputedDualProfileSpecs24 ?? []) {
    for (const [pname, prof] of Object.entries(d?.schoolProfiles ?? {})) {
      if (prof?.present && prof.histogramKey) {
        const h = histByKey.get(prof.histogramKey);
        if (!h || prof.exactMatchCount !== h.matchCount) {
          reasonCodes.push('HISTOGRAM_CROSS_SPEC_COUNT_MISMATCH');
          problems.push(
            `Cross-spec count mismatch on ${d.formationId}.${pname} (${prof.histogramKey}): spec=${prof.exactMatchCount} vs histogram=${h?.matchCount}`
          );
        }
      }
    }
  }
  for (const grp of specsArtifact?.catalogV2ConflictReplacements9 ?? []) {
    for (const [hk, cnt] of Object.entries(grp?.histogramMatchCounts ?? {})) {
      const h = histByKey.get(hk);
      if (!h || cnt !== h.matchCount) {
        reasonCodes.push('HISTOGRAM_CROSS_SPEC_COUNT_MISMATCH');
        problems.push(`Conflict replacement count mismatch on ${grp.conflictGroup}.${hk}: spec=${cnt} vs histogram=${h?.matchCount}`);
      }
    }
  }

  // Canonical digest check over all 85 histograms (catches any coordinated branch/Cục count swap in < 1ms).
  if (histograms.length === EXPECTED_HISTOGRAMS_TOTAL && histByKey.size === EXPECTED_HISTOGRAMS_TOTAL && problems.length === 0) {
    const canonicalPayload = histograms.map((h) => ({
      histogramKey: h.histogramKey,
      totalStates: h.totalStates,
      matchCount: h.matchCount,
      shareFormatted: h.shareFormatted,
      menhBranches: h.menhBranches,
      cucCounts: h.cucCounts
    }));
    const actualSha = sha256Hex(canonicalJson(canonicalPayload));
    if (actualSha !== CANONICAL_85_HISTOGRAMS_SHA256) {
      reasonCodes.push('HISTOGRAM_CANONICAL_DIGEST_MISMATCH');
      problems.push(`Canonical 85-histogram SHA-256 mismatch: computed=${actualSha} vs expected=${CANONICAL_85_HISTOGRAMS_SHA256}`);
    }
  } else if (histograms.length === EXPECTED_HISTOGRAMS_TOTAL) {
    try {
      const canonicalPayload = histograms.map((h) => ({
        histogramKey: h?.histogramKey ?? null,
        totalStates: h?.totalStates ?? null,
        matchCount: h?.matchCount ?? null,
        shareFormatted: h?.shareFormatted ?? null,
        menhBranches: isPlainRecord(h?.menhBranches) ? h.menhBranches : null,
        cucCounts: isPlainRecord(h?.cucCounts) ? h.cucCounts : null
      }));
      const actualSha = sha256Hex(canonicalJson(canonicalPayload));
      if (actualSha !== CANONICAL_85_HISTOGRAMS_SHA256) {
        reasonCodes.push('HISTOGRAM_CANONICAL_DIGEST_MISMATCH');
        problems.push(`Canonical 85-histogram SHA-256 mismatch: computed=${actualSha}`);
      }
    } catch {
      reasonCodes.push('HISTOGRAM_CANONICAL_DIGEST_MISMATCH');
      problems.push('Unable to compute canonical 85-histogram SHA-256 due to malformed histogram entries');
    }
  }

  // 3. Live-cast all 86 witness charts CW-01..CW-86 + cross-check CW-01..CW-84 classical witness registry + 105 sweepWitnessBindings.
  const registry86 = Array.isArray(witArtifact?.chartRegistry) ? witArtifact.chartRegistry : [];
  const classical84 = Array.isArray(classicalArtifact?.uniqueRealCharts) ? classicalArtifact.uniqueRealCharts : [];
  if (registry86.length !== EXPECTED_CHART_WITNESS_TOTAL) {
    reasonCodes.push('CHART_WITNESS_COUNT_MISMATCH');
    problems.push(`Expected ${EXPECTED_CHART_WITNESS_TOTAL} chartRegistry entries (CW-01..CW-86), got ${registry86.length}`);
  }
  if (classical84.length !== EXPECTED_CLASSICAL_UNIQUE_CHARTS_TOTAL) {
    reasonCodes.push('CLASSICAL_CHART_COUNT_MISMATCH');
    problems.push(`Expected ${EXPECTED_CLASSICAL_UNIQUE_CHARTS_TOTAL} uniqueRealCharts (CW-01..CW-84), got ${classical84.length}`);
  }

  const classicalById = new Map();
  for (const c of classical84) {
    if (isPlainRecord(c) && isNonEmptyString(c.chartWitnessId)) classicalById.set(c.chartWitnessId, c);
  }

  const masks = buildZoneAndBrightnessMasks(starTables.starStatus);
  const castById = new Map();
  const witnessReports = [];
  let chartWitnessesVerifiedCount = 0;

  for (let i = 0; i < registry86.length; i += 1) {
    const entry = registry86[i];
    const cwId = entry?.chartWitnessId;
    const expectedId = `CW-${String(i + 1).padStart(2, '0')}`;
    if (!isPlainRecord(entry) || cwId !== expectedId || castById.has(cwId)) {
      reasonCodes.push('CHART_WITNESS_ID_MISMATCH');
      problems.push(`chartRegistry[${i}]: expected "${expectedId}", got "${cwId}"`);
      continue;
    }
    if (!ALLOWED_EPISTEMIC_TAGS.has(entry.epistemicTag)) {
      reasonCodes.push('INVALID_EPISTEMIC_TAG');
      problems.push(`${cwId}: invalid epistemicTag "${entry.epistemicTag}"`);
    }

    const cast = castRealSolarWitness(entry.birthInput, cwId);
    if (!cast.ok) {
      reasonCodes.push('WITNESS_CHART_CAST_FAILED');
      problems.push(cast.error);
      continue;
    }
    const prov = cast.provenance;
    let cwClean = true;

    if (entry.expectedCanYear && prov.canYear !== entry.expectedCanYear) {
      cwClean = false;
      reasonCodes.push('WITNESS_METADATA_MISMATCH');
      problems.push(`${cwId}: expectedCanYear="${entry.expectedCanYear}", got "${prov.canYear}"`);
    }
    if (entry.expectedMenhBranch && normalizeChi(prov.menhBranch) !== normalizeChi(entry.expectedMenhBranch)) {
      cwClean = false;
      reasonCodes.push('WITNESS_METADATA_MISMATCH');
      problems.push(`${cwId}: expectedMenhBranch="${entry.expectedMenhBranch}", got "${prov.menhBranch}"`);
    }
    if (entry.expectedThanBranch && normalizeChi(prov.thanBranch) !== normalizeChi(entry.expectedThanBranch)) {
      cwClean = false;
      reasonCodes.push('WITNESS_METADATA_MISMATCH');
      problems.push(`${cwId}: expectedThanBranch="${entry.expectedThanBranch}", got "${prov.thanBranch}"`);
    }
    if (entry.expectedCuc && prov.cucName !== entry.expectedCuc) {
      cwClean = false;
      reasonCodes.push('WITNESS_METADATA_MISMATCH');
      problems.push(`${cwId}: expectedCuc="${entry.expectedCuc}", got "${prov.cucName}"`);
    }

    if (i < EXPECTED_CLASSICAL_UNIQUE_CHARTS_TOTAL) {
      const cl = classicalById.get(cwId);
      if (
        !cl ||
        cl.year !== entry.birthInput.year ||
        cl.month !== entry.birthInput.month ||
        cl.day !== entry.birthInput.day ||
        cl.hour !== entry.birthInput.hour ||
        cl.gender !== entry.birthInput.gender ||
        prov.canYear !== cl.expectedCanYear ||
        normalizeChi(prov.chiYear) !== normalizeChi(cl.expectedChiYear) ||
        normalizeChi(prov.menhBranch) !== normalizeChi(cl.expectedMenhBranch) ||
        normalizeChi(prov.thanBranch) !== normalizeChi(cl.expectedThanBranch) ||
        prov.cucName !== cl.expectedCuc ||
        prov.calendarCertainty !== cl.expectedCalendarCertainty
      ) {
        cwClean = false;
        reasonCodes.push('WITNESS_REGISTRY_CROSS_MISMATCH');
        problems.push(`${cwId}: chartRegistry vs classicalWitnessesArtifact.uniqueRealCharts mismatch`);
      }
    }

    // Verify every histogram fired by this live real chart has non-zero total, branch, and Cục counts!
    const singleEval = evaluateSingleCast85Histograms(cast, masks);
    const matchedHistogramKeys = [];
    for (const [hKey, hit] of Object.entries(singleEval)) {
      if (!hit) continue;
      matchedHistogramKeys.push(hKey);
      const h = histByKey.get(hKey);
      if (!h) continue;
      if (
        h.matchCount <= 0 ||
        (h.menhBranches?.[prov.menhBranchDoc] ?? 0) <= 0 ||
        (h.cucCounts?.[prov.cucName] ?? 0) <= 0
      ) {
        cwClean = false;
        reasonCodes.push('HISTOGRAM_LIVE_WITNESS_CONTRADICTION');
        problems.push(
          `${cwId} (${prov.menhBranchDoc}, ${prov.cucName}) matched live predicate "${hKey}", but histogram reports total=${h.matchCount}, branch=${h.menhBranches?.[prov.menhBranchDoc]}, cuc=${h.cucCounts?.[prov.cucName]}`
        );
      }
    }

    if (cwClean) chartWitnessesVerifiedCount += 1;
    castById.set(cwId, { cast, singleEval });
    witnessReports.push({
      chartWitnessId: cwId,
      verified: cwClean,
      provenance: prov,
      matchedHistogramCount: matchedHistogramKeys.length
    });
  }

  // Verify 105 sweepWitnessBindings against CW-01..CW-84.
  const sweepBindings = Array.isArray(classicalArtifact?.sweepWitnessBindings) ? classicalArtifact.sweepWitnessBindings : [];
  if (sweepBindings.length !== EXPECTED_SWEEP_BINDINGS_TOTAL) {
    reasonCodes.push('SWEEP_BINDINGS_COUNT_MISMATCH');
    problems.push(`Expected ${EXPECTED_SWEEP_BINDINGS_TOTAL} sweepWitnessBindings, got ${sweepBindings.length}`);
  }
  let sweepBindingsVerifiedCount = 0;
  for (let i = 0; i < sweepBindings.length; i += 1) {
    const sb = sweepBindings[i];
    if (!isPlainRecord(sb) || !isNonEmptyString(sb.sweepKey)) {
      reasonCodes.push('SWEEP_BINDING_MALFORMED');
      problems.push(`sweepWitnessBindings[${i}]: malformed entry`);
      continue;
    }
    let sbClean = true;
    if (sb.sexagenaryMatchCount === 0 && sb.positiveWitness !== null) {
      sbClean = false;
      reasonCodes.push('SWEEP_BINDING_WITNESS_MISMATCH');
      problems.push(`sweepWitnessBindings[${sb.sweepKey}]: 0-match sweep cannot have non-null positiveWitness`);
    }
    if (sb.sexagenaryMatchCount > 0 && sb.positiveWitness === null) {
      sbClean = false;
      reasonCodes.push('SWEEP_BINDING_WITNESS_MISMATCH');
      problems.push(`sweepWitnessBindings[${sb.sweepKey}]: non-zero sweep missing positiveWitness`);
    }
    if (
      isPlainRecord(sb.positiveWitness) &&
      isPlainRecord(sb.negativeCounterexample) &&
      sb.positiveWitness.chartWitnessId === sb.negativeCounterexample.chartWitnessId
    ) {
      sbClean = false;
      reasonCodes.push('SWEEP_BINDING_WITNESS_MISMATCH');
      problems.push(`sweepWitnessBindings[${sb.sweepKey}]: positiveWitness and negativeCounterexample must be distinct`);
    }
    for (const [role, ref] of [
      ['positiveWitness', sb.positiveWitness],
      ['negativeCounterexample', sb.negativeCounterexample]
    ]) {
      if (ref === null) continue;
      const cl = isPlainRecord(ref) ? classicalById.get(ref.chartWitnessId) : null;
      if (!cl || !castById.has(ref.chartWitnessId)) {
        sbClean = false;
        reasonCodes.push('SWEEP_BINDING_WITNESS_MISMATCH');
        problems.push(`sweepWitnessBindings[${sb.sweepKey}].${role}: unknown chartWitnessId "${ref?.chartWitnessId}"`);
        continue;
      }
      for (const field of ['year', 'month', 'day', 'hour', 'gender', 'expectedCanYear', 'expectedChiYear', 'expectedMenhBranch', 'expectedCuc']) {
        if (ref[field] !== cl[field]) {
          sbClean = false;
          reasonCodes.push('SWEEP_BINDING_WITNESS_MISMATCH');
          problems.push(`sweepWitnessBindings[${sb.sweepKey}].${role}.${field} mismatch against ${ref.chartWitnessId}`);
        }
      }
    }
    const mappedHistKey = Object.hasOwn(SWEEP_KEY_TO_HISTOGRAM_KEY, sb.sweepKey)
      ? SWEEP_KEY_TO_HISTOGRAM_KEY[sb.sweepKey]
      : null;
    if (mappedHistKey) {
      const mappedHist = histByKey.get(mappedHistKey);
      if (!mappedHist || sb.sexagenaryMatchCount !== mappedHist.matchCount) {
        sbClean = false;
        reasonCodes.push('HISTOGRAM_CROSS_SPEC_COUNT_MISMATCH');
        problems.push(
          `sweepWitnessBindings[${sb.sweepKey}] count=${sb.sexagenaryMatchCount} !== histogram[${mappedHistKey}]=${mappedHist?.matchCount}`
        );
      }
      if (isPlainRecord(sb.positiveWitness)) {
        const posRec = castById.get(sb.positiveWitness.chartWitnessId);
        if (posRec && posRec.singleEval[mappedHistKey] !== true) {
          sbClean = false;
          reasonCodes.push('SWEEP_BINDING_LIVE_OUTCOME_MISMATCH');
          problems.push(
            `sweepWitnessBindings[${sb.sweepKey}].positiveWitness (${sb.positiveWitness.chartWitnessId}) failed live predicate "${mappedHistKey}"`
          );
        }
      }
      if (isPlainRecord(sb.negativeCounterexample)) {
        const negRec = castById.get(sb.negativeCounterexample.chartWitnessId);
        if (negRec && negRec.singleEval[mappedHistKey] !== false) {
          sbClean = false;
          reasonCodes.push('SWEEP_BINDING_LIVE_OUTCOME_MISMATCH');
          problems.push(
            `sweepWitnessBindings[${sb.sweepKey}].negativeCounterexample (${sb.negativeCounterexample.chartWitnessId}) unexpectedly matched live predicate "${mappedHistKey}"`
          );
        }
      }
    }
    if (sbClean) sweepBindingsVerifiedCount += 1;
  }

  // 4. Verify CW-85 & CW-86 Mậu 1988 Hữu Bật = Hóa Khoa live chart witnesses + formationsV3 evaluation.
  let cw85MauApplies = false;
  let cw86MauApplies = false;
  const cw85Rec = castById.get('CW-85');
  const cw86Rec = castById.get('CW-86');
  if (!cw85Rec || !cw86Rec) {
    reasonCodes.push('MAU_1988_WITNESS_MISSING');
    problems.push('CW-85 and CW-86 Mậu 1988 witnesses must both be present and castable');
  } else {
    for (const [cwId, rec] of [['CW-85', cw85Rec], ['CW-86', cw86Rec]]) {
      const hoaKhoaStar = rec.cast.chart.palaces.flatMap((p) => p.stars).find((s) => s.starId === 'hoa_khoa');
      const huuBatPalaceId = rec.cast.chart.byStarId?.huu_bat?.[0]?.palaceId;
      if (
        rec.cast.provenance.canYear !== 'Mậu' ||
        !hoaKhoaStar ||
        hoaKhoaStar.palaceId !== huuBatPalaceId ||
        hoaKhoaStar.association?.type !== 'tu_hoa' ||
        hoaKhoaStar.association?.sourceStarId !== 'huu_bat'
      ) {
        reasonCodes.push('MAU_1988_HUU_BAT_HOA_KHOA_MISMATCH');
        problems.push(`${cwId}: expected Mậu stem with Hữu Bật carrying Hóa Khoa in same palace`);
      }
    }

    const c37SpotDef = {
      definitionId: 'SYNTH-SPOT-CW85-C37-MAU',
      formationId: 'synthetic_spot_cw85_c37_mau',
      name: 'synthetic_Spot CW85 C37 Mau',
      usage: 'synthetic_test_fixture',
      formulaRef: null,
      readings: [{
        readingId: 'R1',
        origin: 'SYNTHETIC',
        evidenceRef: 'WS3:412 Mậu Hữu Bật = Hóa Khoa',
        condition: {
          op: 'stars_in_zone',
          target: 'menh',
          starIds: ['van_xuong', 'van_khuc', 'hoa_khoa'],
          at: 'tam_phuong_tu_chinh',
          quantifier: 'all'
        },
        exclusion: null
      }],
      limitations: [],
      readingRelation: null,
      qualifiers: [],
      grades: [],
      anchors: ['menh'],
      unencodedClauses: []
    };
    const c16SpotDef = {
      definitionId: 'SYNTH-SPOT-CW86-C16-MAU',
      formationId: 'synthetic_spot_cw86_c16_mau',
      name: 'synthetic_Spot CW86 C16 Mau Loc Ton Sub',
      usage: 'synthetic_test_fixture',
      formulaRef: null,
      readings: [{
        readingId: 'R1',
        origin: 'SYNTHETIC',
        evidenceRef: 'WS3:607 Mậu Hữu Bật = Hóa Khoa + Lộc Tồn',
        condition: {
          op: 'and',
          items: [
            { op: 'stars_in_zone', target: 'menh', starIds: ['hoa_khoa', 'hoa_quyen'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
            { op: 'stars_in_zone', target: 'menh', starIds: ['hoa_loc', 'loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'any' }
          ]
        },
        exclusion: null
      }],
      limitations: [],
      readingRelation: null,
      qualifiers: [],
      grades: [],
      anchors: ['menh'],
      unencodedClauses: []
    };

    const c37V1 = evaluateFormation(c37SpotDef.definitionId, cw85Rec.cast.handle, {
      definitions: [c37SpotDef],
      sources: makeCompleteSyntheticSourceMap(c37SpotDef.definitionId)
    });
    const c16V1 = evaluateFormation(c16SpotDef.definitionId, cw86Rec.cast.handle, {
      definitions: [c16SpotDef],
      sources: makeCompleteSyntheticSourceMap(c16SpotDef.definitionId)
    });
    const d3SpotToken = createInertSpecProbeToken({ d3TuHoaActive: true, trustedSourceEvidence: true });
    const c37Res = evaluateFormationV3ExtSpecProbe(c37SpotDef, { handle: cw85Rec.cast.handle }, {
      sources: makeCompleteSyntheticSourceMap(c37SpotDef.definitionId),
      probeToken: d3SpotToken
    });
    const c16Res = evaluateFormationV3ExtSpecProbe(c16SpotDef, { handle: cw86Rec.cast.handle }, {
      sources: makeCompleteSyntheticSourceMap(c16SpotDef.definitionId),
      probeToken: d3SpotToken
    });

    const v1ClosedD3 =
      c37V1.status === 'UNRESOLVED' &&
      c37V1.blockedOperands.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa') &&
      c16V1.status === 'UNRESOLVED' &&
      c16V1.blockedOperands.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa');
    cw85MauApplies = v1ClosedD3 && c37Res.status === 'APPLIES' && cw85Rec.singleEval.C37_ws3_with_khoa_tptc === true;
    cw86MauApplies =
      v1ClosedD3 &&
      c16Res.status === 'APPLIES' &&
      cw86Rec.singleEval.C16_ws3_loc_ton_sub === true &&
      cw86Rec.singleEval.C16_tptc_3hoa_all === false;

    if (!cw85MauApplies) {
      reasonCodes.push('MAU_1988_WITNESS_EVAL_MISMATCH');
      problems.push(`CW-85 expected APPLIES on C37 WS3:412, got ${c37Res.status}`);
    }
    if (!cw86MauApplies) {
      reasonCodes.push('MAU_1988_WITNESS_EVAL_MISMATCH');
      problems.push(`CW-86 expected APPLIES on C16 WS3:607 Lộc Tồn substitution, got ${c16Res.status}`);
    }
  }

  // 5. Optional full 518,400-state exhaustive Sexagenary recomputation.
  let exhaustiveSweepVerifiedCount = null;
  if (runExhaustiveSweep) {
    exhaustiveSweepVerifiedCount = runExhaustive518400SexagenarySweep(
      histograms,
      starTables.starStatus,
      reasonCodes,
      problems
    );
  }

  const ok =
    problems.length === 0 &&
    verifiedHistogramsCount === EXPECTED_HISTOGRAMS_TOTAL &&
    impossibilityProofsVerifiedCount === EXPECTED_IMPOSSIBILITY_PROOF_IDS.length &&
    chartWitnessesVerifiedCount === EXPECTED_CHART_WITNESS_TOTAL &&
    sweepBindingsVerifiedCount === EXPECTED_SWEEP_BINDINGS_TOTAL &&
    cw85MauApplies &&
    cw86MauApplies &&
    (!runExhaustiveSweep || exhaustiveSweepVerifiedCount === EXPECTED_HISTOGRAMS_TOTAL);

  return deepFreeze({
    ...baseGovernanceEnvelope(ok ? 'VERIFIED' : 'TAMPER_DETECTED', ok, reasonCodes, problems),
    runExhaustiveSweep,
    sexagenaryTotalStates: SEXAGENARY_TOTAL_STATES,
    totalHistograms: histograms.length,
    verifiedHistogramsCount,
    exhaustiveSweepVerifiedCount,
    zeroCountHistogramsCount,
    impossibilityProofsVerifiedCount,
    chartWitnessesVerifiedCount,
    sweepBindingsVerifiedCount,
    keySpotChecks: {
      c16Ws3LocTonSub: c16Ws3,
      c37Ws3WithKhoaTptc: c37Ws3,
      cw85MauHuuBatHoaKhoaApplies: cw85MauApplies,
      cw86MauLocTonSubApplies: cw86MauApplies
    },
    histograms: histReports,
    chartWitnesses: witnessReports,
    impossibilityProofs: proofReports
  });
}

export function assert85HistogramInvariantsAndWitnesses(options) {
  const res = arguments.length === 0
    ? verify85HistogramInvariantsAndWitnesses()
    : verify85HistogramInvariantsAndWitnesses(options);
  if (!res.valid) {
    throw new Error(`85 histogram invariants & witnesses verification failed (${res.reasonCodes.join(', ')}): ${res.problems.join('; ')}`);
  }
  return res;
}

export function verifyAllFormationWitnessesAndHistograms(rawOptions) {
  const parsed = parseSafeCallerOptions(rawOptions, new Set(['runExhaustiveSweep']), arguments.length);
  if (!parsed.ok) {
    return deepFreeze({
      ...baseGovernanceEnvelope(parsed.status, false, [parsed.reasonCode], [parsed.problem]),
      minimalPerturbation: null,
      classicalAstFixtures: null,
      histogramsAndWitnesses: null
    });
  }
  const runExhaustiveSweep = parsed.options.runExhaustiveSweep === undefined ? false : parsed.options.runExhaustiveSweep;
  if (typeof runExhaustiveSweep !== 'boolean') {
    return deepFreeze({
      ...baseGovernanceEnvelope('NOT_EVALUABLE', false, ['INVALID_CALLER_OPTIONS'], ['runExhaustiveSweep must be a strict boolean']),
      minimalPerturbation: null,
      classicalAstFixtures: null,
      histogramsAndWitnesses: null
    });
  }

  const mp = verifyAll44MinimalPerturbationPairs();
  const ast30 = verify30ClassicalAstFixtures();
  const hist85 = verify85HistogramInvariantsAndWitnesses({ runExhaustiveSweep });
  const ok = mp.valid && ast30.valid && hist85.valid;
  const reasonCodes = [...mp.reasonCodes, ...ast30.reasonCodes, ...hist85.reasonCodes];
  const problems = [...mp.problems, ...ast30.problems, ...hist85.problems];

  return deepFreeze({
    ...baseGovernanceEnvelope(ok ? 'VERIFIED' : 'TAMPER_DETECTED', ok, reasonCodes, problems),
    minimalPerturbation: mp,
    classicalAstFixtures: ast30,
    histogramsAndWitnesses: hist85
  });
}
