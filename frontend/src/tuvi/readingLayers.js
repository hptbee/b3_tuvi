// Pure, deterministic view-model helpers for the 11-Layer Reading Hub.
// Uses only server-cast natal chart data, released public V3 DTOs, and structural geometry.
// Zero private imports, zero raw internal IDs, zero polarity netting, zero numerical scoring.

import { PALACE_LABELS, YEAR_BRANCHES } from '../components/structuredAnalysisContract.js';
import { CONTEXT_STAR_NAMES } from './publicStarIdentities.js';
import { contextualStarId, functionPalaceId } from './contextualInterpretations.js';
import { palaceTitle } from './chartModel.js';
import { convertB3Client, isRealCivilDate } from './clientB3Calendar.js';

export const SCHOOL_VIEWS = Object.freeze([
  Object.freeze({
    id: 'nam_phai',
    label: 'Nam Phái Toàn Thư',
    shortLabel: 'Nam Phái',
    summary: 'Đọc theo hệ quy chiếu Tử Vi Đẩu Số Toàn Thư (đơn tinh, tam phương tứ chính và cách cục). Không chiếu Lai Nhân Cung vào góc nhìn này.',
    laiNhanSupported: false,
  }),
  Object.freeze({
    id: 'trung_chau',
    label: 'Trung Châu (cấu trúc có kiểm soát)',
    shortLabel: 'Trung Châu',
    summary: 'Đọc theo trục sao đối xung – tam hợp và cấu trúc tinh hệ có kiểm soát (chưa đối chiếu bản in Trung Châu Phái; không dùng Lai Nhân Cung).',
    laiNhanSupported: false,
  }),
  Object.freeze({
    id: 'bac_phai',
    label: 'Bắc Phái Phi Tinh (cấu trúc)',
    shortLabel: 'Bắc Phái',
    summary: 'Hiển thị đồ thị cấu trúc 12 cung / 48 cung-cạnh Tứ Hóa và tọa độ Lai Nhân Cung (từ Dần đến Hợi) chỉ ở mức hình học, chưa mở lời luận.',
    laiNhanSupported: true,
  }),
]);

export const CHART_WIDE_LAYER_IDS = Object.freeze(new Set(['cach_cuc', 'dai_van_luu_nien', 'menh_than_cuc']));

export const READING_LAYERS = Object.freeze([
  Object.freeze({ id: 'la_so', number: 1, title: 'Lá số', shortTitle: 'Lá số', defaultBadge: 'structural_analysis' }),
  Object.freeze({ id: 'menh_than_cuc', number: 2, title: 'Mệnh–Thân–Cục', shortTitle: 'Mệnh–Thân–Cục', defaultBadge: 'school_specific' }),
  Object.freeze({ id: 'chinh_tinh', number: 3, title: 'Chính Tinh', shortTitle: 'Chính Tinh', defaultBadge: 'classical_direct' }),
  Object.freeze({ id: 'phu_tinh', number: 4, title: 'Phụ Tinh', shortTitle: 'Phụ Tinh', defaultBadge: 'source_conditional' }),
  Object.freeze({ id: 'tam_phuong_tu_chinh', number: 5, title: 'Tam Phương Tứ Chính', shortTitle: 'Tam Phương', defaultBadge: 'structural_analysis' }),
  Object.freeze({ id: 'trung_chau_tinh_he', number: 6, title: 'Trung Châu Tinh Hệ', shortTitle: 'Tinh Hệ', defaultBadge: 'controlled_derived' }),
  Object.freeze({ id: 'cach_cuc', number: 7, title: 'Cách Cục & Thành–Phá–Biến', shortTitle: 'Cách Cục', defaultBadge: 'source_conditional' }),
  Object.freeze({ id: 'tu_hoa_phi_tinh', number: 8, title: 'Tứ Hóa & Phi Tinh', shortTitle: 'Tứ Hóa', defaultBadge: 'structural_analysis' }),
  Object.freeze({ id: 'lai_nhan_cung', number: 9, title: 'Lai Nhân Cung', shortTitle: 'Lai Nhân', defaultBadge: 'school_specific' }),
  Object.freeze({ id: 'dai_van_luu_nien', number: 10, title: 'Đại Vận & Lưu Niên', shortTitle: 'Vận Hạn', defaultBadge: 'structural_analysis' }),
  Object.freeze({ id: 'tong_hop_kiem_soat', number: 11, title: 'Tổng hợp có kiểm soát', shortTitle: 'Tổng hợp', defaultBadge: 'structural_analysis' }),
]);

export const FORMATION_LIFECYCLE_BADGES = Object.freeze({
  thanh_cach: Object.freeze({ id: 'thanh_cach', label: 'Thành Cách', tone: 'thanh' }),
  pha_cach: Object.freeze({ id: 'pha_cach', label: 'Phá Cách', tone: 'pha' }),
  bien_cach: Object.freeze({ id: 'bien_cach', label: 'Biến Cách', tone: 'bien' }),
  cuu_giai: Object.freeze({ id: 'cuu_giai', label: 'Cứu Giải', tone: 'cuu' }),
  unresolved: Object.freeze({ id: 'unresolved', label: 'Chưa xác định', tone: 'unresolved' }),
});

// Structural-only metadata for the 4 Tứ Hóa slots (ZERO withheld classical prose).
export const TU_HOA_STRUCTURAL_SLOTS = Object.freeze([
  Object.freeze({ id: 'hoa_loc', name: 'Hóa Lộc', proseReleased: false, statusVi: 'Chưa phát hành luận giải Tứ Hóa' }),
  Object.freeze({ id: 'hoa_quyen', name: 'Hóa Quyền', proseReleased: false, statusVi: 'Chưa phát hành luận giải Tứ Hóa' }),
  Object.freeze({ id: 'hoa_khoa', name: 'Hóa Khoa', proseReleased: false, statusVi: 'Chưa phát hành luận giải Tứ Hóa' }),
  Object.freeze({ id: 'hoa_ky', name: 'Hóa Kỵ', proseReleased: false, statusVi: 'Chưa phát hành luận giải Tứ Hóa' }),
]);

export const CANONICAL_SIX_AXES = Object.freeze([
  Object.freeze({ id: 'menh_than', contractAxisId: 'SYNTH-AX-01', a: 'menh', b: 'than', label: 'Mệnh – Thân' }),
  Object.freeze({ id: 'tai_quan', contractAxisId: 'SYNTH-AX-02', a: 'tai_bach', b: 'quan_loc', label: 'Tài bạch – Quan lộc' }),
  Object.freeze({ id: 'phuc_dien', contractAxisId: 'SYNTH-AX-03', a: 'phuc_duc', b: 'dien_trach', label: 'Phúc đức – Điền trạch' }),
  Object.freeze({ id: 'phu_tu', contractAxisId: 'SYNTH-AX-04', a: 'phu_the', b: 'tu_tuc', label: 'Phu thê – Tử tức' }),
  Object.freeze({ id: 'di_no', contractAxisId: 'SYNTH-AX-05', a: 'thien_di', b: 'no_boc', label: 'Thiên di – Nô bộc' }),
  Object.freeze({ id: 'phu_huynh', contractAxisId: 'SYNTH-AX-06', a: 'phu_mau', b: 'huynh_de', label: 'Phụ mẫu – Huynh đệ' }),
]);

export const STANDALONE_TAT_ACH_AXIS = Object.freeze({
  id: 'tat_ach',
  contractAxisId: 'SYNTH-AX-07',
  a: 'tat_ach',
  b: 'phu_mau',
  standaloneFocal: true,
  label: 'Tật ách (trục đơn độc +1)',
});

