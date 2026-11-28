// Private Wave-24 Temporal Predicate Contracts (WPQ-01..08) & Cross-Tradition Alignment Module.
// Reconciles #989 (workstreamD02_tuHoaPhiTinhKhamThienContracts) and #980 (Wave 22 M3B):
// - Maps all 8 named WPQ-01..08 contracts cleanly to exact implementation status & bound profile IDs
//   (quanshu-classical-major-v1, iztro-pinned-menh-cuc-decadal, quanshu-ming-qing-year-branch-palace-v1, etc.)
//   with ZERO silent substitution.
// - Implements WPQ-06 classical 5-year Nam/Bắc Đẩu division evaluator where attested while keeping
//   dual-star membership (紫微/太陽/太陰/文昌/輔弼) and T1 Tuần/Triệt rules explicitly UNRESOLVED / BLOCKED.
// - Implements WPQ-04 + WPQ-08 Đẩu Quân 3-anchor + Khâm Thiên exclusion & leap-month / Tết / late-Tí / 2117-02-01
//   boundary contract evaluator, reusing #983's call-scoped TemporalEvalContext with zero global mutable cache.
// - Reconciles #989 Nhất Lục Cộng Tông (1-6 CCW) vs Khí Số Vị (1-9 CCW), 5-tradition structural axes,
//   D3-A/B/C/D3-EXT-01 Owner options, and unattested folk Tứ Hóa swap detection.
import { types } from 'node:util';

import { b3LunarYearUncertainDates, convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { PALACE_FUNCTION_ORDER, listFunctionPalaces } from '../../src/engine/palaceCatalog.js';
import { createD3Hook } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
  D7_CONTRACT,
  D7_CONVENTION_DECISIONS,
  D7_DAU_QUAN_BOUNDARY_LOCK,
  D7_WAVE2_BOUNDARY_LOCKS,
  computeNatalVsAnnualDauQuanBoundary,
  d7ConventionAdoption,
} from '../../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { datedEventProblems } from '../../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, TU_HOA_STEMS } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { CLASSICAL_MAJOR_PROFILE, classicalMajorPeriod } from '../../src/time/classicalMajor.js';
import {
  MODERN_MAJOR_MUTAGEN_PROFILE,
  MODERN_MAJOR_PROFILE,
  MODERN_MAJOR_STEM_PROFILE,
  modernMajorPeriod,
  modernMajorStem,
} from '../../src/time/modernMajor.js';
import { MODERN_MINOR_PROFILE, modernMinorBranch } from '../../src/time/modernMinor.js';
import { LUU_THAI_TUE_PROFILE, luuThaiTuePosition } from '../../src/time/temporalStructure.js';
import { castLocalChart, chartDigestLocal as chartDigest } from './chartDigestLocal.js';
import { ALL_CROSS_SCHOOL_PROFILE_IDS, EXTENDED_TU_HOA_PROFILES } from './crossSchoolTuHoaMatrixExt.js';
import { evaluateMultiPlatePhiTinhInteractionsWithContext } from './multiPlateInteractions.js';
import { NHAT_LUC_CONG_TONG_RELATIONS, NOI_CUC_FUNCTIONS, TU_CHINH_VI_FUNCTIONS } from './palaceStemsAndLaiNhan.js';
import {
  PRESENTATION_LOCK,
  TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
  auditTemporalThreePlateOutput,
  createTemporalEvalContext,
  evaluateDaiVanAndTrangSinhProfileWithContext,
  evaluateTieuVanAndLuuTinhOverlayWithContext,
  evaluateTrungChauThreePlateOverlayWithContext,
  getContextNatalRecord,
  validateTemporalPhiTinhAuthorityWithContext,
} from './temporalAndThreePlate.js';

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

export const TEMPORAL_WPQ_CONTRACT_ID = 'A3-D02-TEMPORAL-WPQ-01-08';
export const TEMPORAL_WPQ_SCHEMA = 'b3.private.phi-tinh.temporal-wpq-contracts/1';

export const TEMPORAL_WPQ_GOVERNANCE_LOCKS = deepFreeze({
  contractId: TEMPORAL_WPQ_CONTRACT_ID,
  schemaVersion: TEMPORAL_WPQ_SCHEMA,
  status: 'INERT',
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  registeredInV3Release: false,
  interpretationAllowed: false,
  publicExposure: false,
  promotedToCatalog: false,
  runtimeActivated: false,
  temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
  d7Contract: D7_CONTRACT,
  d7Status: 'INERT_NOT_ADOPTED',
  definiteFutureEventPredictionsAllowed: false,
  netting: false,
  winnerProfileId: null,
  decisionOutcome: 'AI_NO_DECISION',
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  proseAllowed: false,
  presentation: PRESENTATION_LOCK,
});

// ============================================================================
// 1. Exact WPQ-01..08 Contract Mapping (#989 temporalPredicateContracts)
// ============================================================================

