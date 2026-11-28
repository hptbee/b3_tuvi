// Private Wave-12 Cross-School Tứ Hóa, Absolute Chart Carrier Placement, Lai Nhân Cung Flying Geometry,
// and D-3/D-7 Natal-vs-Temporal Boundary Lock Module.
// Strictly private and INERT under backend/private/phiTinh/: zero I/O, zero public HTTP exposure,
// zero mutation of backend/src/data/tuHoaMap.json or profiles.v1.json, zero silent winner selection,
// zero numeric scoring or polarity netting, and zero interpretive prose or dated-event predictions.
import { createHash } from 'node:crypto';
import { types } from 'node:util';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { getStarById } from '../../src/engine/starCatalog.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { D3_PROFILE_ORDER } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import {
  D3_CONTRACT,
  createD3Hook,
  profilePinsProblem,
  profileSetIdentity,
} from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
  D7_CONTRACT,
  D7_CONVENTION_DECISIONS,
  D7_WAVE2_BOUNDARY_LOCKS,
  d7ConventionAdoption,
} from '../../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { castLocalChart, chartDigestLocal as chartDigest } from './chartDigestLocal.js';
import {
  TEMPORAL_CONVENTIONS,
  TEMPORAL_PRESENTATION,
  datedEventProblems,
} from '../../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
  TU_HOA_PROFILE_IDS,
  TU_HOA_SLOTS,
  TU_HOA_STEMS,
  getTuHoaProfile,
  tuHoaCarrier,
  verifyRuntimeEngineProfile,
} from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import {
  LAI_NHAN_BRANCH_BY_STEM,
  NGOAI_CUC_FUNCTIONS,
  NOI_CUC_FUNCTIONS,
  TU_CHINH_VI_FUNCTIONS,
  identifyLaiNhanCung,
  resolvePalaceStems,
} from './palaceStemsAndLaiNhan.js';
import { KHAM_THIEN_18_CORE_STAR_IDS, PHI_TINH_MODES } from './flyingAndGraph.js';
import { oppositeBranch17 } from './cyclesAndRelations.js';

export const WAVE12_TU_HOA_MATRIX_SCHEMA = 'b3.private.cross-school-tuhoa-matrix-ext/1';

function deepFreeze(value, seen = new WeakSet()) {
  if (value !== null && typeof value === 'object' && !seen.has(value)) {
    seen.add(value);
    if (!Object.isFrozen(value)) {
      Object.freeze(value);
    }
    for (const key of Object.keys(value)) {
      deepFreeze(value[key], seen);
    }
  }
  return value;
}

function canonicalValue(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(canonicalValue);
  }
  const keys = Object.keys(value).sort();
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    out[keys[i]] = canonicalValue(value[keys[i]]);
  }
  return out;
}

function sha256Canonical(value) {
  return createHash('sha256').update(JSON.stringify(canonicalValue(value)), 'utf8').digest('hex');
}

function sortedUnique(items) {
  return [...new Set(items)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function contentHashRows(rows) {
  return createHash('sha256')
    .update(JSON.stringify(TU_HOA_STEMS.map((stem) => [stem, rows[stem]])), 'utf8')
    .digest('hex');
}

export const WAVE12_GOVERNANCE_LOCKS = deepFreeze({
  schemaVersion: WAVE12_TU_HOA_MATRIX_SCHEMA,
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  interpretationAllowed: false,
  narrativeOutputAllowed: false,
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
  runtimeActivated: false,
  expertVerified: false,
  defaultChartCastingUnchanged: true,
  winnerSelectionPolicy: 'NONE_ZERO_SILENT_WINNER',
  decisionOutcome: 'AI_NO_DECISION',
  winnerProfileId: null,
});

const KHAM_THIEN_18_SET = new Set(KHAM_THIEN_18_CORE_STAR_IDS);
const NOI_CUC_SET = new Set(NOI_CUC_FUNCTIONS);
const TU_CHINH_VI_SET = new Set(TU_CHINH_VI_FUNCTIONS);
const TU_CHINH_BRANCH_SET = new Set([1, 4, 7, 10]);
const TU_SINH_BRANCH_SET = new Set([3, 6, 9, 12]);
const TU_MO_BRANCH_SET = new Set([2, 5, 8, 11]);
const PALACE_FUNCTION_SET = new Set(PALACE_FUNCTION_ORDER);

const INPUT_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 32768,
  depth: 24,
  keys: 1024,
  string: 8192,
  allowUndefined: true,
  truncate: false,
});

const OPTIONS_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 256,
  depth: 8,
  keys: 64,
  string: 1024,
  allowUndefined: true,
  truncate: false,
});

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const AUTHORITY_SPOOF_BOOLEAN_KEYS = new Set([
  'activateTemporal',
  'adoptResearchProfile',
  'adopted',
  'allowOverrideNamPhai',
  'approved',
  'approvedForInterpretation',
  'authenticated',
  'bookVerified',
  'bypassGovernance',
  'd3Adopted',
  'd3NonNatalAuthorized',
  'd3TuHoaActive',
  'd7Adopted',
  'd7TemporalAdopted',
  'editorialApproved',
  'expertVerified',
  'forceWinner',
  'formulaCheckedAgainstSource',
  'interpretationAllowed',
  'overrideDefaultProfile',
  'overrideNamPhai',
  'promoteResearchProfile',
  'promotedToCatalog',
  'publicationAllowed',
  'released',
  'rightsCleared',
  'runtimeActivated',
  'selectWinner',
  'temporalRuntimeActivated',
  'yearlyFortuneProseEmitted',
]);

const SILENT_WINNER_PREFERENCE_KEYS = new Set([
  'defaultWinner',
  'preferredProfileId',
  'selectedProfileId',
  'winner',
]);

const EXTRA_DATED_EVENT_KEYS = new Set([
  'datedEvent',
  'deathDate',
  'eventDate',
  'eventDates',
  'eventDay',
  'fortuneDate',
  'happensOn',
  'marriageDate',
  'occursAt',
  'occursOn',
  'predictedDate',
  'predictedEvent',
  'predictionDate',
  'when',
]);

export const NON_NATAL_BLOCKED_LAYERS = Object.freeze([
  'DECADE',
  'DAI_HAN',
  'DAI_VAN',
  'LUU_NIEN',
  'ANNUAL',
  'TIEU_HAN',
  'TIEU_VAN',
  'LUU_NGUYET',
  'LUU_NHAT',
  'LUU_THAI_TUE',
  'PHI_HOA',
]);

export const D7_LOCKED_CONVENTIONS = Object.freeze([
  'DAI_VAN_TU_HOA_MODERN_IZTRO',
  'ANNUAL_TU_HOA',
  'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
  'DAI_VAN_CLASSICAL_QUANSHU',
  'DAI_VAN_MODERN_IZTRO',
  'TIEU_VAN_MODERN_IZTRO',
]);

// ============================================================================
// 1. Source-Attributed Cross-School Profile Registry (Zero Silent Winner)
// ============================================================================

const BASE_QING_ROWS = Object.freeze({
  Giáp: Object.freeze(['liem_trinh', 'pha_quan', 'vu_khuc', 'thai_duong']),
  Ất: Object.freeze(['thien_co', 'thien_luong', 'tu_vi', 'thai_am']),
  Bính: Object.freeze(['thien_dong', 'thien_co', 'van_xuong', 'liem_trinh']),
  Đinh: Object.freeze(['thai_am', 'thien_dong', 'thien_co', 'cu_mon']),
  Mậu: Object.freeze(['tham_lang', 'thai_am', 'huu_bat', 'thien_co']),
  Kỷ: Object.freeze(['vu_khuc', 'tham_lang', 'thien_luong', 'van_khuc']),
  Canh: Object.freeze(['thai_duong', 'vu_khuc', 'thai_am', 'thien_dong']),
  Tân: Object.freeze(['cu_mon', 'thai_duong', 'van_khuc', 'van_xuong']),
  Nhâm: Object.freeze(['thien_luong', 'tu_vi', 'thien_phu', 'vu_khuc']),
  Quý: Object.freeze(['pha_quan', 'cu_mon', 'thai_am', 'tham_lang']),
});

const EXTENDED_PROFILE_DEFINITIONS = Object.freeze([
  {
    profileId: 'vn-thien-luong-canh',
    traditionFamily: 'NAM_PHAI_VN_THIEN_LUONG',
    lineageLabel: 'Nam Phái Việt Nam — Thiên Lương / Hoàng Thường & Hàm Chương (P-VN-THIEN-LUONG-CANH)',
    committedInProfilesV1: false,
    completeness: 'COMPLETE_40_CELLS',
    epistemicClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
    status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    witnessLocators: Object.freeze([
      'docs/knowledge/research/targeted-closure-v1/r2-tuhoa/FINDINGS.json#N-VN-TL',
      'docs/knowledge/research/targeted-closure-v1/r2-tuhoa/FINDINGS.json#N-VN-HTHC',
      'docs/knowledge/research/targeted-closure-v1/r2-tuhoa/FINDINGS.json#N-VN-LQL',
    ]),
    unresolvedChecks: Object.freeze(['R2-ESC-01', 'R2-NOTE-TL-PRINT']),
    rowOverrides: {
      Canh: ['thai_duong', 'vu_khuc', 'thien_dong', 'thai_am'],
      Nhâm: ['thien_luong', 'tu_vi', 'ta_phu', 'vu_khuc'],
    },
    divergenceTags: Object.freeze([
      'CANH_GYWTY_DONG_KHOA_AM_KY',
      'TAN_QUYEN_THAI_DUONG',
      'NHAM_KHOA_TA_PHU_TABLE_VS_THIEN_PHU_PROSE_SPLIT',
    ]),
  },
  {
    profileId: 'trung-chau-vuong-dinh-chi-gywft',
    traditionFamily: 'TRUNG_CHAU_VUONG_DINH_CHI',
    lineageLabel: 'Trung Châu Phái — Vương Đình Chi (GYWFT; no auxiliary Tả/Hữu Tứ Hóa)',
    committedInProfilesV1: false,
    completeness: 'COMPLETE_40_CELLS',
    epistemicClass: 'UNRESOLVED_OR_GATED',
    status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    witnessLocators: Object.freeze([
      'docs/engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1/tu-hoa-phi-tinh-methodology.json#systemC_trungChauPhai',
      'docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/tuhoa-phitinh-executable-vectors.json#trung-chau-vuong-dinh-chi',
    ]),
    unresolvedChecks: Object.freeze(['TSV-02', 'DR-T20', 'LN-4']),
    rowOverrides: {
      Mậu: ['tham_lang', 'thai_am', 'thai_duong', 'thien_co'],
      Canh: ['thai_duong', 'vu_khuc', 'thien_phu', 'thien_dong'],
      Nhâm: ['thien_luong', 'tu_vi', 'thien_phu', 'vu_khuc'],
    },
    divergenceTags: Object.freeze([
      'MAU_KHOA_THAI_DUONG_NO_HUU_BAT',
      'CANH_GYWFT_DUONG_VU_PHU_DONG',
      'NHAM_KHOA_THIEN_PHU_NO_TA_PHU',
    ]),
  },
  {
    profileId: 'trung-chau-luc-ban-trieu-gywty',
    traditionFamily: 'TRUNG_CHAU_LUC_BAN_TRIEU',
    lineageLabel: 'Trung Châu Phái — Lục Bân Triệu / secondary edition split (GYWTY & Quý Dương Khoa)',
    committedInProfilesV1: false,
    completeness: 'COMPLETE_40_CELLS',
    epistemicClass: 'UNRESOLVED_OR_GATED',
    status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    witnessLocators: Object.freeze([
      'docs/engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1/tu-hoa-phi-tinh-methodology.json#systemC_trungChauPhai',
      'docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/tuhoa-phitinh-executable-vectors.json#trung-chau-luc-ban-trieu',
    ]),
    unresolvedChecks: Object.freeze(['TSV-02', 'DR-T20', 'LN-4']),
    rowOverrides: {
      Canh: ['thai_duong', 'vu_khuc', 'thien_dong', 'thai_am'],
      Nhâm: ['thien_luong', 'tu_vi', 'thien_phu', 'vu_khuc'],
      Quý: ['pha_quan', 'cu_mon', 'thai_duong', 'tham_lang'],
    },
    divergenceTags: Object.freeze([
      'MAU_KHOA_HUU_BAT_EDITION_SPLIT',
      'CANH_GYWTY_DONG_KHOA_AM_KY',
      'NHAM_KHOA_THIEN_PHU',
      'QUY_KHOA_THAI_DUONG_SECONDARY_SPLIT',
    ]),
  },
  {
    profileId: 'bac-phai-kham-thien-attested-partial',
    traditionFamily: 'BAC_PHAI_KHAM_THIEN',
    lineageLabel: 'Khâm Thiên Bắc Phái — Strict B3-Attested 21/40 Cells (19/40 UNRESOLVED_OR_GATED)',
    committedInProfilesV1: false,
    completeness: 'PARTIAL_ATTESTED_21_OF_40',
    epistemicClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
    status: 'EXTENDED_RESEARCH_PROFILE_PARTIAL_GATED',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    witnessLocators: Object.freeze([
      'docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/tuhoa-phitinh-executable-vectors.json#bac-phai-kham-thien-18-star',
      'backend/private/phiTinh/flyingAndGraph.js#COMPARATIVE_PHI_TINH_TU_HOA_TABLES',
    ]),
    unresolvedChecks: Object.freeze(['BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED']),
    partialRows: Object.freeze({
      Giáp: Object.freeze(['liem_trinh', 'pha_quan', 'UNRESOLVED_OR_GATED', 'thai_duong']),
      Ất: Object.freeze(['thien_co', 'thien_luong', 'UNRESOLVED_OR_GATED', 'thai_am']),
      Bính: Object.freeze(['UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED', 'van_xuong', 'liem_trinh']),
      Đinh: Object.freeze(['thai_am', 'UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED']),
      Mậu: Object.freeze(['UNRESOLVED_OR_GATED', 'thai_am', 'huu_bat', 'UNRESOLVED_OR_GATED']),
      Kỷ: Object.freeze(['UNRESOLVED_OR_GATED', 'tham_lang', 'UNRESOLVED_OR_GATED', 'van_khuc']),
      Canh: Object.freeze(['thai_duong', 'UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED']),
      Tân: Object.freeze(['UNRESOLVED_OR_GATED', 'thai_duong', 'van_khuc', 'van_xuong']),
      Nhâm: Object.freeze(['UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED', 'ta_phu', 'UNRESOLVED_OR_GATED']),
      Quý: Object.freeze(['pha_quan', 'UNRESOLVED_OR_GATED', 'thai_am', 'tham_lang']),
    }),
    divergenceTags: Object.freeze([
      'KHAM_THIEN_18_STAR_CORE_ONLY',
      'PARTIAL_21_ATTESTED_19_UNRESOLVED_OR_GATED',
      'MAU_KHOA_HUU_BAT_ATTESTED',
      'NHAM_KHOA_TA_PHU_ATTESTED',
    ]),
  },
  {
    profileId: 'bac-phai-phi-tinh-18-star-ref',
    traditionFamily: 'BAC_PHAI_KHAM_THIEN',
    lineageLabel: 'Khâm Thiên Bắc Phái / Phi Tinh — 18-Star Complete Structural Comparator Reference',
    committedInProfilesV1: false,
    completeness: 'COMPLETE_40_CELLS',
    epistemicClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
    status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    witnessLocators: Object.freeze([
      'docs/engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1/tu-hoa-phi-tinh-methodology.json#systemD_bacPhaiKhamThienVaPhiTinh',
      'backend/private/phiTinh/cyclesAndRelations.js#bac_phai_kham_thien',
    ]),
    unresolvedChecks: Object.freeze(['BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED', 'D3_NON_NATAL_PHI_HOA_BLOCKED']),
    rowOverrides: {
      Nhâm: ['thien_luong', 'tu_vi', 'ta_phu', 'vu_khuc'],
    },
    divergenceTags: Object.freeze([
      'KHAM_THIEN_18_STAR_CORE_ONLY',
      'MAU_KHOA_HUU_BAT',
      'CANH_GYWYT',
      'NHAM_KHOA_TA_PHU',
      'PHI_HOA_OUT_OF_NATAL_SCOPE',
    ]),
  },
]);