const HEAVENLY_STEMS = Object.freeze(['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý']);
const BRANCH_NAMES_1_12 = Object.freeze(['', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']);

// Natal Tứ Hóa runtime table matching backend/src/data/tuHoaMap.json (0..9 -> [Lộc, Quyền, Khoa, Kỵ]).
const NATAL_TU_HOA_TABLE = Object.freeze([
  ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'],
  ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
  ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'],
  ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
  ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'],
  ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
  ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'],
  ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
  ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'],
  ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang'],
]);

const HOA_SLOTS = Object.freeze([
  { id: 'hoa_loc', label: 'Hóa Lộc', idx: 0 },
  { id: 'hoa_quyen', label: 'Hóa Quyền', idx: 1 },
  { id: 'hoa_khoa', label: 'Hóa Khoa', idx: 2 },
  { id: 'hoa_ky', label: 'Hóa Kỵ', idx: 3 },
]);

// Disputed stem-slots across pinned classical tables + extended secondary splits (shown honestly as Unresolved).
const DISPUTED_STEM_SLOTS = Object.freeze(new Set([
  '6:hoa_khoa', // Canh Hóa Khoa
  '6:hoa_ky',   // Canh Hóa Kỵ
  '7:hoa_quyen', // Tân Hóa Quyền
  '8:hoa_khoa', // Nhâm Hóa Khoa
  '4:hoa_khoa', // Mậu Hóa Khoa (extended split)
  '9:hoa_khoa', // Quý Hóa Khoa (extended split)
]));

// Plain-Vietnamese attribution metadata for the 6 disputed natal Tứ Hóa stem-slots.
// Derives slotId, slotLabel, stemName, defaultCarrier, badgeId, and winner directly
// from DISPUTED_STEM_SLOTS, HOA_SLOTS, HEAVENLY_STEMS, and NATAL_TU_HOA_TABLE.
// Zero raw internal IDs, zero Han characters, zero personal author names.
const DISPUTED_NATAL_TU_HOA_META = Object.freeze({
  '4:hoa_khoa': Object.freeze({
    variantCarriers: Object.freeze(['Hữu Bật', 'Thái Dương']),
    sourceNoteVi: 'dị bản Hữu Bật / Thái Dương (Trung Châu Phái)',
  }),
  '6:hoa_khoa': Object.freeze({
    variantCarriers: Object.freeze(['Thái Âm', 'Thiên Đồng', 'Thiên Phủ']),
    sourceNoteVi: 'dị bản Thái Âm / Thiên Đồng / Thiên Phủ',
  }),
  '6:hoa_ky': Object.freeze({
    variantCarriers: Object.freeze(['Thái Âm', 'Thiên Đồng', 'Thiên Tướng']),
    sourceNoteVi: 'dị bản Thái Âm / Thiên Đồng / Thiên Tướng',
  }),
  '7:hoa_quyen': Object.freeze({
    variantCarriers: Object.freeze(['Thái Dương', 'Thiên Lương']),
    sourceNoteVi: 'dị bản Thái Dương / Thiên Lương',
  }),
  '8:hoa_khoa': Object.freeze({
    variantCarriers: Object.freeze(['Tả Phù', 'Thiên Phủ']),
    sourceNoteVi: 'dị bản Tả Phù / Thiên Phủ (tư liệu Toàn Thư / Trung Châu Phái)',
  }),
  '9:hoa_khoa': Object.freeze({
    variantCarriers: Object.freeze(['Thái Âm', 'Thái Dương']),
    sourceNoteVi: 'dị bản Thái Âm / Thái Dương (Trung Châu Phái)',
  }),
});

// Directed 1-6 (Nhất Lục cộng tông) & 1-9 (Khí số vị) maps matching backend shared structural geometry.
export const NHAT_LUC_1_6 = Object.freeze({
  menh: 'tat_ach',
  phu_mau: 'tai_bach',
  phuc_duc: 'tu_tuc',
  dien_trach: 'phu_the',
  quan_loc: 'huynh_de',
  no_boc: 'menh',
  thien_di: 'phu_mau',
  tat_ach: 'phuc_duc',
  tai_bach: 'dien_trach',
  tu_tuc: 'quan_loc',
  phu_the: 'no_boc',
  huynh_de: 'thien_di',
});

export const KHI_SO_VI_1_9 = Object.freeze({
  menh: 'quan_loc',
  huynh_de: 'dien_trach',
  phu_the: 'phuc_duc',
  tu_tuc: 'phu_mau',
  tai_bach: 'menh',
  tat_ach: 'huynh_de',
  thien_di: 'phu_the',
  no_boc: 'tu_tuc',
  quan_loc: 'tai_bach',
  dien_trach: 'tat_ach',
  phuc_duc: 'thien_di',
  phu_mau: 'no_boc',
});

const NHAT_LUC_1_6_INCOMING = Object.freeze(
  Object.fromEntries(Object.entries(NHAT_LUC_1_6).map(([from, to]) => [to, from])),
);

const KHI_SO_VI_1_9_INCOMING = Object.freeze(
  Object.fromEntries(Object.entries(KHI_SO_VI_1_9).map(([from, to]) => [to, from])),
);

const UNVARIANTED_SECONDARY_PALACES = Object.freeze(new Set(['phu_mau', 'no_boc', 'huynh_de']));
const PRIORITIZED_SYSTEM_PALACES = Object.freeze(new Set(['menh', 'quan_loc', 'tai_bach', 'phuc_duc', 'phu_the', 'thien_di']));

// Exact parity with backend/src/knowledge/semantics/starSystems60/sharedTinhHeRuntime.js.
// Across 12 palaces x 60 systems = 720 cells: 360 prioritized + 94 secondary-matched = 454 applicable,
// 86 secondary-unmatched (unresolved), 180 unvarianted secondary locked zero (phu_mau/no_boc/huynh_de).
export const SECONDARY_CONTRACT_BOUNDED_FILTERS = Object.freeze({
  tu_tuc: Object.freeze(['thien_dong', 'thai_am', 'thien_phu', 'that_sat', 'pha_quan', 'tham_lang']),
  dien_trach: Object.freeze(['thien_phu', 'thai_am', 'vu_khuc', 'pha_quan', 'tham_lang']),
  tat_ach: Object.freeze(['liem_trinh', 'that_sat', 'thien_luong', 'thai_duong', 'thai_am', 'cu_mon']),
});

// Exact 31-star R_SECTION roster parity with backend D5-1A (verified by backend/test/phaseFSharedVcdD5.test.mjs).
// 14 major stars + 17 supporting/hoa stars (刑 = thien_hinh, 耗 = dai_hao + tieu_hao, 忌 = hoa_ky).
export const R_SECTION_ROSTER_31 = Object.freeze([
  'tu_vi', 'thien_phu', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thai_am',
  'tham_lang', 'cu_mon', 'thien_tuong', 'thien_co', 'thien_luong', 'that_sat', 'pha_quan',
  'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'loc_ton', 'kinh_duong', 'da_la',
  'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'thien_khoi', 'thien_viet',
  'thien_hinh', 'dai_hao', 'tieu_hao', 'hoa_ky',
]);
const R_SECTION_ROSTER_SET = new Set(R_SECTION_ROSTER_31);

export const NHI_HOP_BY_BRANCH_1_12 = Object.freeze({
  1: 2,
  2: 1,
  3: 12,
  4: 11,
  5: 10,
  6: 9,
  7: 8,
  8: 7,
  9: 6,
  10: 5,
  11: 4,
  12: 3,
});

export function nhiHopBranchId(branchPos) {
  const pos = Number(branchPos);
  if (!Number.isInteger(pos) || pos < 1 || pos > 12) return null;
  return NHI_HOP_BY_BRANCH_1_12[pos];
}

export const CHU_MENH_BY_BRANCH_1_12 = Object.freeze({
  1: 'Tham Lang',
  2: 'Cự Môn',
  3: 'Lộc Tồn',
  4: 'Văn Khúc',
  5: 'Liêm Trinh',
  6: 'Vũ Khúc',
  7: 'Phá Quân',
  8: 'Vũ Khúc',
  9: 'Liêm Trinh',
  10: 'Văn Khúc',
  11: 'Lộc Tồn',
  12: 'Cự Môn',
});

export function describePalaceTuanTriet(palace) {
  const isTuan = Boolean(
    palace?.isTuan === true
    || (Array.isArray(palace?.stars) && palace.stars.some((s) => s && (s.starId === 'tuan' || (s.starId == null && s.name === 'Tuần')))),
  );
  const isTriet = Boolean(
    palace?.isTriet === true
    || (Array.isArray(palace?.stars) && palace.stars.some((s) => s && (s.starId === 'triet' || (s.starId == null && s.name === 'Triệt')))),
  );
  const markers = Object.freeze([
    ...(isTuan ? ['Tuần'] : []),
    ...(isTriet ? ['Triệt'] : []),
  ]);
  const hasMarker = isTuan || isTriet;
  const summaryLabelVi = isTuan && isTriet
    ? 'An đồng thời Tuần và Triệt'
    : isTuan
      ? 'An Tuần'
      : isTriet
        ? 'An Triệt'
        : 'Không an Tuần / Triệt';
  const noteVi = hasMarker
    ? 'Chỉ ghi nhận vị trí an Tuần / Triệt ở mức cấu trúc; hệ thống không tự động đảo ngược cát hung phổ quát và quy tắc mượn sao đối cung cho cung Vô Chính Diệu hiện vẫn giữ khóa chưa mở.'
    : 'Bản cung hiện không an Tuần hoặc Triệt.';
  return Object.freeze({
    isTuan,
    isTriet,
    hasMarker,
    markers,
    summaryLabelVi,
    noteVi,
    universalPolarityInversion: false,
    unlocksVcdBorrowing: false,
    badgeId: 'structural_analysis',
  });
}

function hasTuanTrietMarker(palace) {
  return describePalaceTuanTriet(palace).hasMarker;
}

function isValidD5PalaceStars(palace) {
  if (!palace || !Array.isArray(palace.stars)) return false;
  return palace.stars.every((s) => {
    if (!s || typeof s !== 'object') return false;
    if (s.starId === 'tuan' || s.starId === 'triet') return true;
    return Boolean(contextualStarId(s));
  });
}

function wrap12(n) {
  return ((((n - 1) % 12) + 12) % 12) + 1;
}

const E4B_KNOWN_STATUSES = Object.freeze(new Set([
  'APPROXIMATE_SOLAR_TERM_WINDOW',
  'PRE_TET_POST_LAP_XUAN',
  'POST_TET_PRE_LAP_XUAN',
  'NO_TET_LAP_XUAN_DIVERGENCE',
]));

/**
 * Conservative Tet vs Lap Xuan divergence classifier mirroring backend sharedTemporalDisplay.js.
 * Flags Feb 3..5 as APPROXIMATE_SOLAR_TERM_WINDOW, pre-Tet dates after Feb 5 as PRE_TET_POST_LAP_XUAN,
 * and post-Tet dates up to Feb 2 as POST_TET_PRE_LAP_XUAN.
 */
export function classifyTetVsLapXuanWindow(solarDate, lunarYear = null) {
  const solarTermBound = Object.freeze({ month: 2, minDay: 3, maxDay: 5 });
  if (!solarDate || typeof solarDate !== 'object') {
    return Object.freeze({
      windowStatus: 'NO_TET_LAP_XUAN_DIVERGENCE',
      divergesOrUncertain: false,
      tetYearRelativeToCivil: 'OTHER',
      solarTermBound,
      e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
    });
  }
  const { year, month, day } = solarDate;
  if (
    !Number.isInteger(year)
    || !Number.isInteger(month)
    || !Number.isInteger(day)
    || month < 1
    || month > 12
    || day < 1
    || day > 31
    || (month === 2 && day > 29)
  ) {
    return Object.freeze({
      windowStatus: 'NO_TET_LAP_XUAN_DIVERGENCE',
      divergesOrUncertain: false,
      tetYearRelativeToCivil: 'OTHER',
      solarTermBound,
      e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
    });
  }
  const hasLunarYear = Number.isInteger(lunarYear);
  const tetRelative = !hasLunarYear
    ? 'OTHER'
    : lunarYear === year
      ? 'POST_TET'
      : lunarYear === year - 1
        ? 'PRE_TET'
        : 'OTHER';
  if (month === 2 && day >= 3 && day <= 5) {
    return Object.freeze({
      windowStatus: 'APPROXIMATE_SOLAR_TERM_WINDOW',
      divergesOrUncertain: true,
      tetYearRelativeToCivil: tetRelative,
      solarTermBound,
      e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
    });
  }
  if (hasLunarYear && lunarYear === year - 1 && (month > 2 || (month === 2 && day >= 6))) {
    return Object.freeze({
      windowStatus: 'PRE_TET_POST_LAP_XUAN',
      divergesOrUncertain: true,
      tetYearRelativeToCivil: 'PRE_TET',
      solarTermBound,
      e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
    });
  }
  if (hasLunarYear && lunarYear === year && (month === 1 || (month === 2 && day <= 2))) {
    return Object.freeze({
      windowStatus: 'POST_TET_PRE_LAP_XUAN',
      divergesOrUncertain: true,
      tetYearRelativeToCivil: 'POST_TET',
      solarTermBound,
      e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
    });
  }
  return Object.freeze({
    windowStatus: 'NO_TET_LAP_XUAN_DIVERGENCE',
    divergesOrUncertain: false,
    tetYearRelativeToCivil: tetRelative,
    solarTermBound,
    e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
  });
}

export function solarYearToLunarBranch(solarYear) {
  if (!Number.isInteger(solarYear) || solarYear < 1960 || solarYear > 2199) return null;
  const idx = (((solarYear - 4) % 12) + 12) % 12;
  return YEAR_BRANCHES[idx] ?? null;
}

function parseStrictIntInRange(raw, min, max) {
  if (raw === null || raw === undefined) return { empty: true, invalid: false, value: null };
  if (typeof raw === 'number') {
    if (Number.isInteger(raw) && raw >= min && raw <= max) {
      return { empty: false, invalid: false, value: raw };
    }
    return { empty: false, invalid: true, value: null };
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed === '') return { empty: true, invalid: false, value: null };
    if (!/^\d+$/.test(trimmed)) return { empty: false, invalid: true, value: null };
    const parsed = Number(trimmed);
    if (Number.isSafeInteger(parsed) && parsed >= min && parsed <= max) {
      return { empty: false, invalid: false, value: parsed };
    }
    return { empty: false, invalid: true, value: null };
  }
  return { empty: false, invalid: true, value: null };
}

export function describeNatalBoundary(calendarOrChart, lunarInfo = null, birthInfo = null) {
  const isChartObj = Boolean(
    calendarOrChart
    && typeof calendarOrChart === 'object'
    && (
      Object.hasOwn(calendarOrChart, 'calendar')
      || Object.hasOwn(calendarOrChart, 'lunarInfo')
      || Object.hasOwn(calendarOrChart, 'normalizedChart')
      || Object.hasOwn(calendarOrChart, 'input')
    ),
  );
  const effectiveCalendar = isChartObj ? (calendarOrChart.calendar ?? null) : (calendarOrChart ?? null);
  const effectiveLunar = lunarInfo ?? (isChartObj ? (calendarOrChart.lunarInfo ?? null) : null);
  const normalizedLunar = isChartObj ? (calendarOrChart.normalizedChart?.lunar ?? null) : null;
  const effectiveBirth = birthInfo ?? (isChartObj ? (calendarOrChart.input ?? null) : null);

  const certainty = effectiveCalendar?.certainty ?? null;
  const yearCertaintyFlag = effectiveLunar?.yearCertainty === 'UNCERTAIN'
    || effectiveCalendar?.yearCertainty === 'UNCERTAIN'
    || normalizedLunar?.yearCertainty === 'UNCERTAIN';
  const isCalendarBoundaryUncertainFlag = (certainty != null && certainty !== 'COMPUTED') || yearCertaintyFlag;
  const isLunarYearUncertain = yearCertaintyFlag || effectiveCalendar?.reason === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';
  const isMonthBoundaryUncertain = isCalendarBoundaryUncertainFlag && !isLunarYearUncertain;
  const isLateTy23 = Boolean(effectiveBirth && typeof effectiveBirth === 'object' && effectiveBirth.hour === 23);
  const isHourUncertain = isBirthHourUncertain(effectiveBirth);

  const isLeapDay15 = Boolean(
    (effectiveLunar?.isLeapMonth === true && effectiveLunar?.lunarDay === 15)
    || effectiveCalendar?.leapDay15 === true
    || effectiveLunar?.leapMonthDay === 15,
  );
  let leapZone = 'none';
  if (isLeapDay15) {
    leapZone = 'day_15';
  } else if (effectiveLunar?.isLeapMonth === true && Number.isInteger(effectiveLunar?.lunarDay)) {
    if (effectiveLunar.lunarDay >= 1 && effectiveLunar.lunarDay <= 14) leapZone = 'days_1_14';
    else if (effectiveLunar.lunarDay >= 16 && effectiveLunar.lunarDay <= 30) leapZone = 'days_16_30';
  }

  const birthYear = effectiveBirth?.year;
  const birthMonth = effectiveBirth?.month;
  const birthDay = effectiveBirth?.day;
  const isIn1984DivergentSpan = birthYear === 1984
    && Number.isInteger(birthMonth)
    && Number.isInteger(birthDay)
    && (
      (birthMonth === 5 && birthDay >= 30 && birthDay <= 31)
      || (birthMonth === 6 && birthDay >= 1 && birthDay <= 28)
      || (birthMonth === 11 && birthDay >= 23 && birthDay <= 30)
      || (birthMonth === 12 && birthDay >= 1 && birthDay <= 31)
    );
  const is1984Divergent = Boolean(
    isIn1984DivergentSpan
    || effectiveCalendar?.year1984Disclosure?.withinDivergenceSpan === true,
  );
  const has1984YearDisclosure = Boolean(
    birthYear === 1984
    || effectiveCalendar?.year1984Disclosure != null
    || effectiveCalendar?.has1984Utc7VsUtc8Disclosure === true
    || effectiveLunar?.solarYear === 1984,
  );
  const e4bClassified = classifyTetVsLapXuanWindow(
    Number.isInteger(birthYear) && Number.isInteger(birthMonth) && Number.isInteger(birthDay)
      ? { year: birthYear, month: birthMonth, day: birthDay }
      : null,
    Number.isInteger(effectiveLunar?.lunarYear) ? effectiveLunar.lunarYear : null,
  );
  const serverBirthE4b = effectiveCalendar?.e4bTetVsLapXuan?.birth ?? null;
  const serverViewE4b = effectiveCalendar?.e4bTetVsLapXuan?.view ?? null;
  let e4bWindowStatus = e4bClassified.windowStatus;
  let e4bWindow = e4bClassified.divergesOrUncertain;
  if (serverBirthE4b?.divergesOrUncertain === true) {
    e4bWindow = true;
    if (E4B_KNOWN_STATUSES.has(serverBirthE4b.windowStatus) && serverBirthE4b.windowStatus !== 'NO_TET_LAP_XUAN_DIVERGENCE') {
      e4bWindowStatus = serverBirthE4b.windowStatus;
    } else if (!e4bClassified.divergesOrUncertain) {
      e4bWindowStatus = 'APPROXIMATE_SOLAR_TERM_WINDOW';
    }
  } else if (serverViewE4b?.divergesOrUncertain === true) {
    e4bWindow = true;
    if (E4B_KNOWN_STATUSES.has(serverViewE4b.windowStatus) && serverViewE4b.windowStatus !== 'NO_TET_LAP_XUAN_DIVERGENCE') {
      e4bWindowStatus = serverViewE4b.windowStatus;
    } else if (!e4bClassified.divergesOrUncertain) {
      e4bWindowStatus = 'APPROXIMATE_SOLAR_TERM_WINDOW';
    }
  } else if (effectiveCalendar?.e4bDivergence === true) {
    e4bWindow = true;
    if (!e4bClassified.divergesOrUncertain) {
      e4bWindowStatus = 'APPROXIMATE_SOLAR_TERM_WINDOW';
    }
  }

  return Object.freeze({
    certainty,
    isCalendarBoundaryUncertain: isCalendarBoundaryUncertainFlag,
    isLunarYearUncertain,
    isMonthBoundaryUncertain,
    isLateTy23,
    isHourUncertain,
    leapZone,
    is1984Divergent,
    has1984YearDisclosure,
    e4bWindow,
    e4bWindowStatus,
  });
}

export function isCalendarBoundaryUncertain(calendarOrChart, lunarInfo = null) {
  return describeNatalBoundary(calendarOrChart, lunarInfo).isCalendarBoundaryUncertain;
}

const KEY_CAT_TINH_MODIFIER_IDS = Object.freeze(new Set([
  'ta_phu',
  'huu_bat',
  'van_xuong',
  'van_khuc',
  'thien_khoi',
  'thien_viet',
  'loc_ton',
  'thien_ma',
]));

const KEY_SAT_TINH_MODIFIER_IDS = Object.freeze(new Set([
  'kinh_duong',
  'da_la',
  'hoa_tinh',
  'linh_tinh',
  'dia_khong',
  'dia_kiep',
]));

const TEMPORAL_FILTERED_SURFACE_DISCLOSURES = Object.freeze([
  Object.freeze({
    id: 'dai_van_tu_hoa',
    nameVi: 'Đại Vận Tứ Hóa',
    category: 'SCHOOL_TABLE_DISPUTE',
    categoryLabelVi: 'Tranh chấp bảng quy ước phái',
    reasonVi: 'Can đại vận chưa được phê duyệt để công bố và bảng Tứ Hóa còn dị bản giữa các trường phái; không phát hành Tứ Hóa đại vận.',
    decadeStem: null,
    tuHoaStatus: 'WITHHELD_NON_NATAL_L10',
  }),
  Object.freeze({
    id: 'luu_nien_tu_hoa',
    nameVi: 'Lưu Niên Tứ Hóa',
    category: 'SCHOOL_TABLE_DISPUTE',
    categoryLabelVi: 'Tranh chấp bảng quy ước phái',
    reasonVi: 'Phụ thuộc bảng Tứ Hóa theo thiên can năm xem còn dị bản giữa các trường phái; chỉ hiển thị Tứ Hóa nguyên cục.',
    decadeStem: null,
    tuHoaStatus: 'WITHHELD_NON_NATAL_L10',
  }),
  Object.freeze({
    id: 'tieu_han_classical_modern',
    nameVi: 'Tiểu Hạn / Tiểu Vận (cổ điển & hiện đại)',
    category: 'SCHOOL_TABLE_DISPUTE',
    categoryLabelVi: 'Tranh chấp bảng quy ước phái',
    reasonVi: 'Khác biệt cung khởi và chiều đếm nam/nữ giữa Toàn Thư và quy ước phần mềm hiện đại; giữ trạng thái chưa áp dụng và không chọn phái thắng.',
    decadeStem: null,
    tuHoaStatus: 'WITHHELD_NON_NATAL_L10',
  }),
  Object.freeze({
    id: 'luu_nguyet_nguyet_han',
    nameVi: 'Lưu Nguyệt (Nguyệt Hạn)',
    category: 'MISSING_OPERAND',
    categoryLabelVi: 'Thiếu toán hạng đầu vào đã phê duyệt',
    reasonVi: 'Phụ thuộc trực tiếp điểm khởi Đẩu Quân và phép đếm tháng theo từng hệ phái; chưa có toán hạng đầu vào được thông qua.',
    decadeStem: null,
    tuHoaStatus: 'WITHHELD_NON_NATAL_L10',
  }),
  Object.freeze({
    id: 'dau_quan_11_palaces',
    nameVi: 'Đẩu Quân (11 cung vận hạn)',
    category: 'NO_CLASSICAL_RULE',
    categoryLabelVi: 'Chưa có quy tắc cổ điển đồng thuận',
    reasonVi: 'Chưa đủ chứng cứ nguồn đồng thuận để mở quy tắc an và diễn giải Đẩu Quân theo năm xem trên 11 cung.',
    decadeStem: null,
    tuHoaStatus: 'WITHHELD_NON_NATAL_L10',
  }),
  Object.freeze({
    id: 'annual_thien_ma',
    nameVi: 'Lưu Thiên Mã theo năm xem',
    category: 'NO_CLASSICAL_RULE',
    categoryLabelVi: 'Chưa có quy tắc cổ điển đồng thuận',
    reasonVi: 'Chưa đủ chứng cứ cổ điển chuẩn cho lớp Lưu Thiên Mã hàng năm nên giữ trạng thái chưa mở.',
    decadeStem: null,
    tuHoaStatus: 'WITHHELD_NON_NATAL_L10',
  }),
  Object.freeze({
    id: 'annual_thien_duc_nguyet_duc',
    nameVi: 'Lưu Thiên Đức / Lưu Nguyệt Đức',
    category: 'NO_CLASSICAL_RULE',
    categoryLabelVi: 'Chưa có quy tắc cổ điển đồng thuận',
    reasonVi: 'Điểm khởi Thiên Đức / Nguyệt Đức hàng năm khác với sao nguyên cục và chưa có quyết định mở hiển thị vận hạn.',
    decadeStem: null,
    tuHoaStatus: 'WITHHELD_NON_NATAL_L10',
  }),
  Object.freeze({
    id: 'annual_luu_tinh',
    nameVi: 'Nhóm Lưu Tinh hàng năm (Lưu Lộc / Kình / Đà / Tang / Điếu)',
    category: 'NO_CLASSICAL_RULE',
    categoryLabelVi: 'Chưa có quy tắc cổ điển đồng thuận',
    reasonVi: 'Chưa đủ sự đồng thuận nguồn để công bố tọa độ và luận giải nhóm lưu tinh phụ trợ theo năm xem.',
    decadeStem: null,
    tuHoaStatus: 'WITHHELD_NON_NATAL_L10',
  }),
  Object.freeze({
    id: 'dong_han_childhood',
    nameVi: 'Đồng Hạn (trước tuổi Cục)',
    category: 'SCHOOL_TABLE_DISPUTE',
    categoryLabelVi: 'Tranh chấp bảng quy ước phái',
    reasonVi: 'Các tài liệu bất đồng về ngưỡng tuổi chuyển tiếp (13, 15 hay 16 tuổi); giai đoạn trước tuổi Cục không áp dụng Đồng Hạn.',
    decadeStem: null,
    tuHoaStatus: 'WITHHELD_NON_NATAL_L10',
  }),
  Object.freeze({
    id: 'generic_luu_nien_prose',
    nameVi: 'Luận giải Lưu Niên tổng quát & dự đoán sự kiện',
    category: 'NO_CLASSICAL_RULE',
    categoryLabelVi: 'Chưa có quy tắc cổ điển đồng thuận',
    reasonVi: 'Hệ thống chỉ công bố tọa độ địa chi Lưu Thái Tuế; không phát hành lời luận hay dự đoán sự kiện theo năm, tháng, ngày.',
    decadeStem: null,
    tuHoaStatus: 'WITHHELD_NON_NATAL_L10',
  }),
]);

function isDateIn1984DivergentSpan(year, month, day) {
  return year === 1984
    && Number.isInteger(month)
    && Number.isInteger(day)
    && (
      (month === 5 && day >= 30 && day <= 31)
      || (month === 6 && day >= 1 && day <= 28)
      || (month === 11 && day >= 23 && day <= 30)
      || (month === 12 && day >= 1 && day <= 31)
    );
}

/**
 * Evaluates optional live viewing date (`viewYear`, `viewMonth`, `viewDay`) and explicit view-calendar flags
 * using the pure-JS client B3 Calendar V4 converter (`convertB3Client`).
 * Keeps year-only inputs non-holding while triggering exact live Tết/Lập Xuân, 1984 UTC+7/UTC+8,
 * leap day <= 15, boundary-uncertain, and precedes-birth holds when a full view date is entered.
 */
export function evaluateViewDateBoundary(viewOptions = null, effectiveCalendar = null, effectiveBirth = null) {
  const viewYearParsed = parseStrictIntInRange(viewOptions?.viewYear, 1960, 2199);
  const viewMonthParsed = parseStrictIntInRange(viewOptions?.viewMonth, 1, 12);
  const viewDayParsed = parseStrictIntInRange(viewOptions?.viewDay, 1, 31);

  const hasMonthInput = !viewMonthParsed.empty;
  const hasDayInput = !viewDayParsed.empty;
  const hasFullViewDateInputs = !viewYearParsed.empty && hasMonthInput && hasDayInput;
  const hasPartialDateInputs = (hasMonthInput !== hasDayInput)
    || ((hasMonthInput || hasDayInput) && viewYearParsed.empty);
  const invalidMonthOrDay = viewMonthParsed.invalid || viewDayParsed.invalid;
  const realFullDate = hasFullViewDateInputs
    && !viewYearParsed.invalid
    && !invalidMonthOrDay
    && isRealCivilDate(viewYearParsed.value, viewMonthParsed.value, viewDayParsed.value);
  // F2 / F-01: Any invalid viewYear (e.g. 1959, 2200, NaN, non-numeric) — whether with month/day or year-only —
  // must fail closed with invalidViewDateInput=true and VIEW_ONLY hold instead of leaking unheld pointers.
  const invalidViewDateInput = Boolean(
    viewYearParsed.invalid
    || hasPartialDateInputs
    || invalidMonthOrDay
    || (hasFullViewDateInputs && !realFullDate),
  );

  const liveConv = realFullDate
    ? convertB3Client({ year: viewYearParsed.value, month: viewMonthParsed.value, day: viewDayParsed.value })
    : null;

  const viewLeapLunar = liveConv?.ok
    ? liveConv.lunar
    : (viewOptions?.viewConv?.lunar ?? effectiveCalendar?.viewConv?.lunar ?? null);
  const viewLeapStatus = effectiveCalendar?.leapMonthStatus ?? viewOptions?.calendarGuard?.leapMonthStatus ?? null;

  const isViewLeapDay15 = Boolean(
    viewOptions?.viewLeapDay15 === true
    || effectiveCalendar?.viewLeapDay15 === true
    || (viewLeapLunar?.isLeapMonth === true && viewLeapLunar?.lunarDay === 15)
    || (viewLeapStatus?.viewIsLeapMonth === true && viewLeapStatus?.viewLunarDay === 15),
  );
  const isViewLeapFirstHalf = Boolean(
    isViewLeapDay15
    || (viewLeapLunar?.isLeapMonth === true && Number.isInteger(viewLeapLunar?.lunarDay) && viewLeapLunar.lunarDay >= 1 && viewLeapLunar.lunarDay <= 15)
    || (viewLeapStatus?.viewIsLeapMonth === true && Number.isInteger(viewLeapStatus?.viewLunarDay) && viewLeapStatus.viewLunarDay >= 1 && viewLeapStatus.viewLunarDay <= 15),
  );

  const isViewLunarYearUncertain = Boolean(liveConv?.ok && liveConv.isLunarYearUncertain);
  const isViewCalendarUncertain = Boolean(
    (liveConv && (!liveConv.ok || liveConv.calendar.certainty !== 'COMPUTED'))
    || isViewLunarYearUncertain,
  );
  const viewE4b = liveConv?.ok
    ? classifyTetVsLapXuanWindow(
      { year: viewYearParsed.value, month: viewMonthParsed.value, day: viewDayParsed.value },
      liveConv.lunar.lunarYear,
    )
    : null;
  const isViewE4bBoundary = Boolean(viewE4b?.divergesOrUncertain);
  const isView1984Divergent = Boolean(
    realFullDate && isDateIn1984DivergentSpan(viewYearParsed.value, viewMonthParsed.value, viewDayParsed.value),
  );
  const hasView1984Disclosure = Boolean(realFullDate && viewYearParsed.value === 1984);

  const birthHasFullDate = Boolean(
    effectiveBirth
    && Number.isInteger(effectiveBirth.year)
    && Number.isInteger(effectiveBirth.month)
    && Number.isInteger(effectiveBirth.day),
  );
  const viewPrecedesBirthDate = Boolean(
    realFullDate
    && birthHasFullDate
    && (viewYearParsed.value * 10000 + viewMonthParsed.value * 100 + viewDayParsed.value)
      < (effectiveBirth.year * 10000 + effectiveBirth.month * 100 + effectiveBirth.day),
  );

  const viewHoldReasons = [];
  if (invalidViewDateInput) viewHoldReasons.push('INVALID_VIEW_DATE');
  if (viewPrecedesBirthDate) viewHoldReasons.push('VIEW_PRECEDES_BIRTH_DATE');
  if (isViewLunarYearUncertain) viewHoldReasons.push('VIEW_CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');
  else if (isViewCalendarUncertain) viewHoldReasons.push('VIEW_CALENDAR_CERTAINTY_NOT_COMPUTED');
  if (isViewLeapDay15) viewHoldReasons.push('VIEW_LEAP_MONTH_DAY15_SPLIT_CONFLICT');
  else if (isViewLeapFirstHalf) viewHoldReasons.push('VIEW_LEAP_MONTH_DAY_LE_15_HOLD');
  if (isViewE4bBoundary) viewHoldReasons.push('E4B_TET_VS_LAP_XUAN_HOLD');
  if (isView1984Divergent) viewHoldReasons.push('CALENDAR_1984_UTC7_VS_UTC8_HOLD');

  const hasViewHold = viewHoldReasons.length > 0;
  return Object.freeze({
    viewYear: viewYearParsed.value,
    viewMonth: viewMonthParsed.value,
    viewDay: viewDayParsed.value,
    invalidViewYearInput: viewYearParsed.invalid,
    invalidViewDateInput,
    hasFullViewDate: realFullDate,
    liveConv,
    viewLunarYear: liveConv?.ok ? liveConv.lunar.lunarYear : null,
    isViewLeapDay15,
    isViewLeapFirstHalf,
    isViewLunarYearUncertain,
    isViewCalendarUncertain,
    isViewE4bBoundary,
    viewE4bWindowStatus: viewE4b?.windowStatus ?? 'NO_TET_LAP_XUAN_DIVERGENCE',
    isView1984Divergent,
    hasView1984Disclosure,
    viewPrecedesBirthDate,
    hasViewHold,
    viewHoldReasons: Object.freeze(viewHoldReasons),
  });
}

/**
 * Canonical per-function-palace released V3 coverage counts (major, supporting, deduplicated formation_peer).
 * Returns an empty Map when calendarUncertain is true, readingsStatus !== 'available', or palaces is not an array.
 * Aggregates raw normalized palace counts; callers (e.g. ChartPrintSummary) keep their own item whitelist / undetermined filter.
 */
export function computePalaceCoverageByFnId(chartReadings, {
  calendarUncertain = false,
  readingsStatus = chartReadings?.status ?? 'idle',
} = {}) {
  const map = new Map();
  if (calendarUncertain || readingsStatus !== 'available' || !Array.isArray(chartReadings?.palaces)) {
    return map;
  }
  for (const p of chartReadings.palaces) {
    if (!p || typeof p.palaceId !== 'string') continue;
    const sup = p.supportingSummary || null;
    const supStarIds = new Set();
    for (const s of sup?.stars || []) {
      if (!s?.starId) continue;
      supStarIds.add(s.starId);
    }
    const seenFormations = new Set();
    let majorCount = 0;
    let formationCount = 0;
    let hasNotEvaluable = (sup?.notEvaluableCount ?? 0) > 0;
    for (const r of Array.isArray(p.readings) ? p.readings : []) {
      if (r?.availability === 'not_evaluable') hasNotEvaluable = true;
      if (r?.availability !== 'released') continue;
      for (const it of Array.isArray(r.interpretations) ? r.interpretations : []) {
        if (!it) continue;
        if (it.regime === 'formation_peer') {
          const key = formationPeerDedupeKey(p.palaceId, it, `${it.starId}:${formationCount}`);
          if (seenFormations.has(key)) continue;
          seenFormations.add(key);
          formationCount += 1;
        } else if (!supStarIds.has(it.starId)) {
          majorCount += 1;
        }
      }
    }
    const supportingCount = sup?.releasedCount ?? 0;
    map.set(p.palaceId, {
      majorCount,
      supportingCount,
      formationCount,
      totalCount: majorCount + supportingCount + formationCount,
      hasNotEvaluable,
    });
  }
  return map;
}

/**
 * Per-function-palace released-evidence status breakdown for structural geometry views (Layer 5 / Layer 11).
 * Keeps `computePalaceCoverageByFnId` return shape untouched while exposing explicit vs derived vs unresolved status.
 */
export function computePalaceEvidenceDetailByFnId(chartReadings, {
  calendarUncertain = false,
  chartWideUncertain = false,
  readingsStatus = chartReadings?.status ?? 'idle',
} = {}) {
  const map = new Map();
  if (calendarUncertain || chartWideUncertain || readingsStatus !== 'available' || !Array.isArray(chartReadings?.palaces)) {
    return map;
  }
  for (const p of chartReadings.palaces) {
    if (!p || typeof p.palaceId !== 'string') continue;
    const sup = p.supportingSummary || null;
    const supStarIds = new Set((sup?.stars || []).map((s) => s?.starId).filter(Boolean));
    const seenFormations = new Set();
    let explicitCount = sup?.explicitCount ?? 0;
    let derivedCount = sup?.derivedCount ?? 0;
    let formationCount = 0;
    let hasNotEvaluable = (sup?.notEvaluableCount ?? 0) > 0;
    for (const r of Array.isArray(p.readings) ? p.readings : []) {
      if (r?.availability === 'not_evaluable') hasNotEvaluable = true;
      if (r?.availability !== 'released') continue;
      for (const it of Array.isArray(r.interpretations) ? r.interpretations : []) {
        if (!it) continue;
        if (it.regime === 'formation_peer') {
          const key = formationPeerDedupeKey(p.palaceId, it, `${it.starId}:${formationCount}`);
          if (seenFormations.has(key)) continue;
          seenFormations.add(key);
          formationCount += 1;
        } else if (!supStarIds.has(it.starId)) {
          if (it.regime === 'derived_rule' || it.regime === 'derived_fallback') derivedCount += 1;
          else explicitCount += 1;
        }
      }
    }
    const totalCount = explicitCount + derivedCount + formationCount;
    let statusKind = 'none';
    let statusLabelVi = 'Chưa phát hành';
    if (explicitCount > 0) {
      statusKind = 'explicit';
      statusLabelVi = derivedCount > 0 ? `Sách cổ (${explicitCount}) · Suy dẫn (${derivedCount})` : `Sách cổ (${explicitCount})`;
    } else if (derivedCount > 0) {
      statusKind = 'derived';
      statusLabelVi = `Suy dẫn (${derivedCount})`;
    } else if (formationCount > 0) {
      statusKind = 'explicit';
      statusLabelVi = `Cách cục (${formationCount})`;
    } else if (hasNotEvaluable) {
      statusKind = 'unresolved';
      statusLabelVi = 'Chưa xác định';
    }
    map.set(p.palaceId, {
      explicitCount,
      derivedCount,
      formationCount,
      totalCount,
      hasNotEvaluable,
      statusKind,
      statusLabelVi,
    });
  }
  return map;
}

export const isCalendarYearUncertain = isCalendarBoundaryUncertain;

const CANONICAL_FORMATION_ID_RX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FORBIDDEN_FORMATION_IDS = new Set([
  '__proto__',
  'prototype',
  'constructor',
  'tostring',
  'valueof',
  'hasownproperty',
]);

/**
 * Validates a canonical kebab-case formationId machine identifier.
 * Returns the validated ID string, or null when missing/malformed/forbidden.
 * Never reads or normalizes human-readable display names.
 */
export function canonicalFormationIdOf(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 64) return null;
  if (FORBIDDEN_FORMATION_IDS.has(value)) return null;
  return CANONICAL_FORMATION_ID_RX.test(value) ? value : null;
}

/**
 * Extracts a canonical kebab-case formationId strictly from own structural catalog
 * machine identifiers (formationId or catalogId, converting snake_case `_` to `-`).
 * Never reads formation.name or item.formationName.
 */
export function canonicalCatalogFormationIdOf(formation) {
  if (!formation || typeof formation !== 'object') return null;
  let raw = null;
  if (Object.hasOwn(formation, 'formationId') && typeof formation.formationId === 'string') {
    raw = formation.formationId;
  } else if (Object.hasOwn(formation, 'catalogId') && typeof formation.catalogId === 'string') {
    if (formation.catalogId.length > 64) return null;
    raw = formation.catalogId.replaceAll('_', '-');
  }
  return canonicalFormationIdOf(raw);
}

/**
 * Within-V3 same-palace peer deduplication key ONLY (unambiguous JSON tuple).
 * Uses canonical formationId when present; falls back to exact un-normalized
 * formationName ONLY when formationId is absent (legacy fixture compatibility).
 * NEVER use this helper for cross-system joins.
 */
export function formationPeerDedupeKey(palaceId, item, fallbackSuffix = '') {
  const fid = canonicalFormationIdOf(item?.formationId);
  const polarity = typeof item?.polarity === 'string' && item.polarity.trim().length > 0
    ? item.polarity.trim()
    : null;
  if (fid) return JSON.stringify(polarity ? [palaceId, 'id', fid, polarity] : [palaceId, 'id', fid]);
  if (typeof item?.formationName === 'string' && item.formationName.length > 0) {
    return JSON.stringify(polarity
      ? [palaceId, 'legacyExact', item.formationName, polarity]
      : [palaceId, 'legacyExact', item.formationName]);
  }
  return JSON.stringify(polarity
    ? [palaceId, 'item', String(fallbackSuffix), polarity]
    : [palaceId, 'item', String(fallbackSuffix)]);
}

export function resolveStemIndex(lunarInfo) {
  if (Number.isInteger(lunarInfo?.canIndex) && lunarInfo.canIndex >= 0 && lunarInfo.canIndex <= 9) {
    return lunarInfo.canIndex;
  }
  if (typeof lunarInfo?.canName === 'string') {
    const idx = HEAVENLY_STEMS.indexOf(lunarInfo.canName.trim());
    if (idx >= 0) return idx;
  }
  return null;
}

export function palaceByFunctionId(chart, fnId) {
  if (!chart?.palaces || !fnId) return null;
  return Object.values(chart.palaces).find((p) => functionPalaceId(p) === fnId) || null;
}

export function majorStarsOf(palace) {
  if (!palace?.stars) return [];
  return palace.stars.filter((s) => s.category === 'chinh_tinh' || s.list === 'major');
}

export function supportingStarsOf(palace) {
  if (!palace?.stars) return [];
  return palace.stars.filter(
    (s) => s.category !== 'chinh_tinh' && s.category !== 'tu_hoa' && s.category !== 'marker' && s.list !== 'major',
  );
}

/**
 * Geometric Tam Phương Tứ Chính + Nhị hợp relations for a branch position (1..12).
 * Prefers server-computed analysis.relations when available, otherwise deterministic 12-branch math.
 */