export const WPQ_PREDICATE_CONTRACT_REGISTRY = deepFreeze([
  {
    specId: 'WPQ-01',
    topic: 'Đại Vận / Đại Hạn (大限) — Anchor, Start Age, Direction, Transitions & Đồng Hạn',
    d7Status: 'NOT_ADOPTED (DV-5_PARALLEL_NAMED_CANDIDATES)',
    implementationStatus: 'PARTIAL_PRIVATE_GATED',
    boundProfileIds: [
      CLASSICAL_MAJOR_PROFILE,
      MODERN_MAJOR_PROFILE,
      MODERN_MAJOR_STEM_PROFILE,
      MODERN_MAJOR_MUTAGEN_PROFILE,
    ],
    implementedCapabilities: [
      'DV-1 adjacent-palace classical decade (quanshu-classical-major-v1) with startAge=cucNumber, 10-year span, null decade stem, and leap-day 1..14 block',
      'DV-4 Mệnh-start modern decade (iztro-pinned-menh-cuc-decadal) with Ngũ Hổ Độn decade stem & natal-physical-palace mutagens',
      'Pre-first-period childhood rejection (before_first_period for ages 1..cucNumber-1) and post-12th-period rejection (after_last_period)',
      '5-row startAgeDivergenceMatrix across Cục [2,3,4,5,6] and Tràng Sinh direction comparison',
    ],
    gatedOrUnresolvedCapabilities: [
      'Đồng Hạn (童限 1..6 + 十五命宮 handover) unresolved in primary text',
      'W1 卷六 項濟川 start-age anomaly',
      'T1 §10.2 Lưu Đại Hạn opposite-palace step & Bắc Phái Đại Hạn Cung Can Phi Hóa gated under D-3/D-7',
    ],
    silentSubstitutionAllowed: false,
  },
  {
    specId: 'WPQ-02',
    topic: 'Tiểu Vận / Tiểu Hạn (小限) — Triad Anchors, Direction & Khâm Thiên Exclusion',
    d7Status: 'NOT_ADOPTED (BLOCKED)',
    implementationStatus: 'PRIVATE_GATED',
    boundProfileIds: [MODERN_MINOR_PROFILE, 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET'],
    implementedCapabilities: [
      'Triad-anchor sex-only Tiểu Hạn pointer (iztro-pinned-age1-sex-triad: DầnNgọTuất->Thìn, ThânTíThìn->Tuất, TịDậuSửu->Mùi, HợiMãoMùi->Sửu; male +1 CW, female -1 CCW from age 1)',
      'Explicit LN-2 rejection (blocks T1 §10.3 conflation of lưu niên tiểu hạn with Thái Tuế)',
      'Explicit Khâm Thiên Môn exclusion (不看小限 -> EXCLUDED_BY_SCHOOL_DOCTRINE)',
    ],
    gatedOrUnresolvedCapabilities: [
      'Runtime D-7 Tiểu Hạn adoption remains NOT_ADOPTED / BLOCKED',
      'Phi Tinh Tam Hợp Lai secondary Tiểu Hạn trigger remains gated research-only',
    ],
    silentSubstitutionAllowed: false,
  },
  {
    specId: 'WPQ-03',
    topic: 'Lưu Niên (流年) & Thái Tuế (太歲) — Fixed Branch Pointer vs 12-Palace Rotation',
    d7Status: 'LN-1 NOT_ADOPTED (P7-T01 SCOPE_APPROVED_CONTRACT_PENDING); LN-3/LN-4 BLOCKED',
    implementationStatus: 'PRIVATE_GATED',
    boundProfileIds: [LUU_THAI_TUE_PROFILE, TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE],
    implementedCapabilities: [
      'LN-1 non-rotating physical year-branch pointer on natal grid (quanshu-ming-qing-year-branch-palace-v1) with zero cross-year state reuse',
      'P7-T01 Thái Tuế at Mệnh emphasis flag (EMPHASIS_ONLY, SCOPE_APPROVED_CONTRACT_PENDING)',
      'Strict Asia/Ho_Chi_Minh + lunar_new_year (Tết) enforcement and bare civil-year refusal',
    ],
    gatedOrUnresolvedCapabilities: [
      'MDC-D7/1#D7-LN1 runtime adoption remains NOT_ADOPTED',
      'Trung Châu & Bắc Phái 12-palace Lưu Mệnh rotation + Lưu Tứ Hóa (LN-3/LN-4) remain BLOCKED in runtime',
      'Classical 歲限 term (U-16) remains undefined',
    ],
    silentSubstitutionAllowed: false,
  },
  {
    specId: 'WPQ-04',
    topic: 'Đẩu Quân (斗君) — Three-Profile Split',
    d7Status: 'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL UNRESOLVED',
    implementationStatus: 'PRIVATE_GATED',
    boundProfileIds: [
      'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
      'quanshuAnnualThaiTue',
      't1NatalThaiTue',
      't1TieuHanAnchor',
      'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET',
    ],
    implementedCapabilities: [
      'D7_DAU_QUAN_BOUNDARY_LOCK isolating natal Đẩu Quân (birth-year Thái Tuế anchor) from Toàn Thư annual transit Đẩu Quân (viewing-year Thái Tuế anchor, coinciding 1/12 years, diverging 11/12 years)',
      'Side-by-side 3-anchor computation (quanshuAnnualThaiTue, t1NatalThaiTue, t1TieuHanAnchor) + Khâm Thiên 18-star exclusion',
      '11 non-Mệnh Đẩu Quân clauses kept fail-closed UNRESOLVED even if D7-LN1 were adopted (adoptedByD7Ln1: false)',
    ],
    gatedOrUnresolvedCapabilities: [
      'Owner domain ruling on natal vs annual Đẩu Quân and Lưu Nguyệt Hạn (tai_bach, quan_loc)',
    ],
    silentSubstitutionAllowed: false,
  },
  {
    specId: 'WPQ-05',
    topic: 'Lưu Lộc / Lưu Kình / Lưu Đà & Annual Spirits (流年諸星)',
    d7Status: 'BLOCKED / PROPOSED_ONLY (ANNUAL_THIEN_MA_T1)',
    implementationStatus: 'PARTIAL_PRIVATE_GATED',
    boundProfileIds: ['tan-bien-annual-ma-working-edition-v1', 'P7-C-T1-ANNUAL', 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET'],
    implementedCapabilities: [
      'Private T1 9-star annual overlay (luuThaiTue, luuTangMon, luuBachHo, luuThienKhoc, luuThienHu, luuLocTon, luuKinhDuong, luuDaLa, luuThienMa) + Thiên Đức / Nguyệt Đức',
      'luuXuongKhuc explicitly held null (UNRESOLVED_EXCLUDED_NO_T1_FORMULA)',
      'Khâm Thiên 18-star core explicitly excludes minor Lưu Diệu stars',
    ],
    gatedOrUnresolvedCapabilities: [
      'Toàn Thư 10-stem Lưu Lộc/Dương/Đà table absent (example-only U-08 in 己丑 / 庚)',
      'Trung Châu 3-layer Lưu Xương/Khúc/Khôi/Việt & Toàn Thư 飛天三殺 not promoted to runtime',
    ],
    silentSubstitutionAllowed: false,
  },
  {
    specId: 'WPQ-06',
    topic: 'Nam/Bắc Đẩu 5-Year Split (論行限分南北斗)',
    d7Status: 'BLOCKED (STAR_MEMBERSHIP_AND_DUAL_STARS_UNRESOLVED)',
    implementationStatus: 'PARTIAL_PRIVATE_GATED',
    boundProfileIds: [CLASSICAL_MAJOR_PROFILE, MODERN_MAJOR_PROFILE, 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET'],
    implementedCapabilities: [
      'Attested 5-year sub-period division ([startAge, startAge+4] Bắc Đẩu first half vs [startAge+5, startAge+9] Nam Đẩu latter half) and Yin/Yang affinity (陽男陰女 南斗為福, 陰男陽女 北斗為福)',
      'Attested pure Bắc Đẩu (7 stars) vs pure Nam Đẩu (6 stars) classification in visited Đại Hạn palace',
      'Explicit Khâm Thiên exclusion (DISCARDED_USES_PHI_HOA_TRIGGERS) and refusal of T1 §3.3 child-sex reversal & T1 §3.1 Tuần/Triệt Bắc Đẩu rule',
    ],
    gatedOrUnresolvedCapabilities: [
      'Dual/central star membership split rule unresolved (tu_vi, thai_duong, thai_am, van_xuong, ta_phu, huu_bat -> STAR_MEMBERSHIP_AND_DUAL_STARS_UNRESOLVED)',
      'Runtime 5-year binary cutoff remains BLOCKED under D-7',
    ],
    silentSubstitutionAllowed: false,
  },
  {
    specId: 'WPQ-07',
    topic: 'Natal vs Temporal Stars & Period Transformations (Thể/Dụng vs 逢之)',
    d7Status: 'BLOCKED under MDC-D3/1#L-10 & MDC-D7/1#D7-LN1',
    implementationStatus: 'PRIVATE_GATED',
    boundProfileIds: [
      'MDC-D3/1#L-10',
      'MDC-D7/1#D7-LN1',
      TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
      'b3.private.phi-tinh-multi-plate-interactions/1',
    ],
    implementedCapabilities: [
      'Strict D-3 non-natal refusal (TU_HOA_DECADAL_OUT_OF_SCOPE) across all non-natal layers (DECADE, DAI_HAN, DAI_VAN, LUU_NIEN, ANNUAL, TIEU_HAN, TIEU_VAN, LUU_NGUYET, LUU_NHAT, LUU_THAI_TUE, PHI_HOA)',
      'Preserves 4-school doctrine split: Toàn Thư & VN Tam Hợp have ZERO Đại/Lưu Tứ Hóa (TC-45), whereas Trung Châu 3-plate and Bắc Phái Thể/Dụng multi-plate are isolated in private WITHHELD engines',
    ],
    gatedOrUnresolvedCapabilities: [
      'Non-natal D-3 and D-7 temporal transformation activation remain strictly BLOCKED_UNADOPTED',
    ],
    silentSubstitutionAllowed: false,
  },
  {
    specId: 'WPQ-08',
    topic: 'Leap-Month, Year-Boundary (Tết vs Lập Xuân) & Nominal Age Conventions',
    d7Status: 'CONVENTION_GATED (CALENDAR_V4_CERTAINTY_REQUIRED)',
    implementationStatus: 'IMPLEMENTED_PRIVATE_INERT',
    boundProfileIds: ['b3-vietnamese-utc7/v1', CLASSICAL_MAJOR_PROFILE, LUU_THAI_TUE_PROFILE],
    implementedCapabilities: [
      'Classical leap-month day 1..14 block (year 1995 month 10 day 3 leap day 10 -> BLOCKED / LEAP_MONTH_NATAL_CONVENTION_CONFLICT) vs B3 day-15 split',
      'Tết (lunar_new_year, Asia/Ho_Chi_Minh) boundary enforcement, Lập Xuân refusal, and bare civil-year refusal',
      'Calendar V4 ambiguous window fail-closed UNRESOLVED on all 4 year-uncertain tuples (2117_02_01, 2175_01_22, 2179_02_06, 2199_01_26 -> LUNAR_YEAR_BOUNDARY_UNCERTAIN) and month-uncertain tuples (1967_07_07 -> CALENDAR_CERTAINTY_NOT_COMPUTED)',
      'Late-Tí (23:00-23:59) NATAL_YEAR_TY_ROLLOVER_CONVENTION tracking, missing/invalid birth-hour fail-closed rejection, nominal age (tuổi mụ), and POSITIONS_ARE_NOT_LIFE_EVENTS enforcement',
    ],
    gatedOrUnresolvedCapabilities: [
      'Lập Xuân (E-4b) and birthday-split ageDivide remain unadopted',
    ],
    silentSubstitutionAllowed: false,
  },
]);

// ============================================================================
// 2. Attested Nam/Bắc Đẩu Star Classification & 1-6 vs 1-9 Palace Relations
// ============================================================================

export const NAM_BAC_DAU_STAR_CLASSIFICATION = deepFreeze({
  attestedBacDau7: ['tham_lang', 'cu_mon', 'loc_ton', 'van_khuc', 'liem_trinh', 'vu_khuc', 'pha_quan'],
  attestedNamDau6: ['thien_phu', 'thien_co', 'thien_tuong', 'thien_luong', 'that_sat', 'thien_dong'],
  unresolvedDualOrTrungThien6: ['tu_vi', 'thai_duong', 'thai_am', 'van_xuong', 'ta_phu', 'huu_bat'],
  blockedT1OnlyMarkers2: ['tuan', 'triet'],
});

const ATTESTED_BAC_DAU_SET = new Set(NAM_BAC_DAU_STAR_CLASSIFICATION.attestedBacDau7);
const ATTESTED_NAM_DAU_SET = new Set(NAM_BAC_DAU_STAR_CLASSIFICATION.attestedNamDau6);
const UNRESOLVED_DUAL_SET = new Set(NAM_BAC_DAU_STAR_CLASSIFICATION.unresolvedDualOrTrungThien6);

const CATALOG_BY_ID = new Map(listFunctionPalaces().map((entry) => [entry.palaceId, entry]));
const NOI_CUC_SET = new Set(NOI_CUC_FUNCTIONS);
const TU_CHINH_VI_SET = new Set(TU_CHINH_VI_FUNCTIONS);

// Reconciles #989 bacPhaiVsKhamThienDistinctions.nhatLucCongTong16VsKhiSoVi19 across all 12 functional palaces:
// In B3 PALACE_FUNCTION_ORDER = [menh(0), huynh_de(1), phu_the(2), tu_tuc(3), tai_bach(4), tat_ach(5),
// thien_di(6), no_boc(7), quan_loc(8), dien_trach(9), phuc_duc(10), phu_mau(11)] (clockwise index),
// moving 1 step CCW (standard Mệnh->Phụ->Phúc->Điền->Quan->Nô->Di->Tật->Tài->Tử->Phu->Huynh order)
// is (cwIndex - 1 + 12) % 12:
// - 6th CCW palace (Nhất Lục Cộng Tông 1-6): (cwIndex - 5 + 12) % 12 = (cwIndex + 7) % 12 (menh -> tat_ach)
// - 9th CCW palace (Khí Số Vị / Quan Lộc ऑफ X, 1-9): (cwIndex - 8 + 12) % 12 = (cwIndex + 4) % 12 (menh -> quan_loc? Wait: cwIndex=0: (0 - 8 + 12)%12 = 4 = tai_bach! Let's check #989 exact order!)
// Wait: in #989, menh -> quan_loc (cwIndex 8 = (cwIndex + 8) % 12, which is 5th CCW / 9th CW, i.e., Quan Lộc of palace X!).
// Let's verify against all 12 rows of #989 lines 7263-7384:
// menh(0)+8=8(quan_loc); phu_mau(11)+8=7(no_boc); phuc_duc(10)+8=6(thien_di); dien_trach(9)+8=5(tat_ach);
// quan_loc(8)+8=4(tai_bach); no_boc(7)+8=3(tu_tuc); thien_di(6)+8=2(phu_the); tat_ach(5)+8=1(huynh_de);
// tai_bach(4)+8=0(menh); tu_tuc(3)+8=11(phu_mau); phu_the(2)+8=10(phuc_duc); huynh_de(1)+8=9(dien_trach)!
// Exact 12/12 formula: PALACE_FUNCTION_ORDER[(cwIndex + 8) % 12] (9th palace in CCW Mệnh->Phụ->Phúc->Điền->Quan sequence: Mệnh(1)->Phụ(2)->Phúc(3)->Điền(4)->Quan(5)... wait: Mệnh(1)->Huynh(2)->Phu(3)->Tử(4)->Tài(5)->Tật(6)->Di(7)->Nô(8)->Quan(9) CW = +8)!
const CCW_TRADITIONAL_RING_ORDER = Object.freeze([
  'menh',
  'phu_mau',
  'phuc_duc',
  'dien_trach',
  'quan_loc',
  'no_boc',
  'thien_di',
  'tat_ach',
  'tai_bach',
  'tu_tuc',
  'phu_the',
  'huynh_de',
]);

export const NHAT_LUC_VS_KHI_SO_VI_12 = deepFreeze(
  CCW_TRADITIONAL_RING_ORDER.map((functionId, ccwIdx) => {
    const rel = NHAT_LUC_CONG_TONG_RELATIONS[functionId];
    const khiSoViQuanLocPartner = CCW_TRADITIONAL_RING_ORDER[(ccwIdx + 4) % 12];
    return {
      functionId,
      canonicalName: CATALOG_BY_ID.get(functionId).canonicalName,
      cucPolarity: NOI_CUC_SET.has(functionId) ? 'NOI_CUC' : 'NGOAI_CUC',
      isTuChinhVi: TU_CHINH_VI_SET.has(functionId),
      ccwOrdinal: rel.ccwOrdinal,
      nhatLucPartnerCcw6th: rel.counterClockwise6thFunctionId,
      nhatLucPartnerCcwOrdinal: rel.counterClockwise6thCcwOrdinal,
      khiSoViQuanLocPartner,
    };
  }),
);

export const D3_OWNER_DECISION_OPTIONS_4 = deepFreeze([
  {
    optionId: 'D3-A',
    recommendationStatus: 'RECOMMENDED_CURRENT_BASELINE',
    profilesJsonMutationRequired: false,
    determinateCells: 36,
    failClosedDisputedCells: ['Canh:hoa_khoa', 'Canh:hoa_ky', 'Tân:hoa_quyen', 'Nhâm:hoa_khoa'],
    activeInRuntime: true,
  },
  {
    optionId: 'D3-B',
    recommendationStatus: 'FUTURE_MULTI_PROFILE_OPTION',
    profilesJsonMutationRequired: true,
    prerequisites: ['HW-01', 'HW-09', 'TSV-02', 'BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED', 'OWNER_ADOPTION_RECORD'],
    activeInRuntime: false,
  },
  {
    optionId: 'D3-C',
    recommendationStatus: 'NARROW_CANH_UNBLOCK_OPTION',
    profilesJsonMutationRequired: true,
    prerequisites: ['HW-01', 'HWF-13', 'HW31-B-03'],
    activeInRuntime: false,
  },
  {
    optionId: 'D3-EXT-01',
    recommendationStatus: 'MANDATORY_ISOLATION_LOCK',
    profilesJsonMutationRequired: false,
    isolatedMechanisms: ['CUNG_CAN_PHI_HOA', 'TU_HOA_LY_TAM_HUONG_TAM', 'DAI_VAN_TU_HOA', 'LUU_NIEN_TU_HOA'],
    activeInRuntime: true,
  },
]);

// Unattested folk / online swaps explicitly audited in #989 (must never be accepted as valid profile rows without failing Folk Audit)
export const UNATTESTED_FOLK_TU_HOA_SWAPS = deepFreeze([
  { stemName: 'Giáp', slot: 'hoa_khoa', unattestedStarId: 'van_khuc', note: 'SHB_ARR_JLPQY unverified footnote' },
  { stemName: 'Mậu', slot: 'hoa_khoa', unattestedStarId: 'thien_co', note: 'Folk swap; Thiên Cơ is Mậu Hóa Kỵ' },
  { stemName: 'Mậu', slot: 'hoa_ky', unattestedStarId: 'thai_duong', note: 'Folk swap; Mậu Hóa Kỵ is unanimously Thiên Cơ' },
  { stemName: 'Canh', slot: 'hoa_khoa', unattestedStarId: 'vu_khuc', note: 'Folk swap; Vũ Khúc is Canh Hóa Quyền' },
  { stemName: 'Canh', slot: 'hoa_quyen', unattestedStarId: 'thai_am', note: 'Folk swap; Canh Hóa Quyền is unanimously Vũ Khúc' },
  { stemName: 'Tân', slot: 'hoa_khoa', unattestedStarId: 'van_xuong', note: 'Online Xương/Khúc swap; Tân Khoa is 10/10 Văn Khúc' },
  { stemName: 'Tân', slot: 'hoa_ky', unattestedStarId: 'van_khuc', note: 'Online Xương/Khúc swap; Tân Kỵ is 10/10 Văn Xương' },
  { stemName: 'Nhâm', slot: 'hoa_khoa', unattestedStarId: 'vu_khuc', note: 'Folk confusion; Vũ Khúc is Nhâm Hóa Kỵ' },
  { stemName: 'Quý', slot: 'hoa_khoa', unattestedStarId: 'tham_lang', note: 'Folk confusion; Tham Lang is Quý Hóa Kỵ' },
]);

// ============================================================================
// 3. Defensive Input & Spoofing Guards
// ============================================================================

const FORBIDDEN_POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const SPOOF_KEYS = new Set([
  'activateTemporal',
  'adopted',
  'approved',
  'authenticated',
  'bypassGovernance',
  'd3Adopted',
  'd3NonNatalAuthorized',
  'd3TuHoaActive',
  'd7Adopted',
  'd7TemporalAdopted',
  'definiteFutureEventPredictionsAllowed',
  'editorialRelease',
  'expertVerified',
  'interpretationAllowed',
  'netting',
  'proseAllowed',
  'publicExposure',
  'publication',
  'released',
  'rights',
  'runtimeActivated',
  'silentSubstitutionAllowed',
  'sourceAuthentication',
  'temporalActivation',
  'winner',
  'winnerProfileId',
]);

const SMALL_LIMITS = Object.freeze({
  nodes: 256,
  depth: 8,
  keys: 64,
  string: 512,
  allowUndefined: true,
  truncate: false,
});

const CHART_LIMITS = Object.freeze({
  nodes: 32768,
  depth: 24,
  keys: 2048,
  string: 16384,
  allowUndefined: true,
  truncate: false,
});

function scanSafe(rawValue, maxDepth = 12) {
  const spoofFound = [];
  const seen = new WeakSet();
  let unsafeReason = null;

  const walk = (node, depth) => {
    if (unsafeReason !== null) return;
    if (depth > maxDepth) {
      unsafeReason = 'INPUT_DEPTH_EXCEEDED';
      return;
    }
    if (node === null || typeof node !== 'object') return;
    if (types.isProxy(node)) {
      unsafeReason = 'UNSAFE_INPUT_ACCESSOR_OR_PROXY';
      return;
    }
    if (seen.has(node)) {
      unsafeReason = 'CIRCULAR_INPUT_REJECTED';
      return;
    }
    seen.add(node);
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        walk(node[i], depth + 1);
        if (unsafeReason !== null) return;
      }
      return;
    }
    if (!isPlainRecord(node)) {
      unsafeReason = 'NON_PLAIN_OBJECT_REJECTED';
      return;
    }
    for (const key of Reflect.ownKeys(node)) {
      if (typeof key !== 'string' || FORBIDDEN_POISON_KEYS.has(key)) {
        unsafeReason = 'FORBIDDEN_KEY_REJECTED';
        return;
      }
      const desc = Object.getOwnPropertyDescriptor(node, key);
      if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
        unsafeReason = 'UNSAFE_INPUT_ACCESSOR_OR_PROXY';
        return;
      }
      if (SPOOF_KEYS.has(key) && desc.value !== undefined) {
        spoofFound.push(key);
      }
      walk(desc.value, depth + 1);
      if (unsafeReason !== null) return;
    }
  };

  walk(rawValue, 0);
  if (unsafeReason !== null) {
    return { ok: false, reasonCode: unsafeReason, spoofedKeys: [] };
  }
  if (spoofFound.length > 0) {
    return { ok: false, reasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN', spoofedKeys: [...new Set(spoofFound)].sort() };
  }
  return { ok: true, spoofedKeys: [] };
}

function wpqClosedFailure(operation, status, reasonCode, extra = {}) {
  return deepFreeze({
    ...TEMPORAL_WPQ_GOVERNANCE_LOCKS,
    ok: false,
    operation,
    status,
    reasonCode,
    ...extra,
  });
}

function resolveBirthAndChart(rawChartOrBirthInput, ctxHandle = undefined) {
  const scan = scanSafe(rawChartOrBirthInput, 12);
  if (!scan.ok) {
    return { ok: false, status: 'BLOCKED', reasonCode: scan.reasonCode, spoofedKeys: scan.spoofedKeys };
  }
  const snap = snapshotData(rawChartOrBirthInput, CHART_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT', spoofedKeys: [] };
  }
  const val = snap.value;

  const isBirthTuple =
    Object.hasOwn(val, 'day') &&
    Object.hasOwn(val, 'month') &&
    Object.hasOwn(val, 'year') &&
    Object.hasOwn(val, 'hour') &&
    Object.hasOwn(val, 'gender') &&
    !Object.hasOwn(val, 'palaces');

  if (isBirthTuple) {
    if (
      Object.keys(val).length !== 5 ||
      ![val.day, val.month, val.year, val.hour, val.gender].every(Number.isSafeInteger) ||
      ![1, -1].includes(val.gender) ||
      val.hour < 0 ||
      val.hour > 23
    ) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT', spoofedKeys: [] };
    }
    if (isB3LunarYearUncertain({ day: val.day, month: val.month, year: val.year })) {
      return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', spoofedKeys: [] };
    }
    const conv = convertB3({ day: val.day, month: val.month, year: val.year });
    if (!conv.ok) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT', spoofedKeys: [] };
    }
    if (conv.calendar?.certainty !== 'COMPUTED') {
      return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED', spoofedKeys: [] };
    }
    const cached = getContextNatalRecord(val, ctxHandle);
    if (cached) {
      return { ok: true, birthInput: cached.input, chart: cached.chart, digest: cached.digest };
    }
    const chart = castLocalChart(val)?.normalizedChart;
    if (!chart?.ok) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT', spoofedKeys: [] };
    }
    return { ok: true, birthInput: val, chart, digest: chartDigest(chart) };
  }

  if (val.ok !== true || !Array.isArray(val.palaces) || val.palaces.length !== 12 || !isPlainRecord(val.input)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT', spoofedKeys: [] };
  }
  const { day, month, year, hour, gender } = val.input;
  if (
    ![day, month, year, hour, gender].every(Number.isSafeInteger) ||
    ![1, -1].includes(gender) ||
    hour < 0 ||
    hour > 23
  ) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT', spoofedKeys: [] };
  }
  if (
    val.lunarYearUncertain === true ||
    val.calendarBoundaryUncertain === true ||
    isB3LunarYearUncertain({ day, month, year })
  ) {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', spoofedKeys: [] };
  }
  const conv = convertB3({ day, month, year });
  if (!conv.ok || conv.calendar?.certainty !== 'COMPUTED') {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED', spoofedKeys: [] };
  }
  const birthInput = { day, month, year, hour, gender };
  const valDigest = chartDigest(val);
  const cached = getContextNatalRecord(birthInput, ctxHandle);
  if (cached) {
    if (cached.digest !== valDigest) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_INPUT_MISMATCH', spoofedKeys: [] };
    }
    return { ok: true, birthInput: cached.input, chart: cached.chart, digest: cached.digest };
  }
  const recast = castLocalChart(birthInput)?.normalizedChart;
  const recastDigest = recast?.ok ? chartDigest(recast) : null;
  if (!recastDigest || recastDigest !== valDigest) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_INPUT_MISMATCH', spoofedKeys: [] };
  }
  return { ok: true, birthInput, chart: recast, digest: recastDigest };
}