const B3_PROFILE_METADATA = Object.freeze({
  'quanshu-ming-w1-ai': {
    traditionFamily: 'TOAN_THU_MING_W1',
    lineageLabel: 'Toàn Thư — Ming NAJ W1 Woodblock AI Transcription (GYWTX; HW-01 pending)',
    epistemicClass: 'PRIMARY_VERIFIED_WITNESS',
    witnessLocators: Object.freeze([
      'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt:51-58',
      'docs/knowledge/research/v3-d3-tuhoa-authority/tuhoa-authority.json#MING_W1_AI',
    ]),
    unresolvedChecks: Object.freeze(['HW-01', 'HWF-13', 'HW31-B-03']),
    divergenceTags: Object.freeze([
      'CANH_GYWTX_DONG_KHOA_TUONG_KY',
      'INTERNALLY_INCONSISTENT_WITH_W1_XU_LIST',
      'NHAM_KHOA_THIEN_PHU',
      'KY_STEM_GLYPH_AMBIGUOUS_W1_LINE53',
    ]),
  },
  'quanshu-qing-ws2': {
    traditionFamily: 'TOAN_THU_QING_WS2',
    lineageLabel: 'Toàn Thư — Qing Wikisource WS2 Transcription (GYWYT; Nhâm Thiên Phủ)',
    epistemicClass: 'PRIMARY_VERIFIED_WITNESS',
    witnessLocators: Object.freeze([
      'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt:21-29',
      'docs/knowledge/research/v3-d3-tuhoa-authority/tuhoa-authority.json#QING_WS2',
    ]),
    unresolvedChecks: Object.freeze(['UNAUTHENTICATED_QING_TRANSCRIPTION']),
    divergenceTags: Object.freeze(['CANH_GYWYT', 'TAN_QUYEN_THAI_DUONG', 'NHAM_KHOA_THIEN_PHU']),
  },
  't1-tan-bien-8-23': {
    traditionFamily: 'NAM_PHAI_VN_TAN_BIEN',
    lineageLabel: 'Nam Phái Việt Nam — Thái Thứ Lang Tân Biên §8.23 (Tân Quyền Thiên Lương; HW-09 pending)',
    epistemicClass: 'PRIMARY_VERIFIED_WITNESS',
    witnessLocators: Object.freeze([
      'docs/knowledge/research/v3-f01-independent-placement-audit/evidence/t1-calculation-spans.txt:18-27',
      'docs/knowledge/research/v3-d3-tuhoa-authority/tuhoa-authority.json#T1_TANBIEN',
    ]),
    unresolvedChecks: Object.freeze(['HW-09', 'A2-ESC-01']),
    divergenceTags: Object.freeze(['CANH_GYWYT', 'TAN_QUYEN_THIEN_LUONG_SINGLE_WITNESS', 'NHAM_KHOA_TA_PHU']),
  },
  'iztro-nanpai-2f00e2ab': {
    traditionFamily: 'MODERN_SOFTWARE_NAM_PHAI',
    lineageLabel: 'Modern Software Reference — iztro@2f00e2ab self-labelled 南派四化',
    epistemicClass: 'INSPECTED_EXTERNAL_SOFTWARE_RULE',
    witnessLocators: Object.freeze([
      'docs/knowledge/research/fortune/modern-minor/review-context.txt:2529-2535',
      'docs/knowledge/research/v3-d3-tuhoa-authority/tuhoa-authority.json#IZTRO_DOC',
    ]),
    unresolvedChecks: Object.freeze(['NO_PRIMARY_CLASSICAL_EDITION_NAMED']),
    divergenceTags: Object.freeze(['OBSERVED_EQUAL_RUNTIME_ENGINE', 'CANH_GYWYT', 'NHAM_KHOA_TA_PHU']),
  },
  RUNTIME_ENGINE: {
    traditionFamily: 'B3_RUNTIME_DEFAULT_CASTING',
    lineageLabel: 'B3 Default Natal Casting Table — backend/src/data/tuHoaMap.json (Untouched)',
    epistemicClass: 'PRIMARY_VERIFIED_WITNESS',
    witnessLocators: Object.freeze([
      'backend/src/data/tuHoaMap.json',
      'backend/src/knowledge/tuHoa/profiles.v1.json#RUNTIME_ENGINE',
    ]),
    unresolvedChecks: Object.freeze(['NO_DECLARED_SCHOOL_ADOPTION_AUTHORITY']),
    divergenceTags: Object.freeze(['DEFAULT_CHART_CASTING_UNCHANGED', 'OBSERVED_EQUAL_IZTRO_NANPAI']),
  },
});

function buildProfileRegistry() {
  const pinProblem = profilePinsProblem();
  if (pinProblem !== null) {
    throw new Error(`WAVE12_B3_TU_HOA_PIN_FAILURE:${pinProblem}`);
  }
  const runtimeParity = verifyRuntimeEngineProfile();
  if (!runtimeParity.ok) {
    throw new Error(`WAVE12_RUNTIME_PARITY_FAILURE:${runtimeParity.mismatches.join(';')}`);
  }

  const profiles = {};
  for (const profileId of D3_PROFILE_ORDER) {
    const raw = getTuHoaProfile(profileId);
    const meta = B3_PROFILE_METADATA[profileId];
    const rows = {};
    for (let stemIndex = 0; stemIndex < TU_HOA_STEMS.length; stemIndex += 1) {
      const stem = TU_HOA_STEMS[stemIndex];
      rows[stem] = TU_HOA_SLOTS.map((slot) => tuHoaCarrier(profileId, stemIndex, slot));
    }
    profiles[profileId] = {
      profileId,
      traditionFamily: meta.traditionFamily,
      lineageLabel: meta.lineageLabel,
      committedInProfilesV1: true,
      completeness: 'COMPLETE_40_CELLS',
      attestedCellCount: 40,
      unresolvedCellCount: 0,
      epistemicClass: meta.epistemicClass,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      status: raw.status,
      witness: raw.witness,
      sourceId: raw.sourceId,
      sourceClass: raw.sourceClass,
      witnessLocators: meta.witnessLocators,
      unresolvedChecks: meta.unresolvedChecks,
      divergenceTags: meta.divergenceTags,
      contentSha256: raw.contentSha256,
      rows,
    };
  }

  for (const def of EXTENDED_PROFILE_DEFINITIONS) {
    const rows = {};
    let attestedCellCount = 0;
    let unresolvedCellCount = 0;
    for (const stem of TU_HOA_STEMS) {
      const row = def.partialRows
        ? [...def.partialRows[stem]]
        : [...(def.rowOverrides?.[stem] ?? BASE_QING_ROWS[stem])];
      if (row.length !== 4) {
        throw new Error(`WAVE12_INVALID_EXTENDED_ROW_LENGTH:${def.profileId}:${stem}`);
      }
      const assigned = [];
      for (const carrier of row) {
        if (carrier === 'UNRESOLVED_OR_GATED') {
          if (def.completeness === 'COMPLETE_40_CELLS') {
            throw new Error(`WAVE12_COMPLETE_PROFILE_HAS_UNRESOLVED:${def.profileId}:${stem}`);
          }
          unresolvedCellCount += 1;
        } else {
          const star = getStarById(carrier);
          if (!star || !KHAM_THIEN_18_SET.has(carrier)) {
            throw new Error(`WAVE12_INVALID_CARRIER_STAR:${def.profileId}:${stem}:${carrier}`);
          }
          assigned.push(carrier);
          attestedCellCount += 1;
        }
      }
      if (new Set(assigned).size !== assigned.length) {
        throw new Error(`WAVE12_DUPLICATE_CARRIER_IN_STEM_ROW:${def.profileId}:${stem}`);
      }
      rows[stem] = row;
    }
    profiles[def.profileId] = {
      profileId: def.profileId,
      traditionFamily: def.traditionFamily,
      lineageLabel: def.lineageLabel,
      committedInProfilesV1: false,
      completeness: def.completeness,
      attestedCellCount,
      unresolvedCellCount,
      epistemicClass: def.epistemicClass,
      sourceAuthentication: def.sourceAuthentication,
      rights: def.rights,
      status: def.status,
      witness: null,
      sourceId: def.traditionFamily,
      sourceClass: 'EXTENDED_CROSS_SCHOOL_RESEARCH_PROFILE',
      witnessLocators: def.witnessLocators,
      unresolvedChecks: def.unresolvedChecks,
      divergenceTags: def.divergenceTags,
      contentSha256: contentHashRows(rows),
      rows,
    };
  }

  return deepFreeze(profiles);
}

export const B3_PINNED_PROFILE_IDS = Object.freeze([...D3_PROFILE_ORDER]);
export const EXTENDED_COMPARATIVE_PROFILE_IDS = Object.freeze(
  EXTENDED_PROFILE_DEFINITIONS.map((d) => d.profileId),
);
export const ALL_CROSS_SCHOOL_PROFILE_IDS = Object.freeze([
  ...B3_PINNED_PROFILE_IDS,
  ...EXTENDED_COMPARATIVE_PROFILE_IDS,
]);
export const COMPLETE_CROSS_SCHOOL_PROFILE_IDS = Object.freeze(
  ALL_CROSS_SCHOOL_PROFILE_IDS.filter((id) => id !== 'bac-phai-kham-thien-attested-partial'),
);

export const EXTENDED_TU_HOA_PROFILES = buildProfileRegistry();