export function getPalaceGeometry(chart, palacePos, analysis) {
  const pos = Number(palacePos);
  if (!chart?.palaces?.[pos]) return null;
  const fromServer = analysis?.relations?.[pos];
  const tamHopIds = fromServer?.tamHop?.length === 2 ? fromServer.tamHop : [wrap12(pos + 4), wrap12(pos + 8)];
  const xungChieuId = fromServer?.xungChieu || wrap12(pos + 6);
  const giapIds = fromServer?.giap?.length === 2 ? fromServer.giap : [wrap12(pos - 1), wrap12(pos + 1)];
  const serverNhiHop = Number.isInteger(fromServer?.nhiHop) && fromServer.nhiHop >= 1 && fromServer.nhiHop <= 12
    ? fromServer.nhiHop
    : null;
  const nhiHopId = serverNhiHop ?? nhiHopBranchId(pos);
  const describe = (id) => {
    const p = chart.palaces[id];
    if (!p) return null;
    const majors = majorStarsOf(p);
    return {
      position: id,
      functionId: functionPalaceId(p),
      title: palaceTitle(p),
      branchName: p.branchName || BRANCH_NAMES_1_12[id],
      majorStarNames: majors.map((s) => s.name),
      isVoChinhDieu: majors.length === 0,
      tuanTriet: describePalaceTuanTriet(p),
    };
  };
  const self = describe(pos);
  const describeByFn = (fnId) => {
    if (!fnId) return null;
    const target = palaceByFunctionId(chart, fnId);
    return target ? describe(target.id) : null;
  };
  const selfFnId = self?.functionId ?? null;
  const nhatLuc16 = selfFnId ? describeByFn(NHAT_LUC_1_6[selfFnId]) : null;
  const nhatLuc16Incoming = selfFnId ? describeByFn(NHAT_LUC_1_6_INCOMING[selfFnId]) : null;
  const khiSoVi19 = selfFnId ? describeByFn(KHI_SO_VI_1_9[selfFnId]) : null;
  const khiSoVi19Incoming = selfFnId ? describeByFn(KHI_SO_VI_1_9_INCOMING[selfFnId]) : null;
  return {
    self,
    tamHop: tamHopIds.map(describe).filter(Boolean),
    xungChieu: describe(xungChieuId),
    giap: giapIds.map(describe).filter(Boolean),
    nhiHop: describe(nhiHopId),
    nhatLuc16,
    nhatLuc16Incoming,
    khiSoVi19,
    khiSoVi19Incoming,
    nhiHopNoteVi: 'Nhị hợp (Lục hợp địa chi) là quan hệ địa chi đối xứng theo từng cặp (Tí–Sửu, Dần–Hợi, Mão–Tuất, Thìn–Dậu, Tị–Thân, Ngọ–Mùi), khác với quan hệ cung chức có hướng 1–6 (Nhất Lục cộng tông).',
    nhatLucNoteVi: 'Nhất Lục 1–6 (Nhất Lục cộng tông) là quan hệ cung chức có hướng (+5 vị trí theo vòng cung chức, ví dụ Tài bạch → Điền trạch, Phúc đức → Tử tức, Mệnh → Tật ách); chỉ ghi nhận liên kết cấu trúc hình học, không gán nhân quả hay cộng trừ cát hung.',
    khiSoViNoteVi: 'Khí số vị 1–9 là quan hệ cung chức có hướng (vị trí thứ 9 trên vòng cung chức, ví dụ Phu thê → Phúc đức, Mệnh → Quan lộc); chỉ ghi nhận cấu trúc đồng bộ, không thay thế luận giải tại từng cung.',
  };
}

/**
 * Layer 2 structural foundation view-model (Mệnh–Thân–Cục, Bản mệnh Nạp Âm, Âm Dương, Mệnh Chủ / Thân Chủ).
 * Fails closed on uncertain calendar boundaries, leap-month day 15, or uncertain birth hour.
 * Discloses Mệnh Chủ school variants neutrally without picking a winner, and applies zero scoring or netting.
 */
export function buildMenhThanCucModel(chartData, chart = null, birthInfo = null) {
  const boundary = describeNatalBoundary({
    calendar: chartData?.calendar ?? null,
    lunarInfo: chartData?.lunarInfo ?? chartData?.normalizedChart?.lunar ?? null,
    normalizedChart: chartData?.normalizedChart ?? null,
    input: birthInfo ?? chartData?.normalizedChart?.input ?? chartData?.input ?? null,
  });
  const held = boundary.isCalendarBoundaryUncertain || boundary.leapZone === 'day_15' || boundary.isHourUncertain;
  if (held) {
    const holdNoticeVi = boundary.isLunarYearUncertain
      ? 'Chưa xác định do ranh giới năm âm lịch không chắc chắn; hệ thống tạm giữ thông tin Mệnh–Thân–Cục, Can Chi năm sinh, Mệnh Chủ và Thân Chủ.'
      : boundary.isMonthBoundaryUncertain
        ? 'Chưa xác định do ngày sinh sát ranh giới chuyển tháng âm lịch hoặc tiết khí; hệ thống tạm giữ thông tin Mệnh–Thân–Cục, Can Chi năm sinh, Mệnh Chủ và Thân Chủ.'
        : boundary.leapZone === 'day_15'
          ? 'Chưa xác định do ngày 15 tháng nhuận âm lịch có bất đồng quy ước tách nửa tháng giữa các phái; hệ thống tạm giữ thông tin Mệnh–Thân–Cục, Can Chi năm sinh, Mệnh Chủ và Thân Chủ.'
          : boundary.isLateTy23
            ? 'Chưa xác định do giờ sinh thuộc ranh giới Tý muộn (23:00–23:59); hệ thống tạm giữ thông tin Mệnh–Thân–Cục, Can Chi năm sinh, Mệnh Chủ và Thân Chủ.'
            : 'Chưa xác định do giờ sinh chưa rõ hoặc nằm sát ranh giới canh giờ; hệ thống tạm giữ thông tin Mệnh–Thân–Cục, Can Chi năm sinh, Mệnh Chủ và Thân Chủ.';
    return Object.freeze({
      held: true,
      uncertainCalendar: true,
      holdNoticeVi,
      banMenh: null,
      cucLabel: null,
      menhCucRelation: null,
      amDuongLabel: null,
      thuanLyLabel: null,
      chuMenh: null,
      chuThan: null,
      canChiYear: null,
      chuMenhByYearChi: null,
      chuMenhByMenhChi: null,
      chuMenhHasSchoolVariant: false,
      chuMenhVariantNoteVi: null,
      menhCucNoteVi: null,
      amDuongNoteVi: null,
      chuAttributeScopeVi: null,
      menhTuanTriet: null,
      thanTuanTriet: null,
      scoring: 'NONE',
      netting: false,
      numericScore: null,
      winner: null,
    });
  }

  const norm = chartData?.normalizedChart ?? null;
  const tv = chartData?.tuviInfo ?? null;
  const lunar = chartData?.lunarInfo ?? norm?.lunar ?? null;
  const menhPalace = (chart?.menhId && chart.palaces?.[chart.menhId]) || palaceByFunctionId(chart, 'menh');
  const thanPalace = chart?.thanId ? chart.palaces?.[chart.thanId] : null;

  const banMenh = norm?.banMenh || tv?.nguHanhBanMenh || null;
  const cucLabel = norm?.cuc?.name || (typeof tv?.cucInfo === 'string' && tv.cucInfo.trim() ? tv.cucInfo.trim() : null);
  const menhCucRelation = norm?.cucKhacMenh || tv?.cucKhacMenh || null;
  const amDuongLabel = norm?.amDuong || tv?.textAmDuong || null;
  const thuanLyLabel = norm?.thuanLy || tv?.thuanLy || null;
  const chuMenh = norm?.chuMenh || tv?.chuMenh || null;
  const chuThan = norm?.chuThan || tv?.chuThan || null;
  const canChiYear = lunar?.canName && lunar?.chiName ? `${lunar.canName} ${lunar.chiName}` : null;

  let yearChiIndex = null;
  if (Number.isInteger(lunar?.chiIndex) && lunar.chiIndex >= 1 && lunar.chiIndex <= 12) {
    yearChiIndex = lunar.chiIndex;
  } else if (typeof lunar?.chiName === 'string') {
    const idx = YEAR_BRANCHES.indexOf(lunar.chiName.trim());
    if (idx >= 0) yearChiIndex = idx + 1;
  }
  const menhChiIndex = Number.isInteger(menhPalace?.id) && menhPalace.id >= 1 && menhPalace.id <= 12
    ? menhPalace.id
    : null;

  const chuMenhByYearChi = yearChiIndex ? CHU_MENH_BY_BRANCH_1_12[yearChiIndex] : null;
  const chuMenhByMenhChi = menhChiIndex ? CHU_MENH_BY_BRANCH_1_12[menhChiIndex] : null;
  const chuMenhHasSchoolVariant = Boolean(
    chuMenhByYearChi && chuMenhByMenhChi && chuMenhByYearChi !== chuMenhByMenhChi,
  );
  const chuMenhVariantNoteVi = chuMenhHasSchoolVariant
    ? `Các trường phái tính Mệnh Chủ khác nhau: theo địa chi năm sinh là ${chuMenhByYearChi}, còn theo địa chi cung Mệnh là ${chuMenhByMenhChi}. Hệ thống ghi nhận song song cả hai quy ước và không chọn một phái duy nhất làm chuẩn.`
    : null;

  return Object.freeze({
    held: false,
    uncertainCalendar: false,
    holdNoticeVi: null,
    banMenh,
    cucLabel,
    menhCucRelation,
    amDuongLabel,
    thuanLyLabel,
    chuMenh,
    chuThan,
    canChiYear,
    chuMenhByYearChi,
    chuMenhByMenhChi,
    chuMenhHasSchoolVariant,
    chuMenhVariantNoteVi,
    menhCucNoteVi: 'Tương quan Ngũ Hành giữa Bản mệnh (Nạp Âm) và Cục chỉ ghi nhận quan hệ cấu trúc sinh – khắc – bình hòa, không chấm điểm mạnh yếu và không kết luận cát hung tổng quát.',
    amDuongNoteVi: 'Âm/Dương Nam–Nữ xác định theo thiên can năm sinh và giới tính; Thuận/Nghịch lý phản ánh tính chẵn lẻ giữa thiên can năm sinh và địa chi cung Mệnh trên bàn lá số — không phải phán quyết tốt xấu.',
    chuAttributeScopeVi: 'Thuộc tính cấp lá số (không phải sao tọa thủ trong cung)',
    menhTuanTriet: describePalaceTuanTriet(menhPalace),
    thanTuanTriet: describePalaceTuanTriet(thanPalace),
    scoring: 'NONE',
    netting: false,
    numericScore: null,
    winner: null,
  });
}

/**
 * Controlled two-regime star-system summary for Layer 6 (Trung Châu Tinh Hệ).
 * Strictly sets explicitTrungChauPrintVerified: false and borrowedStarsMutateOccupancy: false.
 */
export function buildStarSystemSummary(chart, palacePos) {
  const palace = chart?.palaces?.[palacePos];
  if (!palace) return null;
  const fnId = functionPalaceId(palace);
  const majors = majorStarsOf(palace);
  const oppPos = wrap12(Number(palacePos) + 6);
  const oppPalace = chart?.palaces?.[oppPos];
  const oppMajors = majorStarsOf(oppPalace);
  const isVoChinhDieu = majors.length === 0;
  const isUnvariantedSecondary = UNVARIANTED_SECONDARY_PALACES.has(fnId);
  const secondaryFilter = Object.hasOwn(SECONDARY_CONTRACT_BOUNDED_FILTERS, fnId)
    ? SECONDARY_CONTRACT_BOUNDED_FILTERS[fnId]
    : null;
  const isPrioritized = !secondaryFilter && (PRIORITIZED_SYSTEM_PALACES.has(fnId) || palace.isThan === true);
  const majorStarIds = majors.map((s) => contextualStarId(s)).filter(Boolean);
  const secondaryMatchedStarIds = secondaryFilter
    ? majorStarIds.filter((id) => secondaryFilter.includes(id))
    : [];
  const secondaryApplicable = !isVoChinhDieu && secondaryMatchedStarIds.length > 0;
  const isSecondaryUnmatched = Boolean(
    secondaryFilter && !isVoChinhDieu && !isUnvariantedSecondary && !isPrioritized && !secondaryApplicable,
  );
  const regimeDBApplicable = !isVoChinhDieu && !isUnvariantedSecondary && (isPrioritized || secondaryApplicable);

  const axisLabel = `${palace.branchName || BRANCH_NAMES_1_12[palacePos]} – ${oppPalace?.branchName || BRANCH_NAMES_1_12[oppPos]}`;
  const systemLabel = isVoChinhDieu
    ? `Vô Chính Diệu (đối cung: ${oppMajors.map((s) => s.name).join(' – ') || 'chưa có chính tinh'})`
    : majors.map((s) => s.name).join(' – ');

  return {
    palaceTitle: palaceTitle(palace),
    functionId: fnId,
    axisLabel,
    systemLabel,
    isVoChinhDieu,
    isUnvariantedSecondary,
    isPrioritized,
    isSecondaryContractBounded: secondaryFilter !== null,
    secondaryApplicable,
    secondaryMatchedStarIds,
    isSecondaryUnmatched,
    regimeDBApplicable,
    explicitTrungChauPrintVerified: false,
    borrowedStarsMutateOccupancy: false,
    regimeDALabel: 'Nam Phái / Tử Vi Đẩu Số Toàn Thư (đối chiếu nguyên văn khi có phát hành)',
    regimeDBBadge: regimeDBApplicable ? 'controlled_derived' : 'unresolved',
    regimeDBStatusVi: isVoChinhDieu
      ? 'Cung Vô Chính Diệu giữ nguyên trạng thái chưa mở luận mượn sao phổ quát; sao đối cung chỉ tham chiếu hình học và không làm đổi sao tọa thủ.'
      : isUnvariantedSecondary
        ? 'Cung phụ thuộc nhóm chưa tách biến thể tinh hệ riêng; giữ trạng thái chưa xác định.'
        : isSecondaryUnmatched
          ? 'Cung phụ thuộc nhóm giới hạn theo hợp đồng; tổ hợp chính tinh hiện tại chưa nằm trong tập sao có biến thể tinh hệ được áp dụng nên giữ trạng thái chưa xác định.'
          : 'Hệ trục sao đối xung – tam hợp (suy dẫn cấu trúc có kiểm soát; chưa đối chiếu bản in Trung Châu Phái).',
  };
}

const ACTIVE_THANH_CACH_VALUES = new Set([
  'SOURCE_BACKED',
  'SOURCE_BACKED_PRIMARY_SPAN',
  'FULLY_SATISFIED_THANH_CACH',
]);
const ACTIVE_PHA_CACH_VALUES = new Set([
  'SOURCE_BACKED',
  'FORMATION_BROKEN_PHA_CACH',
]);
const ACTIVE_BIEN_CACH_VALUES = new Set([
  'SOURCE_BACKED',
  'FORMATION_TRANSFORMED_BIEN_CACH',
]);
const ACTIVE_CUU_GIAI_VALUES = new Set([
  'SOURCE_BACKED',
  'CUU_GIAI_RESTORED',
]);
const HELD_QUALIFIER_VALUES = new Set([
  'QUALIFIER_HELD',
  'DISPUTED_HELD',
  'GATED_HELD',
  'QUALIFIER_Q195_DIMINISHES_NOT_HARD_BREAKER',
  'DISPUTED_EXCLUSION_UNDEFINED_SET',
  'PRIMARY_RECOVERY_CLAUSE_UNDEFINED_SET',
]);

const ENGINE_STATE_TO_BADGE_KEY = Object.freeze({
  FULLY_SATISFIED_THANH_CACH: 'thanh_cach',
  FORMATION_BROKEN_PHA_CACH: 'pha_cach',
  FORMATION_TRANSFORMED_BIEN_CACH: 'bien_cach',
  CUU_GIAI_RESTORED: 'cuu_giai',
  EXPLICITLY_UNRESOLVED: 'unresolved',
});

function extractAxisStatus(val) {
  if (typeof val === 'string') return val.trim().toUpperCase();
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const raw = val.state ?? val.status ?? val.id ?? '';
    return typeof raw === 'string' ? raw.trim().toUpperCase() : '';
  }
  return '';
}

function describeLifecycleAxis(axisKey, rawStatus) {
  if (axisKey === 'thanhCach') {
    return Object.freeze({
      axis: 'thanhCach',
      badge: FORMATION_LIFECYCLE_BADGES.thanh_cach,
      rawStatus,
      statusLabelVi: 'Thành Cách (có căn cứ nguyên văn)',
      noteVi: 'Có căn cứ thiết lập cách cục theo nguyên văn nguồn.',
    });
  }
  if (axisKey === 'phaCach') {
    return Object.freeze({
      axis: 'phaCach',
      badge: FORMATION_LIFECYCLE_BADGES.pha_cach,
      rawStatus,
      statusLabelVi: 'Phá Cách (có yếu tố phá cách theo nguồn)',
      noteVi: 'Yếu tố phá hoặc làm giảm cách cục luôn giữ song song, không tự triệt tiêu Thành Cách hay Cứu Giải.',
    });
  }
  if (axisKey === 'bienCach') {
    return Object.freeze({
      axis: 'bienCach',
      badge: FORMATION_LIFECYCLE_BADGES.bien_cach,
      rawStatus,
      statusLabelVi: 'Biến Cách (biến đổi dạng thức có căn cứ nguồn)',
      noteVi: 'Ghi nhận biến đổi dạng thức theo điều kiện nguồn mà không gộp điểm.',
    });
  }
  return Object.freeze({
    axis: 'cuuGiai',
    badge: FORMATION_LIFECYCLE_BADGES.cuu_giai,
    rawStatus,
    statusLabelVi: 'Cứu Giải (có yếu tố cứu giải theo nguồn)',
    noteVi: 'Yếu tố cứu giải hiển thị độc lập, không cộng trừ để xóa yếu tố phá cách.',
  });
}

function describeHeldQualifierAxis(axisKey, rawStatus) {
  if (axisKey === 'phaCach') {
    const isDisputed = rawStatus === 'DISPUTED_HELD' || rawStatus === 'DISPUTED_EXCLUSION_UNDEFINED_SET';
    return Object.freeze({
      axis: 'phaCach',
      axisLabelVi: 'Phá Cách',
      badge: FORMATION_LIFECYCLE_BADGES.unresolved,
      rawStatus,
      shortPillVi: isDisputed ? 'Phá Cách: còn dị bản nguồn' : 'Phá Cách: giữ ranh giới nguồn',
      statusLabelVi: isDisputed
        ? 'Điều kiện phá/loại trừ đang còn dị bản giữa nguồn (giữ chưa xác định)'
        : 'Điều kiện làm giảm/phá đang giữ ranh giới nguồn (chưa xác định là phá cách)',
      noteVi: 'Chưa đủ căn cứ đồng thuận để kết luận Phá Cách; chỉ ghi nhận giới hạn điều kiện từ nguồn.',
    });
  }
  if (axisKey === 'bienCach') {
    return Object.freeze({
      axis: 'bienCach',
      axisLabelVi: 'Biến Cách',
      badge: FORMATION_LIFECYCLE_BADGES.unresolved,
      rawStatus,
      shortPillVi: 'Biến Cách: giữ ranh giới nguồn',
      statusLabelVi: 'Điều kiện biến cách đang giữ ranh giới nguồn (chưa xác định)',
      noteVi: 'Chưa đủ căn cứ đồng thuận để kết luận Biến Cách.',
    });
  }
  return Object.freeze({
    axis: 'cuuGiai',
    axisLabelVi: 'Cứu Giải',
    badge: FORMATION_LIFECYCLE_BADGES.unresolved,
    rawStatus,
    shortPillVi: 'Cứu Giải: giữ ranh giới nguồn',
    statusLabelVi: 'Mệnh đề cứu giải đang giữ ranh giới điều kiện sao từ nguồn (chưa xác định)',
    noteVi: 'Có mệnh đề nhắc đến khả năng giải cứu nhưng điều kiện sao cụ thể chưa chốt; giữ trạng thái chưa xác định.',
  });
}

/**
 * Resolves formation lifecycle from either explicit `{ state | status | id }` or
 * the backend 4-axis public DTO `{ thanhCach, phaCach, bienCach, cuuGiai }` and
 * metadata shapes, preserving simultaneous Phá Cách + Cứu Giải without netting.
 * QUALIFIER_HELD / DISPUTED_HELD / GATED_HELD stay neutral/unresolved qualifier
 * disclosures (heldAxes) and never promote into active Phá Cách / Cứu Giải badges.
 * Fails closed to `unresolved` when lifecycle is absent, empty, or all-unresolved.
 */
export function resolveFormationLifecycle(record) {
  const hasDirectAxes = Boolean(
    record
    && typeof record === 'object'
    && !Array.isArray(record)
    && (
      Object.hasOwn(record, 'thanhCach')
      || Object.hasOwn(record, 'phaCach')
      || Object.hasOwn(record, 'bienCach')
      || Object.hasOwn(record, 'cuuGiai')
      || Object.hasOwn(record, 'primaryLifecycleState')
    ),
  );
  const lc = (record && typeof record === 'object' && !Array.isArray(record))
    ? (record.lifecycle ?? record.formationLifecycleMetadata ?? record.publicLifecycle ?? (hasDirectAxes ? record : null))
    : null;

  if (!lc || typeof lc !== 'object' || Array.isArray(lc)) {
    return {
      ...FORMATION_LIFECYCLE_BADGES.unresolved,
      activeAxes: [],
      heldAxes: [],
      hasSimultaneousBreakAndRescue: false,
    };
  }

  const thanhRaw = extractAxisStatus(lc.thanhCach);
  const phaRaw = extractAxisStatus(lc.phaCach);
  const bienRaw = extractAxisStatus(lc.bienCach);
  const cuuRaw = extractAxisStatus(lc.cuuGiai);

  const thanhActive = ACTIVE_THANH_CACH_VALUES.has(thanhRaw);
  const phaActive = ACTIVE_PHA_CACH_VALUES.has(phaRaw);
  const bienActive = ACTIVE_BIEN_CACH_VALUES.has(bienRaw);
  const cuuActive = ACTIVE_CUU_GIAI_VALUES.has(cuuRaw);

  const activeAxes = [];
  if (thanhActive) activeAxes.push(describeLifecycleAxis('thanhCach', thanhRaw));
  if (phaActive) activeAxes.push(describeLifecycleAxis('phaCach', phaRaw));
  if (bienActive) activeAxes.push(describeLifecycleAxis('bienCach', bienRaw));
  if (cuuActive) activeAxes.push(describeLifecycleAxis('cuuGiai', cuuRaw));

  const heldAxes = [];
  if (!phaActive && HELD_QUALIFIER_VALUES.has(phaRaw)) heldAxes.push(describeHeldQualifierAxis('phaCach', phaRaw));
  if (!bienActive && HELD_QUALIFIER_VALUES.has(bienRaw)) heldAxes.push(describeHeldQualifierAxis('bienCach', bienRaw));
  if (!cuuActive && HELD_QUALIFIER_VALUES.has(cuuRaw)) heldAxes.push(describeHeldQualifierAxis('cuuGiai', cuuRaw));

  const hasSimultaneousBreakAndRescue = phaActive && cuuActive;

  // 1. Check explicit state/status/id matching FORMATION_LIFECYCLE_BADGES (or engine state) first.
  const rawExplicit = String(lc.state || lc.status || lc.id || lc.primaryLifecycleState || '').trim();
  const rawLower = rawExplicit.toLowerCase();
  const rawUpper = rawExplicit.toUpperCase();
  let explicitBadge = null;
  if (Object.hasOwn(FORMATION_LIFECYCLE_BADGES, rawLower)) {
    explicitBadge = FORMATION_LIFECYCLE_BADGES[rawLower];
  } else if (Object.hasOwn(ENGINE_STATE_TO_BADGE_KEY, rawUpper)) {
    explicitBadge = FORMATION_LIFECYCLE_BADGES[ENGINE_STATE_TO_BADGE_KEY[rawUpper]];
  }

  if (explicitBadge) {
    if (explicitBadge.id !== 'unresolved' && activeAxes.length === 0) {
      const axisKey = explicitBadge.id === 'thanh_cach'
        ? 'thanhCach'
        : explicitBadge.id === 'pha_cach'
          ? 'phaCach'
          : explicitBadge.id === 'bien_cach'
            ? 'bienCach'
            : 'cuuGiai';
      activeAxes.push(describeLifecycleAxis(axisKey, rawExplicit));
    }
    return {
      ...explicitBadge,
      activeAxes,
      heldAxes,
      hasSimultaneousBreakAndRescue,
    };
  }

  // 2. Derive primary badge from genuinely active 4-axis statuses (never netting break & rescue, never promoting *_HELD).
  let primary = FORMATION_LIFECYCLE_BADGES.unresolved;
  if (bienActive) primary = FORMATION_LIFECYCLE_BADGES.bien_cach;
  else if (phaActive) primary = FORMATION_LIFECYCLE_BADGES.pha_cach;
  else if (cuuActive) primary = FORMATION_LIFECYCLE_BADGES.cuu_giai;
  else if (thanhActive) primary = FORMATION_LIFECYCLE_BADGES.thanh_cach;

  return {
    ...primary,
    activeAxes,
    heldAxes,
    hasSimultaneousBreakAndRescue,
  };
}

/**
 * Resolves a palace record from either physical position (1..12) or function palace ID ('menh', ...).
 */
function resolvePalaceRecord(chart, palaceIdOrPos) {
  if (!chart?.palaces) return null;
  const num = Number(palaceIdOrPos);
  if (Number.isInteger(num) && num >= 1 && num <= 12 && chart.palaces[num]) {
    return chart.palaces[num];
  }
  if (typeof palaceIdOrPos === 'string') {
    return palaceByFunctionId(chart, palaceIdOrPos);
  }
  return null;
}

// Preserve legacy chartDigest placement in boxes while mapping V3/UI taxonomy accurately:
// GOLDEN-DIGEST INVARIANT: backend/src/engine/tuviRules.mjs keeps "Tướng Quân" and "Quan Phù" in boxes[pos].goodStars
// to preserve chartDigest immutability and P5 chart-synthesis.json input pin 38b34638...; UI taxonomy overrides them here.
// tuong_quan ("Tướng Quân") -> unfavourable (adverse / Sát/Bại), quan_phu_f9 ("Quan Phù") -> mixed (other / Khác).
// Prefer canonical starId when present; fall back to exact star.name only for legacy stars without starId.
export function supportingToneBucket(star) {
  if (!star) return 'other';
  const id = typeof star.starId === 'string' && star.starId ? star.starId : null;
  if (id ? id === 'tuong_quan' : star.name === 'Tướng Quân') return 'adverse';
  if (id ? id === 'quan_phu_f9' : star.name === 'Quan Phù') return 'other';
  if (star.list === 'good') return 'beneficial';
  if (star.list === 'bad') return 'adverse';
  return 'other';
}

/**
 * Summarizes palace-level structural interactions for Layers 3 & 4 without inventing prose
 * or duplicating general star descriptions across palaces:
 * - co-hosting major stars (chính tinh đồng cung)
 * - co-hosting beneficial & adverse supporting stars
 * - Tam Phương Tứ Chính (bản cung, 2 tam hợp, đối cung)
 * - Vô Chính Diệu opposite-palace borrowing disclosure (borrowedStarsMutateOccupancy: false)
 * - explicit epistemic classification badges
 */