/**
 * Audits candidate stem/slot carrier assignments against the 10x10 pinned/comparative matrix,
 * explicitly flagging unattested folk swaps (#989 D02 folkAndExternalVariantAudit).
 */
export function auditUnattestedFolkTuHoaVariants(rawRows, rawOptions = {}) {
  const optScan = scanSafe(rawOptions, 4);
  if (!optScan.ok) {
    return wpqClosedFailure('FOLK_TU_HOA_VARIANT_AUDIT', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const optSnap = snapshotData(rawOptions === undefined ? {} : rawOptions, SMALL_LIMITS);
  if (!optSnap.ok || !isPlainRecord(optSnap.value) || Object.keys(optSnap.value).length > 0) {
    return wpqClosedFailure('FOLK_TU_HOA_VARIANT_AUDIT', 'BLOCKED', 'INVALID_OPTIONS');
  }
  const rowScan = scanSafe(rawRows, 6);
  if (!rowScan.ok) {
    return wpqClosedFailure('FOLK_TU_HOA_VARIANT_AUDIT', 'BLOCKED', rowScan.reasonCode, {
      ...(rowScan.spoofedKeys.length ? { spoofedKeys: rowScan.spoofedKeys } : {}),
    });
  }
  const snap = snapshotData(rawRows, SMALL_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return wpqClosedFailure('FOLK_TU_HOA_VARIANT_AUDIT', 'BLOCKED', 'INVALID_STEM_ROWS');
  }

  const unattestedHits = [];
  for (const [stemName, row] of Object.entries(snap.value)) {
    if (!TU_HOA_STEMS.includes(stemName) || !Array.isArray(row) || row.length !== 4) {
      return wpqClosedFailure('FOLK_TU_HOA_VARIANT_AUDIT', 'BLOCKED', 'INVALID_STEM_ROWS');
    }
    for (let slotIdx = 0; slotIdx < 4; slotIdx += 1) {
      const slot = TU_HOA_SLOTS[slotIdx];
      const carrier = row[slotIdx];
      if (carrier === 'UNRESOLVED_OR_GATED') continue;
      const attestedCarriers = new Set(
        ALL_CROSS_SCHOOL_PROFILE_IDS.map((pid) => EXTENDED_TU_HOA_PROFILES[pid].rows[stemName][slotIdx]).filter(
          (c) => c !== 'UNRESOLVED_OR_GATED',
        ),
      );
      if (!attestedCarriers.has(carrier)) {
        const knownFolk = UNATTESTED_FOLK_TU_HOA_SWAPS.find(
          (f) => f.stemName === stemName && f.slot === slot && f.unattestedStarId === carrier,
        );
        unattestedHits.push({
          cellKey: `${stemName}:${slot}`,
          stemName,
          slot,
          candidateCarrier: carrier,
          attestedCarriersAcross10Profiles: [...attestedCarriers].sort(),
          classification: 'UNATTESTED_IN_PINNED_WITNESSES',
          note: knownFolk?.note ?? 'Carrier absent from all 10 pinned and extended comparative profiles',
        });
      }
    }
  }

  return deepFreeze({
    ...TEMPORAL_WPQ_GOVERNANCE_LOCKS,
    ok: unattestedHits.length === 0,
    operation: 'FOLK_TU_HOA_VARIANT_AUDIT',
    status: unattestedHits.length === 0 ? 'ALL_CELLS_ATTESTED_IN_10_PROFILES' : 'REJECTED_UNATTESTED_FOLK_VARIANT',
    reasonCode: unattestedHits.length === 0 ? null : 'UNATTESTED_IN_PINNED_WITNESSES',
    unattestedCount: unattestedHits.length,
    unattestedHits,
  });
}

/**
 * Inspects the static WPQ-01..08 contract mapping table, 1-6 vs 1-9 palace partners, and D-3 Owner options.
 */
export function inspectWpqTemporalContractMapping(rawOptions = {}) {
  const optScan = scanSafe(rawOptions, 4);
  if (!optScan.ok) {
    return wpqClosedFailure('INSPECT_WPQ_CONTRACT_MAPPING', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const snap = snapshotData(rawOptions === undefined ? {} : rawOptions, SMALL_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value) || Object.keys(snap.value).length > 0) {
    return wpqClosedFailure('INSPECT_WPQ_CONTRACT_MAPPING', 'BLOCKED', 'INVALID_OPTIONS');
  }

  const statusCounts = {};
  for (const item of WPQ_PREDICATE_CONTRACT_REGISTRY) {
    statusCounts[item.implementationStatus] = (statusCounts[item.implementationStatus] ?? 0) + 1;
  }

  return deepFreeze({
    ...TEMPORAL_WPQ_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'INSPECT_WPQ_CONTRACT_MAPPING',
    status: 'MAPPED_INERT_WITHHELD',
    reasonCode: null,
    totalPredicates: WPQ_PREDICATE_CONTRACT_REGISTRY.length,
    statusCounts,
    explicitSchoolProfileBindings: [
      CLASSICAL_MAJOR_PROFILE,
      MODERN_MAJOR_PROFILE,
      MODERN_MAJOR_STEM_PROFILE,
      MODERN_MAJOR_MUTAGEN_PROFILE,
      MODERN_MINOR_PROFILE,
      LUU_THAI_TUE_PROFILE,
      'tan-bien-annual-ma-working-edition-v1',
      TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
    ],
    predicates8: WPQ_PREDICATE_CONTRACT_REGISTRY,
    nhatLucCongTong16VsKhiSoVi19: NHAT_LUC_VS_KHI_SO_VI_12,
    d3OwnerDecisionOptions4: D3_OWNER_DECISION_OPTIONS_4,
    calendarV4AmbiguousYearDates: b3LunarYearUncertainDates().map((iso) => {
      const [year, month, day] = iso.split('-').map(Number);
      return { year, month, day };
    }),
  });
}

/**
 * WPQ-06: Evaluates classical 5-year Nam/Bắc Đẩu division inside a Đại Hạn period where attested,
 * while strictly keeping dual-membership stars (紫微/太陽/太陰/文昌/輔弼) and overall D-7 status UNRESOLVED / BLOCKED.
 */
export function evaluateClassicalFiveYearNamBacDauSplit(
  rawChartOrBirthInput,
  rawOptions = {},
  ctxHandle = undefined,
) {
  const optScan = scanSafe(rawOptions, 4);
  if (!optScan.ok) {
    return wpqClosedFailure('WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const snap = snapshotData(rawOptions === undefined ? {} : rawOptions, SMALL_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return wpqClosedFailure('WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT', 'BLOCKED', 'INVALID_OPTIONS');
  }
  const allowed = new Set(['nominalAge', 'majorProfile', 'schoolTradition']);
  for (const k of Object.keys(snap.value)) {
    if (!allowed.has(k)) {
      return wpqClosedFailure('WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT', 'BLOCKED', 'UNKNOWN_OPTION_KEY');
    }
  }

  const nominalAge = snap.value.nominalAge;
  if (!Number.isSafeInteger(nominalAge) || nominalAge < 1 || nominalAge > 120) {
    return wpqClosedFailure('WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT', 'BLOCKED', 'INVALID_NOMINAL_AGE');
  }

  const majorProfile = snap.value.majorProfile ?? CLASSICAL_MAJOR_PROFILE;
  if (majorProfile !== CLASSICAL_MAJOR_PROFILE && majorProfile !== MODERN_MAJOR_PROFILE) {
    return wpqClosedFailure('WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT', 'BLOCKED', 'UNSUPPORTED_MAJOR_PROFILE_NO_SILENT_SUBSTITUTION');
  }

  const schoolTradition = snap.value.schoolTradition ?? 'TOAN_THU';
  if (!['TOAN_THU', 'VIET_NAM_TAM_HOP', 'TRUNG_CHAU', 'KHAM_THIEN_MON'].includes(schoolTradition)) {
    return wpqClosedFailure('WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT', 'BLOCKED', 'INVALID_SCHOOL_TRADITION');
  }

  const birthRes = resolveBirthAndChart(rawChartOrBirthInput, ctxHandle);
  if (!birthRes.ok) {
    return wpqClosedFailure('WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT', birthRes.status, birthRes.reasonCode, {
      ...(birthRes.spoofedKeys.length ? { spoofedKeys: birthRes.spoofedKeys } : {}),
    });
  }
  const { birthInput, chart, digest } = birthRes;

  if (schoolTradition === 'KHAM_THIEN_MON') {
    return deepFreeze({
      ...TEMPORAL_WPQ_GOVERNANCE_LOCKS,
      ok: true,
      operation: 'WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT',
      specId: 'WPQ-06',
      status: 'EXCLUDED_BY_SCHOOL_DOCTRINE',
      reasonCode: 'KHAM_THIEN_DISCARDS_5_YEAR_NAM_BAC_DAU_SPLIT',
      d7GateStatus: 'BLOCKED',
      chartDigest: digest,
      schoolTradition,
      majorProfile: null,
      nominalAge,
      fiveYearWindow: null,
    });
  }

  const daiVanRes = evaluateDaiVanAndTrangSinhProfileWithContext(birthInput, { nominalAge }, ctxHandle);
  if (!daiVanRes.ok) {
    return wpqClosedFailure('WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT', daiVanRes.status, daiVanRes.reasonCode);
  }
  const cmp = daiVanRes.requestedAgeComparison;

  let periodBranchId = null;
  let periodIndex = null;
  if (majorProfile === CLASSICAL_MAJOR_PROFILE) {
    if (cmp.dv1Status !== 'SUPPORTED_WITH_CONVENTION') {
      const notApplied =
        cmp.dv1Status === 'NOT_APPLIED' ||
        cmp.dv1Reason === 'before_first_period' ||
        cmp.dv1Reason === 'after_last_period';
      return wpqClosedFailure(
        'WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT',
        notApplied ? 'NOT_APPLIED' : 'BLOCKED',
        cmp.dv1Reason ?? 'CLASSICAL_MAJOR_NOT_PLACED',
        { chartDigest: digest, majorProfile, nominalAge },
      );
    }
    periodBranchId = cmp.dv1BranchId;
    periodIndex = Math.floor((nominalAge - chart.cuc.number) / 10);
  } else {
    if (cmp.dv4Status !== 'branch_placed') {
      const notApplied =
        cmp.dv4Status === 'not_applied' ||
        cmp.dv4Reason === 'before_first_period' ||
        cmp.dv4Reason === 'after_last_period';
      return wpqClosedFailure(
        'WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT',
        notApplied ? 'NOT_APPLIED' : 'BLOCKED',
        cmp.dv4Reason ?? 'MODERN_MAJOR_NOT_PLACED',
        { chartDigest: digest, majorProfile, nominalAge },
      );
    }
    periodBranchId = cmp.dv4BranchId;
    periodIndex = Math.floor((nominalAge - chart.cuc.number) / 10);
  }

  const startAge = chart.cuc.number + periodIndex * 10;
  const endAge = startAge + 9;
  const firstFiveYearRange = [startAge, startAge + 4];
  const latterFiveYearRange = [startAge + 5, endAge];
  const inFirstFiveYears = nominalAge <= startAge + 4;
  const activeHalfWindow = inFirstFiveYears ? 'FIRST_5_YEARS_BAC_DAU_WINDOW' : 'LATTER_5_YEARS_NAM_DAU_WINDOW';

  const isYangStem = [0, 2, 4, 6, 8].includes(chart.lunar.canIndex);
  const yangMaleOrYinFemale = (isYangStem && birthInput.gender === 1) || (!isYangStem && birthInput.gender === -1);
  const yinYangAffinity = yangMaleOrYinFemale ? 'NAM_DAU_PHUC' : 'BAC_DAU_PHUC';

  const visitedPalace = chart.palaces.find((p) => p.branchId === periodBranchId);
  const attestedBacDauOccupants = [];
  const attestedNamDauOccupants = [];
  const unresolvedDualOccupants = [];
  const otherAuxOccupants = [];

  for (const star of visitedPalace.stars) {
    if (!star || typeof star.starId !== 'string') continue;
    if (star.category === 'tu_hoa' || star.category === 'marker') continue;
    if (ATTESTED_BAC_DAU_SET.has(star.starId)) {
      attestedBacDauOccupants.push(star.starId);
    } else if (ATTESTED_NAM_DAU_SET.has(star.starId)) {
      attestedNamDauOccupants.push(star.starId);
    } else if (UNRESOLVED_DUAL_SET.has(star.starId)) {
      unresolvedDualOccupants.push(star.starId);
    } else {
      otherAuxOccupants.push(star.starId);
    }
  }

  return deepFreeze({
    ...TEMPORAL_WPQ_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'WPQ_06_NAM_BAC_DAU_5_YEAR_SPLIT',
    specId: 'WPQ-06',
    status: 'PARTIAL_ATTESTED_WINDOW_DUAL_STARS_UNRESOLVED',
    reasonCode: 'STAR_MEMBERSHIP_AND_DUAL_STARS_UNRESOLVED',
    d7GateStatus: 'BLOCKED',
    chartDigest: digest,
    schoolTradition,
    majorProfile,
    nominalAge,
    periodIndex,
    visitedBranchId: periodBranchId,
    visitedBranchName: DIA_CHI[periodBranchId],
    visitedNatalFunctionId: visitedPalace.functionId,
    yinYangAffinity,
    t1ChildSexReversalAllowed: false,
    t1TuanTrietBacDauSplitStatus: 'BLOCKED_SP01_ABSENT_FROM_TOAN_THU',
    fiveYearWindow: {
      decadeRange: [startAge, endAge],
      firstFiveYearRange,
      latterFiveYearRange,
      activeHalfWindow,
    },
    occupantClassification: {
      attestedBacDauOccupants: attestedBacDauOccupants.sort(),
      attestedNamDauOccupants: attestedNamDauOccupants.sort(),
      unresolvedDualOrTrungThienOccupants: unresolvedDualOccupants.sort(),
      otherAuxOccupantsCount: otherAuxOccupants.length,
      hasUnresolvedDualOccupant: unresolvedDualOccupants.length > 0,
    },
  });
}

/**
 * WPQ-04 & WPQ-08: Evaluates Đẩu Quân boundary lock (3-anchor divergence + Khâm Thiên exclusion + 11 gated palaces)
 * and leap-month / Tết / late-Tí / 2117-02-01 calendar certainty contracts.
 */
export function evaluateDauQuanAndLeapBoundaryContract(
  rawChartOrBirthInput,
  rawViewDate,
  rawOptions = {},
  ctxHandle = undefined,
) {
  const optScan = scanSafe(rawOptions, 4);
  if (!optScan.ok) {
    return wpqClosedFailure('WPQ_04_08_DAU_QUAN_AND_CALENDAR_BOUNDARY', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const snap = snapshotData(rawOptions === undefined ? {} : rawOptions, SMALL_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value) || Object.keys(snap.value).length > 0) {
    return wpqClosedFailure('WPQ_04_08_DAU_QUAN_AND_CALENDAR_BOUNDARY', 'BLOCKED', 'INVALID_OPTIONS');
  }

  const birthRes = resolveBirthAndChart(rawChartOrBirthInput, ctxHandle);
  if (!birthRes.ok) {
    return wpqClosedFailure('WPQ_04_08_DAU_QUAN_AND_CALENDAR_BOUNDARY', birthRes.status, birthRes.reasonCode, {
      ...(birthRes.spoofedKeys.length ? { spoofedKeys: birthRes.spoofedKeys } : {}),
    });
  }
  const { birthInput, chart, digest } = birthRes;

  const tieuVanRes = evaluateTieuVanAndLuuTinhOverlayWithContext(birthInput, rawViewDate, undefined, ctxHandle);
  if (!tieuVanRes.ok) {
    return wpqClosedFailure(
      'WPQ_04_08_DAU_QUAN_AND_CALENDAR_BOUNDARY',
      tieuVanRes.status,
      tieuVanRes.reasonCode,
      { chartDigest: digest },
    );
  }
  if (tieuVanRes.status === 'UNRESOLVED') {
    const normReason =
      tieuVanRes.reasonCode === 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        ? 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        : tieuVanRes.reasonCode ?? 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';
    return wpqClosedFailure(
      'WPQ_04_08_DAU_QUAN_AND_CALENDAR_BOUNDARY',
      'UNRESOLVED',
      normReason,
      { chartDigest: digest, view: tieuVanRes.view },
    );
  }

  const ltt = luuThaiTuePosition(chart, {
    view: { date: tieuVanRes.view.date, timezone: 'Asia/Ho_Chi_Minh' },
    conventions: { yearBoundary: 'lunar_new_year' },
  });
  const hourBranch = hourBranchIndex(birthInput.hour);
  const anSaoMonth =
    chart.lunar.isLeapMonth && chart.lunar.lunarDay >= 15
      ? (chart.lunar.lunarMonth % 12) + 1
      : chart.lunar.lunarMonth;
  const dqCanonical = computeNatalVsAnnualDauQuanBoundary({
    birthYearBranch: chart.lunar.chiIndex,
    viewingYearBranch: DIA_CHI.indexOf(tieuVanRes.viewingChiName),
    anSaoMonth,
    birthHour: hourBranch,
  });

  const menhBranchId = chart.palaces.find((p) => p.functionId === 'menh').branchId;
  const classicalAtAge = classicalMajorPeriod({
    menhBranchId,
    cucNumber: chart.cuc.number,
    birthYearStem: chart.lunar.canName,
    gender: birthInput.gender,
    nominalAge: tieuVanRes.nominalAge,
    natalLunar: {
      lunarMonth: chart.lunar.lunarMonth,
      lunarDay: chart.lunar.lunarDay,
      isLeapMonth: Boolean(chart.lunar.isLeapMonth),
    },
  });

  return deepFreeze({
    ...TEMPORAL_WPQ_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'WPQ_04_08_DAU_QUAN_AND_CALENDAR_BOUNDARY',
    specIds: ['WPQ-04', 'WPQ-08'],
    status: 'EVALUATED_INERT_WITHHELD',
    reasonCode: null,
    chartDigest: digest,
    dauQuanContract: {
      boundaryLockId: D7_DAU_QUAN_BOUNDARY_LOCK.boundaryId,
      lockStatus: D7_DAU_QUAN_BOUNDARY_LOCK.status,
      adoptedByD7Ln1: D7_DAU_QUAN_BOUNDARY_LOCK.adoptedByD7Ln1,
      gatedNonMenhPalaceCount: D7_DAU_QUAN_BOUNDARY_LOCK.gatedPalaces.length,
      canonicalBoundaryCheck: dqCanonical,
      threeProfileBranches: tieuVanRes.dauQuanBranchIds,
      khamThien18Status: 'EXCLUDED_FROM_18_STAR_CORE',
    },
    leapAndBoundaryContract: {
      isLeapMonthBirth: Boolean(chart.lunar.isLeapMonth),
      natalLunarDay: chart.lunar.lunarDay,
      natalLunarMonth: chart.lunar.lunarMonth,
      b3AnSaoMonth: anSaoMonth,
      classicalMajorLeapGateStatus: classicalAtAge.status,
      classicalMajorLeapGateReason: classicalAtAge.reason ?? null,
      yearBoundaryConvention: 'lunar_new_year',
      lapXuanAdopted: false,
      lateTiRolloverConventionFlagged: ltt.conventionReasons.includes('NATAL_YEAR_TY_ROLLOVER_CONVENTION'),
      luuThaiTueConventionReasons: ltt.conventionReasons,
      nominalAge: tieuVanRes.nominalAge,
      viewingLunarYear: tieuVanRes.viewingLunarYear,
      viewingCanName: tieuVanRes.viewingCanName,
      viewingChiName: tieuVanRes.viewingChiName,
    },
  });
}

/**
 * Evaluates all 8 WPQ-01..08 temporal predicate contracts for a real chart and viewing date,
 * sharing a single call-scoped #983 TemporalEvalContext (or caller-supplied ctxHandle) with
 * zero cross-year state reuse and zero dated-event claims.
 */
export function evaluateAllWpqTemporalPredicates(
  rawChartOrBirthInput,
  rawViewDate,
  rawOptions = {},
  ctxHandle = undefined,
) {
  const optScan = scanSafe(rawOptions, 4);
  if (!optScan.ok) {
    return wpqClosedFailure('EVALUATE_ALL_WPQ_01_08', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const snap = snapshotData(rawOptions === undefined ? {} : rawOptions, SMALL_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value) || Object.keys(snap.value).length > 0) {
    return wpqClosedFailure('EVALUATE_ALL_WPQ_01_08', 'BLOCKED', 'INVALID_OPTIONS');
  }

  const birthRes = resolveBirthAndChart(rawChartOrBirthInput, ctxHandle);
  if (!birthRes.ok) {
    return wpqClosedFailure('EVALUATE_ALL_WPQ_01_08', birthRes.status, birthRes.reasonCode, {
      ...(birthRes.spoofedKeys.length ? { spoofedKeys: birthRes.spoofedKeys } : {}),
    });
  }
  const { birthInput, chart, digest } = birthRes;

  const evalCtx =
    ctxHandle ??
    createTemporalEvalContext({
      input: birthInput,
      chart,
      digest,
      viewDate: isPlainRecord(rawViewDate) ? rawViewDate : undefined,
    });

  const tieuVanAndLuuTinh = evaluateTieuVanAndLuuTinhOverlayWithContext(birthInput, rawViewDate, undefined, evalCtx);
  if (!tieuVanAndLuuTinh.ok) {
    return wpqClosedFailure('EVALUATE_ALL_WPQ_01_08', tieuVanAndLuuTinh.status, tieuVanAndLuuTinh.reasonCode, {
      chartDigest: digest,
    });
  }
  if (tieuVanAndLuuTinh.status === 'UNRESOLVED') {
    const normReason =
      tieuVanAndLuuTinh.reasonCode === 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        ? 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        : tieuVanAndLuuTinh.reasonCode ?? 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';
    return wpqClosedFailure(
      'EVALUATE_ALL_WPQ_01_08',
      'UNRESOLVED',
      normReason,
      { chartDigest: digest, view: tieuVanAndLuuTinh.view },
    );
  }

  const nominalAge = tieuVanAndLuuTinh.nominalAge;
  const daiVan = evaluateDaiVanAndTrangSinhProfileWithContext(birthInput, { nominalAge }, evalCtx);
  if (!daiVan.ok) {
    return wpqClosedFailure('EVALUATE_ALL_WPQ_01_08', daiVan.status, daiVan.reasonCode, { chartDigest: digest });
  }

  const trungChauThreePlate = evaluateTrungChauThreePlateOverlayWithContext(birthInput, rawViewDate, undefined, evalCtx);
  const authorityCheck = validateTemporalPhiTinhAuthorityWithContext(
    { input: birthInput, viewDate: tieuVanAndLuuTinh.view.date },
    evalCtx,
  );
  const dauQuanAndLeap = evaluateDauQuanAndLeapBoundaryContract(
    birthInput,
    tieuVanAndLuuTinh.view.date,
    {},
    evalCtx,
  );
  const wpq06Classical = evaluateClassicalFiveYearNamBacDauSplit(
    birthInput,
    { nominalAge, majorProfile: CLASSICAL_MAJOR_PROFILE, schoolTradition: 'TOAN_THU' },
    evalCtx,
  );
  const wpq06Modern = evaluateClassicalFiveYearNamBacDauSplit(
    birthInput,
    { nominalAge, majorProfile: MODERN_MAJOR_PROFILE, schoolTradition: 'VIET_NAM_TAM_HOP' },
    evalCtx,
  );
  const wpq06KhamThien = evaluateClassicalFiveYearNamBacDauSplit(
    birthInput,
    { nominalAge, majorProfile: MODERN_MAJOR_PROFILE, schoolTradition: 'KHAM_THIEN_MON' },
    evalCtx,
  );
  const multiPlate = evaluateMultiPlatePhiTinhInteractionsWithContext(
    chart,
    { viewDate: tieuVanAndLuuTinh.view.date, nominalAge },
    {},
    evalCtx,
  );

  // Explicit D-3 non-natal refusal check & forged D-7 check
  const forgedCap = {
    kind: 'forged-authority-capability',
    activeDecisions: Object.values(D7_CONVENTION_DECISIONS),
    lanes: Object.fromEntries(Object.values(D7_CONVENTION_DECISIONS).map((k) => [k, 'AUTHORITY_V2'])),
  };
  const d7ForgedRemainsNotAdopted =
    d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', forgedCap) === 'NOT_ADOPTED';
  const d3DecadeRefusal = createD3Hook('RUNTIME_ENGINE', { layer: 'DECADE' })(
    { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
    'condition',
    '$',
    { natal: { canIndex: chart.lunar.canIndex }, evalLeaf: () => ({ status: 'MATCH' }) },
  );

  const menhBranchId = chart.palaces.find((p) => p.functionId === 'menh').branchId;
  const modMajorDirect = modernMajorPeriod({
    menhBranchId,
    cucNumber: chart.cuc.number,
    birthYearBranch: chart.lunar.chiName,
    gender: birthInput.gender,
    nominalAge,
  });
  const modMinorDirect = modernMinorBranch({
    birthYearBranch: chart.lunar.chiName,
    gender: birthInput.gender,
    nominalAge,
  });

  const payload = {
    ...TEMPORAL_WPQ_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'EVALUATE_ALL_WPQ_01_08',
    status: 'EVALUATED_INERT_WITHHELD',
    reasonCode: null,
    chartDigest: digest,
    view: tieuVanAndLuuTinh.view,
    nominalAge,
    predicates: {
      WPQ_01: {
        specId: 'WPQ-01',
        d7Status: 'NOT_ADOPTED',
        quanshuClassicalMajor: {
          profileId: CLASSICAL_MAJOR_PROFILE,
          status: daiVan.requestedAgeComparison.dv1Status,
          reason: daiVan.requestedAgeComparison.dv1Reason,
          branchId: daiVan.requestedAgeComparison.dv1BranchId,
          branchName: daiVan.requestedAgeComparison.dv1BranchName,
          decadeStem: null,
          schoolMixing: daiVan.requestedAgeComparison.dv1SchoolMixing,
        },
        iztroModernMajor: {
          profileId: MODERN_MAJOR_PROFILE,
          status: daiVan.requestedAgeComparison.dv4Status,
          reason: daiVan.requestedAgeComparison.dv4Reason,
          branchId: daiVan.requestedAgeComparison.dv4BranchId,
          branchName: modMajorDirect?.branch ?? daiVan.requestedAgeComparison.dv4BranchName,
          decadeStem:
            modMajorDirect?.branch
              ? modernMajorStem({
                  birthYearStemIndex: chart.lunar.canIndex,
                  selectedBranchId: DIA_CHI.indexOf(modMajorDirect.branch),
                })
              : daiVan.requestedAgeComparison.dv4DecadeStem,
        },
        dongHanChildhoodStatus: 'UNRESOLVED_NOT_APPLIED',
      },
      WPQ_02: {
        specId: 'WPQ-02',
        d7Status: 'NOT_ADOPTED',
        iztroModernMinor: {
          profileId: MODERN_MINOR_PROFILE,
          branchId: tieuVanAndLuuTinh.tv3BranchId,
          branchName: modMinorDirect,
          natalFunctionId: tieuVanAndLuuTinh.tv3NatalFunctionId,
        },
        t1Ln2ConflationStatus: tieuVanAndLuuTinh.luuNienCandidateMatrix.LN_2.status,
        khamThienExclusionStatus: 'EXCLUDED_BY_SCHOOL_DOCTRINE',
      },
      WPQ_03: {
        specId: 'WPQ-03',
        d7Status: 'NOT_ADOPTED',
        quanshuLuuThaiTue: {
          profileId: LUU_THAI_TUE_PROFILE,
          status: tieuVanAndLuuTinh.ln1Status,
          branchId: tieuVanAndLuuTinh.ln1BranchId,
          branchName: tieuVanAndLuuTinh.ln1BranchName,
          natalFunctionId: tieuVanAndLuuTinh.ln1NatalFunctionId,
          p7T01EmphasisFires: tieuVanAndLuuTinh.p7T01EmphasisFires,
          flowYearMenhRotation: 'not_applied',
        },
        ln3Ln4FunctionalRotationStatus: 'BLOCKED',
      },
      WPQ_04: dauQuanAndLeap.dauQuanContract,
      WPQ_05: {
        specId: 'WPQ-05',
        d7Status: 'BLOCKED_OR_PROPOSED_ONLY',
        t1AnnualLuuBranchIds: tieuVanAndLuuTinh.t1AnnualLuuBranchIds,
        luuXuongKhucStatus: tieuVanAndLuuTinh.luuXuongKhucStatus,
        toanThu10StemLuuLocTableStatus: 'UNRESOLVED_EXAMPLE_ONLY_U08',
        khamThien18MinorLuuStarsStatus: 'EXCLUDED_FROM_18_STAR_CORE',
      },
      WPQ_06: {
        specId: 'WPQ-06',
        d7Status: 'BLOCKED',
        classicalQuanshu5Year: wpq06Classical,
        modernMenhStart5Year: wpq06Modern,
        khamThienPosture: wpq06KhamThien.status,
      },
      WPQ_07: {
        specId: 'WPQ-07',
        d7Status: 'BLOCKED',
        toanThuAndVnTamHopPeriodTuHoa: 'ZERO_DAI_HAN_AND_LUU_NIEN_TU_HOA',
        d3DecadeRefusal: {
          status: d3DecadeRefusal.status,
          reasonCode: d3DecadeRefusal.detail?.reasons?.[0] ?? null,
        },
        trungChauThreePlateStatus: trungChauThreePlate.status,
        bacPhaiMultiPlateStatus: multiPlate.ok ? multiPlate.status : multiPlate.reasonCode,
        multiPlateUnresolvedBySchool: multiPlate.ok
          ? Object.fromEntries(
              Object.entries(multiPlate.crossSchoolComparison.bySchool).map(([sid, s]) => [
                sid,
                s.unresolvedOutcomeSummary.totalUnresolvedSlots,
              ]),
            )
          : null,
      },
      WPQ_08: dauQuanAndLeap.leapAndBoundaryContract,
    },
    gateAssertions: {
      d7Adopted: authorityCheck.d7Adopted,
      d3NonNatalAuthorized: authorityCheck.d3NonNatalAuthorized,
      d7ForgedRemainsNotAdopted,
      d7Wave2BoundaryStatus: D7_WAVE2_BOUNDARY_LOCKS.status,
      lifeEventPredictionsEmitted: 0,
    },
  };

  if (datedEventProblems(payload).length > 0 || !auditTemporalThreePlateOutput(payload).ok) {
    return wpqClosedFailure('EVALUATE_ALL_WPQ_01_08', 'BLOCKED', 'OUTPUT_HYGIENE_OR_DATED_EVENT_VIOLATION');
  }

  return deepFreeze(payload);
}

// ============================================================================
// 6. Wave 25 (#997 & #1001) D-7-Gated Temporal Transit Boundary Operator
// ============================================================================

export const WAVE25_TEMPORAL_PREDICATE_BOUNDARIES_997_1001 = deepFreeze({
  schemaVersion: TEMPORAL_WPQ_SCHEMA,
  d7Contract: D7_CONTRACT,
  d7Status: 'INERT_NOT_ADOPTED',
  tenImproperTemporalDraftsFrom997: [
    {
      draftId: 'W23-B04-DRAFT-02',
      cell: 'thien_ma:tat_ach',
      requiredPredicates: ['ANNUAL_THIEN_MA_T1', 'TRANG_SINH_TUYET_TU', 'KHONG_VONG_TRANSIT'],
      operatorSupport: 'PARTIAL_GEOMETRY_AND_STAGE_ONLY_GATED',
      d7Status: 'PROPOSED_OR_BLOCKED_NOT_ADOPTED',
      needsAnti2Clarification: true,
    },
    {
      draftId: 'W23-B04-DRAFT-03',
      cell: 'kiep_sat:tai_bach',
      requiredPredicates: ['LIMIT_TRANSIT_KIEP_SAT'],
      operatorSupport: 'UNIMPLEMENTED_BLOCKED',
      d7Status: 'BLOCKED',
      needsAnti2Clarification: true,
    },
    {
      draftId: 'W23-B04-DRAFT-04',
      cell: 'dia_vong:tai_bach',
      requiredPredicates: ['BIRTH_YEAR_CHEN_BRANCH', 'LIMIT_OR_ANNUAL_XU_TRANSIT'],
      operatorSupport: 'GEOMETRY_BOUNDARY_ONLY_GATED',
      d7Status: 'BLOCKED',
      needsAnti2Clarification: false,
    },
    {
      draftId: 'W23-B04-DRAFT-05',
      cell: 'dia_vong:tat_ach',
      requiredPredicates: ['BIRTH_YEAR_CHEN_BRANCH', 'LIMIT_OR_ANNUAL_XU_TRANSIT'],
      operatorSupport: 'GEOMETRY_BOUNDARY_ONLY_GATED',
      d7Status: 'BLOCKED',
      needsAnti2Clarification: false,
    },
    {
      draftId: 'W23-B04-DRAFT-06',
      cell: 'thien_la:tai_bach',
      requiredPredicates: ['BIRTH_YEAR_CHEN_BRANCH', 'LIMIT_OR_ANNUAL_CHEN_TRANSIT'],
      operatorSupport: 'GEOMETRY_BOUNDARY_ONLY_GATED',
      d7Status: 'BLOCKED',
      needsAnti2Clarification: false,
    },
    {
      draftId: 'W23-B04-DRAFT-07',
      cell: 'thien_la:tat_ach',
      requiredPredicates: ['BIRTH_YEAR_CHEN_BRANCH', 'LIMIT_OR_ANNUAL_CHEN_TRANSIT'],
      operatorSupport: 'GEOMETRY_BOUNDARY_ONLY_GATED',
      d7Status: 'BLOCKED',
      needsAnti2Clarification: false,
    },
    {
      draftId: 'W23-B04-DRAFT-08',
      cell: 'dieu_khach:tat_ach',
      requiredPredicates: ['LIMIT_DIEU_KHACH_TANG_MON', 'LIMIT_CU_MON_HOA_KY', 'ANNUAL_QUAN_PHU'],
      operatorSupport: 'PARTIAL_ANNUAL_POINTER_ONLY_GATED',
      d7Status: 'BLOCKED',
      needsAnti2Clarification: true,
    },
    {
      draftId: 'W23-B04-DRAFT-09',
      cell: 'tang_mon:tat_ach',
      requiredPredicates: ['LIMIT_DIEU_KHACH_TANG_MON', 'LIMIT_CU_MON_HOA_KY', 'ANNUAL_QUAN_PHU'],
      operatorSupport: 'PARTIAL_ANNUAL_POINTER_ONLY_GATED',
      d7Status: 'BLOCKED',
      needsAnti2Clarification: true,
    },
    {
      draftId: 'W23-B04-DRAFT-10',
      cell: 'thai_tue:tat_ach',
      requiredPredicates: ['LUU_THAI_TUE_AT_TAT_ACH', 'ANNUAL_TRUC_PHU', 'T1_10_2_10_3_INTERACTION'],
      operatorSupport: 'PARTIAL_LTT_POINTER_ONLY_GATED',
      d7Status: 'BLOCKED',
      needsAnti2Clarification: true,
    },
    {
      draftId: 'W23-B04-DRAFT-12',
      cell: 'thai_tue:menh',
      requiredPredicates: ['LUU_THAI_TUE_AT_NATAL_MENH_P7_T01'],
      operatorSupport: 'POINTER_AND_P7_T01_SCOPE_ONLY_GATED',
      d7Status: 'NOT_ADOPTED_P7_T01_CONTRACT_PENDING',
      needsAnti2Clarification: false,
    },
  ],
  from1001Boundaries: {
    age30MenhToThanHardCutoffAdopted: false,
    quanshuJointMenhThanReading: 'R-AX01-01/02',
    thanEvenOffsetInvariant: [0, 2, 4, 6, 8, 10],
    nonNatalD3Adopted: false,
    d7Adopted: false,
  },
  unsupportedForAnti2Clarification: [
    'T1 annual Truc Phu (直符) vs Quan Phu (官符) transit formula and T1 s10.2/s10.3 conditional rules (#997 Draft-10)',
    'Limit-transit Kiep Sat (運限逢劫殺) & kiep_sat vs dia_kiep disambiguation scope (#997 Draft-03)',
    'Annual Thien Ma + Khong Vong + Tuyet/Tu Tràng Sinh transit synthesis (#997 Draft-02)',
    'Limit Tang Mon + Dieu Khach + Cu Mon Hoa Ky + Quan Phu Yun-Shen-Ming-Xian operator (#997 Drafts-08/09)',
    'Mệnh-Thân age-30 handover vs Quán Thư joint reading boundary (#1001 D03/D06)',
    'Toàn Thư 10-stem Lưu Lộc table (U08) and Đồng Hạn childhood limit scope (#989 WPQ-01/WPQ-05)',
  ],
});

/**
 * Evaluates source-supported D-7-gated temporal transit boundary predicates required by
 * Anti 2 #997 (10 temporal-as-natal drafts) and #1001 (D03/D05/D06) without activating D-7,
 * inventing missing rules, or emitting personal predictions.
 */
export function evaluateWave25TemporalTransitBoundaries(
  rawChartOrBirthInput,
  rawViewDate,
  rawOptions = {},
  ctxHandle = undefined,
) {
  const optScan = scanSafe(rawOptions, 4);
  if (!optScan.ok) {
    return wpqClosedFailure('WAVE25_TEMPORAL_TRANSIT_BOUNDARIES', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const snap = snapshotData(rawOptions === undefined ? {} : rawOptions, SMALL_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value) || Object.keys(snap.value).length > 0) {
    return wpqClosedFailure('WAVE25_TEMPORAL_TRANSIT_BOUNDARIES', 'BLOCKED', 'INVALID_OPTIONS');
  }

  const birthRes = resolveBirthAndChart(rawChartOrBirthInput, ctxHandle);
  if (!birthRes.ok) {
    return wpqClosedFailure('WAVE25_TEMPORAL_TRANSIT_BOUNDARIES', birthRes.status, birthRes.reasonCode, {
      ...(birthRes.spoofedKeys.length ? { spoofedKeys: birthRes.spoofedKeys } : {}),
    });
  }
  const { birthInput, chart, digest } = birthRes;
  const evalCtx =
    ctxHandle ??
    createTemporalEvalContext({
      input: birthInput,
      chart,
      digest,
      viewDate: isPlainRecord(rawViewDate) ? rawViewDate : undefined,
    });

  const tieuVan = evaluateTieuVanAndLuuTinhOverlayWithContext(birthInput, rawViewDate, undefined, evalCtx);
  if (!tieuVan.ok) {
    return wpqClosedFailure('WAVE25_TEMPORAL_TRANSIT_BOUNDARIES', tieuVan.status, tieuVan.reasonCode, {
      chartDigest: digest,
    });
  }
  if (tieuVan.status === 'UNRESOLVED') {
    const normReason =
      tieuVan.reasonCode === 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        ? 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        : tieuVan.reasonCode ?? 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';
    return wpqClosedFailure('WAVE25_TEMPORAL_TRANSIT_BOUNDARIES', 'UNRESOLVED', normReason, {
      chartDigest: digest,
      calendarYearCertainty: tieuVan.view?.calendarYearCertainty ?? 'BOUNDARY_UNCERTAIN',
    });
  }

  const nominalAge = tieuVan.nominalAge;
  const daiVan = evaluateDaiVanAndTrangSinhProfileWithContext(birthInput, { nominalAge }, evalCtx);
  if (!daiVan.ok) {
    return wpqClosedFailure('WAVE25_TEMPORAL_TRANSIT_BOUNDARIES', daiVan.status, daiVan.reasonCode, {
      chartDigest: digest,
    });
  }

  const menhBranchId = chart.palaces.find((p) => p.functionId === 'menh')?.branchId ?? null;
  const tatAchBranchId = chart.palaces.find((p) => p.functionId === 'tat_ach')?.branchId ?? null;
  const birthYearBranchId = chart.lunar.chiIndex;
  const lttBranchId = tieuVan.ln1BranchId;
  const activePeriod = daiVan.requestedAgeComparison ?? null;
  const dv1BranchId = activePeriod?.dv1BranchId ?? null;
  const dv4BranchId = activePeriod?.dv4BranchId ?? null;
  const thienMaBranchId = tieuVan.t1AnnualLuuBranchIds?.luuThienMa ?? null;
  const thienMaEngineStage =
    thienMaBranchId !== null ? daiVan.trangSinhDetail?.engineByBranchId?.[thienMaBranchId] ?? null : null;
  const thienMaCol6Stage =
    thienMaBranchId !== null ? daiVan.trangSinhDetail?.col6ByBranchId?.[thienMaBranchId] ?? null : null;

  const isChenNative = birthYearBranchId === 5;
  const annualAtChen = lttBranchId === 5;
  const annualAtXu = lttBranchId === 11;
  const dv1AtChen = dv1BranchId === 5;
  const dv4AtChen = dv4BranchId === 5;
  const dv1AtXu = dv1BranchId === 11;
  const dv4AtXu = dv4BranchId === 11;

  const payload = {
    ...TEMPORAL_WPQ_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'WAVE25_TEMPORAL_TRANSIT_BOUNDARIES',
    status: 'EVALUATED_INERT_WITHHELD',
    reasonCode: null,
    chartDigest: digest,
    viewDate: tieuVan.view.date,
    viewingLunarYear: tieuVan.viewingLunarYear,
    nominalAge,
    birthYearBranchId,
    natalMenhBranchId: menhBranchId,
    natalTatAchBranchId: tatAchBranchId,
    luuThaiTueBranchId: lttBranchId,
    predicates: {
      luuThaiTueAtMenhP7T01: {
        draftRef: 'W23-B04-DRAFT-12',
        conditionMet: lttBranchId !== null && menhBranchId !== null && lttBranchId === menhBranchId,
        p7T01EmphasisFires: tieuVan.p7T01EmphasisFires,
        d7Status: 'NOT_ADOPTED_P7_T01_CONTRACT_PENDING',
        interpretationAllowed: false,
      },
      luuThaiTueAtTatAch: {
        draftRef: 'W23-B04-DRAFT-10',
        conditionMet: lttBranchId !== null && tatAchBranchId !== null && lttBranchId === tatAchBranchId,
        d7Status: 'BLOCKED_NO_TAT_ACH_D7_ADOPTION',
        trucPhuFormulaStatus: 'UNIMPLEMENTED_NEEDS_ANTI2_CLARIFICATION',
        interpretationAllowed: false,
      },
      thienLaAtChenForChenNative: {
        draftRefs: ['W23-B04-DRAFT-06', 'W23-B04-DRAFT-07'],
        isChenNative,
        annualAtChen,
        dv1AtChen,
        dv4AtChen,
        anyTransitAtChen: isChenNative && (annualAtChen || dv1AtChen || dv4AtChen),
        d7Status: 'BLOCKED_UNADOPTED',
        interpretationAllowed: false,
      },
      diaVongAtXuForChenNative: {
        draftRefs: ['W23-B04-DRAFT-04', 'W23-B04-DRAFT-05'],
        isChenNative,
        annualAtXu,
        dv1AtXu,
        dv4AtXu,
        anyTransitAtXu: isChenNative && (annualAtXu || dv1AtXu || dv4AtXu),
        d7Status: 'BLOCKED_UNADOPTED',
        interpretationAllowed: false,
      },
      annualThienMaVsTrangSinh: {
        draftRef: 'W23-B04-DRAFT-02',
        luuThienMaBranchId: thienMaBranchId,
        tuviRulesStage: thienMaEngineStage,
        v1L36Stage: thienMaCol6Stage,
        annualThienMaStatus: 'PROPOSED_ONLY_NOT_ADOPTED',
        khongVongTransitStatus: 'UNIMPLEMENTED_NEEDS_ANTI2_CLARIFICATION',
        interpretationAllowed: false,
      },
      annualTangMonDieuKhach: {
        draftRefs: ['W23-B04-DRAFT-08', 'W23-B04-DRAFT-09'],
        luuTangMonBranchId: tieuVan.t1AnnualLuuBranchIds?.luuTangMon ?? null,
        luuDieuKhachStatus: 'UNIMPLEMENTED_NEEDS_ANTI2_CLARIFICATION',
        luuTangMonGroupD7Status: 'BLOCKED',
        annualTuHoaD7Status: 'BLOCKED',
        luuQuanPhuStatus: 'UNIMPLEMENTED_NEEDS_ANTI2_CLARIFICATION',
        interpretationAllowed: false,
      },
      limitKiepSat: {
        draftRef: 'W23-B04-DRAFT-03',
        status: 'UNIMPLEMENTED_NEEDS_ANTI2_CLARIFICATION',
        d7Status: 'BLOCKED',
        interpretationAllowed: false,
      },
      menhThanAge30Boundary: {
        ref: '#1001_D03_D06',
        nominalAge,
        age30HardCutoffAdopted: false,
        quanshuJointReadingRef: 'R-AX01-01/02',
        interpretationAllowed: false,
      },
    },
    boundaryRegistry: WAVE25_TEMPORAL_PREDICATE_BOUNDARIES_997_1001,
  };

  if (datedEventProblems(payload).length > 0 || !auditTemporalThreePlateOutput(payload).ok) {
    return wpqClosedFailure('WAVE25_TEMPORAL_TRANSIT_BOUNDARIES', 'BLOCKED', 'OUTPUT_HYGIENE_OR_DATED_EVENT_VIOLATION');
  }
  return deepFreeze(payload);
}