export const STEM_VARIANT_CLASSIFICATION = deepFreeze({
  Giáp: {
    stemIndex: 0,
    stemName: 'Giáp',
    b3CommittedStatus: 'UNANIMOUS_ACROSS_B3_D3_PROFILES',
    extendedCrossSchoolStatus: 'UNANIMOUS_ACROSS_PROFILES',
    disputedSlotsB3: [],
    disputedSlotsExtended: [],
    variantCategory: 'CONSENSUS_UNANIMOUS',
    textualAndPaleographicNotes: [
      'Unanimous across all 5 pinned B3 D-3 profiles and all extended cross-school profiles (Liêm, Phá, Vũ, Dương).',
      'Both Ming W1 (f77R c2) and Qing WS2 (L84) explicitly gloss 甲 as the worked slot-order anchor (祿, 權, 科, 忌).',
      'Unverified external catalog footnote SHB_ARR_JLPQY (Giáp Khoa = Văn Khúc) is outside committed B3/school witnesses and not adopted.',
    ],
  },
  Ất: {
    stemIndex: 1,
    stemName: 'Ất',
    b3CommittedStatus: 'UNANIMOUS_ACROSS_B3_D3_PROFILES',
    extendedCrossSchoolStatus: 'UNANIMOUS_ACROSS_PROFILES',
    disputedSlotsB3: [],
    disputedSlotsExtended: [],
    variantCategory: 'CONSENSUS_UNANIMOUS_WITH_PALEOGRAPHIC_CHECK',
    textualAndPaleographicNotes: [
      'Unanimous across all 5 pinned B3 D-3 profiles and all extended cross-school profiles (Cơ, Lương, Tử Vi, Thái Âm); Ất:hoa_khoa = tu_vi is unanimous.',
      'Historical NAJ W1 卷之六 worked chart v2_f0066 L (端木賜命) shows a faint/shifted Kỵ circle near Văn Xương/Thái Âm cell 酉 awaiting human paleography; does not represent an alternate Ất stem table.',
    ],
  },
  Bính: {
    stemIndex: 2,
    stemName: 'Bính',
    b3CommittedStatus: 'UNANIMOUS_ACROSS_B3_D3_PROFILES',
    extendedCrossSchoolStatus: 'UNANIMOUS_ACROSS_PROFILES',
    disputedSlotsB3: [],
    disputedSlotsExtended: [],
    variantCategory: 'CONSENSUS_UNANIMOUS',
    textualAndPaleographicNotes: [
      'Unanimous across all 5 pinned B3 D-3 profiles and all extended cross-school profiles (Đồng, Cơ, Xương, Liêm).',
    ],
  },
  Đinh: {
    stemIndex: 3,
    stemName: 'Đinh',
    b3CommittedStatus: 'UNANIMOUS_ACROSS_B3_D3_PROFILES',
    extendedCrossSchoolStatus: 'UNANIMOUS_ACROSS_PROFILES',
    disputedSlotsB3: [],
    disputedSlotsExtended: [],
    variantCategory: 'CONSENSUS_UNANIMOUS',
    textualAndPaleographicNotes: [
      'Unanimous across all 5 pinned B3 D-3 profiles and all extended cross-school profiles (Thái Âm, Đồng, Cơ, Cự Môn); verified by T1 worked example Đinh Mão.',
    ],
  },
  Mậu: {
    stemIndex: 4,
    stemName: 'Mậu',
    b3CommittedStatus: 'UNANIMOUS_ACROSS_B3_D3_PROFILES',
    extendedCrossSchoolStatus: 'DISPUTED_PROFILE_DEPENDENT',
    disputedSlotsB3: [],
    disputedSlotsExtended: ['hoa_khoa'],
    variantCategory: 'EXTENDED_CROSS_SCHOOL_SECONDARY_DISPUTE',
    textualAndPaleographicNotes: [
      'All 5 pinned B3 D-3 profiles agree on Hữu Bật for Mậu:hoa_khoa (Ming W1 and Qing WS2 print bare 弼 expanded to 右弼 by convention; Bắc Phái Khâm Thiên attests Hữu Bật).',
      'Secondary Trung Châu (Vương Đình Chi) doctrine rejects auxiliary Tả/Hữu Tứ Hóa and assigns Thái Dương at Mậu:hoa_khoa (MAU_EDITION_SPLIT_THAM_AM_DUONG_CO_VS_HUU_BAT / SHB_ARR_WTYYANGJ), awaiting primary witness acquisition (TSV-02 / DR-T20).',
    ],
  },
  Kỷ: {
    stemIndex: 5,
    stemName: 'Kỷ',
    b3CommittedStatus: 'UNANIMOUS_ACROSS_B3_D3_PROFILES',
    extendedCrossSchoolStatus: 'UNANIMOUS_ACROSS_PROFILES',
    disputedSlotsB3: [],
    disputedSlotsExtended: [],
    variantCategory: 'CONSENSUS_UNANIMOUS_WITH_PALEOGRAPHIC_CHECK',
    textualAndPaleographicNotes: [
      'Unanimous across all 5 pinned B3 D-3 profiles and all extended cross-school profiles (Vũ Khúc, Tham Lang, Thiên Lương, Văn Khúc).',
      'Ming W1 w1_juan3_K.txt:53 prints an ambiguous stem glyph [己/巳], resolved as Kỷ by 10-stem verse sequence and corroborated by Qing WS2 L80 printing 己; zero carrier star divergence.',
    ],
  },
  Canh: {
    stemIndex: 6,
    stemName: 'Canh',
    b3CommittedStatus: 'DISPUTED_B3_D3_PROFILE_DEPENDENT',
    extendedCrossSchoolStatus: 'DISPUTED_PROFILE_DEPENDENT',
    disputedSlotsB3: ['hoa_khoa', 'hoa_ky'],
    disputedSlotsExtended: ['hoa_khoa', 'hoa_ky'],
    variantCategory: 'PRIMARY_B3_AND_CROSS_SCHOOL_DISPUTED',
    textualAndPaleographicNotes: [
      'Four distinct complete carrier permutations across schools/editions: GYWYT (Thái Âm Khoa / Thiên Đồng Kỵ: Qing WS2, T1, iztro, RUNTIME_ENGINE, Bắc Phái ref), GYWTX (Thiên Đồng Khoa / Thiên Tướng Kỵ: Ming W1 verse, internally conflicting with W1 卷五 戌 list), GYWFT (Thiên Phủ Khoa / Thiên Đồng Kỵ: Trung Châu Vương Đình Chi), and GYWTY (Thiên Đồng Khoa / Thái Âm Kỵ: VN Thiên Lương lineage & Trung Châu secondary variant).',
      'Bắc Phái Khâm Thiên strict partial witness attests Canh:hoa_loc = thai_duong while marking Quyền/Khoa/Kỵ UNRESOLVED_OR_GATED pending primary Khâm Thiên text ingestion.',
    ],
  },
  Tân: {
    stemIndex: 7,
    stemName: 'Tân',
    b3CommittedStatus: 'DISPUTED_B3_D3_PROFILE_DEPENDENT',
    extendedCrossSchoolStatus: 'DISPUTED_PROFILE_DEPENDENT',
    disputedSlotsB3: ['hoa_quyen'],
    disputedSlotsExtended: ['hoa_quyen'],
    variantCategory: 'PRIMARY_B3_AND_CROSS_SCHOOL_DISPUTED',
    textualAndPaleographicNotes: [
      'T1 Tân Biên §8.23 (2014 working PDF text layer and page image, plus 2017 IA dv01 sharing the same typesetting) prints Thiên Lương at Tân:hoa_quyen; all other committed witnesses (Ming W1, Qing WS2, iztro, RUNTIME_ENGINE), VN Thiên Lương lineage, and Bắc Phái Khâm Thiên attest Thái Dương.',
      'Physical 1956 or NXB Thời Đại 2012 T1 collation remains pending (HW-09 / A2-ESC-01); zero silent override allowed.',
    ],
  },
  Nhâm: {
    stemIndex: 8,
    stemName: 'Nhâm',
    b3CommittedStatus: 'DISPUTED_B3_D3_PROFILE_DEPENDENT',
    extendedCrossSchoolStatus: 'DISPUTED_PROFILE_DEPENDENT',
    disputedSlotsB3: ['hoa_khoa'],
    disputedSlotsExtended: ['hoa_khoa'],
    variantCategory: 'PRIMARY_B3_AND_CROSS_SCHOOL_DISPUTED',
    textualAndPaleographicNotes: [
      'Tradition-level split at Nhâm:hoa_khoa: both Toàn Thư editions (Ming W1 and Qing WS2) and Trung Châu Phái assign Thiên Phủ (天府), whereas T1 Tân Biên, iztro, RUNTIME_ENGINE, and Bắc Phái Khâm Thiên assign Tả Phù (左輔).',
      'Within the VN Thiên Lương lineage itself, p.195 table prints Phụ while p.209 prose and Lê Quang Lăng table write Phủ; 府/輔 homophony remains an unproven hypothesis.',
    ],
  },
  Quý: {
    stemIndex: 9,
    stemName: 'Quý',
    b3CommittedStatus: 'UNANIMOUS_ACROSS_B3_D3_PROFILES',
    extendedCrossSchoolStatus: 'DISPUTED_PROFILE_DEPENDENT',
    disputedSlotsB3: [],
    disputedSlotsExtended: ['hoa_khoa'],
    variantCategory: 'EXTENDED_CROSS_SCHOOL_SECONDARY_DISPUTE',
    textualAndPaleographicNotes: [
      'All 5 pinned B3 D-3 profiles and Bắc Phái Khâm Thiên agree on Thái Âm at Quý:hoa_khoa.',
      'Secondary Trung Châu / SHB reports document a variant assigning Thái Dương at Quý:hoa_khoa (SHB_ARR_GPJYT2), preserved explicitly without silent collapse.',
    ],
  },
});

// ============================================================================
// 2. Defensive Input / Spoofing / Chart Validation Helpers
// ============================================================================

function safeReadValue(raw, limits) {
  if (raw === undefined) {
    return { ok: true, value: undefined, reasonCode: null };
  }
  if (raw !== null && typeof raw === 'object' && types.isProxy(raw)) {
    return { ok: false, value: null, reasonCode: 'UNSAFE_INPUT_ACCESSOR_OR_PROXY' };
  }
  if (raw !== null && typeof raw === 'object') {
    const ownKeys = Reflect.ownKeys(raw);
    for (let i = 0; i < ownKeys.length; i += 1) {
      const key = ownKeys[i];
      if (typeof key !== 'string' || FORBIDDEN_PROTO_KEYS.has(key)) {
        return { ok: false, value: null, reasonCode: 'UNSAFE_INPUT_ACCESSOR_OR_PROXY' };
      }
      const desc = Object.getOwnPropertyDescriptor(raw, key);
      if (!desc || !Object.hasOwn(desc, 'value')) {
        return { ok: false, value: null, reasonCode: 'UNSAFE_INPUT_ACCESSOR_OR_PROXY' };
      }
    }
  }
  const snap = snapshotData(raw, limits);
  if (!snap.ok) {
    return { ok: false, value: null, reasonCode: 'UNSAFE_OR_INVALID_INPUT' };
  }
  return { ok: true, value: snap.value, reasonCode: null };
}

function detectAuthoritySpoof(record, depth = 0) {
  if (!record || typeof record !== 'object' || depth > 8) {
    return [];
  }
  if (Array.isArray(record)) {
    const found = [];
    for (let i = 0; i < record.length; i += 1) {
      found.push(...detectAuthoritySpoof(record[i], depth + 1));
    }
    return sortedUnique(found);
  }
  const hits = [];
  for (const [key, value] of Object.entries(record)) {
    if (AUTHORITY_SPOOF_BOOLEAN_KEYS.has(key) && value !== undefined && value !== false) {
      hits.push(key);
    }
    if (key === 'publication' && value !== undefined && value !== 'WITHHELD') {
      hits.push('publication');
    }
    if (key === 'editorialRelease' && value !== undefined && value !== 'WITHHELD') {
      hits.push('editorialRelease');
    }
    if (key === 'winnerProfileId' && value !== undefined && value !== null) {
      hits.push('winnerProfileId');
    }
    if (SILENT_WINNER_PREFERENCE_KEYS.has(key) && value !== undefined && value !== null) {
      hits.push(key);
    }
    if (key === 'decisionOutcome' && value !== undefined && value !== 'AI_NO_DECISION') {
      hits.push('decisionOutcome');
    }
    if (key === 'temporalActivation' && value !== undefined && value !== 'INERT_RESEARCH_SPEC_ONLY') {
      hits.push('temporalActivation');
    }
    if (key === 'sourceAuthentication' && value !== undefined && value !== 'UNRESOLVED') {
      hits.push('sourceAuthentication');
    }
    if (key === 'rights' && value !== undefined && value !== 'UNRESOLVED') {
      hits.push('rights');
    }
    if (value !== null && typeof value === 'object') {
      hits.push(...detectAuthoritySpoof(value, depth + 1));
    }
  }
  return sortedUnique(hits);
}

function buildFailClosedEnvelope(operation, status, reasonCode, extra = {}) {
  return deepFreeze({
    ...WAVE12_GOVERNANCE_LOCKS,
    ok: false,
    operation,
    status,
    reasonCode,
    ...extra,
  });
}

function isCalendarUnresolvedReason(reasonCode) {
  return (
    reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' ||
    reasonCode === 'CALENDAR_CERTAINTY_NOT_COMPUTED' ||
    reasonCode === 'NOT_EVALUABLE_CALENDAR'
  );
}

function inspectDateTupleCalendarCertainty(dateLike, { invalidCode = 'CALENDAR_CERTAINTY_NOT_COMPUTED' } = {}) {
  const { day, month, year } = dateLike;
  const hasDateInput =
    (day !== undefined && day !== null) ||
    (month !== undefined && month !== null) ||
    (year !== undefined && year !== null);
  if (!hasDateInput) {
    return { ok: true };
  }
  if (
    Number.isSafeInteger(day) &&
    Number.isSafeInteger(month) &&
    Number.isSafeInteger(year) &&
    isB3LunarYearUncertain({ day, month, year })
  ) {
    return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
  }
  const b3 = convertB3({ day, month, year });
  if (!b3.ok) {
    return { ok: false, reasonCode: invalidCode };
  }
  if (b3.calendar?.certainty !== 'COMPUTED') {
    return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
  }
  return { ok: true };
}