export function buildPalaceInteractionSummary(chart, palaceId, analysis = null) {
  const palace = resolvePalaceRecord(chart, palaceId);
  if (!palace) return null;
  const fnId = functionPalaceId(palace);
  const majors = majorStarsOf(palace);
  const supportings = supportingStarsOf(palace);
  const geometry = getPalaceGeometry(chart, palace.id, analysis);
  const doiCung = geometry?.xungChieu || null;
  const isVoChinhDieu = majors.length === 0;

  const beneficial = supportings.filter((s) => supportingToneBucket(s) === 'beneficial');
  const adverse = supportings.filter((s) => supportingToneBucket(s) === 'adverse');
  const other = supportings.filter((s) => supportingToneBucket(s) === 'other');
  const toStarBrief = (s) => ({
    key: s.key,
    starId: s.starId || null,
    name: s.name,
    list: s.list,
    brightness: s.brightness || null,
    brightnessLabel: s.brightnessLabel || null,
  });

  const oppMajors = doiCung?.majorStarNames || [];
  const vcdNoteVi = isVoChinhDieu
    ? (oppMajors.length > 0
      ? `Cung ${palaceTitle(palace)} hiện Vô Chính Diệu. Chính tinh đối cung (${oppMajors.join(', ')}) chỉ tham chiếu hình học, không đổi sao tọa thủ và chưa mở quy tắc mượn sao phổ quát.`
      : `Cung ${palaceTitle(palace)} hiện Vô Chính Diệu và đối cung cũng chưa có chính tinh tọa thủ. Không thay đổi sao tọa thủ nguyên cục.`)
    : `Cung ${palaceTitle(palace)} có chính tinh tọa thủ nguyên cục nên không áp dụng tham chiếu mượn sao đối cung.`;

  return {
    palacePos: palace.id,
    functionId: fnId,
    palaceTitle: palaceTitle(palace),
    branchName: palace.branchName || BRANCH_NAMES_1_12[palace.id],
    majors: majors.map(toStarBrief),
    cohostingMajors: majors.map(toStarBrief),
    hasCohostingMajors: majors.length > 1,
    isVoChinhDieu,
    tuanTriet: geometry?.self?.tuanTriet ?? describePalaceTuanTriet(palace),
    supportingStars: {
      beneficial: beneficial.map(toStarBrief),
      adverse: adverse.map(toStarBrief),
      other: other.map(toStarBrief),
      all: supportings.map(toStarBrief),
    },
    tamPhuongTuChinh: {
      banCung: geometry?.self || null,
      tamHop: geometry?.tamHop || [],
      doiCung,
      nhiGiap: geometry?.giap || [],
      nhiHop: geometry?.nhiHop || null,
    },
    vcdBorrowing: {
      isVoChinhDieu,
      oppositePalaceTitle: doiCung?.title || null,
      oppositeMajorNames: oppMajors,
      borrowedStarsMutateOccupancy: false,
      badgeId: isVoChinhDieu ? 'unresolved' : 'structural_analysis',
      noteVi: vcdNoteVi,
    },
    epistemicBadges: {
      occupancy: 'structural_analysis',
      tamPhuongTuChinh: 'structural_analysis',
      nhiHop: 'structural_analysis',
      tuanTriet: 'structural_analysis',
      vcdBorrowing: isVoChinhDieu ? 'unresolved' : 'structural_analysis',
      supportingCohost: supportings.length > 0 ? 'structural_analysis' : 'unresolved',
    },
  };
}

/**
 * Extracts all released formation_peer readings from chartReadings across all 12 palaces,
 * deduplicated within V3 by formationPeerDedupeKey, and maps structural formations to
 * honest source-backed lifecycle badges while cross-referencing released peers strictly
 * by canonical formationId (never by display name).
 * Never hardcodes Thành Cách when item.lifecycle is absent from the backend DTO.
 */
export function buildFormationLayerModel(chartReadings, formations = [], calendar = null, lunarInfo = null) {
  const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const calendarUncertain = isCalendarYearUncertain(calendar, lunarInfo);
  const releasedPeers = [];
  const seenPeerByKey = new Map();
  const releasedFormationIds = new Set();
  if (!calendarUncertain && chartReadings?.status === 'available' && Array.isArray(chartReadings.palaces)) {
    for (const p of chartReadings.palaces) {
      for (const r of p.readings || []) {
        if (r.availability !== 'released') continue;
        for (const item of r.interpretations || []) {
          if (item.regime !== 'formation_peer') continue;
          const peerFid = canonicalFormationIdOf(item.formationId);
          if (peerFid) releasedFormationIds.add(peerFid);
          const dedupeKey = formationPeerDedupeKey(p.palaceId, item, `${item.starId || ''}|${releasedPeers.length}`);
          const starName = CONTEXT_STAR_NAMES[item.starId] || item.starId;
          const existing = seenPeerByKey.get(dedupeKey);
          if (existing) {
            if (item.starId && !existing.peerStarIds.includes(item.starId)) {
              existing.peerStarIds.push(item.starId);
              if (starName) existing.peerStarNames.push(starName);
            }
            if (item.starId && (!existing.starId || cmpStr(item.starId, existing.starId) < 0)) {
              existing.starId = item.starId;
              existing.item = item;
              existing.lifecycle = resolveFormationLifecycle(item);
            }
            continue;
          }
          const entry = {
            palaceId: p.palaceId,
            palaceName: PALACE_LABELS[p.palaceId] || p.palaceId,
            starId: item.starId,
            starName,
            peerStarIds: item.starId ? [item.starId] : [],
            peerStarNames: starName ? [starName] : [],
            formationId: peerFid,
            item,
            lifecycle: resolveFormationLifecycle(item),
          };
          seenPeerByKey.set(dedupeKey, entry);
          releasedPeers.push(entry);
        }
      }
    }
  }

  for (const entry of releasedPeers) {
    entry.peerStarIds.sort(cmpStr);
    entry.peerStarNames.sort(cmpStr);
    entry.starName = entry.peerStarNames.join(', ');
  }
  releasedPeers.sort((a, b) => (
    cmpStr(a.palaceId || '', b.palaceId || '')
    || cmpStr(a.formationId || '', b.formationId || '')
    || cmpStr(a.item?.polarity || '', b.item?.polarity || '')
    || cmpStr(a.starId || '', b.starId || '')
    || cmpStr(a.item?.formationName || '', b.item?.formationName || '')
  ));

  const structuralMatches = (Array.isArray(formations) ? formations : []).map((f) => {
    const structFid = canonicalCatalogFormationIdOf(f);
    return {
      id: f.id,
      formationId: structFid,
      name: f.name,
      type: f.type,
      palaceIds: Array.isArray(f.palaceIds) ? f.palaceIds : [],
      anchorPalaceId: f.anchorPalaceId || null,
      placements: Array.isArray(f.placements) ? f.placements : [],
      sourceProfile: f.sourceProfile || null,
      formulaVersion: f.formulaVersion || null,
      gradeStatus: f.gradeStatus || null,
      certainty: f.certainty || null,
      lifecycle: resolveFormationLifecycle(f),
      interpretationReleased: Boolean(structFid !== null && releasedFormationIds.has(structFid)),
    };
  });

  return {
    releasedPeers,
    structuralMatches,
    lifecycleCatalog: Object.values(FORMATION_LIFECYCLE_BADGES),
    netting: false,
    scoring: 'NONE',
  };
}

/**
 * Ngũ Hổ Độn palace stems (Dần..Hợi sequential; Tý shares Dần stem, Sửu shares Mão stem).
 */
export function computePalaceStems(birthStemIndex) {
  if (!Number.isInteger(birthStemIndex) || birthStemIndex < 0 || birthStemIndex > 9) return null;
  const danStem = ((birthStemIndex % 5) * 2 + 2) % 10;
  const stems = {};
  for (let offset = 0; offset < 10; offset += 1) {
    const b = wrap12(3 + offset);
    const canIndex = (danStem + offset) % 10;
    stems[b] = { branchId: b, branchName: BRANCH_NAMES_1_12[b], canIndex, stemName: HEAVENLY_STEMS[canIndex] };
  }
  stems[1] = { branchId: 1, branchName: BRANCH_NAMES_1_12[1], canIndex: danStem, stemName: HEAVENLY_STEMS[danStem] };
  stems[2] = { branchId: 2, branchName: BRANCH_NAMES_1_12[2], canIndex: (danStem + 1) % 10, stemName: HEAVENLY_STEMS[(danStem + 1) % 10] };
  return stems;
}

/**
 * Layer 1 school-aware disclosure for natal Tứ Hóa markers drawn on the 12-palace grid.
 * Fails closed on uncertain calendar boundaries, leap-month day 15, or uncertain birth hour.
 * Never claims unanimous school agreement on any of the 6 disputed stem-slots.
 */
export function buildLayer1TuHoaAttribution(chart, lunarInfo, schoolView, calendar = null, birthInfo = null) {
  const activeSchool = SCHOOL_VIEWS.find((s) => s.id === schoolView) || SCHOOL_VIEWS[0];
  const effectiveCalendar = calendar ?? chart?.calendar ?? null;
  const effectiveLunar = lunarInfo ?? chart?.lunarInfo ?? null;
  const effectiveBirth = birthInfo ?? chart?.input ?? null;
  const tableLabel = 'bảng an sao mặc định của hệ thống';
  const boundary = describeNatalBoundary({
    calendar: effectiveCalendar,
    lunarInfo: effectiveLunar,
    normalizedChart: chart?.normalizedChart ?? null,
    input: effectiveBirth,
  });

  if (boundary.isCalendarBoundaryUncertain || boundary.leapZone === 'day_15' || boundary.isHourUncertain) {
    return Object.freeze({
      available: false,
      uncertainCalendar: true,
      stemName: null,
      stemIndex: null,
      schoolView: activeSchool.id,
      schoolLabel: activeSchool.label,
      tableLabel,
      hasDisputedSlots: false,
      disputedSlots: Object.freeze([]),
      winner: null,
      badgeId: 'unresolved',
      proseReleased: false,
      noticeVi: 'Chưa xác định thiên can năm sinh hay phân bổ Tứ Hóa trên lá số do ranh giới lịch hoặc giờ sinh chưa chắc chắn.',
    });
  }

  const stemIndex = resolveStemIndex(effectiveLunar);
  if (stemIndex === null) {
    return Object.freeze({
      available: false,
      uncertainCalendar: false,
      stemName: null,
      stemIndex: null,
      schoolView: activeSchool.id,
      schoolLabel: activeSchool.label,
      tableLabel,
      hasDisputedSlots: false,
      disputedSlots: Object.freeze([]),
      winner: null,
      badgeId: 'unresolved',
      proseReleased: false,
      noticeVi: null,
    });
  }

  const stemName = HEAVENLY_STEMS[stemIndex];
  const row = NATAL_TU_HOA_TABLE[stemIndex];
  const disputedSlots = Object.freeze(
    HOA_SLOTS
      .map((slot) => {
        const key = `${stemIndex}:${slot.id}`;
        if (!DISPUTED_STEM_SLOTS.has(key) || !Object.hasOwn(DISPUTED_NATAL_TU_HOA_META, key)) return null;
        const meta = DISPUTED_NATAL_TU_HOA_META[key];
        return Object.freeze({
          slotId: slot.id,
          slotLabel: slot.label,
          stemName,
          defaultCarrier: row[slot.idx],
          variantCarriers: meta.variantCarriers,
          sourceNoteVi: meta.sourceNoteVi,
          badgeId: 'unresolved',
          winner: null,
        });
      })
      .filter(Boolean),
  );
  const hasDisputedSlots = disputedSlots.length > 0;
  const noticeVi = hasDisputedSlots
    ? `Các nhãn Tứ Hóa hiển thị trên lưới 12 cung lấy theo ${tableLabel}, không phải quy ước đồng thuận duy nhất của ${activeSchool.label}. Với can năm ${stemName}, các vị trí dưới đây còn dị bản và giữ trạng thái chưa chọn bên thắng:`
    : `Với can năm ${stemName}, 4 vị trí Tứ Hóa nguyên cục đồng thuận trên các bảng đối chiếu (chỉ cấu trúc, chưa mở lời luận). Nhãn trên lưới 12 cung lấy theo ${tableLabel}.`;

  return Object.freeze({
    available: true,
    uncertainCalendar: false,
    stemName,
    stemIndex,
    schoolView: activeSchool.id,
    schoolLabel: activeSchool.label,
    tableLabel,
    hasDisputedSlots,
    disputedSlots,
    winner: null,
    badgeId: hasDisputedSlots ? 'unresolved' : 'structural_analysis',
    proseReleased: false,
    noticeVi,
  });
}

/**
 * Builds natal Tứ Hóa + topology-only 12-node / 48-edge flying-star graph summary for Layer 8.
 * Strictly structural-only (zero withheld classical prose), fails closed on uncertain calendar,
 * and shows carrier/palace ONLY when the stem-slot is unanimous.
 */
export function buildTuHoaAndFlyingSummary(chart, lunarInfo, calendar = null, birthInfo = null) {
  const effectiveCalendar = calendar ?? chart?.calendar ?? null;
  const effectiveLunar = lunarInfo ?? chart?.lunarInfo ?? null;
  const effectiveBirth = birthInfo ?? chart?.input ?? null;
  const boundary = describeNatalBoundary({
    calendar: effectiveCalendar,
    lunarInfo: effectiveLunar,
    normalizedChart: chart?.normalizedChart ?? null,
    input: effectiveBirth,
  });
  if (boundary.isCalendarBoundaryUncertain || boundary.leapZone === 'day_15' || boundary.isHourUncertain) {
    const noticeVi = boundary.isCalendarBoundaryUncertain
      ? 'Chưa xác định do ranh giới lịch không chắc chắn'
      : boundary.leapZone === 'day_15'
        ? 'Chưa xác định do ngày 15 tháng nhuận có bất đồng quy ước giữa các phái'
        : 'Chưa xác định do giờ sinh nằm tại ranh giới canh giờ hoặc chưa rõ';
    const leadNoticeVi = boundary.isLunarYearUncertain
      ? 'Chưa xác định do ranh giới lịch không chắc chắn; hệ thống không suy tính Tứ Hóa hay đồ thị Phi Tinh khi ranh giới năm âm lịch chưa chắc chắn.'
      : boundary.isMonthBoundaryUncertain
        ? 'Chưa xác định do ranh giới lịch không chắc chắn; hệ thống tạm giữ Tứ Hóa và đồ thị Phi Tinh khi ngày sinh sát ranh giới chuyển tháng âm lịch hoặc tiết khí.'
        : boundary.leapZone === 'day_15'
          ? 'Chưa xác định do ngày 15 tháng nhuận âm lịch nằm tại ranh giới tranh chấp giữa các phái; hệ thống tạm giữ Tứ Hóa và đồ thị Phi Tinh.'
          : boundary.isLateTy23
            ? 'Chưa xác định do giờ sinh thuộc ranh giới Tý muộn (23:00–23:59); hệ thống tạm giữ Tứ Hóa và đồ thị Phi Tinh.'
            : 'Chưa xác định do giờ sinh chưa rõ hoặc nằm sát ranh giới canh giờ; hệ thống tạm giữ Tứ Hóa và đồ thị Phi Tinh.';
    return {
      available: false,
      uncertainCalendar: true,
      noticeVi,
      leadNoticeVi,
      stemName: null,
      natalSlots: [],
      topology: null,
      khamThienAttestedSlots: 21,
      khamThienUnresolvedSlots: 19,
      khamThienTotalSlots: 40,
      structuralSlots: TU_HOA_STRUCTURAL_SLOTS,
      proseReleased: false,
    };
  }

  const stemIndex = resolveStemIndex(effectiveLunar);
  if (stemIndex === null || !chart?.palaces) {
    return {
      available: false,
      uncertainCalendar: false,
      noticeVi: 'Chưa đủ thông tin thiên can năm sinh để hiển thị bảng Tứ Hóa và đồ thị Phi Tinh.',
      stemName: null,
      natalSlots: [],
      topology: null,
      khamThienAttestedSlots: 21,
      khamThienUnresolvedSlots: 19,
      khamThienTotalSlots: 40,
      structuralSlots: TU_HOA_STRUCTURAL_SLOTS,
      proseReleased: false,
    };
  }

  const stemName = HEAVENLY_STEMS[stemIndex];
  const row = NATAL_TU_HOA_TABLE[stemIndex];
  const palaceByStarName = new Map();
  for (const p of Object.values(chart.palaces)) {
    for (const s of p.stars || []) {
      if (!palaceByStarName.has(s.name)) {
        palaceByStarName.set(s.name, { position: p.id, title: palaceTitle(p), branchName: p.branchName || BRANCH_NAMES_1_12[p.id] });
      }
    }
  }

  const natalSlots = HOA_SLOTS.map((slot) => {
    const disputed = DISPUTED_STEM_SLOTS.has(`${stemIndex}:${slot.id}`);
    if (disputed) {
      return {
        slotId: slot.id,
        slotLabel: slot.label,
        carrierName: null,
        palaceTitle: null,
        branchName: null,
        unanimous: false,
        statusLabel: 'Chưa xác định',
        proseStatusVi: 'Chưa phát hành luận giải Tứ Hóa',
        badgeId: 'unresolved',
      };
    }
    const carrierName = row[slot.idx];
    const loc = palaceByStarName.get(carrierName) || null;
    return {
      slotId: slot.id,
      slotLabel: slot.label,
      carrierName,
      palaceTitle: loc?.title || 'Chưa xác định',
      branchName: loc?.branchName || null,
      unanimous: true,
      statusLabel: 'Đồng thuận nguyên cục (chỉ cấu trúc)',
      proseStatusVi: 'Chưa phát hành luận giải Tứ Hóa',
      badgeId: 'structural_analysis',
    };
  });

  const palaceStems = computePalaceStems(stemIndex);
  let resolvedEdges = 0;
  let unresolvedEdges = 0;
  let lyTamCount = 0;
  let huongTamCount = 0;
  for (let b = 1; b <= 12; b += 1) {
    const pStem = palaceStems[b].canIndex;
    const pRow = NATAL_TU_HOA_TABLE[pStem];
    const opp = wrap12(b + 6);
    for (let sIdx = 0; sIdx < 4; sIdx += 1) {
      const slot = HOA_SLOTS[sIdx];
      if (DISPUTED_STEM_SLOTS.has(`${pStem}:${slot.id}`)) {
        unresolvedEdges += 1;
        continue;
      }
      const target = palaceByStarName.get(pRow[sIdx]);
      if (target) {
        resolvedEdges += 1;
        if (target.position === b) lyTamCount += 1;
        if (target.position === opp) huongTamCount += 1;
      } else {
        unresolvedEdges += 1;
      }
    }
  }

  return {
    available: true,
    uncertainCalendar: false,
    noticeVi: null,
    stemName,
    natalSlots,
    topology: {
      nodeCount: 12,
      edgeCount: 48,
      resolvedEdges,
      unresolvedEdges,
      lyTamCount,
      huongTamCount,
      topologyOnly: true,
      proseAuthorized: false,
    },
    khamThienAttestedSlots: 21,
    khamThienUnresolvedSlots: 19,
    khamThienTotalSlots: 40,
    structuralSlots: TU_HOA_STRUCTURAL_SLOTS,
    proseReleased: false,
  };
}

/**
 * School-isolated Lai Nhân Cung calculation for Layer 9.
 * Strictly Dần..Hợi (3..12), NEVER Tí (1) or Sửu (2).
 * Returns projected: false and null coordinates for Nam Phái & Trung Châu,
 * and fails closed when birth-year calendar certainty is uncertain.
 */
export function buildLaiNhanModel(chart, lunarInfo, schoolView, calendar = null, birthInfo = null) {
  if (schoolView !== 'bac_phai') {
    return {
      schoolView,
      projected: false,
      uncertainCalendar: false,
      noticeVi: 'Không dùng trong phái này',
      detailVi: schoolView === 'trung_chau'
        ? 'Trung Châu Phái sử dụng cấu trúc tinh hệ và ba tầng bàn, không chiếu khái niệm Lai Nhân Cung lên lá số.'
        : 'Nam Phái Toàn Thư không sử dụng Lai Nhân Cung; hệ thống giữ tách biệt và không ghép khái niệm của Bắc Phái sang Nam Phái.',
      palaceTitle: null,
      branchName: null,
      nhatLucPartnerLabel: null,
      khiSoViPartnerLabel: null,
      proseAuthorized: false,
    };
  }

  const effectiveCalendar = calendar ?? chart?.calendar ?? null;
  const effectiveLunar = lunarInfo ?? chart?.lunarInfo ?? null;
  const effectiveBirth = birthInfo ?? chart?.input ?? null;
  const boundary = describeNatalBoundary({
    calendar: effectiveCalendar,
    lunarInfo: effectiveLunar,
    normalizedChart: chart?.normalizedChart ?? null,
    input: effectiveBirth,
  });
  if (boundary.isCalendarBoundaryUncertain || boundary.leapZone === 'day_15' || boundary.isHourUncertain) {
    const noticeVi = boundary.isCalendarBoundaryUncertain
      ? 'Chưa xác định do ranh giới lịch không chắc chắn'
      : boundary.leapZone === 'day_15'
        ? 'Chưa xác định do ngày 15 tháng nhuận có bất đồng quy ước giữa các phái'
        : 'Chưa xác định do giờ sinh nằm tại ranh giới canh giờ hoặc chưa rõ';
    const detailVi = boundary.isLunarYearUncertain
      ? 'Ranh giới năm âm lịch không chắc chắn nên hệ thống không suy tính thiên can năm sinh hay tọa độ Lai Nhân Cung.'
      : boundary.isMonthBoundaryUncertain
        ? 'Ngày sinh sát ranh giới chuyển tháng âm lịch hoặc tiết khí nên hệ thống tạm giữ tọa độ Lai Nhân Cung.'
        : boundary.leapZone === 'day_15'
          ? 'Ngày 15 tháng nhuận âm lịch có bất đồng quy ước tách nửa tháng giữa các phái nên hệ thống tạm giữ tọa độ Lai Nhân Cung.'
          : boundary.isLateTy23
            ? 'Giờ sinh thuộc ranh giới Tý muộn (23:00–23:59) nên hệ thống tạm giữ tọa độ Lai Nhân Cung.'
            : 'Giờ sinh chưa rõ hoặc nằm sát ranh giới canh giờ nên hệ thống tạm giữ tọa độ Lai Nhân Cung.';
    return {
      schoolView,
      projected: false,
      uncertainCalendar: true,
      noticeVi,
      detailVi,
      palaceTitle: null,
      branchName: null,
      nhatLucPartnerLabel: null,
      khiSoViPartnerLabel: null,
      proseAuthorized: false,
    };
  }

  const stemIndex = resolveStemIndex(effectiveLunar);
  const palaceStems = computePalaceStems(stemIndex);
  if (!palaceStems || !chart?.palaces) {
    return {
      schoolView,
      projected: false,
      uncertainCalendar: false,
      noticeVi: 'Chưa đủ dữ liệu thiên can năm sinh để xác định tọa độ Lai Nhân Cung.',
      detailVi: 'Cần thiên can năm sinh âm lịch hợp lệ từ máy chủ.',
      palaceTitle: null,
      branchName: null,
      nhatLucPartnerLabel: null,
      khiSoViPartnerLabel: null,
      proseAuthorized: false,
    };
  }

  // Strictly scan Dần..Hợi (3..12), ignoring Tí (1) and Sửu (2).
  let branchId = null;
  for (let b = 3; b <= 12; b += 1) {
    if (palaceStems[b].canIndex === stemIndex) {
      branchId = b;
      break;
    }
  }
  const palace = branchId ? chart.palaces[branchId] : null;
  const fnId = palace ? functionPalaceId(palace) : null;
  const nhatLucFn = fnId ? NHAT_LUC_1_6[fnId] : null;
  const khiSoViFn = fnId ? KHI_SO_VI_1_9[fnId] : null;

  return {
    schoolView,
    projected: Boolean(palace),
    uncertainCalendar: false,
    stemName: HEAVENLY_STEMS[stemIndex],
    branchId,
    branchName: palace?.branchName || (branchId ? BRANCH_NAMES_1_12[branchId] : null),
    palaceTitle: palace ? palaceTitle(palace) : null,
    functionId: fnId,
    tiSuuExcluded: true,
    nhatLucPartnerLabel: nhatLucFn ? PALACE_LABELS[nhatLucFn] : null,
    khiSoViPartnerLabel: khiSoViFn ? PALACE_LABELS[khiSoViFn] : null,
    proseAuthorized: false,
  };
}

function isBirthHourUncertain(birthInfo) {
  if (!birthInfo || typeof birthInfo !== 'object') return false;
  if (birthInfo.hourUnknown === true || birthInfo.hourBoundaryUncertain === true || birthInfo.canhGioBoundary === true || birthInfo.canhGioBoundaryUncertainty === true) {
    return true;
  }
  const hour = birthInfo.hour;
  if (hour === undefined || hour === null || hour === '') return true;
  if (hour === 23) return true;
  const oddBoundaryHours = new Set([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21]);
  return Number.isInteger(hour) && oddBoundaryHours.has(hour) && birthInfo.minute === 0;
}

/**
 * Layer 10: Đại Vận & Lưu Niên bounded structural display.
 * Adopted Lưu Thái Tuế positional pointer + parallel classical (DV-1) vs modern (DV-4) Đại Vận candidates (winner: null).
 * Includes solar-year/nominal-age lookup, fail-closed direction verification, structured Tiểu Vận hold disclosure,
 * calendar/hour uncertainty guard, and explicit distinctions across Đại Vận / Lưu Niên / Đẩu Quân / Nguyệt Hạn / Tứ Hóa vận hạn.
 */