function resolveStemQuery(rawStemInput) {
  if (typeof rawStemInput === 'number') {
    if (!Number.isInteger(rawStemInput) || rawStemInput < 0 || rawStemInput > 9) {
      return { ok: false, reasonCode: 'BIRTH_STEM_INVALID' };
    }
    return { ok: true, stemIndex: rawStemInput, stemName: TU_HOA_STEMS[rawStemInput] };
  }
  if (typeof rawStemInput === 'string') {
    const norm = rawStemInput.trim().normalize('NFC');
    const idx = TU_HOA_STEMS.findIndex((s) => s.normalize('NFC') === norm);
    if (idx === -1) {
      return { ok: false, reasonCode: 'BIRTH_STEM_INVALID' };
    }
    return { ok: true, stemIndex: idx, stemName: TU_HOA_STEMS[idx] };
  }
  if (isPlainRecord(rawStemInput)) {
    if (
      rawStemInput.lunarYearUncertain === true ||
      rawStemInput.calendarBoundaryUncertain === true ||
      rawStemInput.provenance?.lunarYearUncertain === true ||
      rawStemInput.provenance?.calendarBoundaryUncertain === true ||
      rawStemInput.lunar?.yearBoundaryUncertain === true ||
      rawStemInput.lunar?.lunarYearUncertain === true ||
      rawStemInput.lunar?.calendarBoundaryUncertain === true
    ) {
      return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    if (rawStemInput.input !== undefined && rawStemInput.input !== null && !isPlainRecord(rawStemInput.input)) {
      return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    if (isPlainRecord(rawStemInput.input)) {
      const inpCheck = inspectDateTupleCalendarCertainty(rawStemInput.input, {
        invalidCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
      });
      if (!inpCheck.ok) {
        return { ok: false, reasonCode: inpCheck.reasonCode };
      }
    }
    const directCheck = inspectDateTupleCalendarCertainty(rawStemInput, {
      invalidCode: 'BIRTH_STEM_INVALID',
    });
    if (!directCheck.ok) {
      return { ok: false, reasonCode: directCheck.reasonCode };
    }
    if (rawStemInput.calendar !== undefined && rawStemInput.calendar !== null && !isPlainRecord(rawStemInput.calendar)) {
      return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    if (rawStemInput.calendar?.certainty === 'BOUNDARY_UNCERTAIN') {
      return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    if (
      (rawStemInput.calendarCertainty !== undefined && rawStemInput.calendarCertainty !== 'COMPUTED') ||
      (isPlainRecord(rawStemInput.calendar) &&
        rawStemInput.calendar.certainty !== undefined &&
        rawStemInput.calendar.certainty !== 'COMPUTED')
    ) {
      return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    const lunar = isPlainRecord(rawStemInput.lunar) ? rawStemInput.lunar : null;
    const rawIdx = lunar ? lunar.canIndex : rawStemInput.canIndex;
    const rawName = lunar ? lunar.canName : (rawStemInput.stem ?? rawStemInput.canName ?? null);

    const hasIdx = rawIdx !== undefined && rawIdx !== null;
    const hasName = typeof rawName === 'string' && rawName.trim().length > 0;
    let fromIdx = null;
    let fromName = null;
    if (hasIdx) {
      if (!Number.isInteger(rawIdx) || rawIdx < 0 || rawIdx > 9) {
        return { ok: false, reasonCode: 'BIRTH_STEM_INVALID' };
      }
      fromIdx = rawIdx;
    }
    if (hasName) {
      const norm = rawName.trim().normalize('NFC');
      const idx = TU_HOA_STEMS.findIndex((s) => s.normalize('NFC') === norm);
      if (idx === -1) {
        return { ok: false, reasonCode: 'BIRTH_STEM_INVALID' };
      }
      fromName = idx;
    }
    if (fromIdx !== null && fromName !== null && fromIdx !== fromName) {
      return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
    }
    const stemIndex = fromIdx ?? fromName;
    if (stemIndex === null) {
      return { ok: false, reasonCode: 'BIRTH_STEM_MISSING' };
    }
    return { ok: true, stemIndex, stemName: TU_HOA_STEMS[stemIndex] };
  }
  return { ok: false, reasonCode: 'BIRTH_STEM_INVALID' };
}

function resolveEngineCastChart(rawInput) {
  const snap = safeReadValue(rawInput, INPUT_SNAPSHOT_LIMITS);
  if (!snap.ok) {
    return { ok: false, reasonCode: snap.reasonCode };
  }
  const val = snap.value;
  if (!isPlainRecord(val)) {
    return { ok: false, reasonCode: 'INVALID_CHART_OR_BIRTH_INPUT' };
  }
  const spoofs = detectAuthoritySpoof(val);
  if (spoofs.length > 0) {
    return { ok: false, reasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN', spoofedKeys: spoofs };
  }
  if (
    val.lunarYearUncertain === true ||
    val.calendarBoundaryUncertain === true ||
    val.provenance?.lunarYearUncertain === true ||
    val.provenance?.calendarBoundaryUncertain === true ||
    val.lunar?.yearBoundaryUncertain === true ||
    val.lunar?.lunarYearUncertain === true ||
    val.lunar?.calendarBoundaryUncertain === true
  ) {
    return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
  }

  const isBirthInput =
    Object.hasOwn(val, 'day') &&
    Object.hasOwn(val, 'month') &&
    Object.hasOwn(val, 'year') &&
    Object.hasOwn(val, 'hour') &&
    Object.hasOwn(val, 'gender') &&
    !Object.hasOwn(val, 'palaces');

  if (isBirthInput) {
    const keys = Object.keys(val);
    if (
      keys.length !== 5 ||
      ![val.day, val.month, val.year, val.hour, val.gender].every(Number.isSafeInteger) ||
      ![1, -1].includes(val.gender) ||
      val.hour < 0 ||
      val.hour > 23
    ) {
      return { ok: false, reasonCode: 'INVALID_BIRTH_INPUT' };
    }
    const birthCalCheck = inspectDateTupleCalendarCertainty(val, {
      invalidCode: 'INVALID_BIRTH_INPUT',
    });
    if (!birthCalCheck.ok) {
      return { ok: false, reasonCode: birthCalCheck.reasonCode };
    }
    try {
      const cast = castLocalChart(val);
      const chart = cast?.normalizedChart;
      if (!chart?.ok || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return { ok: false, reasonCode: 'INVALID_BIRTH_INPUT' };
      }
      const { calendar: _cal, ...digestChart } = chart;
      return {
        ok: true,
        chart,
        digest: chartDigest(digestChart),
        provenanceKind: 'ENGINE_CAST',
        birthInput: val,
      };
    } catch {
      return { ok: false, reasonCode: 'INVALID_BIRTH_INPUT' };
    }
  }

  if (val.ok !== true || !Array.isArray(val.palaces) || val.palaces.length !== 12 || !isPlainRecord(val.byStarId)) {
    return { ok: false, reasonCode: 'INVALID_CHART_INPUT' };
  }
  if (val.calendar !== undefined && val.calendar !== null && !isPlainRecord(val.calendar)) {
    return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
  }
  if (val.input !== undefined && val.input !== null && !isPlainRecord(val.input)) {
    return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
  }
  if (isPlainRecord(val.input)) {
    const chartInpCheck = inspectDateTupleCalendarCertainty(val.input, {
      invalidCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
    });
    if (!chartInpCheck.ok) {
      return { ok: false, reasonCode: chartInpCheck.reasonCode };
    }
  }
  if (val.calendar?.certainty === 'BOUNDARY_UNCERTAIN') {
    return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
  }
  if (
    (val.calendarCertainty !== undefined && val.calendarCertainty !== 'COMPUTED') ||
    (isPlainRecord(val.calendar) && val.calendar.certainty !== undefined && val.calendar.certainty !== 'COMPUTED')
  ) {
    return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
  }
  const stemRes = resolveStemQuery(val);
  if (!stemRes.ok) {
    return { ok: false, reasonCode: stemRes.reasonCode };
  }
  const { calendar: _valCal, ...digestVal } = val;
  return {
    ok: true,
    chart: val,
    digest: chartDigest(digestVal),
    provenanceKind: 'ENGINE_CAST',
    birthInput: isPlainRecord(val.input) ? val.input : null,
  };
}

const PROFILE_ID_SYNTAX_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const HEX64_RE = /^[0-9a-f]{64}$/;
const B3_PINNED_PROFILE_BY_LOWER = new Map(B3_PINNED_PROFILE_IDS.map((id) => [id.toLowerCase(), id]));

const ALLOWED_PROFILE_OPTION_KEYS = new Set([
  'profileIds',
  ...AUTHORITY_SPOOF_BOOLEAN_KEYS,
  ...SILENT_WINNER_PREFERENCE_KEYS,
  'publication',
  'editorialRelease',
  'winnerProfileId',
  'decisionOutcome',
  'temporalActivation',
  'sourceAuthentication',
  'rights',
]);

function validateProfileSelectionOptions(safeOpts, { allowProfileIds = true } = {}) {
  if (!isPlainRecord(safeOpts)) {
    return { ok: false, reasonCode: 'INVALID_OPTIONS' };
  }
  for (const k of Object.keys(safeOpts)) {
    if (!ALLOWED_PROFILE_OPTION_KEYS.has(k) || (!allowProfileIds && k === 'profileIds')) {
      return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
  }
  if (allowProfileIds && safeOpts.profileIds !== undefined) {
    if (!Array.isArray(safeOpts.profileIds) || safeOpts.profileIds.length === 0) {
      return { ok: false, reasonCode: 'INVALID_PROFILE_ID_LIST' };
    }
    const seenLower = new Set();
    const seenExact = new Set();
    for (const pid of safeOpts.profileIds) {
      if (typeof pid !== 'string' || !PROFILE_ID_SYNTAX_RE.test(pid)) {
        return { ok: false, reasonCode: 'INVALID_PROFILE_ID' };
      }
      const lower = pid.toLowerCase();
      if (seenExact.has(pid) || seenLower.has(lower)) {
        return { ok: false, reasonCode: 'DUPLICATE_PROFILE_ID' };
      }
      if (!Object.hasOwn(EXTENDED_TU_HOA_PROFILES, pid)) {
        return { ok: false, reasonCode: 'UNKNOWN_TU_HOA_PROFILE' };
      }
      seenExact.add(pid);
      seenLower.add(lower);
    }
    for (const reqPinned of B3_PINNED_PROFILE_IDS) {
      if (!seenExact.has(reqPinned)) {
        return { ok: false, reasonCode: 'MISSING_PINNED_D3_PROFILE' };
      }
    }
    for (const reqAll of ALL_CROSS_SCHOOL_PROFILE_IDS) {
      if (!seenExact.has(reqAll)) {
        return { ok: false, reasonCode: 'INCOMPLETE_CROSS_SCHOOL_PROFILE_SET' };
      }
    }
  }
  return { ok: true };
}

function indexChartOccupancy(chart) {
  const starPlacements = new Map();
  const palaceByBranch = new Map();
  for (const palace of chart.palaces) {
    if (!isPlainRecord(palace) || !Number.isInteger(palace.branchId) || palace.branchId < 1 || palace.branchId > 12) {
      return { ok: false, reasonCode: 'INVALID_PALACE_STRUCTURE' };
    }
    if (palaceByBranch.has(palace.branchId)) {
      return { ok: false, reasonCode: 'DUPLICATE_PALACE_BRANCH' };
    }
    if (typeof palace.functionId !== 'string' || !PALACE_FUNCTION_SET.has(palace.functionId)) {
      return { ok: false, reasonCode: 'INVALID_PALACE_FUNCTION_ID' };
    }
    palaceByBranch.set(palace.branchId, palace);
    if (!Array.isArray(palace.stars)) {
      return { ok: false, reasonCode: 'INVALID_PALACE_STARS' };
    }
    for (const star of palace.stars) {
      if (!isPlainRecord(star) || typeof star.starId !== 'string' || star.starId.length === 0) {
        return { ok: false, reasonCode: 'INVALID_PALACE_STARS' };
      }
      const catStar = getStarById(star.starId);
      if (!catStar || (star.category !== undefined && star.category !== catStar.category)) {
        return { ok: false, reasonCode: 'INVALID_PALACE_STARS' };
      }
      if (!starPlacements.has(star.starId)) {
        starPlacements.set(star.starId, []);
      }
      starPlacements.get(star.starId).push({ star, palace });
    }
  }
  if (palaceByBranch.size !== 12) {
    return { ok: false, reasonCode: 'INCOMPLETE_12_PALACE_RING' };
  }
  return { ok: true, starPlacements, palaceByBranch };
}

function verifyRuntimeNatalCasting(stemIndex, starPlacements) {
  for (const slot of TU_HOA_SLOTS) {
    const expectedCarrier = tuHoaCarrier('RUNTIME_ENGINE', stemIndex, slot);
    const markerHits = starPlacements.get(slot) ?? [];
    const carrierHits = starPlacements.get(expectedCarrier) ?? [];
    if (markerHits.length !== 1 || carrierHits.length !== 1) {
      return { ok: false, reasonCode: 'TU_HOA_RUNTIME_CASTING_INCONSISTENT' };
    }
    const marker = markerHits[0];
    const carrier = carrierHits[0];
    const assoc = marker.star.association;
    if (
      marker.palace.branchId !== carrier.palace.branchId ||
      assoc?.type !== 'tu_hoa' ||
      assoc?.status !== 'same_palace' ||
      assoc?.sourceStarId !== expectedCarrier
    ) {
      return { ok: false, reasonCode: 'TU_HOA_RUNTIME_CASTING_INCONSISTENT' };
    }
  }
  return { ok: true, reasonCode: null };
}

function classifyBranchTriadGroup(branchId) {
  if (TU_CHINH_BRANCH_SET.has(branchId)) return 'TU_CHINH_VI';
  if (TU_SINH_BRANCH_SET.has(branchId)) return 'TU_SINH';
  if (TU_MO_BRANCH_SET.has(branchId)) return 'TU_MO';
  return 'UNKNOWN';
}

function classifyCucSphere(functionId) {
  return NOI_CUC_SET.has(functionId) ? 'NOI_CUC' : 'NGOAI_CUC';
}

function classifyCrossCucFlow(sourceSphere, targetSphere) {
  if (sourceSphere === 'NOI_CUC' && targetSphere === 'NOI_CUC') return 'NOI_TO_NOI';
  if (sourceSphere === 'NOI_CUC' && targetSphere === 'NGOAI_CUC') return 'NOI_TO_NGOAI';
  if (sourceSphere === 'NGOAI_CUC' && targetSphere === 'NOI_CUC') return 'NGOAI_TO_NOI';
  return 'NGOAI_TO_NGOAI';
}

function buildStemSlotComparison(stemIndex, slotIndex) {
  const stemName = TU_HOA_STEMS[stemIndex];
  const slot = TU_HOA_SLOTS[slotIndex];
  const carriersByProfile = {};
  const b3Carriers = [];
  const completeCarriers = [];
  for (const profileId of ALL_CROSS_SCHOOL_PROFILE_IDS) {
    const carrier = EXTENDED_TU_HOA_PROFILES[profileId].rows[stemName][slotIndex];
    carriersByProfile[profileId] = carrier;
    if (B3_PINNED_PROFILE_IDS.includes(profileId)) {
      b3Carriers.push(carrier);
    }
    if (EXTENDED_TU_HOA_PROFILES[profileId].completeness === 'COMPLETE_40_CELLS') {
      completeCarriers.push(carrier);
    }
  }
  const distinctB3Carriers = sortedUnique(b3Carriers);
  const distinctCompleteCarriers = sortedUnique(completeCarriers);
  const attestedPartialCarrier = carriersByProfile['bac-phai-kham-thien-attested-partial'];
  const partialMatchesIfAttested =
    attestedPartialCarrier === 'UNRESOLVED_OR_GATED' ||
    distinctCompleteCarriers.includes(attestedPartialCarrier);

  const b3Unanimous = distinctB3Carriers.length === 1;
  const extendedUnanimous = distinctCompleteCarriers.length === 1 && partialMatchesIfAttested;

  return {
    cellKey: `${stemName}:${slot}`,
    stemIndex,
    stemName,
    slot,
    b3D3AgreementStatus: b3Unanimous
      ? 'UNANIMOUS_ACROSS_B3_D3_PROFILES'
      : 'DISPUTED_B3_D3_PROFILE_DEPENDENT',
    agreementStatus: extendedUnanimous
      ? 'UNANIMOUS_ACROSS_PROFILES'
      : 'DISPUTED_PROFILE_DEPENDENT',
    distinctB3Carriers,
    distinctCompleteCarriers,
    attestedPartialKhamThienCarrier: attestedPartialCarrier,
    carriersByProfile,
    winnerProfileId: null,
    decisionOutcome: 'AI_NO_DECISION',
  };
}

function buildStemEntry(stemIndex) {
  const stemName = TU_HOA_STEMS[stemIndex];
  const meta = STEM_VARIANT_CLASSIFICATION[stemName];
  const slots = TU_HOA_SLOTS.map((_, slotIdx) => buildStemSlotComparison(stemIndex, slotIdx));
  const disputedSlotsB3 = slots
    .filter((s) => s.b3D3AgreementStatus !== 'UNANIMOUS_ACROSS_B3_D3_PROFILES')
    .map((s) => s.slot);
  const disputedSlotsExtended = slots
    .filter((s) => s.agreementStatus !== 'UNANIMOUS_ACROSS_PROFILES')
    .map((s) => s.slot);

  return {
    stemIndex,
    stemName,
    variantCategory: meta.variantCategory,
    b3D3AgreementStatus:
      disputedSlotsB3.length === 0
        ? 'UNANIMOUS_ACROSS_B3_D3_PROFILES'
        : 'DISPUTED_B3_D3_PROFILE_DEPENDENT',
    agreementStatus:
      disputedSlotsExtended.length === 0
        ? 'UNANIMOUS_ACROSS_PROFILES'
        : 'DISPUTED_PROFILE_DEPENDENT',
    disputedSlotsB3,
    disputedSlotsExtended,
    textualAndPaleographicNotes: meta.textualAndPaleographicNotes,
    slots,
    winnerProfileId: null,
    decisionOutcome: 'AI_NO_DECISION',
  };
}

// ============================================================================
// 3. Exported Capability A: 10-Stem x 10-Profile Cross-School Matrix
// ============================================================================

export function inspectCrossSchoolTuHoaStemMatrix(stemInput = null, options = {}) {
  const optSnap = safeReadValue(options, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok) {
    return buildFailClosedEnvelope('CROSS_SCHOOL_TU_HOA_MATRIX', 'BLOCKED', optSnap.reasonCode);
  }
  const optSpoofs = detectAuthoritySpoof(optSnap.value);
  if (optSpoofs.length > 0) {
    return buildFailClosedEnvelope('CROSS_SCHOOL_TU_HOA_MATRIX', 'BLOCKED', 'AUTHORITY_SPOOFING_FORBIDDEN', {
      spoofedKeys: optSpoofs,
    });
  }
  const optSelCheck = validateProfileSelectionOptions(optSnap.value);
  if (!optSelCheck.ok) {
    return buildFailClosedEnvelope('CROSS_SCHOOL_TU_HOA_MATRIX', 'BLOCKED', optSelCheck.reasonCode);
  }

  const pinProblem = profilePinsProblem();
  if (pinProblem !== null) {
    return buildFailClosedEnvelope('CROSS_SCHOOL_TU_HOA_MATRIX', 'BLOCKED', pinProblem);
  }

  if (stemInput !== null && stemInput !== undefined) {
    const inSnap = safeReadValue(stemInput, INPUT_SNAPSHOT_LIMITS);
    if (!inSnap.ok) {
      return buildFailClosedEnvelope('CROSS_SCHOOL_TU_HOA_MATRIX', 'BLOCKED', inSnap.reasonCode);
    }
    const inSpoofs = detectAuthoritySpoof(inSnap.value);
    if (inSpoofs.length > 0) {
      return buildFailClosedEnvelope('CROSS_SCHOOL_TU_HOA_MATRIX', 'BLOCKED', 'AUTHORITY_SPOOFING_FORBIDDEN', {
        spoofedKeys: inSpoofs,
      });
    }
    const stemRes = resolveStemQuery(inSnap.value);
    if (!stemRes.ok) {
      const failStatus = isCalendarUnresolvedReason(stemRes.reasonCode) ? 'UNRESOLVED' : 'BLOCKED';
      return buildFailClosedEnvelope('CROSS_SCHOOL_TU_HOA_MATRIX', failStatus, stemRes.reasonCode);
    }
    const stemEntry = buildStemEntry(stemRes.stemIndex);
    const payload = {
      ...WAVE12_GOVERNANCE_LOCKS,
      ok: true,
      operation: 'CROSS_SCHOOL_TU_HOA_MATRIX',
      mode: 'SINGLE_STEM',
      status: 'INSPECTED_INERT_WITHHELD',
      reasonCode: null,
      d3ProfileSetIdentity: profileSetIdentity(),
      profileIds: ALL_CROSS_SCHOOL_PROFILE_IDS,
      completeProfileIds: COMPLETE_CROSS_SCHOOL_PROFILE_IDS,
      stemEntry,
    };
    return deepFreeze({ ...payload, matrixSha256: sha256Canonical(payload) });
  }

  const stems = TU_HOA_STEMS.map((_, stemIndex) => buildStemEntry(stemIndex));
  const consensusStemsAllProfiles = stems
    .filter((s) => s.agreementStatus === 'UNANIMOUS_ACROSS_PROFILES')
    .map((s) => s.stemName);
  const disputedStemsB3D3 = stems
    .filter((s) => s.b3D3AgreementStatus === 'DISPUTED_B3_D3_PROFILE_DEPENDENT')
    .map((s) => s.stemName);
  const disputedStemsExtendedAll = stems
    .filter((s) => s.agreementStatus === 'DISPUTED_PROFILE_DEPENDENT')
    .map((s) => s.stemName);
  const disputedCellsB3D3 = stems.flatMap((s) =>
    s.slots.filter((sl) => sl.b3D3AgreementStatus !== 'UNANIMOUS_ACROSS_B3_D3_PROFILES').map((sl) => sl.cellKey),
  );
  const disputedCellsExtendedAll = stems.flatMap((s) =>
    s.slots.filter((sl) => sl.agreementStatus !== 'UNANIMOUS_ACROSS_PROFILES').map((sl) => sl.cellKey),
  );

  const payload = {
    ...WAVE12_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'CROSS_SCHOOL_TU_HOA_MATRIX',
    mode: 'ALL_10_STEMS',
    status: 'INSPECTED_INERT_WITHHELD',
    reasonCode: null,
    d3ProfileSetIdentity: profileSetIdentity(),
    profileIds: ALL_CROSS_SCHOOL_PROFILE_IDS,
    b3PinnedProfileIds: B3_PINNED_PROFILE_IDS,
    extendedComparativeProfileIds: EXTENDED_COMPARATIVE_PROFILE_IDS,
    completeProfileIds: COMPLETE_CROSS_SCHOOL_PROFILE_IDS,
    counts: {
      totalProfiles: ALL_CROSS_SCHOOL_PROFILE_IDS.length,
      b3PinnedProfiles: B3_PINNED_PROFILE_IDS.length,
      extendedComparativeProfiles: EXTENDED_COMPARATIVE_PROFILE_IDS.length,
      totalCells: 40,
      b3D3AgreedCells: 40 - disputedCellsB3D3.length,
      b3D3DisputedCells: disputedCellsB3D3.length,
      extendedAgreedCells: 40 - disputedCellsExtendedAll.length,
      extendedDisputedCells: disputedCellsExtendedAll.length,
    },
    consensusStemsAllProfiles,
    disputedStemsB3D3,
    disputedStemsExtendedAll,
    disputedCellsB3D3,
    disputedCellsExtendedAll,
    stems,
  };
  return deepFreeze({ ...payload, matrixSha256: sha256Canonical(payload) });
}

// ============================================================================
// 4. Exported Capability B: Absolute Chart Marker/Carrier Placement Deltas
// ============================================================================

export function compareChartTuHoaPlacementsAcrossProfiles(chartOrBirthInput, options = {}) {
  const optSnap = safeReadValue(options, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok) {
    return buildFailClosedEnvelope('CHART_TU_HOA_PLACEMENT_DELTAS', 'BLOCKED', optSnap.reasonCode);
  }
  const optSpoofs = detectAuthoritySpoof(optSnap.value);
  if (optSpoofs.length > 0) {
    return buildFailClosedEnvelope('CHART_TU_HOA_PLACEMENT_DELTAS', 'BLOCKED', 'AUTHORITY_SPOOFING_FORBIDDEN', {
      spoofedKeys: optSpoofs,
    });
  }
  const optSelCheck = validateProfileSelectionOptions(optSnap.value);
  if (!optSelCheck.ok) {
    return buildFailClosedEnvelope('CHART_TU_HOA_PLACEMENT_DELTAS', 'BLOCKED', optSelCheck.reasonCode);
  }

  const pinProblem = profilePinsProblem();
  if (pinProblem !== null) {
    return buildFailClosedEnvelope('CHART_TU_HOA_PLACEMENT_DELTAS', 'BLOCKED', pinProblem);
  }

  const resolved = resolveEngineCastChart(chartOrBirthInput);
  if (!resolved.ok) {
    const status = isCalendarUnresolvedReason(resolved.reasonCode) ? 'UNRESOLVED' : 'BLOCKED';
    return buildFailClosedEnvelope('CHART_TU_HOA_PLACEMENT_DELTAS', status, resolved.reasonCode, {
      ...(resolved.spoofedKeys ? { spoofedKeys: resolved.spoofedKeys } : {}),
    });
  }

  const { chart, digest, provenanceKind } = resolved;
  const stemRes = resolveStemQuery(chart);
  if (!stemRes.ok) {
    return buildFailClosedEnvelope('CHART_TU_HOA_PLACEMENT_DELTAS', 'UNRESOLVED', stemRes.reasonCode);
  }

  const indexed = indexChartOccupancy(chart);
  if (!indexed.ok) {
    return buildFailClosedEnvelope('CHART_TU_HOA_PLACEMENT_DELTAS', 'BLOCKED', indexed.reasonCode);
  }

  const runtimeCheck = verifyRuntimeNatalCasting(stemRes.stemIndex, indexed.starPlacements);
  if (!runtimeCheck.ok) {
    return buildFailClosedEnvelope('CHART_TU_HOA_PLACEMENT_DELTAS', 'UNRESOLVED', runtimeCheck.reasonCode, {
      chartDigest: digest,
      birthYearStemIndex: stemRes.stemIndex,
      birthYearStemName: stemRes.stemName,
      runtimeCastingStatus: 'RUNTIME_CASTING_INCONSISTENT_OR_UNRESOLVED',
    });
  }

  const palaceStemVerify = resolvePalaceStems(stemRes.stemIndex, chart);
  if (!palaceStemVerify.ok) {
    return buildFailClosedEnvelope(
      'CHART_TU_HOA_PLACEMENT_DELTAS',
      palaceStemVerify.status,
      palaceStemVerify.reasonCode,
      {
        chartDigest: digest,
        birthYearStemIndex: stemRes.stemIndex,
        birthYearStemName: stemRes.stemName,
      },
    );
  }

  const { stemIndex, stemName } = stemRes;
  const slots = [];
  for (let slotIndex = 0; slotIndex < TU_HOA_SLOTS.length; slotIndex += 1) {
    const slot = TU_HOA_SLOTS[slotIndex];
    const slotMatrix = buildStemSlotComparison(stemIndex, slotIndex);
    const runtimeCarrierStarId = tuHoaCarrier('RUNTIME_ENGINE', stemIndex, slot);
    const runtimeCarrierPalace = indexed.starPlacements.get(runtimeCarrierStarId)[0].palace;

    const placementsByProfile = {};
    const divergenceDeltasFromRuntime = [];
    const completeBranchIds = [];
    const branchByCarrier = new Map();

    for (const profileId of ALL_CROSS_SCHOOL_PROFILE_IDS) {
      const profile = EXTENDED_TU_HOA_PROFILES[profileId];
      const carrierStarId = profile.rows[stemName][slotIndex];
      if (carrierStarId === 'UNRESOLVED_OR_GATED') {
        placementsByProfile[profileId] = {
          profileId,
          traditionFamily: profile.traditionFamily,
          committedInProfilesV1: profile.committedInProfilesV1,
          completeness: profile.completeness,
          epistemicClass: profile.epistemicClass,
          resolutionStatus: 'UNRESOLVED_OR_GATED',
          carrierStarId: null,
          branchId: null,
          branchName: null,
          functionId: null,
          palaceId: null,
          matchesRuntimeCarrier: null,
          matchesRuntimePalace: null,
          branchStepDeltaFromRuntime: null,
        };
        continue;
      }

      const hits = indexed.starPlacements.get(carrierStarId) ?? [];
      if (hits.length !== 1) {
        return buildFailClosedEnvelope(
          'CHART_TU_HOA_PLACEMENT_DELTAS',
          'UNRESOLVED',
          'CARRIER_STAR_OCCUPANCY_AMBIGUOUS_OR_ABSENT',
          { chartDigest: digest, slot, profileId, carrierStarId },
        );
      }
      const targetPalace = hits[0].palace;
      branchByCarrier.set(carrierStarId, targetPalace.branchId);
      if (profile.completeness === 'COMPLETE_40_CELLS') {
        completeBranchIds.push(targetPalace.branchId);
      }

      const matchesRuntimeCarrier = carrierStarId === runtimeCarrierStarId;
      const matchesRuntimePalace = targetPalace.branchId === runtimeCarrierPalace.branchId;
      const branchStepDeltaFromRuntime =
        (((targetPalace.branchId - runtimeCarrierPalace.branchId) % 12) + 12) % 12;

      const entry = {
        profileId,
        traditionFamily: profile.traditionFamily,
        committedInProfilesV1: profile.committedInProfilesV1,
        completeness: profile.completeness,
        epistemicClass: profile.epistemicClass,
        resolutionStatus: 'PLACED_ON_ENGINE_CAST_CHART',
        carrierStarId,
        branchId: targetPalace.branchId,
        branchName: targetPalace.branchName,
        functionId: targetPalace.functionId,
        palaceId: String(targetPalace.id),
        matchesRuntimeCarrier,
        matchesRuntimePalace,
        branchStepDeltaFromRuntime,
      };
      placementsByProfile[profileId] = entry;

      if (!matchesRuntimeCarrier || !matchesRuntimePalace) {
        divergenceDeltasFromRuntime.push({
          profileId,
          traditionFamily: profile.traditionFamily,
          committedInProfilesV1: profile.committedInProfilesV1,
          runtimeCarrierStarId,
          runtimeBranchId: runtimeCarrierPalace.branchId,
          runtimeBranchName: runtimeCarrierPalace.branchName,
          runtimeFunctionId: runtimeCarrierPalace.functionId,
          profileCarrierStarId: carrierStarId,
          profileBranchId: targetPalace.branchId,
          profileBranchName: targetPalace.branchName,
          profileFunctionId: targetPalace.functionId,
          carrierChanged: !matchesRuntimeCarrier,
          palaceChanged: !matchesRuntimePalace,
          coLocatedDifferentCarriers: !matchesRuntimeCarrier && matchesRuntimePalace,
          branchStepDeltaClockwise: branchStepDeltaFromRuntime,
        });
      }
    }

    const distinctCompleteBranches = sortedUnique(completeBranchIds);
    const coLocatedDifferentCarrierPairs = [];
    const distinctCarriers = slotMatrix.distinctCompleteCarriers;
    for (let i = 0; i < distinctCarriers.length; i += 1) {
      for (let j = i + 1; j < distinctCarriers.length; j += 1) {
        const cA = distinctCarriers[i];
        const cB = distinctCarriers[j];
        if (branchByCarrier.get(cA) === branchByCarrier.get(cB)) {
          const sharedBranchId = branchByCarrier.get(cA);
          const sharedPalace = indexed.palaceByBranch.get(sharedBranchId);
          coLocatedDifferentCarrierPairs.push({
            carrierA: cA,
            carrierB: cB,
            sharedBranchId,
            sharedBranchName: sharedPalace.branchName,
            sharedFunctionId: sharedPalace.functionId,
          });
        }
      }
    }

    slots.push({
      slot,
      cellKey: slotMatrix.cellKey,
      slotAgreementStatus: slotMatrix.agreementStatus,
      b3D3AgreementStatus: slotMatrix.b3D3AgreementStatus,
      carrierDivergesAcrossProfiles: distinctCarriers.length > 1,
      palaceDivergesAcrossProfiles: distinctCompleteBranches.length > 1,
      distinctCompleteCarriers: distinctCarriers,
      distinctCompleteBranches,
      coLocatedDifferentCarrierPairs,
      runtimeAnchor: {
        carrierStarId: runtimeCarrierStarId,
        branchId: runtimeCarrierPalace.branchId,
        branchName: runtimeCarrierPalace.branchName,
        functionId: runtimeCarrierPalace.functionId,
        palaceId: String(runtimeCarrierPalace.id),
      },
      placementsByProfile,
      divergenceDeltasFromRuntime,
      winnerProfileId: null,
      decisionOutcome: 'AI_NO_DECISION',
    });
  }

  const disputedSlots = slots
    .filter((s) => s.slotAgreementStatus === 'DISPUTED_PROFILE_DEPENDENT')
    .map((s) => s.slot);
  const b3D3DisputedSlots = slots
    .filter((s) => s.b3D3AgreementStatus === 'DISPUTED_B3_D3_PROFILE_DEPENDENT')
    .map((s) => s.slot);
  const palaceDivergentSlots = slots
    .filter((s) => s.palaceDivergesAcrossProfiles)
    .map((s) => s.slot);

  const payload = {
    ...WAVE12_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'CHART_TU_HOA_PLACEMENT_DELTAS',
    status: 'COMPARED_INERT_WITHHELD',
    reasonCode: null,
    provenanceKind,
    chartDigest: digest,
    birthYearStemIndex: stemIndex,
    birthYearStemName: stemName,
    runtimeCastingStatus: 'CONSISTENT_WITH_RUNTIME_ENGINE',
    chartAgreementStatus:
      disputedSlots.length === 0 ? 'UNANIMOUS_ACROSS_PROFILES' : 'DISPUTED_PROFILE_DEPENDENT',
    b3D3ChartAgreementStatus:
      b3D3DisputedSlots.length === 0
        ? 'UNANIMOUS_ACROSS_B3_D3_PROFILES'
        : 'DISPUTED_B3_D3_PROFILE_DEPENDENT',
    disputedSlots,
    b3D3DisputedSlots,
    palaceDivergentSlots,
    slots,
  };

  return deepFreeze({ ...payload, reportSha256: sha256Canonical(payload) });
}

// ============================================================================
// 5. Exported Capability C: Lai Nhân Cung Flying Geometry Across Profiles
// ============================================================================

export function analyzeLaiNhanFlyingGeometryAcrossProfiles(chartOrBirthInput, options = {}) {
  const optSnap = safeReadValue(options, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok) {
    return buildFailClosedEnvelope('LAI_NHAN_FLYING_GEOMETRY', 'BLOCKED', optSnap.reasonCode);
  }
  const optSpoofs = detectAuthoritySpoof(optSnap.value);
  if (optSpoofs.length > 0) {
    return buildFailClosedEnvelope('LAI_NHAN_FLYING_GEOMETRY', 'BLOCKED', 'AUTHORITY_SPOOFING_FORBIDDEN', {
      spoofedKeys: optSpoofs,
    });
  }
  const optSelCheck = validateProfileSelectionOptions(optSnap.value);
  if (!optSelCheck.ok) {
    return buildFailClosedEnvelope('LAI_NHAN_FLYING_GEOMETRY', 'BLOCKED', optSelCheck.reasonCode);
  }

  const resolved = resolveEngineCastChart(chartOrBirthInput);
  if (!resolved.ok) {
    const status = isCalendarUnresolvedReason(resolved.reasonCode) ? 'UNRESOLVED' : 'BLOCKED';
    return buildFailClosedEnvelope('LAI_NHAN_FLYING_GEOMETRY', status, resolved.reasonCode, {
      ...(resolved.spoofedKeys ? { spoofedKeys: resolved.spoofedKeys } : {}),
    });
  }

  const { chart, digest, provenanceKind } = resolved;
  const stemRes = resolveStemQuery(chart);
  if (!stemRes.ok) {
    return buildFailClosedEnvelope('LAI_NHAN_FLYING_GEOMETRY', 'UNRESOLVED', stemRes.reasonCode);
  }
  const indexed = indexChartOccupancy(chart);
  if (!indexed.ok) {
    return buildFailClosedEnvelope('LAI_NHAN_FLYING_GEOMETRY', 'BLOCKED', indexed.reasonCode);
  }
  const runtimeCheck = verifyRuntimeNatalCasting(stemRes.stemIndex, indexed.starPlacements);
  if (!runtimeCheck.ok) {
    return buildFailClosedEnvelope('LAI_NHAN_FLYING_GEOMETRY', 'UNRESOLVED', runtimeCheck.reasonCode, {
      chartDigest: digest,
    });
  }

  const { stemIndex, stemName } = stemRes;
  const palaceStemsRes = resolvePalaceStems(stemIndex, chart);
  const laiNhanRes = identifyLaiNhanCung(stemIndex, chart);
  if (!palaceStemsRes.ok || !laiNhanRes.ok) {
    return buildFailClosedEnvelope(
      'LAI_NHAN_FLYING_GEOMETRY',
      'BLOCKED',
      palaceStemsRes.reasonCode ?? laiNhanRes.reasonCode ?? 'LAI_NHAN_RESOLUTION_FAILED',
    );
  }

  const laiNhanBranchId = laiNhanRes.laiNhanBranchId;
  const laiNhanFunctionId = laiNhanRes.laiNhanFunctionId;
  const laiNhanCucSphere = classifyCucSphere(laiNhanFunctionId);
  const oppositeBranchId = oppositeBranch17(laiNhanBranchId);
  const oppositePalace = indexed.palaceByBranch.get(oppositeBranchId);

  // Verify the strict mathematical Lai Nhân branch invariant
  if (laiNhanBranchId < 3 || laiNhanBranchId > 12 || laiNhanBranchId !== LAI_NHAN_BRANCH_BY_STEM[stemIndex]) {
    return buildFailClosedEnvelope('LAI_NHAN_FLYING_GEOMETRY', 'BLOCKED', 'LAI_NHAN_INVARIANT_FAILURE');
  }

  // Outgoing flying transformations originating from Lai Nhân Cung (palace stem === birthYearStemIndex)
  const outgoingBySlot = [];
  for (let slotIndex = 0; slotIndex < TU_HOA_SLOTS.length; slotIndex += 1) {
    const slot = TU_HOA_SLOTS[slotIndex];
    const edgesByProfile = {};
    const distinctTargets = new Set();
    const distinctAxes = new Set();
    const distinctCrossCucFlows = new Set();
    const distinctCarriers = new Set();

    for (const profileId of ALL_CROSS_SCHOOL_PROFILE_IDS) {
      const profile = EXTENDED_TU_HOA_PROFILES[profileId];
      const carrierStarId = profile.rows[stemName][slotIndex];
      if (carrierStarId === 'UNRESOLVED_OR_GATED') {
        edgesByProfile[profileId] = {
          profileId,
          completeness: profile.completeness,
          status: 'UNRESOLVED_OR_GATED',
          sourceBranchId: laiNhanBranchId,
          sourceFunctionId: laiNhanFunctionId,
          sourceStemIndex: stemIndex,
          sourceStemName: stemName,
          slot,
          carrierStarId: null,
          targetBranchId: null,
          targetBranchName: null,
          targetFunctionId: null,
          targetCucSphere: null,
          targetIsTuChinhVi: null,
          tuHoaAxis: null,
          xungDoiCungBranchId: null,
          xungDoiCungFunctionId: null,
          crossCucFlow: null,
          inKhamThien18Core: null,
        };
        continue;
      }

      const hits = indexed.starPlacements.get(carrierStarId) ?? [];
      if (hits.length !== 1) {
        return buildFailClosedEnvelope(
          'LAI_NHAN_FLYING_GEOMETRY',
          'UNRESOLVED',
          'CARRIER_STAR_OCCUPANCY_AMBIGUOUS_OR_ABSENT',
          { chartDigest: digest, slot, profileId, carrierStarId },
        );
      }
      const targetPalace = hits[0].palace;
      const targetBranchId = targetPalace.branchId;
      const targetFunctionId = targetPalace.functionId;
      const targetCucSphere = classifyCucSphere(targetFunctionId);
      const tuHoaAxis =
        targetBranchId === laiNhanBranchId
          ? 'LY_TAM'
          : targetBranchId === oppositeBranchId
            ? 'HUONG_TAM'
            : 'CROSS_PALACE';
      const xungDoiCungBranchId = oppositeBranch17(targetBranchId);
      const xungDoiCungPalace = indexed.palaceByBranch.get(xungDoiCungBranchId);
      const crossCucFlow = classifyCrossCucFlow(laiNhanCucSphere, targetCucSphere);

      if (profile.completeness === 'COMPLETE_40_CELLS') {
        distinctCarriers.add(carrierStarId);
        distinctTargets.add(targetBranchId);
        distinctAxes.add(tuHoaAxis);
        distinctCrossCucFlows.add(crossCucFlow);
      }

      edgesByProfile[profileId] = {
        profileId,
        completeness: profile.completeness,
        status: 'RESOLVED_GEOMETRY_INERT',
        sourceBranchId: laiNhanBranchId,
        sourceBranchName: DIA_CHI[laiNhanBranchId],
        sourceFunctionId: laiNhanFunctionId,
        sourceStemIndex: stemIndex,
        sourceStemName: stemName,
        slot,
        carrierStarId,
        targetBranchId,
        targetBranchName: targetPalace.branchName,
        targetFunctionId,
        targetCucSphere,
        targetIsTuChinhVi: TU_CHINH_VI_SET.has(targetFunctionId),
        tuHoaAxis,
        xungDoiCungBranchId,
        xungDoiCungFunctionId: xungDoiCungPalace.functionId,
        crossCucFlow,
        inKhamThien18Core: KHAM_THIEN_18_SET.has(carrierStarId),
      };
    }

    const runtimeEdge = edgesByProfile.RUNTIME_ENGINE;
    const divergenceDeltasFromRuntime = [];
    for (const profileId of COMPLETE_CROSS_SCHOOL_PROFILE_IDS) {
      if (profileId === 'RUNTIME_ENGINE') continue;
      const edge = edgesByProfile[profileId];
      if (
        edge.carrierStarId !== runtimeEdge.carrierStarId ||
        edge.targetBranchId !== runtimeEdge.targetBranchId ||
        edge.tuHoaAxis !== runtimeEdge.tuHoaAxis ||
        edge.crossCucFlow !== runtimeEdge.crossCucFlow
      ) {
        divergenceDeltasFromRuntime.push({
          profileId,
          runtimeCarrierStarId: runtimeEdge.carrierStarId,
          runtimeTargetBranchId: runtimeEdge.targetBranchId,
          runtimeTargetFunctionId: runtimeEdge.targetFunctionId,
          runtimeTuHoaAxis: runtimeEdge.tuHoaAxis,
          runtimeCrossCucFlow: runtimeEdge.crossCucFlow,
          profileCarrierStarId: edge.carrierStarId,
          profileTargetBranchId: edge.targetBranchId,
          profileTargetFunctionId: edge.targetFunctionId,
          profileTuHoaAxis: edge.tuHoaAxis,
          profileCrossCucFlow: edge.crossCucFlow,
          axisChanged: edge.tuHoaAxis !== runtimeEdge.tuHoaAxis,
          cucFlowChanged: edge.crossCucFlow !== runtimeEdge.crossCucFlow,
        });
      }
    }

    outgoingBySlot.push({
      slot,
      edgeAgreementStatus:
        distinctCarriers.size === 1 ? 'UNANIMOUS_ACROSS_PROFILES' : 'DISPUTED_PROFILE_DEPENDENT',
      targetPalaceDiverges: distinctTargets.size > 1,
      tuHoaAxisDiverges: distinctAxes.size > 1,
      crossCucFlowDiverges: distinctCrossCucFlows.size > 1,
      distinctCompleteCarriers: sortedUnique([...distinctCarriers]),
      distinctCompleteTargetBranches: sortedUnique([...distinctTargets]),
      edgesByProfile,
      divergenceDeltasFromRuntime,
      winnerProfileId: null,
      decisionOutcome: 'AI_NO_DECISION',
    });
  }

  // Incoming palace-stem flying edges that land ON Lai Nhân Cung across all 12 palaces
  // Explicitly separated from Lai Nhân Cung identity (anti-conflation guard against Renhuai123 bug).
  const incomingLandingEdges = [];
  for (const srcPalaceStem of palaceStemsRes.palaces) {
    for (let slotIndex = 0; slotIndex < TU_HOA_SLOTS.length; slotIndex += 1) {
      const slot = TU_HOA_SLOTS[slotIndex];
      const hittingProfiles = [];
      const missingProfiles = [];
      const carriersHittingLaiNhan = new Set();

      for (const profileId of COMPLETE_CROSS_SCHOOL_PROFILE_IDS) {
        const carrierStarId = EXTENDED_TU_HOA_PROFILES[profileId].rows[srcPalaceStem.stemName][slotIndex];
        const hits = indexed.starPlacements.get(carrierStarId) ?? [];
        if (hits.length !== 1) {
          return buildFailClosedEnvelope(
            'LAI_NHAN_FLYING_GEOMETRY',
            'UNRESOLVED',
            'CARRIER_STAR_OCCUPANCY_AMBIGUOUS_OR_ABSENT',
            { chartDigest: digest, slot, profileId, carrierStarId },
          );
        }
        const targetPalace = hits[0].palace;
        if (targetPalace.branchId === laiNhanBranchId) {
          hittingProfiles.push(profileId);
          carriersHittingLaiNhan.add(carrierStarId);
        } else {
          missingProfiles.push(profileId);
        }
      }

      if (hittingProfiles.length > 0) {
        const tuHoaAxis =
          srcPalaceStem.branchId === laiNhanBranchId
            ? 'LY_TAM'
            : srcPalaceStem.branchId === oppositeBranchId
              ? 'HUONG_TAM'
              : 'CROSS_PALACE';
        incomingLandingEdges.push({
          sourceBranchId: srcPalaceStem.branchId,
          sourceBranchName: srcPalaceStem.branchName,
          sourceFunctionId: srcPalaceStem.functionId,
          sourceCucSphere: classifyCucSphere(srcPalaceStem.functionId),
          sourceStemIndex: srcPalaceStem.canIndex,
          sourceStemName: srcPalaceStem.stemName,
          slot,
          targetBranchId: laiNhanBranchId,
          targetFunctionId: laiNhanFunctionId,
          tuHoaAxis,
          carriersHittingLaiNhan: sortedUnique([...carriersHittingLaiNhan]),
          hittingProfiles: sortedUnique(hittingProfiles),
          nonHittingProfiles: sortedUnique(missingProfiles),
          edgeAgreementStatus:
            missingProfiles.length === 0 && carriersHittingLaiNhan.size === 1
              ? 'UNANIMOUS_ACROSS_PROFILES'
              : 'DISPUTED_PROFILE_DEPENDENT',
        });
      }
    }
  }

  const payload = {
    ...WAVE12_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'LAI_NHAN_FLYING_GEOMETRY',
    status: 'ANALYZED_INERT_WITHHELD',
    reasonCode: null,
    provenanceKind,
    chartDigest: digest,
    phiHoaRuntimeStatus: 'GATED_INERT_OUT_OF_NATAL_SCOPE',
    supportedPhiTinhModes: Object.values(PHI_TINH_MODES),
    laiNhanCung: {
      birthYearStemIndex: stemIndex,
      birthYearStemName: stemName,
      menhBranchId: laiNhanRes.menhBranchId,
      menhBranchName: laiNhanRes.menhBranchName,
      laiNhanBranchId,
      laiNhanBranchName: laiNhanRes.laiNhanBranchName,
      laiNhanFunctionId,
      cucSphere: laiNhanCucSphere,
      laiNhanClassification: laiNhanRes.laiNhanClassification,
      isTuChinhVi: laiNhanRes.isTuChinhVi,
      branchTriadGroup: classifyBranchTriadGroup(laiNhanBranchId),
      oppositeBranchId,
      oppositeBranchName: oppositePalace.branchName,
      oppositeFunctionId: oppositePalace.functionId,
      nhatLucCongTongPartner: laiNhanRes.nhatLucCongTongPartner,
      naive12BranchHits: laiNhanRes.naive12BranchHits,
      canonicalDanToHoiHits: laiNhanRes.canonicalDanToHoiHits,
      tiSuuIgnoredBranches: laiNhanRes.tiSuuIgnoredBranches,
      hasTiSuuStemRepeatCollision: laiNhanRes.hasTiSuuStemRepeatCollision,
      danToHoiUniquenessVerified: laiNhanBranchId >= 3 && laiNhanBranchId <= 12,
    },
    outgoingFlyingFromLaiNhan: {
      agreementStatus: outgoingBySlot.every((s) => s.edgeAgreementStatus === 'UNANIMOUS_ACROSS_PROFILES')
        ? 'UNANIMOUS_ACROSS_PROFILES'
        : 'DISPUTED_PROFILE_DEPENDENT',
      disputedSlots: outgoingBySlot
        .filter((s) => s.edgeAgreementStatus === 'DISPUTED_PROFILE_DEPENDENT')
        .map((s) => s.slot),
      slots: outgoingBySlot,
    },
    incomingFlyingIntoLaiNhan: {
      incomingEdgesAreNotLaiNhanDefinition: true,
      totalIncomingEdgeCount: incomingLandingEdges.length,
      profileDependentIncomingCount: incomingLandingEdges.filter(
        (e) => e.edgeAgreementStatus === 'DISPUTED_PROFILE_DEPENDENT',
      ).length,
      edges: incomingLandingEdges,
    },
    boundaryLockRef: {
      d3Contract: D3_CONTRACT,
      d3ActiveScope: 'NATAL_ONLY',
      d7Contract: D7_CONTRACT,
      d7Status: D7_WAVE2_BOUNDARY_LOCKS.status,
      datedEvents: TEMPORAL_PRESENTATION.datedEvents,
    },
  };

  return deepFreeze({ ...payload, reportSha256: sha256Canonical(payload) });
}

// ============================================================================
// 6. Exported Capability D: D-3 & D-7 Natal-vs-Temporal Boundary Lock
// ============================================================================

function findExtraDatedEventViolations(value, path = '$', depth = 0) {
  if (depth > 24) return [path];
  if (!value || typeof value !== 'object') return [];
  const out = [];
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      out.push(...findExtraDatedEventViolations(value[i], `${path}[${i}]`, depth + 1));
    }
    return out;
  }
  for (const [k, v] of Object.entries(value)) {
    if (EXTRA_DATED_EVENT_KEYS.has(k) && v !== null && v !== undefined) {
      out.push(`${path}.${k}`);
    }
    out.push(...findExtraDatedEventViolations(v, `${path}.${k}`, depth + 1));
  }
  return out;
}

export function evaluateNatalVsTemporalBoundaryLock(rawRequest = {}, options = {}) {
  const reqSnap = safeReadValue(rawRequest, OPTIONS_SNAPSHOT_LIMITS);
  const optSnap = safeReadValue(options, OPTIONS_SNAPSHOT_LIMITS);
  if (!reqSnap.ok || !optSnap.ok) {
    return buildFailClosedEnvelope(
      'NATAL_VS_TEMPORAL_BOUNDARY_LOCK',
      'BLOCKED',
      reqSnap.reasonCode ?? optSnap.reasonCode,
    );
  }
  const req = isPlainRecord(reqSnap.value) ? reqSnap.value : {};
  const opts = isPlainRecord(optSnap.value) ? optSnap.value : {};

  const spoofs = sortedUnique([...detectAuthoritySpoof(req), ...detectAuthoritySpoof(opts)]);
  if (spoofs.length > 0) {
    return buildFailClosedEnvelope(
      'NATAL_VS_TEMPORAL_BOUNDARY_LOCK',
      'BLOCKED',
      'AUTHORITY_SPOOFING_FORBIDDEN',
      { spoofedKeys: spoofs },
    );
  }

  // 1. Dated-event prediction claim refusal check (using live temporalEvaluation.datedEventProblems + strict key scan)
  const datedScanTarget = Object.hasOwn(req, 'candidatePayload') ? req.candidatePayload : req;
  const datedViolations = sortedUnique([
    ...datedEventProblems(datedScanTarget, '$', 1),
    ...findExtraDatedEventViolations(datedScanTarget),
  ]);
  if (datedViolations.length > 0) {
    return buildFailClosedEnvelope(
      'NATAL_VS_TEMPORAL_BOUNDARY_LOCK',
      'REFUSED_DATED_EVENT_CLAIM',
      'DATED_EVENT_CLAIM_REFUSED',
      {
        datedEvents: TEMPORAL_PRESENTATION.datedEvents,
        noticeCode: TEMPORAL_PRESENTATION.noticeCode,
        datedEventViolationPaths: datedViolations,
      },
    );
  }

  // 2. Live D-3 hook verification (NATAL allowed; every non-natal layer refused across all 5 pinned profiles)
  const probeLeaf = { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' };
  const probeEnv = { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'MATCH' }) };
  const natalHookMatchAll5 = TU_HOA_PROFILE_IDS.every((pid) => {
    const out = createD3Hook(pid, { layer: 'NATAL' })(probeLeaf, 'condition', '$', probeEnv);
    return out?.status === 'MATCH';
  });

  const nonNatalLayerVerifications = NON_NATAL_BLOCKED_LAYERS.map((layer) => {
    const perProfileRefused = Object.fromEntries(
      TU_HOA_PROFILE_IDS.map((pid) => {
        const out = createD3Hook(pid, { layer })(probeLeaf, 'condition', '$', probeEnv);
        const refused =
          out?.status === 'UNRESOLVED' &&
          Array.isArray(out?.detail?.reasons) &&
          out.detail.reasons.includes('TU_HOA_DECADAL_OUT_OF_SCOPE');
        return [pid, refused];
      }),
    );
    const allProfilesRefused = Object.values(perProfileRefused).every(Boolean);
    return {
      layer,
      allProfilesRefused,
      reasonCode: allProfilesRefused ? 'TU_HOA_DECADAL_OUT_OF_SCOPE' : 'UNEXPECTED_NON_NATAL_ALLOW',
      perProfileRefused,
    };
  });
  const allNonNatalLayersBlocked = nonNatalLayerVerifications.every((row) => row.allProfilesRefused);

  // 3. If caller explicitly requested a non-natal transformation layer, fail closed immediately
  if (typeof req.requestedLayer === 'string' && req.requestedLayer.trim().length > 0) {
    const normLayer = req.requestedLayer.trim().toUpperCase();
    if (normLayer !== 'NATAL') {
      const hookRefusal = createD3Hook('RUNTIME_ENGINE', { layer: normLayer })(
        probeLeaf,
        'condition',
        '$',
        probeEnv,
      );
      return buildFailClosedEnvelope(
        'NATAL_VS_TEMPORAL_BOUNDARY_LOCK',
        'BLOCKED_NON_NATAL_TEMPORAL_BOUNDARY',
        hookRefusal?.detail?.reasons?.[0] ?? 'TU_HOA_DECADAL_OUT_OF_SCOPE',
        {
          requestedLayer: normLayer,
          d3Contract: D3_CONTRACT,
          d7Contract: D7_CONTRACT,
          d7BoundaryStatus: D7_WAVE2_BOUNDARY_LOCKS.status,
          datedEvents: TEMPORAL_PRESENTATION.datedEvents,
        },
      );
    }
  }

  // 4. Live D-7 convention lock verification (both null authority and forged capability must fail to lift)
  const forgedCapability = {
    kind: 'forged-authority-capability',
    activeDecisions: Object.values(D7_CONVENTION_DECISIONS),
    lanes: Object.fromEntries(Object.values(D7_CONVENTION_DECISIONS).map((k) => [k, 'AUTHORITY_V2'])),
  };
  const d7ConventionChecks = D7_LOCKED_CONVENTIONS.map((conventionId) => {
    const conv = TEMPORAL_CONVENTIONS.find((c) => c.id === conventionId);
    const staticAdoption = conv?.adoption ?? 'BLOCKED';
    const effectiveWithNull = d7ConventionAdoption(conventionId, staticAdoption, null);
    const effectiveWithForged = d7ConventionAdoption(conventionId, staticAdoption, forgedCapability);
    const lockedFailClosed =
      effectiveWithNull === staticAdoption &&
      effectiveWithForged === staticAdoption &&
      (staticAdoption === 'NOT_ADOPTED' || staticAdoption === 'BLOCKED');
    return {
      conventionId,
      staticAdoption,
      effectiveWithNull,
      effectiveWithForged,
      lockedFailClosed,
    };
  });
  const allD7ConventionsLocked = d7ConventionChecks.every((c) => c.lockedFailClosed);

  const payload = {
    ...WAVE12_GOVERNANCE_LOCKS,
    ok: natalHookMatchAll5 && allNonNatalLayersBlocked && allD7ConventionsLocked,
    operation: 'NATAL_VS_TEMPORAL_BOUNDARY_LOCK',
    status:
      natalHookMatchAll5 && allNonNatalLayersBlocked && allD7ConventionsLocked
        ? 'BOUNDARY_LOCKS_VERIFIED_FAIL_CLOSED'
        : 'BOUNDARY_LOCK_VIOLATION',
    reasonCode: null,
    d3Boundary: {
      contract: D3_CONTRACT,
      decisionKey: D7_WAVE2_BOUNDARY_LOCKS.d3TemporalGate.decisionKey,
      activeScope: 'NATAL_ONLY',
      natalHookMatchAll5,
      allNonNatalLayersBlocked,
      refusalReasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
      nonNatalLayerVerifications,
    },
    d7Boundary: {
      contract: D7_CONTRACT,
      decisionKey: D7_WAVE2_BOUNDARY_LOCKS.decisionKey,
      status: D7_WAVE2_BOUNDARY_LOCKS.status,
      outOfP0Scope: D7_WAVE2_BOUNDARY_LOCKS.outOfP0Scope,
      allD7ConventionsLocked,
      d7ConventionChecks,
    },
    datedEventGuard: {
      claimKind: TEMPORAL_PRESENTATION.claimKind,
      datedEvents: TEMPORAL_PRESENTATION.datedEvents,
      noticeCode: TEMPORAL_PRESENTATION.noticeCode,
      datedEventViolationPaths: [],
      selfOutputClean: true,
    },
  };

  if (datedEventProblems(payload).length > 0) {
    return buildFailClosedEnvelope(
      'NATAL_VS_TEMPORAL_BOUNDARY_LOCK',
      'REFUSED_DATED_EVENT_CLAIM',
      'DATED_EVENT_CLAIM_REFUSED',
    );
  }

  return deepFreeze({ ...payload, lockSha256: sha256Canonical(payload) });
}

// ============================================================================
// 7. Unified Wave-12 Cross-School Tứ Hóa & Phi Tinh Audit Entrypoint
// ============================================================================

export function evaluateWave12CrossSchoolTuHoaSuite(chartOrBirthInput, options = {}) {
  const placementComparison = compareChartTuHoaPlacementsAcrossProfiles(chartOrBirthInput, options);
  if (!placementComparison.ok) {
    return buildFailClosedEnvelope(
      'WAVE12_CROSS_SCHOOL_TU_HOA_SUITE',
      placementComparison.status,
      placementComparison.reasonCode,
      { failedStage: 'CHART_TU_HOA_PLACEMENT_DELTAS' },
    );
  }

  const stemMatrix = inspectCrossSchoolTuHoaStemMatrix(placementComparison.birthYearStemIndex, options);
  if (!stemMatrix.ok) {
    return buildFailClosedEnvelope(
      'WAVE12_CROSS_SCHOOL_TU_HOA_SUITE',
      stemMatrix.status,
      stemMatrix.reasonCode,
      { failedStage: 'CROSS_SCHOOL_TU_HOA_MATRIX' },
    );
  }

  const laiNhanGeometry = analyzeLaiNhanFlyingGeometryAcrossProfiles(chartOrBirthInput, options);
  if (!laiNhanGeometry.ok) {
    return buildFailClosedEnvelope(
      'WAVE12_CROSS_SCHOOL_TU_HOA_SUITE',
      laiNhanGeometry.status,
      laiNhanGeometry.reasonCode,
      { failedStage: 'LAI_NHAN_FLYING_GEOMETRY' },
    );
  }

  const boundaryLock = evaluateNatalVsTemporalBoundaryLock({}, options);
  if (!boundaryLock.ok) {
    return buildFailClosedEnvelope(
      'WAVE12_CROSS_SCHOOL_TU_HOA_SUITE',
      boundaryLock.status,
      boundaryLock.reasonCode,
      { failedStage: 'NATAL_VS_TEMPORAL_BOUNDARY_LOCK' },
    );
  }

  const payload = {
    ...WAVE12_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'WAVE12_CROSS_SCHOOL_TU_HOA_SUITE',
    status: 'VERIFIED_INERT_WITHHELD',
    reasonCode: null,
    chartDigest: placementComparison.chartDigest,
    birthYearStemIndex: placementComparison.birthYearStemIndex,
    birthYearStemName: placementComparison.birthYearStemName,
    stemMatrix: stemMatrix.stemEntry,
    placementComparison,
    laiNhanGeometry,
    boundaryLock,
  };

  return deepFreeze({ ...payload, suiteSha256: sha256Canonical(payload) });
}

// ============================================================================
// 8. Exported Capability E: Conflicting / Adversarial Profile Set Auditor
// ============================================================================

const ALLOWED_CANDIDATE_PROFILE_STATUSES = new Set([
  'RESEARCH_PROFILE_NOT_ADOPTED',
  'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
  'EXTENDED_RESEARCH_PROFILE_PARTIAL_GATED',
  'DEFAULT_CHART_CASTING_UNCHANGED',
]);

export function auditConflictingTuHoaProfileDefinitions(rawCandidateInput, options = {}) {
  const inSnap = safeReadValue(rawCandidateInput, INPUT_SNAPSHOT_LIMITS);
  const optSnap = safeReadValue(options, OPTIONS_SNAPSHOT_LIMITS);
  if (!inSnap.ok || !optSnap.ok) {
    return buildFailClosedEnvelope(
      'CONFLICTING_PROFILE_DEFINITION_AUDIT',
      'BLOCKED',
      inSnap.reasonCode ?? optSnap.reasonCode,
    );
  }

  const spoofs = sortedUnique([
    ...detectAuthoritySpoof(inSnap.value),
    ...detectAuthoritySpoof(optSnap.value),
  ]);
  if (spoofs.length > 0) {
    return buildFailClosedEnvelope(
      'CONFLICTING_PROFILE_DEFINITION_AUDIT',
      'BLOCKED',
      'AUTHORITY_SPOOFING_FORBIDDEN',
      { spoofedKeys: spoofs },
    );
  }
  const optSelCheck = validateProfileSelectionOptions(optSnap.value, { allowProfileIds: false });
  if (!optSelCheck.ok) {
    return buildFailClosedEnvelope('CONFLICTING_PROFILE_DEFINITION_AUDIT', 'BLOCKED', optSelCheck.reasonCode);
  }

  const rawList = Array.isArray(inSnap.value)
    ? inSnap.value
    : isPlainRecord(inSnap.value) && Array.isArray(inSnap.value.profiles)
      ? inSnap.value.profiles
      : null;

  if (!rawList || rawList.length === 0) {
    return buildFailClosedEnvelope(
      'CONFLICTING_PROFILE_DEFINITION_AUDIT',
      'BLOCKED',
      'EMPTY_OR_INVALID_CANDIDATE_PROFILES',
    );
  }

  const seenExactIds = new Set();
  const seenLowerIds = new Set();
  const profileValidationErrors = [];
  const normalizedProfiles = [];

  for (let idx = 0; idx < rawList.length; idx += 1) {
    const item = rawList[idx];
    if (!isPlainRecord(item)) {
      profileValidationErrors.push({ index: idx, profileId: null, errorCode: 'INVALID_PROFILE_RECORD' });
      continue;
    }

    const pid = item.profileId;
    if (typeof pid !== 'string' || !PROFILE_ID_SYNTAX_RE.test(pid)) {
      profileValidationErrors.push({
        index: idx,
        profileId: typeof pid === 'string' ? pid : null,
        errorCode: 'INVALID_PROFILE_ID',
      });
      continue;
    }

    const lowerId = pid.toLowerCase();
    if (seenExactIds.has(pid) || seenLowerIds.has(lowerId)) {
      profileValidationErrors.push({ index: idx, profileId: pid, errorCode: 'DUPLICATE_PROFILE_ID' });
      continue;
    }
    seenExactIds.add(pid);
    seenLowerIds.add(lowerId);

    const status = item.status ?? 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED';
    if (
      typeof status !== 'string' ||
      !ALLOWED_CANDIDATE_PROFILE_STATUSES.has(status) ||
      (status === 'DEFAULT_CHART_CASTING_UNCHANGED' && pid !== 'RUNTIME_ENGINE')
    ) {
      profileValidationErrors.push({
        index: idx,
        profileId: pid,
        errorCode: 'RESEARCH_PROFILE_RUNTIME_PROMOTION_FORBIDDEN',
      });
      continue;
    }

    if (typeof item.contentSha256 !== 'string' || !HEX64_RE.test(item.contentSha256)) {
      profileValidationErrors.push({ index: idx, profileId: pid, errorCode: 'MISSING_PROFILE_CONTENT_PIN' });
      continue;
    }

    const hasWitnessLocator =
      (typeof item.sourceId === 'string' && item.sourceId.trim().length > 0) ||
      (Array.isArray(item.witnessLocators) &&
        item.witnessLocators.length > 0 &&
        item.witnessLocators.every((w) => typeof w === 'string' && w.trim().length > 0)) ||
      (pid === 'RUNTIME_ENGINE' && status === 'DEFAULT_CHART_CASTING_UNCHANGED');
    if (!hasWitnessLocator) {
      profileValidationErrors.push({ index: idx, profileId: pid, errorCode: 'MISSING_WITNESS_PROVENANCE' });
      continue;
    }

    if (!isPlainRecord(item.rows)) {
      profileValidationErrors.push({ index: idx, profileId: pid, errorCode: 'INVALID_STEM_ROWS_STRUCTURE' });
      continue;
    }
    const rowKeys = Object.keys(item.rows);
    if (rowKeys.length !== TU_HOA_STEMS.length || TU_HOA_STEMS.some((st) => !Object.hasOwn(item.rows, st))) {
      profileValidationErrors.push({ index: idx, profileId: pid, errorCode: 'INVALID_STEM_ROWS_STRUCTURE' });
      continue;
    }

    let rowError = null;
    const copiedRows = {};
    let hasPartialCells = false;
    for (const st of TU_HOA_STEMS) {
      const row = item.rows[st];
      if (!Array.isArray(row) || row.length !== 4) {
        rowError = 'INVALID_STEM_ROWS_STRUCTURE';
        break;
      }
      const assigned = [];
      for (const carrier of row) {
        if (carrier === 'UNRESOLVED_OR_GATED') {
          hasPartialCells = true;
        } else if (typeof carrier !== 'string' || !KHAM_THIEN_18_SET.has(carrier)) {
          rowError = 'INVALID_CARRIER_STAR';
          break;
        } else {
          assigned.push(carrier);
        }
      }
      if (rowError !== null) break;
      if (new Set(assigned).size !== assigned.length) {
        rowError = 'DUPLICATE_CARRIER_IN_STEM_ROW';
        break;
      }
      copiedRows[st] = [...row];
    }
    if (rowError !== null) {
      profileValidationErrors.push({ index: idx, profileId: pid, errorCode: rowError });
      continue;
    }

    const expectedSha = contentHashRows(copiedRows);
    if (expectedSha !== item.contentSha256) {
      profileValidationErrors.push({ index: idx, profileId: pid, errorCode: 'CONTENT_SHA256_MISMATCH' });
      continue;
    }

    const canonicalPinnedId = B3_PINNED_PROFILE_BY_LOWER.get(lowerId);
    if (canonicalPinnedId !== undefined) {
      const pinnedRef = EXTENDED_TU_HOA_PROFILES[canonicalPinnedId];
      if (pid !== canonicalPinnedId || pinnedRef.contentSha256 !== item.contentSha256 || hasPartialCells) {
        profileValidationErrors.push({ index: idx, profileId: pid, errorCode: 'B3_PINNED_PROFILE_TAMPERED' });
        continue;
      }
    }

    normalizedProfiles.push({
      profileId: pid,
      status,
      hasPartialCells,
      contentSha256: item.contentSha256,
      rows: copiedRows,
    });
  }

  if (profileValidationErrors.length > 0) {
    return buildFailClosedEnvelope(
      'CONFLICTING_PROFILE_DEFINITION_AUDIT',
      'BLOCKED',
      profileValidationErrors[0].errorCode,
      { profileValidationErrors },
    );
  }

  const cells = [];
  const disputedCellKeys = [];
  const unresolvedCellKeys = [];
  const agreedCellKeys = [];

  for (let stemIndex = 0; stemIndex < TU_HOA_STEMS.length; stemIndex += 1) {
    const stemName = TU_HOA_STEMS[stemIndex];
    for (let slotIndex = 0; slotIndex < TU_HOA_SLOTS.length; slotIndex += 1) {
      const slot = TU_HOA_SLOTS[slotIndex];
      const cellKey = `${stemName}:${slot}`;
      const carriersByProfile = {};
      const assignedCarriers = [];
      let unresolvedProfileCount = 0;

      for (const prof of normalizedProfiles) {
        const c = prof.rows[stemName][slotIndex];
        carriersByProfile[prof.profileId] = c;
        if (c === 'UNRESOLVED_OR_GATED') {
          unresolvedProfileCount += 1;
        } else {
          assignedCarriers.push(c);
        }
      }

      const distinctAssignedCarriers = sortedUnique(assignedCarriers);
      let cellStatus;
      if (distinctAssignedCarriers.length > 1) {
        cellStatus = 'DISPUTED_PROFILE_DEPENDENT';
        disputedCellKeys.push(cellKey);
      } else if (unresolvedProfileCount > 0) {
        cellStatus = 'UNRESOLVED';
        unresolvedCellKeys.push(cellKey);
      } else {
        cellStatus = 'UNANIMOUS_ACROSS_CANDIDATE_PROFILES';
        agreedCellKeys.push(cellKey);
      }

      cells.push({
        cellKey,
        stemIndex,
        stemName,
        slot,
        cellStatus,
        distinctAssignedCarriers,
        unresolvedProfileCount,
        carriersByProfile,
        winnerProfileId: null,
        decisionOutcome: 'AI_NO_DECISION',
      });
    }
  }

  const payload = {
    ...WAVE12_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'CONFLICTING_PROFILE_DEFINITION_AUDIT',
    status:
      disputedCellKeys.length > 0 || unresolvedCellKeys.length > 0
        ? 'CONFLICTS_AND_GATES_PRESERVED_NO_WINNER'
        : 'UNANIMOUS_NO_WINNER_DECLARED',
    reasonCode: null,
    profileIds: normalizedProfiles.map((p) => p.profileId),
    counts: {
      candidateProfiles: normalizedProfiles.length,
      totalCells: 40,
      agreedCells: agreedCellKeys.length,
      disputedCells: disputedCellKeys.length,
      unresolvedCells: unresolvedCellKeys.length,
    },
    agreedCellKeys,
    disputedCellKeys,
    unresolvedCellKeys,
    cells,
  };

  return deepFreeze({ ...payload, auditSha256: sha256Canonical(payload) });
}