export function buildTemporalDisplayModel(chart, viewYearBranch, calendar = null, lunarInfo = null, birthInfo = null, viewOptions = null) {
  const effectiveCalendar = calendar ?? chart?.calendar ?? null;
  const effectiveLunar = lunarInfo ?? chart?.lunarInfo ?? null;
  const effectiveBirth = birthInfo ?? chart?.input ?? null;

  const boundary = describeNatalBoundary(
    {
      calendar: effectiveCalendar,
      lunarInfo: effectiveLunar,
      normalizedChart: chart?.normalizedChart ?? viewOptions?.normalizedChart ?? null,
      input: effectiveBirth,
    },
  );
  const viewDateInfo = evaluateViewDateBoundary(viewOptions, effectiveCalendar, effectiveBirth);
  const calendarBoundaryUncertain = boundary.isCalendarBoundaryUncertain;
  const hourUncertain = boundary.isHourUncertain;
  const has1984Disclosure = boundary.has1984YearDisclosure;
  const is1984Utc7VsUtc8 = boundary.is1984Divergent;
  const isLeapDay15 = boundary.leapZone === 'day_15';
  const isLeapFirstHalf = boundary.leapZone === 'days_1_14' || boundary.leapZone === 'day_15';
  const isViewLeapDay15 = viewDateInfo.isViewLeapDay15;
  const isViewLeapFirstHalf = viewDateInfo.isViewLeapFirstHalf;
  const isE4bBoundary = boundary.e4bWindow;
  const hasNatalHold = calendarBoundaryUncertain || hourUncertain || isLeapFirstHalf || isE4bBoundary || is1984Utc7VsUtc8;
  const hasViewHold = viewDateInfo.hasViewHold;
  const hasUncertainty = hasNatalHold || hasViewHold;
  const holdScope = hasNatalHold ? 'NATAL' : (hasViewHold ? 'VIEW_ONLY' : 'NONE');

  const viewYear = viewDateInfo.viewYear;
  const viewMonth = viewDateInfo.viewMonth;
  const viewDay = viewDateInfo.viewDay;
  const invalidViewYearInput = viewDateInfo.invalidViewYearInput;
  const invalidViewDateInput = viewDateInfo.invalidViewDateInput;
  const effectiveViewingLunarYear = viewDateInfo.hasFullViewDate && viewDateInfo.viewLunarYear !== null
    ? viewDateInfo.viewLunarYear
    : viewYear;
  // N1: When convertB3Client resolves a real civil date inside 1960..2199 whose pre-Tet lunar year is 1959
  // (e.g. 1960-01-15 -> lunarYear 1959, chiName 'Hợi'), use liveConv.lunar.chiName directly.
  const derivedBranch = viewDateInfo.liveConv?.ok
    ? (viewDateInfo.liveConv.lunar.chiName || null)
    : (effectiveViewingLunarYear !== null ? solarYearToLunarBranch(effectiveViewingLunarYear) : null);

  const rawBranch = typeof viewYearBranch === 'string' ? viewYearBranch.trim() : '';
  const hasExplicitBranch = YEAR_BRANCHES.includes(rawBranch);
  const effectiveBranch = hasExplicitBranch ? rawBranch : (derivedBranch || '');
  const branchOverridden = Boolean(!hasUncertainty && derivedBranch && hasExplicitBranch && rawBranch !== derivedBranch);

  const birthYearForAge = Number.isInteger(effectiveLunar?.lunarYear) && effectiveLunar.lunarYear >= 1200 && effectiveLunar.lunarYear <= 2199
    ? effectiveLunar.lunarYear
    : (Number.isInteger(effectiveBirth?.year) && effectiveBirth.year >= 1200 && effectiveBirth.year <= 2199
      ? effectiveBirth.year
      : null);
  const rawAgeFromViewYear = effectiveViewingLunarYear !== null && birthYearForAge !== null
    ? (effectiveViewingLunarYear - birthYearForAge + 1)
    : null;
  const derivedNominalAge = rawAgeFromViewYear !== null && rawAgeFromViewYear >= 1 && rawAgeFromViewYear <= 150
    ? rawAgeFromViewYear
    : null;
  const viewYearBeforeBirth = rawAgeFromViewYear !== null && rawAgeFromViewYear < 1;
  const viewYearAfterMaxAge = rawAgeFromViewYear !== null && rawAgeFromViewYear > 150;

  const preTetNoteVi = 'Địa chi năm xem và tuổi mụ đối chiếu đổi theo mốc Tết Âm lịch hoặc tiết Lập Xuân tùy trường phái, không đổi theo đầu năm dương lịch.';
  const solarYearContext = Object.freeze({
    viewYear,
    viewMonth,
    viewDay,
    hasFullViewDate: viewDateInfo.hasFullViewDate,
    viewLunarYear: viewDateInfo.viewLunarYear,
    viewLunarDate: viewDateInfo.liveConv?.ok ? viewDateInfo.liveConv.lunar : null,
    invalidViewYearInput,
    invalidViewDateInput,
    derivedBranch,
    derivedNominalAge,
    branchOverridden,
    preTetNoteVi,
  });

  const branchIndex = YEAR_BRANCHES.indexOf(effectiveBranch);
  const luuThaiTuePos = branchIndex >= 0 ? branchIndex + 1 : null;
  const luuThaiTuePalace = !hasUncertainty && luuThaiTuePos && chart?.palaces?.[luuThaiTuePos]
    ? chart.palaces[luuThaiTuePos]
    : null;

  const menhPalace = (chart?.menhId && chart.palaces?.[chart.menhId]) || palaceByFunctionId(chart, 'menh');
  const firstDaiHanAge = !hasUncertainty && Number.isInteger(menhPalace?.daiHan) ? menhPalace.daiHan : null;
  const rawCucNumber = Number.isInteger(chart?.normalizedChart?.cuc?.number)
    ? chart.normalizedChart.cuc.number
    : (Number.isInteger(menhPalace?.daiHan) && menhPalace.daiHan >= 2 && menhPalace.daiHan <= 6 ? menhPalace.daiHan : null);
  const cucNumber = !hasUncertainty ? rawCucNumber : null;
  const cucName = chart?.normalizedChart?.cuc?.name ?? null;
  const daiVanDecades = !hasUncertainty && chart?.palaces
    ? Object.values(chart.palaces)
      .filter((p) => Number.isInteger(p.daiHan))
      .sort((a, b) => a.daiHan - b.daiHan)
      .map((p) => ({
        position: p.id,
        title: palaceTitle(p),
        branchName: p.branchName || BRANCH_NAMES_1_12[p.id],
        ageRange: `${p.daiHan}–${p.daiHan + 9}`,
        modernRange: `${p.daiHan}–${p.daiHan + 9}`,
        modernLabel: `Đại hạn ${p.daiHan}–${p.daiHan + 9} (mốc Mệnh hiện đại; quy ước cổ điển khởi từ cung kế cận đối chiếu riêng)`,
      }))
    : [];

  // Fail-closed direction verification: cross-check stem parity + gender against palace daiHan sequence.
  const stemIndex = resolveStemIndex(effectiveLunar);
  const gender = effectiveBirth?.gender;
  const stemDir = stemIndex !== null && (gender === 1 || gender === -1)
    ? ((gender === 1) === (stemIndex % 2 === 0) ? 1 : -1)
    : null;
  let gridDir = null;
  if (
    menhPalace
    && Number.isInteger(menhPalace.id)
    && menhPalace.id >= 1
    && menhPalace.id <= 12
    && Number.isInteger(menhPalace.daiHan)
    && menhPalace.daiHan >= 2
    && menhPalace.daiHan <= 6
    && chart?.palaces
  ) {
    const firstAge = menhPalace.daiHan;
    const matchesFullSequence = (dir) => {
      for (let k = 1; k < 12; k += 1) {
        if (chart.palaces[wrap12(menhPalace.id + dir * k)]?.daiHan !== firstAge + k * 10) return false;
      }
      return true;
    };
    const nextMatches = matchesFullSequence(1);
    const prevMatches = matchesFullSequence(-1);
    if (nextMatches && !prevMatches) gridDir = 1;
    else if (prevMatches && !nextMatches) gridDir = -1;
  }

  let direction = null;
  let directionStatus = 'HELD_UNCERTAIN';
  let directionNoticeVi = 'Tạm giữ chiều đi Đại Vận do dữ kiện lịch âm hoặc giờ sinh chưa xác định.';
  if (!hasUncertainty) {
    if (stemDir === null || gridDir === null || firstDaiHanAge === null || !menhPalace) {
      directionStatus = 'MISSING_DIRECTION_DATA';
      directionNoticeVi = 'Chưa đủ dữ liệu thiên can năm sinh, giới tính hoặc dãy Đại hạn nguyên cục để xác minh chiều thuận/nghịch; tạm giữ bảng đối chiếu DV-1/DV-4.';
    } else if (stemDir !== gridDir) {
      directionStatus = 'DIRECTION_MISMATCH';
      directionNoticeVi = 'Chiều thuận/nghịch suy từ can năm sinh và giới tính không khớp thứ tự Đại hạn trên lá số; tạm giữ bảng đối chiếu DV-1/DV-4 để tránh suy đoán.';
    } else {
      direction = stemDir;
      directionStatus = 'CONSISTENT';
      directionNoticeVi = direction === 1
        ? 'Thuận hành (Dương Nam / Âm Nữ) — đã đối chiếu khớp giữa can năm sinh, giới tính và dãy cung.'
        : 'Nghịch hành (Âm Nam / Dương Nữ) — đã đối chiếu khớp giữa can năm sinh, giới tính và dãy cung.';
    }
  }

  const nominalAgeParsed = parseStrictIntInRange(viewOptions?.nominalAge, 1, 150);
  const canCompareDaiVan = !hasUncertainty && direction !== null && firstDaiHanAge !== null && Boolean(menhPalace);
  let activeLookupAge = null;
  let ageLookup = Object.freeze({
    status: 'HELD_UNCERTAIN',
    nominalAge: null,
    activePeriodIndex: null,
    noticeVi: directionNoticeVi,
  });

  if (!hasNatalHold && nominalAgeParsed.invalid) {
    ageLookup = Object.freeze({
      status: 'INVALID_AGE',
      nominalAge: null,
      activePeriodIndex: null,
      noticeVi: 'Tuổi mụ đối chiếu không hợp lệ (cần số nguyên từ 1 đến 150).',
    });
  } else if (canCompareDaiVan) {
    if (!nominalAgeParsed.empty) {
      activeLookupAge = nominalAgeParsed.value;
    } else if (derivedNominalAge !== null) {
      activeLookupAge = derivedNominalAge;
    } else if (viewYearBeforeBirth) {
      ageLookup = Object.freeze({
        status: 'BEFORE_BIRTH_YEAR',
        nominalAge: null,
        activePeriodIndex: null,
        noticeVi: 'Năm xem trước năm sinh — tuổi mụ nhỏ hơn 1, nằm ngoài bảng Đại hạn (12 đại vận).',
      });
    } else if (viewYearAfterMaxAge) {
      ageLookup = Object.freeze({
        status: 'AFTER_LAST_DECADE',
        nominalAge: rawAgeFromViewYear,
        activePeriodIndex: null,
        noticeVi: `Tuổi mụ ước tính (${rawAgeFromViewYear}) vượt quá mốc kết thúc Đại vận thứ 12 (${firstDaiHanAge + 119} tuổi) — nằm ngoài bảng Đại hạn.`,
      });
    } else {
      ageLookup = Object.freeze({
        status: 'NOT_SELECTED',
        nominalAge: null,
        activePeriodIndex: null,
        noticeVi: null,
      });
    }
  }

  const temporalReadingsCoverage = viewOptions?.chartReadings?.status === 'available' && !calendarBoundaryUncertain
    ? computePalaceCoverageByFnId(viewOptions.chartReadings, {
      calendarUncertain: calendarBoundaryUncertain,
      readingsStatus: viewOptions.chartReadings.status,
    })
    : null;

  const buildPalaceNatalBaseline = (palace) => {
    if (!palace) {
      return Object.freeze({
        labelVi: 'Dữ kiện nguyên cục (không phải dự đoán vận hạn)',
        majorStarNames: Object.freeze([]),
        isVoChinhDieu: true,
        tuanTrietMarkers: Object.freeze([]),
        hasNatalReleasedReading: null,
        natalReleasedCount: null,
      });
    }
    const fnId = functionPalaceId(palace);
    const majors = majorStarsOf(palace).map((s) => s.name);
    const cov = temporalReadingsCoverage && fnId ? (temporalReadingsCoverage.get(fnId) || null) : null;
    return Object.freeze({
      labelVi: 'Dữ kiện nguyên cục (không phải dự đoán vận hạn)',
      majorStarNames: Object.freeze(majors),
      isVoChinhDieu: majors.length === 0,
      tuanTrietMarkers: describePalaceTuanTriet(palace).markers,
      hasNatalReleasedReading: temporalReadingsCoverage ? Boolean((cov?.totalCount ?? 0) > 0) : null,
      natalReleasedCount: temporalReadingsCoverage ? (cov?.totalCount ?? 0) : null,
    });
  };

  const comparisonRows = canCompareDaiVan
    ? Array.from({ length: 12 }, (_, k) => {
      const startAge = firstDaiHanAge + k * 10;
      const endAge = startAge + 9;
      const dv1Pos = wrap12(menhPalace.id + direction * (k + 1));
      const dv4Pos = wrap12(menhPalace.id + direction * k);
      const dv1Palace = chart.palaces[dv1Pos] || null;
      const dv4Palace = chart.palaces[dv4Pos] || null;
      const isActive = Boolean(activeLookupAge !== null && activeLookupAge >= startAge && activeLookupAge <= endAge);
      return Object.freeze({
        periodIndex: k,
        startAge,
        endAge,
        ageRange: `${startAge}–${endAge}`,
        isActive,
        dv1Classical: Object.freeze({
          position: dv1Pos,
          title: dv1Palace ? palaceTitle(dv1Palace) : `Vị trí ${dv1Pos}`,
          branchName: dv1Palace?.branchName || BRANCH_NAMES_1_12[dv1Pos],
          adoption: 'NOT_ADOPTED',
          winner: null,
          decadeStem: null,
          natalBaseline: buildPalaceNatalBaseline(dv1Palace),
        }),
        dv4Modern: Object.freeze({
          position: dv4Pos,
          title: dv4Palace ? palaceTitle(dv4Palace) : `Vị trí ${dv4Pos}`,
          branchName: dv4Palace?.branchName || BRANCH_NAMES_1_12[dv4Pos],
          adoption: 'NOT_ADOPTED',
          winner: null,
          decadeStem: null,
          natalBaseline: buildPalaceNatalBaseline(dv4Palace),
        }),
      });
    })
    : [];

  if (canCompareDaiVan && activeLookupAge !== null) {
    const lastEndAge = firstDaiHanAge + 119;
    if (activeLookupAge < firstDaiHanAge) {
      ageLookup = Object.freeze({
        status: 'BEFORE_FIRST_DECADE',
        nominalAge: activeLookupAge,
        activePeriodIndex: null,
        noticeVi: `Tuổi mụ ${activeLookupAge} chưa tới mốc khởi Đại vận đầu tiên (${firstDaiHanAge} tuổi) — nằm ngoài bảng Đại hạn. Giai đoạn trước Cục không áp dụng Đồng Hạn.`,
      });
    } else if (activeLookupAge > lastEndAge) {
      ageLookup = Object.freeze({
        status: 'AFTER_LAST_DECADE',
        nominalAge: activeLookupAge,
        activePeriodIndex: null,
        noticeVi: `Tuổi mụ ${activeLookupAge} vượt quá mốc kết thúc Đại vận thứ 12 (${lastEndAge} tuổi) — nằm ngoài bảng Đại hạn.`,
      });
    } else {
      const periodIndex = Math.floor((activeLookupAge - firstDaiHanAge) / 10);
      const row = comparisonRows[periodIndex];
      ageLookup = Object.freeze({
        status: 'IN_DECADE',
        nominalAge: activeLookupAge,
        activePeriodIndex: periodIndex,
        noticeVi: `Tuổi mụ ${activeLookupAge} thuộc đại vận thứ ${periodIndex + 1} (${row.ageRange} tuổi): DV-1 cổ điển (chưa phê duyệt) tại cung ${row.dv1Classical.title} (${row.dv1Classical.branchName}) · DV-4 hiện đại (chưa phê duyệt) tại cung ${row.dv4Modern.title} (${row.dv4Modern.branchName}).`,
      });
    }
  }

  const tieuVan = Object.freeze({
    held: true,
    status: 'WITHHELD_NOT_ADOPTED',
    label: 'Tiểu Vận (giữ trạng thái chưa mở)',
    schoolDivergenceNoticeVi: 'Các trường phái khác nhau về chiều đếm thuận/nghịch theo âm dương nam nữ và cung khởi Tiểu Vận (tam hợp năm sinh so với quy ước phần mềm hiện đại). Hệ thống giữ trạng thái chưa áp dụng, không chọn phái thắng và không phát hành lời luận Tiểu Vận.',
    badgeId: 'unresolved',
  });

  const dauQuan = Object.freeze({
    held: true,
    status: 'BLOCKED',
    label: 'Đẩu Quân (giữ trạng thái chưa mở)',
    noteVi: 'Chưa đủ chứng cứ nguồn đồng thuận cho quy tắc an cung Đẩu Quân theo năm xem; giữ trạng thái chưa xác định.',
    badgeId: 'unresolved',
  });

  const nguyetHan = Object.freeze({
    held: true,
    status: 'BLOCKED',
    label: 'Nguyệt Hạn (giữ trạng thái chưa mở)',
    noteVi: 'Phụ thuộc điểm khởi Đẩu Quân và phép đếm tháng theo từng hệ phái nên chưa mở tính toán hay lời luận.',
    badgeId: 'unresolved',
  });

  const tuHoaVanHan = Object.freeze({
    held: true,
    status: 'WITHHELD',
    label: 'Tứ Hóa vận hạn (Đại Vận / Lưu Niên / Tiểu Hạn)',
    noteVi: 'Chưa áp dụng Tứ Hóa động theo vận hạn; hiện chỉ hiển thị cấu trúc Tứ Hóa nguyên cục.',
    badgeId: 'unresolved',
  });

  const hourMissingOrUnknown = Boolean(
    effectiveBirth
    && typeof effectiveBirth === 'object'
    && (
      effectiveBirth.hourUnknown === true
      || effectiveBirth.hour === undefined
      || effectiveBirth.hour === null
      || effectiveBirth.hour === ''
    ),
  );
  const e4bNoticeVi = boundary.e4bWindowStatus === 'PRE_TET_POST_LAP_XUAN'
    ? 'Mốc ngày nằm sau tiết Lập Xuân nhưng trước giao thừa Tết Âm lịch (khác biệt cách xác định năm giữa lịch tiết khí và lịch Tết); hiện chỉ ghi nhận quy ước năm Tết và giữ cảnh báo ranh giới chuyển năm.'
    : boundary.e4bWindowStatus === 'POST_TET_PRE_LAP_XUAN'
      ? 'Mốc ngày nằm sau giao thừa Tết Âm lịch nhưng trước tiết Lập Xuân (khác biệt cách xác định năm giữa lịch Tết và lịch tiết khí); hiện chỉ ghi nhận quy ước năm Tết và giữ cảnh báo ranh giới chuyển năm.'
      : 'Mốc ngày nằm trong vùng giao thoa xấp xỉ tiết Lập Xuân (3–5/2) và ranh giới Tết Âm lịch; hiện chỉ ghi nhận quy ước năm Tết và giữ cảnh báo ranh giới chuyển năm.';
  const boundaryDisclosures = Object.freeze([
    ...(has1984Disclosure
      ? [Object.freeze({
        id: 'year_1984_utc7_utc8',
        titleVi: 'Lưu ý lịch năm 1984 (UTC+7 so với UTC+8)',
        noticeVi: 'Năm 1984 có sai khác múi giờ UTC+7 Việt Nam so với UTC+8 (bao gồm khác biệt ngày sóc và tháng 10 nhuận); hệ thống giữ nguyên quy ước lịch Việt Nam UTC+7 và không suy đoán vận hạn công khai.',
      })]
      : []),
    ...(viewDateInfo.hasView1984Disclosure && !has1984Disclosure
      ? [Object.freeze({
        id: 'view_year_1984_utc7_utc8',
        titleVi: 'Lưu ý ngày xem năm 1984 (UTC+7 so với UTC+8)',
        noticeVi: 'Ngày xem thuộc năm 1984 có sai khác múi giờ UTC+7 Việt Nam so với UTC+8; tọa độ vận hạn tại vùng sai khác tạm giữ ở trạng thái chờ trong khi dữ kiện nguyên cục không đổi.',
      })]
      : []),
    ...(isLeapDay15
      ? [Object.freeze({
        id: 'leap_day_15',
        titleVi: 'Lưu ý ngày 15 tháng nhuận âm lịch',
        noticeVi: 'Ngày 15 tháng nhuận có bất đồng quy ước tách nửa tháng đầu/cuối giữa các phái; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ không hiển thị.',
      })]
      : []),
    ...(isViewLeapDay15
      ? [Object.freeze({
        id: 'view_leap_day_15',
        titleVi: 'Lưu ý ngày 15 tháng nhuận ở ngày xem',
        noticeVi: 'Ngày xem rơi vào ngày 15 tháng nhuận có bất đồng quy ước tách nửa tháng đầu/cuối giữa các phái; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ không hiển thị.',
      })]
      : []),
    ...(!isViewLeapDay15 && isViewLeapFirstHalf
      ? [Object.freeze({
        id: 'view_leap_first_half',
        titleVi: 'Lưu ý nửa đầu tháng nhuận ở ngày xem',
        noticeVi: 'Ngày xem nằm trong nửa đầu tháng nhuận âm lịch (từ mùng 1 đến ngày 15); tọa độ Lưu Thái Tuế và Đại Vận tạm giữ ở trạng thái chờ trong khi dữ kiện nguyên cục vẫn giữ nguyên.',
      })]
      : []),
    ...(isE4bBoundary
      ? [Object.freeze({
        id: 'e4b_tet_lap_xuan',
        titleVi: 'Lưu ý ranh giới Tết Âm lịch và tiết Lập Xuân',
        noticeVi: e4bNoticeVi,
      })]
      : []),
    ...(viewDateInfo.isViewE4bBoundary
      ? [Object.freeze({
        id: 'view_e4b_tet_lap_xuan',
        titleVi: 'Lưu ý ranh giới Tết Âm lịch và tiết Lập Xuân ở ngày xem',
        noticeVi: 'Ngày xem nằm trong vùng giao thoa giữa giao thừa Tết Âm lịch và tiết Lập Xuân; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ để tránh suy đoán chuyển năm, còn dữ kiện nguyên cục vẫn giữ nguyên.',
      })]
      : []),
    ...(viewDateInfo.isViewCalendarUncertain
      ? [Object.freeze({
        id: 'view_calendar_boundary',
        titleVi: 'Lưu ý ranh giới lịch âm ở ngày xem',
        noticeVi: 'Ngày xem nằm gần ranh giới chuyển tháng hoặc chuyển năm âm lịch theo quy ước UTC+7; tọa độ vận hạn tạm giữ, dữ kiện nguyên cục vẫn giữ nguyên.',
      })]
      : []),
    ...(viewDateInfo.viewPrecedesBirthDate
      ? [Object.freeze({
        id: 'view_precedes_birth_date',
        titleVi: 'Ngày xem sớm hơn ngày sinh',
        noticeVi: 'Ngày dương lịch cần xem sớm hơn ngày sinh nên không tạo tọa độ vận hạn; dữ kiện nguyên cục vẫn giữ nguyên.',
      })]
      : []),
  ]);

  let temporalReasonCode = effectiveCalendar?.reason || null;
  if (!temporalReasonCode) {
    if (calendarBoundaryUncertain) {
      temporalReasonCode = boundary.isLunarYearUncertain
        ? 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        : 'CALENDAR_CERTAINTY_NOT_COMPUTED';
    } else if (isLeapDay15) {
      temporalReasonCode = 'LEAP_MONTH_DAY15_SPLIT_CONFLICT';
    } else if (isLeapFirstHalf) {
      temporalReasonCode = 'LEAP_MONTH_DAY_LE_15_HOLD';
    } else if (hourUncertain) {
      temporalReasonCode = hourMissingOrUnknown
        ? 'HOUR_UNKNOWN'
        : (boundary.isLateTy23 ? 'DUAL_CANDIDATE_LATE_TY_BOUNDARY' : 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY');
    } else if (isE4bBoundary) {
      temporalReasonCode = 'E4B_TET_VS_LAP_XUAN_HOLD';
    } else if (is1984Utc7VsUtc8) {
      temporalReasonCode = 'CALENDAR_1984_UTC7_VS_UTC8_HOLD';
    } else if (viewDateInfo.invalidViewDateInput) {
      temporalReasonCode = 'INVALID_VIEW_DATE';
    } else if (viewDateInfo.viewPrecedesBirthDate) {
      temporalReasonCode = 'VIEW_PRECEDES_BIRTH_DATE';
    } else if (viewDateInfo.isViewLunarYearUncertain) {
      temporalReasonCode = 'VIEW_CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN';
    } else if (viewDateInfo.isViewCalendarUncertain) {
      temporalReasonCode = 'VIEW_CALENDAR_CERTAINTY_NOT_COMPUTED';
    } else if (isViewLeapDay15) {
      temporalReasonCode = 'VIEW_LEAP_MONTH_DAY15_SPLIT_CONFLICT';
    } else if (isViewLeapFirstHalf) {
      temporalReasonCode = 'VIEW_LEAP_MONTH_DAY_LE_15_HOLD';
    } else if (viewDateInfo.isViewE4bBoundary) {
      temporalReasonCode = 'E4B_TET_VS_LAP_XUAN_HOLD';
    } else if (viewDateInfo.isView1984Divergent) {
      temporalReasonCode = 'CALENDAR_1984_UTC7_VS_UTC8_HOLD';
    }
  }

  const calendarUncertainty = Object.freeze({
    hasUncertainty,
    held: hasUncertainty,
    holdScope,
    natalHoldActive: hasNatalHold,
    viewHoldActive: hasViewHold,
    viewOnlyTemporalHold: holdScope === 'VIEW_ONLY',
    viewHoldReasons: viewDateInfo.viewHoldReasons,
    calendarUncertain: calendarBoundaryUncertain || isLeapFirstHalf || isViewLeapFirstHalf || viewDateInfo.isViewCalendarUncertain,
    hourUncertain,
    has1984Utc7VsUtc8: is1984Utc7VsUtc8 || viewDateInfo.isView1984Divergent,
    hasLeapDay15: isLeapDay15,
    hasViewLeapDay15: isViewLeapDay15,
    hasE4bBoundary: isE4bBoundary || viewDateInfo.isViewE4bBoundary,
    e4bWindowStatus: isE4bBoundary ? boundary.e4bWindowStatus : viewDateInfo.viewE4bWindowStatus,
    boundaryDisclosures,
    reasonCode: temporalReasonCode,
    noticeVi: isLeapDay15
      ? 'Ngày 15 tháng nhuận nằm tại ranh giới tranh chấp giữa các phái; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ ở trạng thái chờ.'
      : isLeapFirstHalf
        ? 'Ngày nằm trong nửa đầu tháng nhuận âm lịch; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ ở trạng thái chờ.'
        : calendarBoundaryUncertain && hourUncertain
          ? 'Ngày âm lịch và giờ sinh đều nằm gần ranh giới chuyển đổi; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ, không suy đoán sự kiện.'
          : calendarBoundaryUncertain
            ? 'Ngày sinh gần ranh giới chuyển tháng âm lịch hoặc tiết khí (quanh nửa đêm UTC+7); tọa độ Lưu Thái Tuế và Đại Vận tạm giữ.'
            : hourUncertain
              ? 'Giờ sinh nằm gần ranh giới canh giờ hoặc chưa xác định rõ; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ cho tới khi xác nhận giờ sinh.'
              : isE4bBoundary
                ? 'Ngày nằm trong vùng giao thoa Tết Âm lịch và tiết Lập Xuân; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ ở trạng thái chờ đối chiếu.'
                : is1984Utc7VsUtc8
                  ? 'Năm 1984 có sai khác múi giờ UTC+7 so với UTC+8; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ ở trạng thái chờ đối chiếu.'
                  : viewDateInfo.invalidViewDateInput
                    ? 'Ngày hoặc tháng xem nhập chưa hợp lệ hoặc chưa đầy đủ (cần đủ Năm, Tháng, Ngày dương lịch hợp lệ); tọa độ vận hạn tạm giữ.'
                    : viewDateInfo.viewPrecedesBirthDate
                      ? 'Ngày xem sớm hơn ngày sinh nên tọa độ Lưu Thái Tuế và Đại Vận tạm giữ; các thông tin nguyên cục vẫn giữ nguyên.'
                      : isViewLeapDay15
                        ? 'Ngày xem rơi vào ngày 15 tháng nhuận tại ranh giới tranh chấp giữa các phái; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ ở trạng thái chờ.'
                        : isViewLeapFirstHalf
                          ? 'Ngày xem nằm trong nửa đầu tháng nhuận âm lịch; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ ở trạng thái chờ.'
                          : viewDateInfo.isViewCalendarUncertain
                            ? 'Ngày xem nằm gần ranh giới lịch âm theo quy ước UTC+7; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ ở trạng thái chờ.'
                            : viewDateInfo.isViewE4bBoundary
                              ? 'Ngày xem nằm trong vùng giao thoa Tết Âm lịch và tiết Lập Xuân; tọa độ Lưu Thái Tuế và Đại Vận tạm giữ ở trạng thái chờ (dữ kiện nguyên cục không bị ảnh hưởng).'
                              : viewDateInfo.isView1984Divergent
                                ? 'Ngày xem thuộc vùng sai khác lịch năm 1984 (UTC+7 so với UTC+8); tọa độ Lưu Thái Tuế và Đại Vận tạm giữ ở trạng thái chờ (dữ kiện nguyên cục không bị ảnh hưởng).'
                                : boundaryDisclosures.length > 0
                                  ? 'Lịch âm và giờ sinh đủ điều kiện tính theo quy ước UTC+7, nhưng có lưu ý ranh giới lịch cần đối chiếu bên dưới.'
                                  : 'Lịch âm và giờ sinh nằm ngoài vùng ranh giới bất định theo quy ước UTC+7.',
  });

  const periodStatusLabels = Object.freeze([
    {
      id: 'dai_van',
      name: 'Đại Vận (chu kỳ 10 năm)',
      statusLabel: hasUncertainty
        ? 'Tạm giữ — dữ kiện lịch hoặc giờ sinh chưa xác định rõ'
        : direction === null
          ? 'Tạm giữ — chưa xác minh được chiều thuận/nghịch Đại Vận trên lá số'
          : (firstDaiHanAge !== null
            ? `Khởi ${firstDaiHanAge} tuổi · đối chiếu song song 2 quy ước (chưa chọn phái thắng)`
            : 'Đối chiếu song song 2 quy ước (chưa chọn phái thắng)'),
      badgeId: hasUncertainty || direction === null ? 'unresolved' : 'school_specific',
      held: hasUncertainty || direction === null,
    },
    {
      id: 'luu_nien_luu_thai_tue',
      name: 'Lưu Niên / Lưu Thái Tuế',
      statusLabel: hasUncertainty
        ? 'Tạm giữ — không hiển thị tọa độ Lưu Thái Tuế khi lịch hoặc giờ sinh bất định'
        : (luuThaiTuePalace
          ? `Tọa độ Lưu Thái Tuế tại cung ${palaceTitle(luuThaiTuePalace)} (chỉ vị trí địa chi năm xem)`
          : 'Chọn địa chi năm xem để xem tọa độ Lưu Thái Tuế (chưa có lời luận Lưu Niên)'),
      badgeId: hasUncertainty ? 'unresolved' : 'structural_analysis',
      held: hasUncertainty,
    },
    {
      id: 'tieu_van',
      name: 'Tiểu Vận',
      statusLabel: 'Chưa mở — giữ ranh giới khác biệt trường phái theo giới tính & âm dương',
      badgeId: 'unresolved',
      held: true,
    },
    {
      id: 'dau_quan',
      name: 'Đẩu Quân',
      statusLabel: 'Chưa mở — giữ trạng thái chưa xác định',
      badgeId: 'unresolved',
      held: true,
    },
    {
      id: 'nguyet_han',
      name: 'Nguyệt Hạn',
      statusLabel: 'Chưa mở — giữ trạng thái chưa xác định',
      badgeId: 'unresolved',
      held: true,
    },
    {
      id: 'tu_hoa_van_han',
      name: 'Tứ Hóa vận hạn',
      statusLabel: 'Chưa mở — chỉ áp dụng cấu trúc Tứ Hóa nguyên cục',
      badgeId: 'unresolved',
      held: true,
    },
  ]);

  const activeRow = ageLookup.activePeriodIndex !== null
    ? (comparisonRows[ageLookup.activePeriodIndex] || null)
    : null;
  const menhMajorNames = majorStarsOf(menhPalace).map((s) => s.name);
  const thanPalaceForInvariant = chart?.thanId ? chart.palaces?.[chart.thanId] : null;
  const adjacentStartPalaceVi = direction === 1
    ? 'Phụ mẫu'
    : direction === -1
      ? 'Huynh đệ'
      : 'Phụ mẫu hoặc Huynh đệ';
  const daiVanConventions = Object.freeze({
    cucNumber,
    cucName,
    startAgeConventionDisputeCode: 'START_AGE_CUC_VS_CUC_MINUS_1_CONVENTION',
    dv4FormulaVi: cucNumber !== null
      ? `DV-4 (hiện đại): khởi tại cung Mệnh với mốc tuổi mụ bằng số Cục (${cucNumber} tuổi), tiến/lùi theo chiều thuận/nghịch mỗi 10 năm.`
      : 'DV-4 (hiện đại): khởi tại cung Mệnh với mốc tuổi mụ bằng số Cục, mỗi đại vận 10 năm.',
    dv1FormulaVi: cucNumber !== null
      ? `DV-1 (cổ điển Toàn Thư): khởi tại cung kế cận cung Mệnh (${adjacentStartPalaceVi}) với mốc tuổi mụ bằng số Cục (${cucNumber} tuổi), không khởi tại cung Mệnh.`
      : 'DV-1 (cổ điển Toàn Thư): khởi tại cung kế cận cung Mệnh (Phụ mẫu hoặc Huynh đệ) với mốc tuổi mụ bằng số Cục.',
    startAgeConventionNoticeVi: cucNumber !== null
      ? `Bất đồng mốc tuổi khởi đầu (Cục so với Cục − 1): quy ước tuổi mụ khởi đại vận đầu tại tuổi bằng số Cục (${cucNumber} tuổi), trong khi một số tài liệu đối chiếu tuổi dương tại mốc Cục − 1 (${cucNumber - 1} tuổi). Hệ thống giữ nguyên mốc tuổi mụ theo số Cục để đối chiếu vị trí cung và không chọn phái thắng.`
      : 'Bất đồng mốc tuổi khởi đầu (Cục so với Cục − 1): các trường phái có thể đối chiếu mốc tuổi mụ bằng số Cục hoặc mốc tuổi dương Cục − 1; hệ thống không chọn phái thắng.',
  });

  // F4: Never emit rawCucNumber, cucName, or fixed Mệnh/Thân claims when hasNatalHold === true
  // (consistent with cucNumber: null and backend sharedTemporalDisplay.js).
  const invariantFactsVi = hasNatalHold
    ? Object.freeze([
      'Cung Mệnh, lớp phủ Thân và số Cục đang tạm giữ do dữ kiện lịch âm hoặc giờ sinh nguyên cục chưa chắc chắn.',
      'Các nhận định nguyên cục và tọa độ vận hạn đều giữ trạng thái chưa xác định cho tới khi làm rõ ranh giới lịch hoặc giờ sinh.',
    ])
    : Object.freeze([
      `Cung Mệnh (${menhPalace ? `${palaceTitle(menhPalace)} · ${menhPalace.branchName || BRANCH_NAMES_1_12[menhPalace.id]}` : 'chưa xác định'}): ${menhMajorNames.length ? menhMajorNames.join(', ') : 'Vô Chính Diệu'} — không đổi khi đổi năm/ngày xem.`,
      `Lớp phủ Thân (${thanPalaceForInvariant ? `Thân cư ${palaceTitle(thanPalaceForInvariant)}` : 'chưa xác định'}) và Cục (${cucName || (rawCucNumber ? `Cục ${rawCucNumber}` : 'chưa xác định')}) — giữ cố định nguyên cục.`,
      'Vị trí 12 cung, chính tinh, phụ tinh, Tuần/Triệt và Tứ Hóa nguyên cục — không đổi theo thời điểm xem.',
      'Các chủ đề nguyên cục (Chủ đề 1–6) và diễn giải đã phát hành nguyên cục — vẫn giữ nguyên ngay cả khi thời điểm xem rơi vào vùng tạm giữ.',
    ]);

  const changedVsInvariant = Object.freeze({
    invariantFactsVi,
    timeDependentFactsVi: Object.freeze([
      hasUncertainty
        ? 'Tọa độ Lưu Thái Tuế: đang tạm giữ do ranh giới lịch, giờ sinh hoặc ngày xem chưa chắc chắn.'
        : (luuThaiTuePalace
          ? `Tọa độ Lưu Thái Tuế thay đổi theo chi năm xem: hiện tại chi ${effectiveBranch} tại cung ${palaceTitle(luuThaiTuePalace)} (chỉ tọa độ tính toán).`
          : 'Tọa độ Lưu Thái Tuế thay đổi theo địa chi năm xem (chưa chọn năm hoặc địa chi xem).'),
      hasUncertainty
        ? 'Đại vận đang đối chiếu (DV-1 / DV-4): đang tạm giữ.'
        : (activeRow
          ? `Tuổi mụ ${ageLookup.nominalAge} ứng với Đại vận ${activeRow.periodIndex + 1} (${activeRow.ageRange} tuổi): DV-1 tại ${activeRow.dv1Classical.title} (${activeRow.dv1Classical.branchName}) · DV-4 tại ${activeRow.dv4Modern.title} (${activeRow.dv4Modern.branchName}).`
          : 'Đại vận đang đối chiếu thay đổi khi nhập năm xem hoặc tuổi mụ (chưa chọn tuổi mụ đối chiếu).'),
      viewDateInfo.hasFullViewDate
        ? `Ranh giới ngày xem dương lịch (${viewDay}/${viewMonth}/${viewYear}): ${hasViewHold ? 'đang tạm giữ tọa độ vận hạn' : 'nằm ngoài vùng ranh giới bất định UTC+7'}.`
        : 'Ranh giới ngày xem (Tết/Lập Xuân, năm 1984 UTC+7/UTC+8, tháng nhuận) chỉ kích hoạt khi nhập đủ Năm–Tháng–Ngày xem.',
    ]),
  });

  return {
    holdScope,
    luuThaiTue: !hasUncertainty && luuThaiTuePalace
      ? {
        branch: effectiveBranch,
        position: luuThaiTuePos,
        palaceTitle: palaceTitle(luuThaiTuePalace),
        note: 'Vị trí Lưu Thái Tuế theo địa chi năm xem (chỉ là tọa độ tính toán, không phải lời luận hay dự đoán).',
      }
      : null,
    solarYearContext,
    ageLookup,
    daiVanParallel: {
      held: hasUncertainty,
      holdNoticeVi: hasUncertainty
        ? 'Tạm giữ tọa độ Đại Vận và Lưu Thái Tuế do dữ kiện lịch âm hoặc giờ sinh chưa xác định.'
        : null,
      adoption: 'NOT_ADOPTED',
      winner: null,
      direction,
      directionStatus,
      directionNoticeVi,
      firstAge: firstDaiHanAge,
      cucNumber,
      cucName,
      conventions: daiVanConventions,
      activeRow,
      classicalLabel: 'Quy ước cổ điển Toàn Thư (khởi từ số Cục tại cung kế cận theo chiều thuận/nghịch: Phụ Mẫu hoặc Huynh Đệ, không khởi tại cung Mệnh; mỗi đại vận 10 năm)',
      modernLabel: 'Quy ước hiện đại đối chiếu (tính theo hồ sơ phần mềm khi nhập tuổi mụ ở công cụ đối chiếu)',
      decades: daiVanDecades,
      comparisonRows,
    },
    changedVsInvariant,
    filteredSurfaceDisclosures: TEMPORAL_FILTERED_SURFACE_DISCLOSURES,
    tieuVan,
    dauQuan,
    nguyetHan,
    tuHoaVanHan,
    calendarUncertainty,
    periodStatusLabels,
    heldItems: Object.freeze([
      { name: 'Tiểu Vận', status: tieuVan.schoolDivergenceNoticeVi },
      { name: 'Đẩu Quân', status: 'Chưa đủ chứng cứ / chưa xác định (chưa mở quy tắc vận hạn)' },
      { name: 'Nguyệt Hạn', status: 'Chưa đủ chứng cứ / chưa xác định (chưa mở quy tắc vận hạn)' },
      { name: 'Tứ Hóa vận hạn (Đại Vận / Lưu Niên / Tiểu Hạn)', status: 'Chưa đủ chứng cứ / chưa xác định (chỉ áp dụng Tứ Hóa nguyên cục)' },
    ]),
    temporalProseAllowed: false,
  };
}

/**
 * Layer 11: Controlled whole-chart structural summary.
 * Narrow Tử Tức Vô Chính Diệu check (borrowedStarsMutateOccupancy: false), 6+1 canonical axes,
 * real knowledgeCounts, analyticalOverlay (+1 Lớp phủ Thân), and 7 traceable thematicBuckets
 * — ZERO polarity netting, ZERO score, ZERO free-form prose, ZERO deterministic predictions!
 */
export function buildControlledSummaryModel(chart, chartReadings, schoolViewId = 'nam_phai', formations = [], calendar = null, lunarInfo = null, birthInfo = null, options = null) {
  const activeSchool = SCHOOL_VIEWS.find((s) => s.id === schoolViewId) || SCHOOL_VIEWS[0];
  const tuTucPalace = palaceByFunctionId(chart, 'tu_tuc');
  const tuTucMajors = majorStarsOf(tuTucPalace);
  const tuTucOpp = tuTucPalace ? chart?.palaces?.[wrap12(tuTucPalace.id + 6)] : null;
  const tuTucOppMajors = majorStarsOf(tuTucOpp);
  const tuTucStars = Array.isArray(tuTucPalace?.stars) ? tuTucPalace.stars : [];
  const tuTucStarsValid = isValidD5PalaceStars(tuTucPalace);
  const tuTucOppStarsValid = isValidD5PalaceStars(tuTucOpp);
  const tuTucRSectionStars = tuTucStars.filter((s) => {
    const id = contextualStarId(s);
    return Boolean(id && R_SECTION_ROSTER_SET.has(id));
  });
  const tuTucRSectionEmpty = tuTucPalace && tuTucStarsValid ? tuTucRSectionStars.length === 0 : null;
  const tuTucTargetHasTuanTriet = hasTuanTrietMarker(tuTucPalace);
  const tuTucOppositeHasTuanTriet = hasTuanTrietMarker(tuTucOpp);
  const tuTucIsVcd = Boolean(tuTucPalace) && tuTucMajors.length === 0;
  let d5Trigger = 'UNRESOLVED';
  let d5Status = 'UNRESOLVED';
  let d5Reason = 'INSUFFICIENT_FACTS';
  if (tuTucPalace && tuTucStarsValid && (!tuTucOpp || tuTucOppStarsValid)) {
    if (tuTucMajors.length > 0) {
      d5Trigger = 'NO_MATCH';
      d5Status = 'NOT_APPLICABLE';
      d5Reason = 'MAIN_STAR_PRESENT';
    } else if (!tuTucRSectionEmpty) {
      d5Trigger = 'NO_MATCH';
      d5Status = 'NOT_APPLICABLE';
      d5Reason = 'R_SECTION_OCCUPIED';
    } else if (tuTucTargetHasTuanTriet) {
      d5Trigger = 'UNRESOLVED';
      d5Status = 'UNRESOLVED';
      d5Reason = 'TUAN_TRIET_UNCERTAINTY';
    } else if (tuTucOppositeHasTuanTriet) {
      d5Trigger = 'MATCH';
      d5Status = 'UNRESOLVED';
      d5Reason = 'TUAN_TRIET_UNCERTAINTY';
    } else if (!tuTucOpp) {
      d5Trigger = 'MATCH';
      d5Status = 'UNRESOLVED';
      d5Reason = 'INSUFFICIENT_FACTS';
    } else {
      d5Trigger = 'MATCH';
      d5Status = 'BORROWING_CONTEXT_ONLY';
      d5Reason = null;
    }
  }

  const thanPalace = chart?.thanId ? chart.palaces?.[chart.thanId] : null;
  const menhPalace = (chart?.menhId && chart.palaces?.[chart.menhId]) || palaceByFunctionId(chart, 'menh');
  const menhMajors = majorStarsOf(menhPalace);
  const thienDiPalace = palaceByFunctionId(chart, 'thien_di');
  const thienDiMajors = majorStarsOf(thienDiPalace);
  const effectiveCalendar = calendar ?? chart?.calendar ?? null;
  const effectiveLunar = lunarInfo ?? chart?.lunarInfo ?? null;
  const effectiveBirth = birthInfo ?? chart?.input ?? null;
  const boundary = describeNatalBoundary(
    {
      calendar: effectiveCalendar,
      lunarInfo: effectiveLunar,
      normalizedChart: chart?.normalizedChart ?? options?.normalizedChart ?? null,
      input: effectiveBirth,
    },
  );
  const calendarUncertain = boundary.isCalendarBoundaryUncertain;
  const viewDateBoundary = evaluateViewDateBoundary(options, effectiveCalendar, effectiveBirth);
  // F-06: Propagate temporalModel.holdScope === 'NATAL' as well as 'VIEW_ONLY'.
  const natalTemporalHold = calendarUncertain
    || boundary.isHourUncertain
    || boundary.leapZone === 'days_1_14'
    || boundary.leapZone === 'day_15'
    || boundary.e4bWindow
    || boundary.is1984Divergent
    || options?.temporalModel?.holdScope === 'NATAL';
  const viewOnlyTemporalHold = !natalTemporalHold && (
    viewDateBoundary.hasViewHold
    || options?.temporalModel?.holdScope === 'VIEW_ONLY'
  );
  const hasTemporalUncertainty = natalTemporalHold
    || viewOnlyTemporalHold
    || Boolean(options?.temporalModel?.calendarUncertainty?.hasUncertainty);
  const temporalHoldScope = natalTemporalHold
    ? 'NATAL'
    : (viewOnlyTemporalHold ? 'VIEW_ONLY' : 'NONE');
  const axes = CANONICAL_SIX_AXES.map((axis) => {
    const pA = palaceByFunctionId(chart, axis.a);
    const pB = axis.b === 'than' ? thanPalace : palaceByFunctionId(chart, axis.b);
    const fnB = axis.b === 'than' ? (thanPalace ? functionPalaceId(thanPalace) : 'than') : axis.b;
    return {
      id: axis.id,
      contractAxisId: axis.contractAxisId,
      label: axis.label,
      palaceA: pA ? { position: pA.id, functionId: axis.a, title: palaceTitle(pA), branchName: pA.branchName, majors: majorStarsOf(pA).map((s) => s.name) } : null,
      palaceB: pB ? { position: pB.id, functionId: fnB, title: palaceTitle(pB), branchName: pB.branchName, majors: majorStarsOf(pB).map((s) => s.name) } : null,
    };
  });
  const tatAchPalace = palaceByFunctionId(chart, 'tat_ach');
  const phuMauPalace = palaceByFunctionId(chart, 'phu_mau');
  const standaloneTatAchAxis = {
    id: STANDALONE_TAT_ACH_AXIS.id,
    contractAxisId: STANDALONE_TAT_ACH_AXIS.contractAxisId,
    standaloneFocal: true,
    label: STANDALONE_TAT_ACH_AXIS.label,
    palaceA: tatAchPalace ? { position: tatAchPalace.id, functionId: 'tat_ach', title: palaceTitle(tatAchPalace), branchName: tatAchPalace.branchName, majors: majorStarsOf(tatAchPalace).map((s) => s.name) } : null,
    palaceB: phuMauPalace ? { position: phuMauPalace.id, functionId: 'phu_mau', title: palaceTitle(phuMauPalace), branchName: phuMauPalace.branchName, majors: majorStarsOf(phuMauPalace).map((s) => s.name) } : null,
  };
  const axes6Plus1 = [...axes, standaloneTatAchAxis];
  let releasedUnitCount = 0;
  let favourableCount = 0;
  let unfavourableCount = 0;
  let mixedOrNeutralCount = 0;
  let releasedPalaceCount = 0;
  let explicitCount = 0;
  let derivedCount = 0;
  let releasedFormationCount = 0;
  let notEvaluableCount = 0;
  let majorTotalCount = 0;
  let majorExplicitCount = 0;
  let majorDerivedCount = 0;
  let supportingTotalCount = 0;
  let supportingExplicitCount = 0;
  let supportingDerivedCount = 0;
  let supportingNotEvaluableCount = 0;
  let palacesWithSupportingCount = 0;
  const attributionSet = new Set();
  const provenanceNotes = new Set();

  const readingsStatus = chartReadings?.status ?? 'idle';
  const chartWideUncertain = Boolean(
    options?.chartWideUncertain
    || (
      readingsStatus === 'available'
      && chartReadings?.availability === 'not_evaluable'
      && !(chartReadings?.palaces ?? []).some((p) => (p.readings ?? []).length > 0)
    ),
  );
  const readingsUncertain = calendarUncertain || chartWideUncertain;
  const byPalaceStats = new Map();
  const releasedFormationsByPalace = new Map();
  if (!readingsUncertain && readingsStatus === 'available' && Array.isArray(chartReadings.palaces)) {
    for (const p of chartReadings.palaces) {
      let palaceHasReleased = false;
      const stats = {
        releasedCount: 0,
        majorReleasedCount: 0,
        supportingReleasedCount: 0,
        explicitCount: 0,
        derivedCount: 0,
        majorExplicitCount: 0,
        majorDerivedCount: 0,
        supportingExplicitCount: 0,
        supportingDerivedCount: 0,
        formationCount: 0,
        favourableCount: 0,
        unfavourableCount: 0,
        mixedOrNeutralCount: 0,
        notEvaluableCount: 0,
      };
      const sup = p.supportingSummary || null;
      const summarizedSupportingStarIds = new Set((sup?.stars || []).map((s) => s.starId));
      const seenFormationsInPalace = new Set();
      const palaceFormations = [];

      for (const r of p.readings || []) {
        if (r.availability === 'not_evaluable') {
          notEvaluableCount += 1;
          stats.notEvaluableCount += 1;
          continue;
        }
        if (r.availability !== 'released') continue;
        for (const item of r.interpretations || []) {
          if (typeof item.attributionVi === 'string' && item.attributionVi.trim()) {
            attributionSet.add(item.attributionVi.trim());
          }
          if (typeof item.provenance?.noteVi === 'string' && item.provenance.noteVi.trim()) {
            provenanceNotes.add(item.provenance.noteVi.trim());
          }
          if (item.regime === 'formation_peer') {
            const formKey = formationPeerDedupeKey(p.palaceId, item, `${item.starId}:${stats.formationCount}`);
            if (seenFormationsInPalace.has(formKey)) continue;
            seenFormationsInPalace.add(formKey);
            palaceHasReleased = true;
            releasedUnitCount += 1;
            releasedFormationCount += 1;
            stats.releasedCount += 1;
            stats.formationCount += 1;
            const label = (typeof item.formationName === 'string' && item.formationName.trim())
              ? item.formationName.trim()
              : (CONTEXT_STAR_NAMES[item.starId] || 'Cách cục đã phát hành');
            palaceFormations.push({
              key: formKey,
              palaceId: p.palaceId,
              palaceLabel: PALACE_LABELS[p.palaceId] || p.palaceId,
              name: label,
              polarity: item.polarity || 'neutral',
            });
          } else {
            // Avoid double-counting a supporting star already tallied in palace.supportingSummary.
            if (summarizedSupportingStarIds.has(item.starId)) continue;
            palaceHasReleased = true;
            releasedUnitCount += 1;
            majorTotalCount += 1;
            stats.releasedCount += 1;
            stats.majorReleasedCount += 1;
            if (item.regime === 'derived_rule' || item.regime === 'derived_fallback') {
              derivedCount += 1;
              majorDerivedCount += 1;
              stats.derivedCount += 1;
              stats.majorDerivedCount += 1;
            } else {
              explicitCount += 1;
              majorExplicitCount += 1;
              stats.explicitCount += 1;
              stats.majorExplicitCount += 1;
            }
          }
          if (item.polarity === 'favourable') {
            favourableCount += 1;
            stats.favourableCount += 1;
          } else if (item.polarity === 'unfavourable') {
            unfavourableCount += 1;
            stats.unfavourableCount += 1;
          } else {
            mixedOrNeutralCount += 1;
            stats.mixedOrNeutralCount += 1;
          }
        }
      }

      if (sup) {
        if (sup.releasedCount > 0) {
          palaceHasReleased = true;
          palacesWithSupportingCount += 1;
        }
        releasedUnitCount += sup.releasedCount;
        explicitCount += sup.explicitCount;
        derivedCount += sup.derivedCount;
        favourableCount += sup.favourableCount;
        unfavourableCount += sup.unfavourableCount;
        mixedOrNeutralCount += sup.mixedOrNeutralCount;
        notEvaluableCount += sup.notEvaluableCount;
        supportingTotalCount += sup.releasedCount;
        supportingExplicitCount += sup.explicitCount;
        supportingDerivedCount += sup.derivedCount;
        supportingNotEvaluableCount += sup.notEvaluableCount;
        stats.releasedCount += sup.releasedCount;
        stats.supportingReleasedCount += sup.releasedCount;
        stats.explicitCount += sup.explicitCount;
        stats.derivedCount += sup.derivedCount;
        stats.supportingExplicitCount += sup.explicitCount;
        stats.supportingDerivedCount += sup.derivedCount;
        stats.favourableCount += sup.favourableCount;
        stats.unfavourableCount += sup.unfavourableCount;
        stats.mixedOrNeutralCount += sup.mixedOrNeutralCount;
        stats.notEvaluableCount += sup.notEvaluableCount;
      }

      if (palaceHasReleased) releasedPalaceCount += 1;
      byPalaceStats.set(p.palaceId, stats);
      if (palaceFormations.length > 0) releasedFormationsByPalace.set(p.palaceId, palaceFormations);
    }
  }

  const readingsReady = readingsStatus === 'available' && !readingsUncertain;
  const fetchPendingOrFailedNotice = calendarUncertain
    ? 'Ranh giới ngày âm lịch chưa chắc chắn — giữ trạng thái chưa xác định cho các diễn giải nguyên cục.'
    : chartWideUncertain
      ? 'Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải đã phát hành cho toàn lá số.'
      : readingsStatus === 'loading'
        ? 'Đang tải diễn giải đã phát hành — chưa kết luận cung nào thiếu nội dung.'
        : readingsStatus === 'idle'
          ? 'Chưa tải dữ liệu diễn giải đã phát hành.'
          : 'Không tải được diễn giải đã phát hành — không coi lỗi tải là vắng mặt nội dung.';

  const safeFormations = Array.isArray(formations) ? formations : [];
  const knowledgeCounts = {
    explicitCount,
    derivedCount,
    releasedFormationCount,
    structuralFormationCount: safeFormations.length,
    palacesWithReadingsCount: releasedPalaceCount,
    totalReleasedUnits: releasedUnitCount,
    notEvaluableCount,
  };
  const coverageBreakdown = {
    major: {
      total: majorTotalCount,
      explicit: majorExplicitCount,
      derived: majorDerivedCount,
    },
    supporting: {
      total: supportingTotalCount,
      explicit: supportingExplicitCount,
      derived: supportingDerivedCount,
      notEvaluable: supportingNotEvaluableCount,
      palacesWithSupportingCount,
    },
    formations: {
      released: releasedFormationCount,
      structural: safeFormations.length,
    },
  };
  const cleanAttributions = [];
  const seenCleanAttr = new Set();
  for (const rawAttr of attributionSet) {
    const cleaned = rawAttr.replace(/^\s*Nguồn\s*:\s*/u, '').trim();
    if (cleaned && !seenCleanAttr.has(cleaned)) {
      seenCleanAttr.add(cleaned);
      cleanAttributions.push(cleaned);
    }
  }
  const provenanceSummary = {
    attributions: cleanAttributions,
    notes: [...provenanceNotes],
  };

  const layerTitleById = Object.fromEntries(READING_LAYERS.map((l) => [l.id, l]));
  // F1 / F-02: Gate natal Tứ Hóa attribution identically to Layers 1 & 8 (plus E-4b and 1984 natal boundary holds)
  // and match unanimous carriers strictly by carrier star name consistent with Layer 8.
  const tuHoaBoundaryHeld = readingsUncertain
    || boundary.isHourUncertain
    || boundary.leapZone === 'day_15'
    || boundary.e4bWindow
    || boundary.is1984Divergent;
  const stemIndexForHoa = !tuHoaBoundaryHeld ? resolveStemIndex(effectiveLunar) : null;
  const unanimousHoaByPalacePos = new Map();
  if (stemIndexForHoa !== null && chart?.palaces) {
    const hoaRow = NATAL_TU_HOA_TABLE[stemIndexForHoa];
    if (Array.isArray(hoaRow)) {
      const palaceIdByStarName = new Map();
      for (const p of Object.values(chart.palaces)) {
        for (const s of Array.isArray(p?.stars) ? p.stars : []) {
          if (s?.name && !palaceIdByStarName.has(s.name)) {
            palaceIdByStarName.set(s.name, p.id);
          }
        }
      }
      for (const slot of HOA_SLOTS) {
        if (DISPUTED_STEM_SLOTS.has(`${stemIndexForHoa}:${slot.id}`)) continue;
        const carrierName = hoaRow[slot.idx];
        const hostPalaceId = palaceIdByStarName.get(carrierName) ?? null;
        if (hostPalaceId !== null) {
          if (!unanimousHoaByPalacePos.has(hostPalaceId)) unanimousHoaByPalacePos.set(hostPalaceId, []);
          unanimousHoaByPalacePos.get(hostPalaceId).push(`${slot.label} (${carrierName})`);
        }
      }
    }
  }

  const describePalaceContrast = (fnId) => {
    const p = palaceByFunctionId(chart, fnId);
    const label = PALACE_LABELS[fnId] || fnId;
    if (!p) {
      return {
        functionId: fnId,
        palacePos: null,
        title: label,
        branchName: null,
        majors: [],
        catTinh: [],
        satTinh: [],
        tuanTriet: [],
        unanimousTuHoa: [],
        evidenceState: readingsReady ? 'insufficient_evidence' : 'pending_or_held',
        evidenceStateLabelVi: readingsReady ? 'Thiếu dữ liệu phát hành' : null,
        releasedStats: null,
      };
    }
    const majors = majorStarsOf(p).map((s) => s.name);
    const catTinh = [];
    const satTinh = [];
    const seenCat = new Set();
    const seenSat = new Set();
    for (const s of Array.isArray(p.stars) ? p.stars : []) {
      const sid = contextualStarId(s);
      if (!sid) continue;
      const display = CONTEXT_STAR_NAMES[sid] || s.name;
      if (KEY_CAT_TINH_MODIFIER_IDS.has(sid) && !seenCat.has(sid)) {
        seenCat.add(sid);
        catTinh.push(display);
      } else if (KEY_SAT_TINH_MODIFIER_IDS.has(sid) && !seenSat.has(sid)) {
        seenSat.add(sid);
        satTinh.push(display);
      }
    }
    const tuanTriet = [...describePalaceTuanTriet(p).markers];
    const unanimousTuHoa = [...(unanimousHoaByPalacePos.get(p.id) || [])];
    const stats = byPalaceStats.get(fnId) || null;
    let evidenceState = 'pending_or_held';
    let evidenceStateLabelVi = null;
    if (readingsReady) {
      const fav = stats?.favourableCount ?? 0;
      const unfav = stats?.unfavourableCount ?? 0;
      const rel = stats?.releasedCount ?? 0;
      const notEval = stats?.notEvaluableCount ?? 0;
      if (fav > 0 && unfav > 0) {
        evidenceState = 'tension';
        evidenceStateLabelVi = 'Cát–Hung song hành (không cộng trừ)';
      } else if (rel > 0 && fav > 0) {
        evidenceState = 'favourable_agreement';
        evidenceStateLabelVi = 'Thuận chiều Cát (có diễn giải)';
      } else if (rel > 0 && unfav > 0) {
        evidenceState = 'unfavourable_agreement';
        evidenceStateLabelVi = 'Nghiêng chiều Hung (có diễn giải)';
      } else if (rel > 0) {
        evidenceState = 'mixed_or_neutral';
        evidenceStateLabelVi = 'Trung tính/Hỗn hợp (có diễn giải)';
      } else if (notEval > 0) {
        evidenceState = 'unresolved';
        evidenceStateLabelVi = 'Chưa xác định (chưa đủ điều kiện)';
      } else {
        evidenceState = 'insufficient_evidence';
        evidenceStateLabelVi = 'Thiếu dữ liệu phát hành';
      }
    }
    return {
      functionId: fnId,
      palacePos: p.id,
      title: label,
      branchName: p.branchName || BRANCH_NAMES_1_12[p.id] || null,
      majors,
      catTinh,
      satTinh,
      tuanTriet,
      unanimousTuHoa,
      evidenceState,
      evidenceStateLabelVi,
      releasedStats: readingsReady ? stats : null,
    };
  };

  const formatPalaceModifierLine = (fnId, baseText) => {
    const info = describePalaceContrast(fnId);
    const parts = [baseText];
    if (info.catTinh.length > 0) parts.push(`Cát tinh: ${info.catTinh.join(', ')}`);
    if (info.satTinh.length > 0) parts.push(`Sát tinh: ${info.satTinh.join(', ')}`);
    if (info.tuanTriet.length > 0) parts.push(info.tuanTriet.join('/'));
    if (info.unanimousTuHoa.length > 0) parts.push(`Tứ Hóa đồng thuận: ${info.unanimousTuHoa.join(', ')}`);
    if (info.evidenceStateLabelVi) parts.push(info.evidenceStateLabelVi);
    return parts.join(' · ');
  };

  const summarizeScope = (fnIds, overrides = null) => fnIds.map((fnId) => {
    if (overrides && Object.hasOwn(overrides, fnId)) {
      return formatPalaceModifierLine(fnId, overrides[fnId]);
    }
    const p = palaceByFunctionId(chart, fnId);
    const label = PALACE_LABELS[fnId] || fnId;
    if (!p) return `${label}: chưa xác định`;
    const majors = majorStarsOf(p).map((s) => s.name);
    return formatPalaceModifierLine(fnId, `${label}: ${majors.length ? majors.join(', ') : 'Vô Chính Diệu'}`);
  });
  const ZERO_SCOPE_STATS = Object.freeze({
    releasedCount: 0,
    majorReleasedCount: 0,
    supportingReleasedCount: 0,
    explicitCount: 0,
    derivedCount: 0,
    majorExplicitCount: 0,
    majorDerivedCount: 0,
    supportingExplicitCount: 0,
    supportingDerivedCount: 0,
    formationCount: 0,
    favourableCount: 0,
    unfavourableCount: 0,
    mixedOrNeutralCount: 0,
    notEvaluableCount: 0,
  });
  const aggregateScopeStats = (fnIds) => fnIds.reduce((acc, fnId) => {
    const s = byPalaceStats.get(fnId);
    if (!s) return acc;
    return {
      releasedCount: acc.releasedCount + s.releasedCount,
      majorReleasedCount: acc.majorReleasedCount + s.majorReleasedCount,
      supportingReleasedCount: acc.supportingReleasedCount + s.supportingReleasedCount,
      explicitCount: acc.explicitCount + s.explicitCount,
      derivedCount: acc.derivedCount + s.derivedCount,
      majorExplicitCount: acc.majorExplicitCount + s.majorExplicitCount,
      majorDerivedCount: acc.majorDerivedCount + s.majorDerivedCount,
      supportingExplicitCount: acc.supportingExplicitCount + s.supportingExplicitCount,
      supportingDerivedCount: acc.supportingDerivedCount + s.supportingDerivedCount,
      formationCount: acc.formationCount + s.formationCount,
      favourableCount: acc.favourableCount + s.favourableCount,
      unfavourableCount: acc.unfavourableCount + s.unfavourableCount,
      mixedOrNeutralCount: acc.mixedOrNeutralCount + s.mixedOrNeutralCount,
      notEvaluableCount: acc.notEvaluableCount + s.notEvaluableCount,
    };
  }, { ...ZERO_SCOPE_STATS });
  const targetPosForFn = (fnId) => palaceByFunctionId(chart, fnId)?.id ?? null;
  const thanFnId = thanPalace ? functionPalaceId(thanPalace) : null;
  const firstDaiHanAge = !hasTemporalUncertainty && Number.isInteger(menhPalace?.daiHan) ? menhPalace.daiHan : null;
  const temporalCucNumber = !hasTemporalUncertainty
    ? (Number.isInteger(chart?.normalizedChart?.cuc?.number)
      ? chart.normalizedChart.cuc.number
      : (Number.isInteger(menhPalace?.daiHan) && menhPalace.daiHan >= 2 && menhPalace.daiHan <= 6 ? menhPalace.daiHan : null))
    : null;
  const liveLuuThaiTue = !hasTemporalUncertainty ? (options?.temporalModel?.luuThaiTue ?? null) : null;

  const bucketSpecs = [
    {
      id: 'tinh_cach_hanh_vi',
      backendThemeId: 'personality_behavior',
      axisIds: ['menh_than', 'phuc_dien'],
      contractAxisIds: ['SYNTH-AX-01', 'SYNTH-AX-03'],
      timingScope: 'NATAL_STRUCTURAL',
      title: 'Tính cách & xu hướng hành vi',
      targetLayerId: 'menh_than_cuc',
      targetFunctionId: 'menh',
      scopeFnIds: [...new Set(['menh', ...(thanFnId ? [thanFnId] : []), 'phuc_duc'])],
      extraFacts: [
        thanPalace
          ? `Lớp phủ Thân cư ${palaceTitle(thanPalace)} (${thanPalace.isMenh ? 'Mệnh–Thân đồng cung' : 'điểm nhấn song song, không phải cung thứ 13'}).`
          : 'Chưa xác định vị trí lớp phủ Thân.',
      ],
      missingOrWithheldNoticeVi: `Góc nhìn ${activeSchool.shortLabel} không áp đặt mốc cứng 30 tuổi giữa Mệnh và Thân; chưa phát hành lời luận tổng hợp tính cách toàn lá số.`,
    },
    {
      id: 'su_nghiep_cong_viec',
      backendThemeId: 'career_development',
      axisIds: ['tai_quan', 'menh_than'],
      contractAxisIds: ['SYNTH-AX-02', 'SYNTH-AX-01'],
      timingScope: 'NATAL_STRUCTURAL',
      title: 'Sự nghiệp & công việc',
      targetLayerId: 'chinh_tinh',
      targetFunctionId: 'quan_loc',
      scopeFnIds: ['quan_loc', 'menh', 'thien_di'],
      extraFacts: safeFormations.length > 0
        ? [`Có ${safeFormations.length} tổ hợp cấu trúc cách cục được đối chiếu trên lá số (xem riêng tại Tầng 7).`]
        : ['Chưa ghi nhận tổ hợp cách cục cấu trúc gắn trực tiếp trong nhóm công thức hiện hành.'],
      missingOrWithheldNoticeVi: 'Chưa phát hành lời luận tổng hợp nghề nghiệp hoặc luận giải Tứ Hóa công danh; giữ song song mọi nhận định cát và hung.',
    },
    {
      id: 'tai_chinh',
      backendThemeId: 'financial_tendencies',
      axisIds: ['tai_quan', 'phuc_dien'],
      contractAxisIds: ['SYNTH-AX-02', 'SYNTH-AX-03'],
      timingScope: 'NATAL_STRUCTURAL',
      title: 'Tài chính',
      targetLayerId: 'chinh_tinh',
      targetFunctionId: 'tai_bach',
      scopeFnIds: ['tai_bach', 'dien_trach', 'phuc_duc'],
      extraFacts: [],
      missingOrWithheldNoticeVi: 'Không suy đoán mức giàu nghèo định lượng; các cung Tài bạch hoặc Điền trạch chưa có đơn vị phát hành sẽ giữ trạng thái chờ.',
    },
    {
      id: 'tinh_cam_gia_dao',
      backendThemeId: 'relationships_family',
      axisIds: ['phu_tu', 'phu_huynh'],
      contractAxisIds: ['SYNTH-AX-04', 'SYNTH-AX-06'],
      timingScope: 'NATAL_STRUCTURAL',
      title: 'Tình cảm & gia đạo',
      targetLayerId: 'tam_phuong_tu_chinh',
      targetFunctionId: 'phu_the',
      scopeFnIds: ['phu_the', 'tu_tuc', 'phu_mau', 'huynh_de'],
      scopeFactOverrides: tuTucPalace && tuTucMajors.length === 0
        ? { tu_tuc: 'Tử tức: Vô Chính Diệu (sao đối cung chỉ tham chiếu hình học, không đổi sao tọa thủ)' }
        : null,
      extraFacts: [],
      missingOrWithheldNoticeVi: 'Tuyệt đối không đưa ra dự đoán chắc chắn về hôn nhân hay sinh sản; các cung Phụ mẫu và Huynh đệ giữ nguyên trạng thái chưa tách biến thể tinh hệ.',
    },
    {
      id: 'giao_tiep_xa_hoi',
      backendThemeId: 'social_interactions',
      axisIds: ['di_no', 'phu_huynh'],
      contractAxisIds: ['SYNTH-AX-05', 'SYNTH-AX-06'],
      timingScope: 'NATAL_STRUCTURAL',
      title: 'Giao tiếp & xã hội',
      targetLayerId: 'chinh_tinh',
      targetFunctionId: 'thien_di',
      scopeFnIds: ['thien_di', 'no_boc', 'huynh_de'],
      extraFacts: [],
      missingOrWithheldNoticeVi: 'Đồ thị Phi Tinh và Tứ Hóa liên quan chỉ hiển thị ở mức cấu trúc hình học; chưa phát hành lời luận cho Nô bộc nếu chưa có đơn vị nguồn.',
    },
    {
      id: 'diem_manh_can_luu_y',
      backendThemeId: 'strengths_vulnerabilities',
      axisIds: ['menh_than', 'tai_quan', 'phuc_dien', 'phu_tu', 'di_no', 'phu_huynh', 'tat_ach'],
      contractAxisIds: ['SYNTH-AX-01', 'SYNTH-AX-02', 'SYNTH-AX-03', 'SYNTH-AX-04', 'SYNTH-AX-05', 'SYNTH-AX-06', 'SYNTH-AX-07'],
      timingScope: 'NATAL_STRUCTURAL',
      title: 'Điểm mạnh & điểm cần lưu ý',
      targetLayerId: 'cach_cuc',
      targetFunctionId: 'menh',
      scopeFnIds: Object.keys(PALACE_LABELS),
      extraFacts: readingsReady
        ? [
          `Đơn vị đã phát hành: ${favourableCount} mục Cát · ${unfavourableCount} mục Hung · ${mixedOrNeutralCount} mục Trung tính/Hỗn hợp (giữ song song, không triệt tiêu).`,
          `Cách cục: ${releasedFormationCount} mục có luận giải song song · ${safeFormations.length} tổ hợp đối chiếu cấu trúc (bao gồm trục đơn độc Tật ách).`,
        ]
        : [
          calendarUncertain
            ? 'Đơn vị đã phát hành: Tạm giữ chưa xác định do ranh giới ngày âm lịch chưa chắc chắn.'
            : chartWideUncertain
              ? 'Đơn vị đã phát hành: Tạm giữ chưa xác định do chưa đủ dữ liệu đánh giá toàn lá số.'
              : readingsStatus === 'loading'
                ? 'Đơn vị đã phát hành: Đang tải diễn giải đã phát hành...'
                : readingsStatus === 'idle'
                  ? 'Đơn vị đã phát hành: Chưa tải dữ liệu diễn giải theo cung và sao.'
                  : 'Đơn vị đã phát hành: Không tải được diễn giải đã phát hành (không coi lỗi tải là vắng mặt nội dung).',
          `Cách cục cấu trúc: ${safeFormations.length} tổ hợp đối chiếu trên lá số bao gồm trục đơn độc Tật ách (phần luận giải song song chờ dữ liệu phát hành).`,
        ],
      missingOrWithheldNoticeVi: 'Không cộng trừ cát hung, không chấm điểm số và không làm nhẹ các cảnh báo bất lợi từ sách cổ.',
    },
    {
      id: 'xu_huong_van_han',
      backendThemeId: 'life_period_tendencies',
      axisIds: ['menh_than', 'tat_ach'],
      contractAxisIds: ['SYNTH-AX-01', 'SYNTH-AX-07'],
      timingScope: 'TEMPORAL_BOUNDARY_ONLY',
      title: 'Xu hướng theo vận hạn',
      targetLayerId: 'dai_van_luu_nien',
      targetFunctionId: 'menh',
      scopeFnIds: [...new Set(['menh', ...(thanFnId ? [thanFnId] : [])])],
      extraFacts: hasTemporalUncertainty
        ? [
          'Lưu Thái Tuế & Đại Vận (DV-1 / DV-4): đang tạm giữ do dữ kiện lịch, giờ sinh hoặc ngày xem chưa xác định rõ.',
          ...(viewOnlyTemporalHold
            ? ['Ranh giới tạm giữ chỉ phát sinh từ thời điểm xem — các chủ đề nguyên cục (Chủ đề 1–6) vẫn giữ nguyên giá trị.']
            : []),
          'Tiểu Vận, Đẩu Quân, Nguyệt Hạn và Tứ Hóa vận hạn đang giữ trạng thái chưa mở (không gán số liệu Cát/Hung nguyên cục sang tầng vận hạn).',
        ]
        : [
          firstDaiHanAge !== null
            ? `Đại Vận khởi từ ${firstDaiHanAge} tuổi${temporalCucNumber ? ` (Cục ${temporalCucNumber})` : ''}: đối chiếu song song DV-1 (cổ điển khởi cung kế cận) và DV-4 (hiện đại khởi cung Mệnh), chưa chọn phái thắng.`
            : 'Mốc khởi Đại Vận phụ thuộc thông tin Cục từ máy chủ; đối chiếu song song DV-1 và DV-4, tách biệt với nhận định nguyên cục.',
          liveLuuThaiTue
            ? `Lưu Thái Tuế (${liveLuuThaiTue.branch}): tọa độ tính toán tại cung ${liveLuuThaiTue.palaceTitle} (chỉ vị trí địa chi năm xem, không phải lời luận).`
            : 'Lưu Thái Tuế: chỉ hiển thị tọa độ địa chi theo năm xem ở Tầng 10, tách biệt hoàn toàn với thống kê Cát/Hung nguyên cục.',
          'Tiểu Vận, Đẩu Quân, Nguyệt Hạn và Tứ Hóa vận hạn đang giữ trạng thái chưa mở.',
        ],
      missingOrWithheldNoticeVi: 'Tiểu Vận, Đẩu Quân, Nguyệt Hạn, Tứ Hóa vận hạn và mọi dự đoán sự kiện theo năm/tháng/ngày đều đang giữ trạng thái chưa mở.',
    },
  ];

  // Build cross-theme palace overlap map across specific natal themes (Themes 1..5) so readers never double-count.
  const specificNatalSpecs = bucketSpecs.filter((s) => s.timingScope === 'NATAL_STRUCTURAL' && s.id !== 'diem_manh_can_luu_y');
  const palaceToSpecificThemes = new Map();
  for (const spec of specificNatalSpecs) {
    for (const fnId of spec.scopeFnIds) {
      if (!palaceToSpecificThemes.has(fnId)) palaceToSpecificThemes.set(fnId, []);
      palaceToSpecificThemes.get(fnId).push({ id: spec.id, title: spec.title });
    }
  }
  const sharedPalaceMap = [];
  for (const [fnId, owners] of palaceToSpecificThemes.entries()) {
    if (owners.length > 1) {
      sharedPalaceMap.push({
        functionId: fnId,
        palaceLabel: PALACE_LABELS[fnId] || fnId,
        themeIds: owners.map((o) => o.id),
        themeTitles: owners.map((o) => o.title),
      });
    }
  }

  const thematicBuckets = bucketSpecs.map((spec) => {
    const isTemporalTheme = spec.timingScope === 'TEMPORAL_BOUNDARY_ONLY';
    // P9F-01: Never bleed natal Menh/Than polarity counts into Theme 7 (TEMPORAL_BOUNDARY_ONLY).
    const scopeStats = isTemporalTheme
      ? { ...ZERO_SCOPE_STATS }
      : (spec.id === 'diem_manh_can_luu_y'
        ? {
          releasedCount: releasedUnitCount,
          majorReleasedCount: majorTotalCount,
          supportingReleasedCount: supportingTotalCount,
          explicitCount,
          derivedCount,
          majorExplicitCount,
          majorDerivedCount,
          supportingExplicitCount,
          supportingDerivedCount,
          formationCount: releasedFormationCount,
          favourableCount,
          unfavourableCount,
          mixedOrNeutralCount,
          notEvaluableCount,
        }
        : aggregateScopeStats(spec.scopeFnIds));
    const targetPalaceId = targetPosForFn(spec.targetFunctionId);
    const targetPalace = targetPalaceId ? chart?.palaces?.[targetPalaceId] : null;
    const layerMeta = layerTitleById[spec.targetLayerId] || READING_LAYERS[0];

    const scopeSummaryList = isTemporalTheme
      ? []
      : (spec.id === 'diem_manh_can_luu_y'
        ? [
          readingsReady
            ? `Toàn bàn 12 cung (${releasedPalaceCount}/12 cung có diễn giải đã phát hành · ${releasedUnitCount} mục duy nhất không đếm trùng)`
            : `Toàn bàn 12 cung (${readingsUncertain ? 'tạm giữ chưa xác định' : readingsStatus === 'loading' ? 'đang tải diễn giải đã phát hành' : readingsStatus === 'idle' ? 'chưa tải diễn giải' : 'chưa tải được diễn giải'})`,
        ]
        : summarizeScope(spec.scopeFnIds, spec.scopeFactOverrides));

    // Include every scoped palace fact cleanly without truncation or duplicate palace/fact entries.
    const groundedFacts = [];
    const seenFactKeys = new Set();
    const pushUniqueFact = (factKey, text) => {
      if (typeof text !== 'string') return;
      const trimmed = text.trim();
      if (!trimmed || seenFactKeys.has(factKey)) return;
      seenFactKeys.add(factKey);
      groundedFacts.push(trimmed);
    };
    if (isTemporalTheme) {
      // Theme 7 shows temporal boundary facts only — zero natal Menh/Than polarity bleed.
    } else if (spec.id === 'diem_manh_can_luu_y') {
      scopeSummaryList.forEach((line, idx) => pushUniqueFact(`summary:${idx}`, line));
    } else {
      spec.scopeFnIds.forEach((fnId, idx) => pushUniqueFact(`palace:${fnId}`, scopeSummaryList[idx]));
    }
    for (const extra of spec.extraFacts || []) {
      if (typeof extra !== 'string') continue;
      const trimmed = extra.trim();
      if (!trimmed) continue;
      pushUniqueFact(`extra:${trimmed}`, trimmed);
    }

    const epistemicCounts = isTemporalTheme
      ? null
      : {
        favourable: readingsReady ? scopeStats.favourableCount : 0,
        unfavourable: readingsReady ? scopeStats.unfavourableCount : 0,
        mixedOrNeutral: readingsReady ? scopeStats.mixedOrNeutralCount : 0,
        notEvaluable: readingsReady ? scopeStats.notEvaluableCount : 0,
      };
    const isFetchFailure = !readingsReady && (
      readingsStatus === 'error'
      || readingsStatus === 'unavailable'
      || readingsStatus === 'invalid_response'
    );
    const hasScopedNotEvaluableOnly = !isTemporalTheme
      && readingsReady
      && scopeStats.releasedCount === 0
      && scopeStats.notEvaluableCount > 0;
    const epistemicBadgeId = (
      readingsUncertain
      || (isTemporalTheme && hasTemporalUncertainty)
      || isFetchFailure
      || hasScopedNotEvaluableOnly
    )
      ? 'unresolved'
      : (!isTemporalTheme && readingsReady && scopeStats.releasedCount > 0)
        ? 'source_conditional'
        : 'structural_analysis';
    const epistemicStatus = epistemicBadgeId === 'unresolved'
      ? 'unresolved'
      : epistemicBadgeId === 'source_conditional'
        ? 'released_evidence'
        : 'structural_analysis';

    const evidenceSources = isTemporalTheme
      ? [
        'Ranh giới vận hạn độc lập (Lưu Thái Tuế · đối chiếu song song DV-1 / DV-4)',
        hasTemporalUncertainty
          ? (viewOnlyTemporalHold
            ? 'Trạng thái: tạm giữ do thời điểm xem (các chủ đề nguyên cục 1–6 không bị ảnh hưởng)'
            : 'Trạng thái: tạm giữ do ranh giới lịch hoặc giờ sinh nguyên cục')
          : 'Trạng thái: chỉ tọa độ tính toán (không tính vào thống kê Cát/Hung nguyên cục)',
        `Hệ quy chiếu: ${activeSchool.label}`,
      ]
      : (readingsReady
        ? [
          'Cấu trúc tọa thủ & hình học 12 cung từ máy chủ',
          ...(scopeStats.majorReleasedCount > 0
            ? [`Chính tinh: ${scopeStats.majorReleasedCount} mục (${scopeStats.majorExplicitCount} sách cổ · ${scopeStats.majorDerivedCount} suy dẫn)`]
            : []),
          ...(scopeStats.supportingReleasedCount > 0
            ? [`Phụ tinh: ${scopeStats.supportingReleasedCount} mục (${scopeStats.supportingExplicitCount} sách cổ · ${scopeStats.supportingDerivedCount} suy dẫn)`]
            : []),
          ...(scopeStats.formationCount > 0 ? [`${scopeStats.formationCount} diễn giải cách cục song song`] : []),
          `Hệ quy chiếu: ${activeSchool.label}`,
        ]
        : [
          'Cấu trúc tọa thủ & hình học 12 cung từ máy chủ',
          calendarUncertain
            ? 'Diễn giải V3: tạm giữ do ranh giới lịch âm chưa chắc chắn'
            : chartWideUncertain
              ? 'Diễn giải V3: tạm giữ ở trạng thái chưa xác định'
              : readingsStatus === 'loading'
                ? 'Diễn giải V3: đang tải'
                : readingsStatus === 'idle'
                  ? 'Diễn giải V3: chưa tải'
                  : 'Diễn giải V3: lỗi tải / tạm chưa khả dụng',
          `Hệ quy chiếu: ${activeSchool.label}`,
        ]);

    const sharedPalaces = [];
    const sharedWithThemeSet = new Set();
    if (!isTemporalTheme && spec.id !== 'diem_manh_can_luu_y') {
      for (const fnId of spec.scopeFnIds) {
        const owners = palaceToSpecificThemes.get(fnId) || [];
        const others = owners.filter((o) => o.id !== spec.id);
        if (others.length > 0) {
          sharedPalaces.push({
            functionId: fnId,
            palaceLabel: PALACE_LABELS[fnId] || fnId,
            otherThemeIds: others.map((o) => o.id),
            otherThemeTitles: others.map((o) => o.title),
          });
          for (const o of others) sharedWithThemeSet.add(o.id);
        }
      }
    }
    const overlapNoticeVi = isTemporalTheme
      ? 'Chủ đề vận hạn tách biệt hoàn toàn khỏi thống kê Cát/Hung nguyên cục (0 mục nguyên cục được đếm lặp).'
      : spec.id === 'diem_manh_can_luu_y'
        ? 'Tổng hợp toàn bàn 12 cung tính mỗi mục diễn giải duy nhất 1 lần (không cộng dồn trùng lặp giữa các chủ đề 1–5).'
        : (sharedPalaces.length > 0
          ? `Tham chiếu chung cung ${sharedPalaces.map((sp) => sp.palaceLabel).join(', ')} ở nhiều nhóm chủ đề — chỉ đối chiếu chéo, không đếm lặp trong tổng số mục toàn lá số.`
          : null);

    const missingPalaceIds = !isTemporalTheme && readingsReady && spec.id !== 'diem_manh_can_luu_y'
      ? spec.scopeFnIds.filter((fnId) => !(byPalaceStats.get(fnId)?.releasedCount > 0))
      : [];

    let missingDetail = spec.missingOrWithheldNoticeVi;
    if (!readingsReady) {
      missingDetail = `${fetchPendingOrFailedNotice} ${spec.missingOrWithheldNoticeVi}`;
    } else if (!isTemporalTheme && spec.id !== 'diem_manh_can_luu_y') {
      const missingPalaces = missingPalaceIds.map((fnId) => PALACE_LABELS[fnId] || fnId);
      if (missingPalaces.length > 0) {
        missingDetail = `Chưa có diễn giải phát hành tại: ${missingPalaces.join(', ')}. ${spec.missingOrWithheldNoticeVi}`;
      }
    }

    const temporalBoundaryStatus = isTemporalTheme
      ? {
        holdScope: temporalHoldScope,
        held: hasTemporalUncertainty,
        viewOnlyTemporalHold,
        luuThaiTueLabelVi: hasTemporalUncertainty
          ? 'Tạm giữ tọa độ Lưu Thái Tuế'
          : (liveLuuThaiTue
            ? `Lưu Thái Tuế (${liveLuuThaiTue.branch}) tại cung ${liveLuuThaiTue.palaceTitle}`
            : 'Chỉ tọa độ địa chi năm xem (chọn tại Tầng 10)'),
        daiVanLabelVi: hasTemporalUncertainty
          ? 'Tạm giữ đối chiếu DV-1 / DV-4'
          : (firstDaiHanAge !== null
            ? `DV-1 (cổ điển cung kế cận) & DV-4 (hiện đại cung Mệnh) khởi ${firstDaiHanAge} tuổi · chưa chọn phái thắng`
            : 'Đối chiếu song song DV-1 / DV-4 · chưa chọn phái thắng'),
        heldSubsystemsVi: 'Tiểu Vận, Đẩu Quân, Nguyệt Hạn và Tứ Hóa vận hạn giữ trạng thái chưa mở',
        natalCountsBleedPrevented: true,
      }
      : null;

    const targetIsChartWide = CHART_WIDE_LAYER_IDS.has(spec.targetLayerId);
    return {
      id: spec.id,
      backendThemeId: spec.backendThemeId,
      axisIds: [...spec.axisIds],
      contractAxisIds: [...spec.contractAxisIds],
      timingScope: spec.timingScope,
      title: spec.title,
      targetLayerId: spec.targetLayerId,
      targetLayerLabel: layerMeta.title,
      targetLayerShortLabel: layerMeta.shortTitle,
      targetIsChartWide,
      targetPalaceId,
      targetFunctionId: spec.targetFunctionId,
      targetPalaceTitle: targetIsChartWide ? null : (targetPalace ? palaceTitle(targetPalace) : (PALACE_LABELS[spec.targetFunctionId] || null)),
      scopeFnIds: [...spec.scopeFnIds],
      scopePalacesSummary: scopeSummaryList,
      groundedFacts,
      releasedStats: scopeStats,
      epistemicCounts,
      epistemicBadgeId,
      epistemicStatus,
      evidenceSources,
      sharedPalaces,
      sharedWithThemeIds: [...sharedWithThemeSet],
      overlapNoticeVi,
      missingPalaceIds,
      temporalBoundaryStatus,
      viewOnlyTemporalHold: isTemporalTheme ? viewOnlyTemporalHold : false,
      holdScope: isTemporalTheme ? temporalHoldScope : (readingsUncertain ? 'NATAL' : 'NONE'),
      missingOrWithheldNoticeVi: missingDetail,
      readingsReady,
      readingsStatus,
      hasReleasedEvidence: !isTemporalTheme && readingsReady && scopeStats.releasedCount > 0,
      polarityNetting: false,
      numericScore: null,
    };
  });

  const totalThemeUnitReferences = readingsReady
    ? thematicBuckets.reduce((sum, b) => sum + (b.timingScope === 'TEMPORAL_BOUNDARY_ONLY' ? 0 : (b.releasedStats?.releasedCount ?? 0)), 0)
    : 0;
  const uniqueCitedUnitCount = readingsReady ? releasedUnitCount : 0;

  const menhTptcMatchedFormations = readingsReady
    ? ['menh', 'tai_bach', 'quan_loc', 'thien_di'].flatMap((fnId) => releasedFormationsByPalace.get(fnId) || [])
    : [];
  const buildCrossPalacePair = (id, relationTagVi, fromFnId, toFnId) => {
    const fromCard = describePalaceContrast(fromFnId);
    const toCard = describePalaceContrast(toFnId);
    return {
      id,
      relationTagVi,
      fromFunctionId: fromFnId,
      toFunctionId: toFnId,
      from: fromCard,
      to: toCard,
      scoring: 'NONE',
      netting: false,
      winner: null,
      causalRelation: 'NOT_ASSERTED',
    };
  };
  const crossPalaceStructuralLinks = {
    nhatLuc16Pairs: [
      buildCrossPalacePair('nl16_tai_dien', 'Nhất Lục 1–6', 'tai_bach', 'dien_trach'),
      buildCrossPalacePair('nl16_phuc_tu', 'Nhất Lục 1–6', 'phuc_duc', 'tu_tuc'),
      buildCrossPalacePair('nl16_menh_tat', 'Nhất Lục 1–6', 'menh', 'tat_ach'),
    ],
    khiSoVi19Pairs: [
      buildCrossPalacePair('ksv19_phu_phuc', 'Khí số vị 1–9', 'phu_the', 'phuc_duc'),
      buildCrossPalacePair('ksv19_menh_quan', 'Khí số vị 1–9', 'menh', 'quan_loc'),
    ],
    noteVi: 'Các cặp Nhất Lục 1–6 và Khí số vị 1–9 thể hiện quan hệ hình học cung chức; mọi nhận định đã phát hành vẫn giữ độc lập theo từng cung, không cộng trừ cát hung và không suy đoán nhân quả ngoài sách cổ.',
    scoring: 'NONE',
    netting: false,
    winner: null,
  };

  const menhThanPalaces = thanFnId && thanFnId !== 'menh'
    ? [
      { ...describePalaceContrast('menh'), roleLabelVi: 'Cung Mệnh nguyên cục', targetLayerId: 'chinh_tinh' },
      { ...describePalaceContrast(thanFnId), roleLabelVi: `Lớp phủ Thân cư ${PALACE_LABELS[thanFnId] || thanFnId}`, targetLayerId: 'chinh_tinh' },
    ]
    : [
      { ...describePalaceContrast('menh'), roleLabelVi: thanPalace?.isMenh ? 'Mệnh – Thân đồng cung' : 'Cung Mệnh nguyên cục', targetLayerId: 'chinh_tinh' },
    ];
  const menhThanJourney = {
    id: 'menh_than',
    titleVi: 'Hành trình Mệnh – Thân',
    geometryTagsVi: [
      thanPalace?.isMenh ? 'Mệnh – Thân đồng cung' : `Song song Mệnh & Thân cư ${thanPalace ? palaceTitle(thanPalace) : 'chưa xác định'}`,
      'Không áp đặt mốc 30 tuổi',
    ],
    noteVi: 'Đối chiếu song song chứng cứ đã phát hành của cung Mệnh và cung có lớp phủ Thân (không áp đặt mốc cứng 30 tuổi; Mệnh Chủ / Thân Chủ là thuộc tính cấp lá số, không phải sao tọa thủ).',
    governsIsNeverOccupies: true,
    noAge30Cutoff: true,
    coLocatedWithMenh: Boolean(thanPalace?.isMenh),
    palaces: menhThanPalaces,
    scoring: 'NONE',
    netting: false,
    winner: null,
    causalRelation: 'NOT_ASSERTED',
  };
  const menhTaiQuanThienDiJourney = {
    id: 'menh_tai_quan_thien_di',
    titleVi: 'Hành trình Mệnh – Tài Bạch – Quan Lộc – Thiên Di',
    geometryTagsVi: ['Tam Phương Tứ Chính của Mệnh', 'Sách cổ & Suy dẫn tách bạch'],
    noteVi: 'Đủ 4 cung trục Mệnh – Tài – Quan – Di kèm số mục sách cổ / suy dẫn độc lập và danh sách cách cục đã phát hành khớp trên khung này; không cộng trừ cát hung.',
    palaces: [
      { ...describePalaceContrast('menh'), roleLabelVi: 'Bản cung Mệnh', targetLayerId: 'chinh_tinh' },
      { ...describePalaceContrast('tai_bach'), roleLabelVi: 'Tam hợp Tài bạch', targetLayerId: 'chinh_tinh' },
      { ...describePalaceContrast('quan_loc'), roleLabelVi: 'Tam hợp Quan lộc', targetLayerId: 'chinh_tinh' },
      { ...describePalaceContrast('thien_di'), roleLabelVi: 'Xung chiếu Thiên di', targetLayerId: 'chinh_tinh' },
    ],
    matchedReleasedFormations: menhTptcMatchedFormations,
    targetFormationLayerId: 'cach_cuc',
    scoring: 'NONE',
    netting: false,
    winner: null,
    causalRelation: 'NOT_ASSERTED',
  };
  const phuThePhucDucJourney = {
    id: 'phu_the_phuc_duc',
    titleVi: 'Hành trình Phu Thê – Phúc Đức',
    geometryTagsVi: ['Khí số vị 1–9 (Phu thê → Phúc đức)', 'Tam Hợp (Phu thê – Phúc đức – Thiên di)'],
    noteVi: 'Đối chiếu song song Phu thê và Phúc đức theo quan hệ Khí số vị 1–9 và Tam Hợp; giữ nguyên số mục Cát và Hung song hành, tuyệt đối không triệt tiêu.',
    palaces: [
      { ...describePalaceContrast('phu_the'), roleLabelVi: 'Trọng tâm Phu thê', targetLayerId: 'chinh_tinh' },
      { ...describePalaceContrast('phuc_duc'), roleLabelVi: 'Khí số vị 1–9 & Tam hợp', targetLayerId: 'chinh_tinh' },
    ],
    scoring: 'NONE',
    netting: false,
    winner: null,
    causalRelation: 'NOT_ASSERTED',
  };
  const taiBachDienTrachJourney = {
    id: 'tai_bach_dien_trach',
    titleVi: 'Hành trình Tài Bạch – Điền Trạch',
    geometryTagsVi: ['Nhất Lục 1–6 (Tài bạch → Điền trạch)', 'Liên kết đối cung Phúc đức'],
    noteVi: 'Trục lưu giữ tài sản theo hình học Nhất Lục 1–6 giữa Tài bạch và Điền trạch, kèm đối chiếu cấu trúc đối cung Phúc đức; không suy đoán định lượng giàu nghèo.',
    palaces: [
      { ...describePalaceContrast('tai_bach'), roleLabelVi: 'Cung Tài bạch (1–6)', targetLayerId: 'chinh_tinh' },
      { ...describePalaceContrast('dien_trach'), roleLabelVi: 'Cung Điền trạch (1–6)', targetLayerId: 'chinh_tinh' },
    ],
    oppositeStructuralLink: {
      ...describePalaceContrast('phuc_duc'),
      roleLabelVi: 'Đối cung của Tài bạch (tham chiếu cấu trúc)',
      targetLayerId: 'chinh_tinh',
    },
    scoring: 'NONE',
    netting: false,
    winner: null,
    causalRelation: 'NOT_ASSERTED',
  };
  const quanLocThienDiJourney = {
    id: 'quan_loc_thien_di',
    titleVi: 'Hành trình Quan Lộc – Thiên Di',
    geometryTagsVi: ['Trục Công danh & Di chuyển', 'Nội khung Tam Phương Tứ Chính Mệnh'],
    noteVi: 'Đối chiếu cung Quan lộc và cung Thiên di trong cùng khung Tam Phương Tứ Chính của Mệnh; mỗi cung giữ nguyên chứng cứ độc lập, không kéo nhận định chéo.',
    palaces: [
      { ...describePalaceContrast('quan_loc'), roleLabelVi: 'Tam hợp Mệnh · Công việc', targetLayerId: 'chinh_tinh' },
      { ...describePalaceContrast('thien_di'), roleLabelVi: 'Xung chiếu Mệnh · Xuất ngoại', targetLayerId: 'chinh_tinh' },
    ],
    scoring: 'NONE',
    netting: false,
    winner: null,
    causalRelation: 'NOT_ASSERTED',
  };
  const tuTucPhucDucJourney = {
    id: 'tu_tuc_phuc_duc',
    titleVi: 'Hành trình Tử Tức – Phúc Đức',
    geometryTagsVi: ['Nhất Lục 1–6 (Phúc đức → Tử tức)', 'Giữ giới hạn không khẳng định sinh sản'],
    noteVi: 'Đối chiếu trục Nhất Lục 1–6 giữa Tử tức (xuất hiện đúng 1 lần) và Phúc đức; tuân thủ nghiêm giới hạn sách cổ không kết luận chắc chắn về số con hay sinh sản.',
    nonCertaintyBoundaryNoticeVi: 'Nguyên tắc biên giới sinh sản: chỉ nêu nội dung nguồn cho sao tại cung tương ứng, tuyệt đối không khẳng định số con hay khả năng sinh sản chắc chắn.',
    palaces: [
      { ...describePalaceContrast('tu_tuc'), roleLabelVi: 'Cung Tử tức (1–6 · xuất hiện duy nhất)', targetLayerId: 'chinh_tinh' },
      { ...describePalaceContrast('phuc_duc'), roleLabelVi: 'Cung Phúc đức (1–6)', targetLayerId: 'chinh_tinh' },
    ],
    scoring: 'NONE',
    netting: false,
    winner: null,
    causalRelation: 'NOT_ASSERTED',
  };

  const journeys = {
    menhThan: menhThanJourney,
    menhTaiQuanThienDi: menhTaiQuanThienDiJourney,
    phuThePhucDuc: phuThePhucDucJourney,
    taiBachDienTrach: taiBachDienTrachJourney,
    quanLocThienDi: quanLocThienDiJourney,
    tuTucPhucDuc: tuTucPhucDucJourney,
    crossPalaceList: [
      menhThanJourney,
      menhTaiQuanThienDiJourney,
      phuThePhucDucJourney,
      taiBachDienTrachJourney,
      quanLocThienDiJourney,
      tuTucPhucDucJourney,
    ],
    menhTaiQuan: {
      id: 'menh_tai_quan',
      titleVi: 'Hành trình Mệnh – Tài Bạch – Quan Lộc',
      noteVi: 'Đối chiếu riêng từng cung (chính tinh, phụ tinh biến đổi và trạng thái chứng cứ độc lập tại bản cung; không kéo nhận định từ cung này sang cung khác).',
      palaces: ['menh', 'tai_bach', 'quan_loc'].map((fnId) => ({
        ...describePalaceContrast(fnId),
        targetLayerId: 'chinh_tinh',
      })),
    },
    phuTheFamily: {
      id: 'phu_the_menh_phuc_gia_dao',
      titleVi: 'Hành trình Phu Thê – Mệnh – Phúc Đức & 4 cung Gia đạo',
      noteVi: 'Giữ đủ 4 cung nhóm gia đạo (Phu thê, Tử tức xuất hiện đúng 1 lần, Phụ mẫu, Huynh đệ) cùng trục Mệnh – Phúc đức để phân biệt thuận chiều, song hành Cát–Hung và cung còn thiếu dữ liệu.',
      palaces: ['phu_the', 'menh', 'phuc_duc', 'tu_tuc', 'phu_mau', 'huynh_de'].map((fnId) => ({
        ...describePalaceContrast(fnId),
        roleLabelVi: ['phu_the', 'tu_tuc', 'phu_mau', 'huynh_de'].includes(fnId)
          ? (fnId === 'phu_the' ? 'Trọng tâm Phu thê · Gia đạo' : 'Nhóm 4 cung Gia đạo')
          : 'Bối cảnh Mệnh – Phúc đức',
        targetLayerId: 'chinh_tinh',
      })),
    },
  };

  return {
    schoolViewId: activeSchool.id,
    schoolLabel: activeSchool.label,
    readingsReady,
    readingsStatus,
    chartWideUncertain,
    temporalHoldScope,
    viewOnlyTemporalHold,
    vcdStatus: {
      menhIsVcd: Boolean(menhPalace) && menhMajors.length === 0,
      menhOppositeMajors: thienDiMajors.map((s) => s.name),
      tuTucIsVcd,
      tuTucOppositeMajors: tuTucOppMajors.map((s) => s.name),
      d5Trigger,
      d5Status,
      d5Reason,
      rSectionRosterCount: R_SECTION_ROSTER_31.length,
      rSectionEmpty: tuTucRSectionEmpty,
      rSectionStarIds: tuTucRSectionStars.map((s) => contextualStarId(s)).filter(Boolean),
      rSectionStarNames: tuTucRSectionStars.map((s) => s.name).filter(Boolean),
      targetHasTuanTriet: tuTucTargetHasTuanTriet,
      oppositeHasTuanTriet: tuTucOppositeHasTuanTriet,
      borrowedStarsMutateOccupancy: false,
      universalBorrowingStatus: 'Chưa đủ chứng cứ / chưa xác định',
    },
    axes,
    standaloneTatAchAxis,
    axes6Plus1,
    crossPalaceStructuralLinks,
    tatAchAxisPreserved: true,
    thanOverlay: thanPalace
      ? {
        title: palaceTitle(thanPalace),
        branchName: thanPalace.branchName,
        isSameAsMenh: thanPalace.isMenh === true,
      }
      : null,
    analyticalOverlay: thanPalace
      ? {
        label: '+1 Lớp phủ Thân',
        palacePos: thanPalace.id,
        functionId: functionPalaceId(thanPalace),
        title: palaceTitle(thanPalace),
        branchName: thanPalace.branchName || null,
        isSameAsMenh: thanPalace.isMenh === true,
        majorNames: majorStarsOf(thanPalace).map((s) => s.name),
        isOverlayNot13thPalace: true,
        schoolDivergenceNoteVi: 'Lớp phủ Thân là điểm nhấn phân tích trên 12 cung hiện có (không phải cung thứ 13). Hệ thống không áp đặt mốc cứng 30 tuổi.',
      }
      : null,
    knowledgeCounts,
    coverageBreakdown,
    provenanceSummary,
    evidenceOverlapSummary: {
      uniqueCitedUnitCount,
      totalThemeUnitReferences,
      overlapDisclosed: true,
      sharedPalaceMap,
    },
    journeys,
    thematicBuckets,
    traceableSummary: {
      releasedUnitCount,
      uniqueCitedUnitCount,
      totalThemeUnitReferences,
      releasedPalaceCount,
      favourableCount,
      unfavourableCount,
      mixedOrNeutralCount,
      polarityNetting: false,
      numericScore: null,
      freeFormProseReleased: false,
    },
  };
}
