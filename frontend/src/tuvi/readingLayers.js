// Pure, deterministic view-model helpers for the 11-Layer Reading Hub.
// Uses only server-cast natal chart data, released public V3 DTOs, and structural geometry.
// Zero private imports, zero raw internal IDs, zero polarity netting, zero numerical scoring.

import { PALACE_LABELS, YEAR_BRANCHES } from '../components/structuredAnalysisContract.js';
import { CONTEXT_STAR_NAMES } from './publicStarIdentities.js';
import { functionPalaceId } from './contextualInterpretations.js';
import { palaceTitle } from './chartModel.js';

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
  Object.freeze({ id: 'menh_thien_di', a: 'menh', b: 'thien_di', label: 'Mệnh – Thiên di' }),
  Object.freeze({ id: 'phu_mau_tat_ach', a: 'phu_mau', b: 'tat_ach', label: 'Phụ mẫu – Tật ách' }),
  Object.freeze({ id: 'phuc_duc_tai_bach', a: 'phuc_duc', b: 'tai_bach', label: 'Phúc đức – Tài bạch' }),
  Object.freeze({ id: 'dien_trach_tu_tuc', a: 'dien_trach', b: 'tu_tuc', label: 'Điền trạch – Tử tức' }),
  Object.freeze({ id: 'quan_loc_phu_the', a: 'quan_loc', b: 'phu_the', label: 'Quan lộc – Phu thê' }),
  Object.freeze({ id: 'no_boc_huynh_de', a: 'no_boc', b: 'huynh_de', label: 'Nô bộc – Huynh đệ' }),
]);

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

// Directed 1-6 (Nhất Lục cộng tông) & 1-9 (Khí số vị) maps matching backend shared structural geometry.
const NHAT_LUC_1_6 = Object.freeze({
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

const KHI_SO_VI_1_9 = Object.freeze({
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

const UNVARIANTED_SECONDARY_PALACES = Object.freeze(new Set(['phu_mau', 'no_boc', 'huynh_de']));
const PRIORITIZED_SYSTEM_PALACES = Object.freeze(new Set(['menh', 'quan_loc', 'tai_bach', 'phuc_duc', 'phu_the', 'thien_di']));

function wrap12(n) {
  return ((((n - 1) % 12) + 12) % 12) + 1;
}

export function isCalendarYearUncertain(calendar, lunarInfo) {
  return calendar?.certainty === 'BOUNDARY_UNCERTAIN'
    || lunarInfo?.yearCertainty === 'UNCERTAIN'
    || calendar?.yearCertainty === 'UNCERTAIN';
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
  return palace.stars.filter((s) => s.category !== 'chinh_tinh' && s.list !== 'major');
}

/**
 * Geometric Tam Phương Tứ Chính relations for a branch position (1..12).
 * Prefers server-computed analysis.relations when available, otherwise deterministic 12-branch math.
 */
export function getPalaceGeometry(chart, palacePos, analysis) {
  const pos = Number(palacePos);
  if (!chart?.palaces?.[pos]) return null;
  const fromServer = analysis?.relations?.[pos];
  const tamHopIds = fromServer?.tamHop?.length === 2 ? fromServer.tamHop : [wrap12(pos + 4), wrap12(pos + 8)];
  const xungChieuId = fromServer?.xungChieu || wrap12(pos + 6);
  const giapIds = fromServer?.giap?.length === 2 ? fromServer.giap : [wrap12(pos - 1), wrap12(pos + 1)];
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
    };
  };
  return {
    self: describe(pos),
    tamHop: tamHopIds.map(describe).filter(Boolean),
    xungChieu: describe(xungChieuId),
    giap: giapIds.map(describe).filter(Boolean),
  };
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
  const isPrioritized = PRIORITIZED_SYSTEM_PALACES.has(fnId) || palace.isThan;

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
    explicitTrungChauPrintVerified: false,
    borrowedStarsMutateOccupancy: false,
    regimeDALabel: 'Nam Phái / Tử Vi Đẩu Số Toàn Thư (đối chiếu nguyên văn khi có phát hành)',
    regimeDBBadge: isVoChinhDieu || isUnvariantedSecondary ? 'unresolved' : 'controlled_derived',
    regimeDBStatusVi: isVoChinhDieu
      ? 'Cung Vô Chính Diệu giữ nguyên trạng thái chưa mở luận mượn sao phổ quát; sao đối cung chỉ tham chiếu hình học và không làm đổi sao tọa thủ.'
      : isUnvariantedSecondary
        ? 'Cung phụ thuộc nhóm chưa tách biến thể tinh hệ riêng; giữ trạng thái chưa xác định.'
        : 'Hệ trục sao đối xung – tam hợp (suy dẫn cấu trúc có kiểm soát; chưa đối chiếu bản in Trung Châu Phái).',
  };
}

const ACTIVE_THANH_CACH_VALUES = new Set([
  'SOURCE_BACKED',
  'SOURCE_BACKED_PRIMARY_SPAN',
  'FULLY_SATISFIED_THANH_CACH',
]);
const ACTIVE_PHA_CACH_VALUES = new Set([
  'QUALIFIER_HELD',
  'DISPUTED_HELD',
  'SOURCE_BACKED',
  'QUALIFIER_Q195_DIMINISHES_NOT_HARD_BREAKER',
  'DISPUTED_EXCLUSION_UNDEFINED_SET',
  'FORMATION_BROKEN_PHA_CACH',
]);
const ACTIVE_BIEN_CACH_VALUES = new Set([
  'SOURCE_BACKED',
  'QUALIFIER_HELD',
  'DISPUTED_HELD',
  'GATED_HELD',
  'FORMATION_TRANSFORMED_BIEN_CACH',
]);
const ACTIVE_CUU_GIAI_VALUES = new Set([
  'GATED_HELD',
  'SOURCE_BACKED',
  'PRIMARY_RECOVERY_CLAUSE_UNDEFINED_SET',
  'CUU_GIAI_RESTORED',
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
    const isQualifier = rawStatus === 'QUALIFIER_HELD' || rawStatus === 'QUALIFIER_Q195_DIMINISHES_NOT_HARD_BREAKER';
    const isDisputed = rawStatus === 'DISPUTED_HELD' || rawStatus === 'DISPUTED_EXCLUSION_UNDEFINED_SET';
    return Object.freeze({
      axis: 'phaCach',
      badge: FORMATION_LIFECYCLE_BADGES.pha_cach,
      rawStatus,
      statusLabelVi: isQualifier
        ? 'Phá Cách (điều kiện làm giảm/phá đang giữ ranh giới nguồn)'
        : isDisputed
          ? 'Phá Cách (điều kiện loại trừ đang còn dị bản giữa nguồn)'
          : 'Phá Cách (có yếu tố phá cách theo nguồn)',
      noteVi: 'Yếu tố phá hoặc làm giảm cách cục luôn giữ song song, không tự triệt tiêu Thành Cách hay Cứu Giải.',
    });
  }
  if (axisKey === 'bienCach') {
    const isHeld = rawStatus === 'QUALIFIER_HELD' || rawStatus === 'DISPUTED_HELD' || rawStatus === 'GATED_HELD';
    return Object.freeze({
      axis: 'bienCach',
      badge: FORMATION_LIFECYCLE_BADGES.bien_cach,
      rawStatus,
      statusLabelVi: isHeld
        ? 'Biến Cách (đang giữ ranh giới điều kiện nguồn)'
        : 'Biến Cách (biến đổi dạng thức có căn cứ nguồn)',
      noteVi: 'Ghi nhận biến đổi dạng thức theo điều kiện nguồn mà không gộp điểm.',
    });
  }
  const isGated = rawStatus === 'GATED_HELD' || rawStatus === 'PRIMARY_RECOVERY_CLAUSE_UNDEFINED_SET';
  return Object.freeze({
    axis: 'cuuGiai',
    badge: FORMATION_LIFECYCLE_BADGES.cuu_giai,
    rawStatus,
    statusLabelVi: isGated
      ? 'Cứu Giải (có mệnh đề giải cứu nhưng điều kiện sao còn giữ ranh giới nguồn)'
      : 'Cứu Giải (có yếu tố cứu giải theo nguồn)',
    noteVi: 'Yếu tố cứu giải hiển thị độc lập, không cộng trừ để xóa yếu tố phá cách.',
  });
}

/**
 * Resolves formation lifecycle from either explicit `{ state | status | id }` or
 * the backend 4-axis public DTO `{ thanhCach, phaCach, bienCach, cuuGiai }` and
 * metadata shapes, preserving simultaneous Phá Cách + Cứu Giải without netting.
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
      hasSimultaneousBreakAndRescue,
    };
  }

  // 2. Derive primary badge from active 4-axis statuses (never netting break & rescue).
  let primary = FORMATION_LIFECYCLE_BADGES.unresolved;
  if (bienActive) primary = FORMATION_LIFECYCLE_BADGES.bien_cach;
  else if (phaActive) primary = FORMATION_LIFECYCLE_BADGES.pha_cach;
  else if (cuuActive) primary = FORMATION_LIFECYCLE_BADGES.cuu_giai;
  else if (thanhActive) primary = FORMATION_LIFECYCLE_BADGES.thanh_cach;

  return {
    ...primary,
    activeAxes,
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

  const beneficial = supportings.filter((s) => s.list === 'good');
  const adverse = supportings.filter((s) => s.list === 'bad');
  const other = supportings.filter((s) => s.list !== 'good' && s.list !== 'bad');
  const toStarBrief = (s) => ({
    key: s.key,
    starId: s.starId || null,
    name: s.name,
    list: s.list,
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
      vcdBorrowing: isVoChinhDieu ? 'unresolved' : 'structural_analysis',
      supportingCohost: supportings.length > 0 ? 'structural_analysis' : 'unresolved',
    },
  };
}

/**
 * Extracts all released formation_peer readings from chartReadings across all 12 palaces,
 * and maps structural formations to honest source-backed lifecycle badges.
 * Never hardcodes Thành Cách when item.lifecycle is absent from the backend DTO.
 */
export function buildFormationLayerModel(chartReadings, formations = []) {
  const releasedPeers = [];
  if (chartReadings?.status === 'available' && Array.isArray(chartReadings.palaces)) {
    for (const p of chartReadings.palaces) {
      for (const r of p.readings || []) {
        if (r.availability !== 'released') continue;
        for (const item of r.interpretations || []) {
          if (item.regime === 'formation_peer') {
            releasedPeers.push({
              palaceId: p.palaceId,
              palaceName: PALACE_LABELS[p.palaceId] || p.palaceId,
              starId: item.starId,
              starName: CONTEXT_STAR_NAMES[item.starId] || item.starId,
              item,
              lifecycle: resolveFormationLifecycle(item),
            });
          }
        }
      }
    }
  }

  const structuralMatches = (Array.isArray(formations) ? formations : []).map((f) => ({
    id: f.id,
    name: f.name,
    type: f.type,
    palaceIds: Array.isArray(f.palaceIds) ? f.palaceIds : [],
    anchorPalaceId: f.anchorPalaceId || null,
    placements: Array.isArray(f.placements) ? f.placements : [],
    gradeStatus: f.gradeStatus || null,
    certainty: f.certainty || null,
    lifecycle: resolveFormationLifecycle(f),
    interpretationReleased: false,
  }));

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
 * Builds natal Tứ Hóa + topology-only 12-node / 48-edge flying-star graph summary for Layer 8.
 * Strictly structural-only (zero withheld classical prose), fails closed on uncertain calendar,
 * and shows carrier/palace ONLY when the stem-slot is unanimous.
 */
export function buildTuHoaAndFlyingSummary(chart, lunarInfo, calendar = null) {
  if (isCalendarYearUncertain(calendar, lunarInfo)) {
    return {
      available: false,
      uncertainCalendar: true,
      noticeVi: 'Chưa xác định do ranh giới lịch không chắc chắn',
      stemName: null,
      natalSlots: [],
      topology: null,
      khamThienUnresolvedSlots: 19,
      khamThienTotalSlots: 40,
      structuralSlots: TU_HOA_STRUCTURAL_SLOTS,
      proseReleased: false,
    };
  }

  const stemIndex = resolveStemIndex(lunarInfo);
  if (stemIndex === null || !chart?.palaces) {
    return {
      available: false,
      uncertainCalendar: false,
      noticeVi: 'Chưa đủ thông tin thiên can năm sinh để hiển thị bảng Tứ Hóa và đồ thị Phi Tinh.',
      stemName: null,
      natalSlots: [],
      topology: null,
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
  let lyTamCount = 0;
  let huongTamCount = 0;
  for (let b = 1; b <= 12; b += 1) {
    const pStem = palaceStems[b].canIndex;
    const pRow = NATAL_TU_HOA_TABLE[pStem];
    const opp = wrap12(b + 6);
    for (let sIdx = 0; sIdx < 4; sIdx += 1) {
      const target = palaceByStarName.get(pRow[sIdx]);
      if (target) {
        resolvedEdges += 1;
        if (target.position === b) lyTamCount += 1;
        if (target.position === opp) huongTamCount += 1;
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
      lyTamCount,
      huongTamCount,
      topologyOnly: true,
      proseAuthorized: false,
    },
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
export function buildLaiNhanModel(chart, lunarInfo, schoolView, calendar = null) {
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

  if (isCalendarYearUncertain(calendar, lunarInfo)) {
    return {
      schoolView,
      projected: false,
      uncertainCalendar: true,
      noticeVi: 'Chưa xác định do ranh giới lịch không chắc chắn',
      detailVi: 'Ranh giới năm âm lịch không chắc chắn nên hệ thống không suy tính thiên can năm sinh hay tọa độ Lai Nhân Cung.',
      palaceTitle: null,
      branchName: null,
      nhatLucPartnerLabel: null,
      khiSoViPartnerLabel: null,
      proseAuthorized: false,
    };
  }

  const stemIndex = resolveStemIndex(lunarInfo);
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
 * Adopted Lưu Thái Tuế positional pointer + parallel classical vs modern Đại Vận conventions (winner: null).
 * Includes structured Tiểu Vận hold disclosure, calendar/hour uncertainty guard, and explicit
 * distinctions across Đại Vận / Lưu Niên / Đẩu Quân / Nguyệt Hạn / Tứ Hóa vận hạn.
 */
export function buildTemporalDisplayModel(chart, viewYearBranch, calendar = null, lunarInfo = null, birthInfo = null) {
  const effectiveCalendar = calendar ?? chart?.calendar ?? null;
  const effectiveLunar = lunarInfo ?? chart?.lunarInfo ?? null;
  const effectiveBirth = birthInfo ?? chart?.input ?? null;

  const calendarBoundaryUncertain = isCalendarYearUncertain(effectiveCalendar, effectiveLunar);
  const hourUncertain = isBirthHourUncertain(effectiveBirth);
  const hasUncertainty = calendarBoundaryUncertain || hourUncertain;

  const branchIndex = YEAR_BRANCHES.indexOf(viewYearBranch);
  const luuThaiTuePos = branchIndex >= 0 ? branchIndex + 1 : null;
  const luuThaiTuePalace = luuThaiTuePos && chart?.palaces?.[luuThaiTuePos] ? chart.palaces[luuThaiTuePos] : null;

  const menhPalace = chart?.menhId ? chart.palaces?.[chart.menhId] : null;
  const firstDaiHanAge = Number.isInteger(menhPalace?.daiHan) ? menhPalace.daiHan : null;
  const daiVanDecades = chart?.palaces
    ? Object.values(chart.palaces)
      .filter((p) => Number.isInteger(p.daiHan))
      .sort((a, b) => a.daiHan - b.daiHan)
      .map((p) => ({
        position: p.id,
        title: palaceTitle(p),
        branchName: p.branchName || BRANCH_NAMES_1_12[p.id],
        classicalRange: `${p.daiHan}–${p.daiHan + 9}`,
        modernLabel: `Đại hạn ${p.daiHan}–${p.daiHan + 9} (đối chiếu hồ sơ phần mềm theo tuổi mụ nhập riêng)`,
      }))
    : [];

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
  const calendarUncertainty = Object.freeze({
    hasUncertainty,
    calendarUncertain: calendarBoundaryUncertain,
    hourUncertain,
    reasonCode: effectiveCalendar?.reason || (hourUncertain ? (hourMissingOrUnknown ? 'HOUR_UNKNOWN' : 'HOUR_BOUNDARY_UNCERTAIN') : null),
    noticeVi: calendarBoundaryUncertain && hourUncertain
      ? 'Ngày âm lịch và giờ sinh đều nằm gần ranh giới chuyển đổi; mọi tọa độ Đại Vận, Lưu Niên và Tứ Hóa cần đọc ở trạng thái thận trọng và không suy đoán sự kiện.'
      : calendarBoundaryUncertain
        ? 'Ngày sinh gần ranh giới chuyển tháng âm lịch hoặc tiết khí (quanh nửa đêm UTC+7); kết quả có độ bất định lịch và không dùng để dự đoán vận hạn.'
        : hourUncertain
          ? 'Giờ sinh nằm gần ranh giới canh giờ hoặc chưa xác định rõ; cần đối chiếu lại giờ sinh trước khi xét mốc đại vận.'
          : 'Lịch âm và giờ sinh nằm ngoài vùng ranh giới bất định theo quy ước UTC+7.',
  });

  const periodStatusLabels = Object.freeze([
    {
      id: 'dai_van',
      name: 'Đại Vận (chu kỳ 10 năm)',
      statusLabel: firstDaiHanAge !== null
        ? `Khởi ${firstDaiHanAge} tuổi · đối chiếu song song 2 quy ước (chưa chọn phái thắng)`
        : 'Đối chiếu song song 2 quy ước (chưa chọn phái thắng)',
      badgeId: 'school_specific',
      held: false,
    },
    {
      id: 'luu_nien_luu_thai_tue',
      name: 'Lưu Niên / Lưu Thái Tuế',
      statusLabel: luuThaiTuePalace
        ? `Tọa độ Lưu Thái Tuế tại cung ${palaceTitle(luuThaiTuePalace)} (chỉ vị trí địa chi năm xem)`
        : 'Chọn địa chi năm xem để xem tọa độ Lưu Thái Tuế (chưa có lời luận Lưu Niên)',
      badgeId: 'structural_analysis',
      held: false,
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

  return {
    luuThaiTue: luuThaiTuePalace
      ? {
        branch: viewYearBranch,
        position: luuThaiTuePos,
        palaceTitle: palaceTitle(luuThaiTuePalace),
        note: 'Vị trí Lưu Thái Tuế theo địa chi năm xem (chỉ là tọa độ tính toán, không phải lời luận hay dự đoán).',
      }
      : null,
    daiVanParallel: {
      winner: null,
      firstAge: firstDaiHanAge,
      classicalLabel: 'Quy ước cổ điển Toàn Thư (khởi từ số Cục tại cung Mệnh, mỗi đại vận 10 năm)',
      modernLabel: 'Quy ước hiện đại đối chiếu (tính theo hồ sơ phần mềm khi nhập tuổi mụ ở công cụ đối chiếu)',
      decades: daiVanDecades,
    },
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
export function buildControlledSummaryModel(chart, chartReadings, schoolViewId = 'nam_phai', formations = []) {
  const activeSchool = SCHOOL_VIEWS.find((s) => s.id === schoolViewId) || SCHOOL_VIEWS[0];
  const tuTucPalace = palaceByFunctionId(chart, 'tu_tuc');
  const tuTucMajors = majorStarsOf(tuTucPalace);
  const tuTucOpp = tuTucPalace ? chart?.palaces?.[wrap12(tuTucPalace.id + 6)] : null;
  const tuTucOppMajors = majorStarsOf(tuTucOpp);

  const axes = CANONICAL_SIX_AXES.map((axis) => {
    const pA = palaceByFunctionId(chart, axis.a);
    const pB = palaceByFunctionId(chart, axis.b);
    return {
      id: axis.id,
      label: axis.label,
      palaceA: pA ? { position: pA.id, functionId: axis.a, title: palaceTitle(pA), branchName: pA.branchName, majors: majorStarsOf(pA).map((s) => s.name) } : null,
      palaceB: pB ? { position: pB.id, functionId: axis.b, title: palaceTitle(pB), branchName: pB.branchName, majors: majorStarsOf(pB).map((s) => s.name) } : null,
    };
  });

  const thanPalace = chart?.thanId ? chart.palaces?.[chart.thanId] : null;
  const menhPalace = chart?.menhId ? chart.palaces?.[chart.menhId] : null;
  let releasedUnitCount = 0;
  let favourableCount = 0;
  let unfavourableCount = 0;
  let mixedOrNeutralCount = 0;
  let releasedPalaceCount = 0;
  let explicitCount = 0;
  let derivedCount = 0;
  let releasedFormationCount = 0;
  let notEvaluableCount = 0;

  const byPalaceStats = new Map();
  if (chartReadings?.status === 'available' && Array.isArray(chartReadings.palaces)) {
    for (const p of chartReadings.palaces) {
      let palaceHasReleased = false;
      const stats = {
        releasedCount: 0,
        explicitCount: 0,
        derivedCount: 0,
        formationCount: 0,
        favourableCount: 0,
        unfavourableCount: 0,
        mixedOrNeutralCount: 0,
      };
      for (const r of p.readings || []) {
        if (r.availability === 'not_evaluable') {
          notEvaluableCount += 1;
          continue;
        }
        if (r.availability !== 'released') continue;
        for (const item of r.interpretations || []) {
          palaceHasReleased = true;
          releasedUnitCount += 1;
          stats.releasedCount += 1;
          if (item.regime === 'derived_rule') {
            derivedCount += 1;
            stats.derivedCount += 1;
          } else if (item.regime === 'formation_peer') {
            releasedFormationCount += 1;
            stats.formationCount += 1;
          } else {
            explicitCount += 1;
            stats.explicitCount += 1;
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
      if (palaceHasReleased) releasedPalaceCount += 1;
      byPalaceStats.set(p.palaceId, stats);
    }
  }

  const readingsStatus = chartReadings?.status ?? 'idle';
  const readingsReady = readingsStatus === 'available';
  const fetchPendingOrFailedNotice = readingsStatus === 'loading'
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

  const layerTitleById = Object.fromEntries(READING_LAYERS.map((l) => [l.id, l]));
  const summarizeScope = (fnIds) => fnIds.map((fnId) => {
    const p = palaceByFunctionId(chart, fnId);
    const label = PALACE_LABELS[fnId] || fnId;
    if (!p) return `${label}: chưa xác định`;
    const majors = majorStarsOf(p).map((s) => s.name);
    return `${label}: ${majors.length ? majors.join(', ') : 'Vô Chính Diệu'}`;
  });
  const aggregateScopeStats = (fnIds) => fnIds.reduce((acc, fnId) => {
    const s = byPalaceStats.get(fnId);
    if (!s) return acc;
    return {
      releasedCount: acc.releasedCount + s.releasedCount,
      explicitCount: acc.explicitCount + s.explicitCount,
      derivedCount: acc.derivedCount + s.derivedCount,
      formationCount: acc.formationCount + s.formationCount,
      favourableCount: acc.favourableCount + s.favourableCount,
      unfavourableCount: acc.unfavourableCount + s.unfavourableCount,
      mixedOrNeutralCount: acc.mixedOrNeutralCount + s.mixedOrNeutralCount,
    };
  }, {
    releasedCount: 0,
    explicitCount: 0,
    derivedCount: 0,
    formationCount: 0,
    favourableCount: 0,
    unfavourableCount: 0,
    mixedOrNeutralCount: 0,
  });
  const targetPosForFn = (fnId) => palaceByFunctionId(chart, fnId)?.id ?? chart?.menhId ?? null;
  const thanFnId = thanPalace ? functionPalaceId(thanPalace) : null;
  const firstDaiHanAge = Number.isInteger(menhPalace?.daiHan) ? menhPalace.daiHan : null;

  const bucketSpecs = [
    {
      id: 'tinh_cach_hanh_vi',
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
      title: 'Tài chính',
      targetLayerId: 'chinh_tinh',
      targetFunctionId: 'tai_bach',
      scopeFnIds: ['tai_bach', 'dien_trach', 'phuc_duc'],
      extraFacts: [],
      missingOrWithheldNoticeVi: 'Không suy đoán mức giàu nghèo định lượng; các cung Tài bạch hoặc Điền trạch chưa có đơn vị phát hành sẽ giữ trạng thái chờ.',
    },
    {
      id: 'tinh_cam_gia_dao',
      title: 'Tình cảm & gia đạo',
      targetLayerId: 'tam_phuong_tu_chinh',
      targetFunctionId: 'phu_the',
      scopeFnIds: ['phu_the', 'tu_tuc', 'phu_mau', 'huynh_de'],
      extraFacts: [
        tuTucPalace
          ? (tuTucMajors.length === 0
            ? 'Cung Tử tức hiện Vô Chính Diệu; sao đối cung chỉ tham chiếu hình học, không đổi sao tọa thủ.'
            : `Cung Tử tức tọa thủ ${tuTucMajors.map((s) => s.name).join(', ')}.`)
          : 'Chưa xác định cung Tử tức.',
      ],
      missingOrWithheldNoticeVi: 'Tuyệt đối không đưa ra dự đoán chắc chắn về hôn nhân hay sinh sản; các cung Phụ mẫu và Huynh đệ giữ nguyên trạng thái chưa tách biến thể tinh hệ.',
    },
    {
      id: 'giao_tiep_xa_hoi',
      title: 'Giao tiếp & xã hội',
      targetLayerId: 'chinh_tinh',
      targetFunctionId: 'thien_di',
      scopeFnIds: ['thien_di', 'no_boc', 'huynh_de'],
      extraFacts: [],
      missingOrWithheldNoticeVi: 'Đồ thị Phi Tinh và Tứ Hóa liên quan chỉ hiển thị ở mức cấu trúc hình học; chưa phát hành lời luận cho Nô bộc nếu chưa có đơn vị nguồn.',
    },
    {
      id: 'diem_manh_can_luu_y',
      title: 'Điểm mạnh & điểm cần lưu ý',
      targetLayerId: 'cach_cuc',
      targetFunctionId: 'menh',
      scopeFnIds: Object.keys(PALACE_LABELS),
      extraFacts: readingsReady
        ? [
          `Đơn vị đã phát hành: ${favourableCount} mục Cát · ${unfavourableCount} mục Hung · ${mixedOrNeutralCount} mục Trung tính/Hỗn hợp (giữ song song, không triệt tiêu).`,
          `Cách cục: ${releasedFormationCount} mục có luận giải song song · ${safeFormations.length} tổ hợp đối chiếu cấu trúc.`,
        ]
        : [
          readingsStatus === 'loading'
            ? 'Đơn vị đã phát hành: Đang tải diễn giải đã phát hành...'
            : readingsStatus === 'idle'
              ? 'Đơn vị đã phát hành: Chưa tải dữ liệu diễn giải theo cung và sao.'
              : 'Đơn vị đã phát hành: Không tải được diễn giải đã phát hành (không coi lỗi tải là vắng mặt nội dung).',
          `Cách cục cấu trúc: ${safeFormations.length} tổ hợp đối chiếu trên lá số (phần luận giải song song chờ dữ liệu phát hành).`,
        ],
      missingOrWithheldNoticeVi: 'Không cộng trừ cát hung, không chấm điểm số và không làm nhẹ các cảnh báo bất lợi từ sách cổ.',
    },
    {
      id: 'xu_huong_van_han',
      title: 'Xu hướng theo vận hạn',
      targetLayerId: 'dai_van_luu_nien',
      targetFunctionId: 'menh',
      scopeFnIds: [...new Set(['menh', ...(thanFnId ? [thanFnId] : [])])],
      extraFacts: [
        firstDaiHanAge !== null
          ? `Đại Vận khởi từ ${firstDaiHanAge} tuổi (hiển thị song song 2 quy ước, không chọn một phái thắng).`
          : 'Mốc khởi Đại Vận phụ thuộc thông tin Cục từ máy chủ.',
      ],
      missingOrWithheldNoticeVi: 'Tiểu Vận, Đẩu Quân, Nguyệt Hạn, Tứ Hóa vận hạn và mọi dự đoán sự kiện theo năm/tháng/ngày đều đang giữ trạng thái chưa mở.',
    },
  ];

  const thematicBuckets = bucketSpecs.map((spec) => {
    const scopeStats = spec.id === 'diem_manh_can_luu_y'
      ? {
        releasedCount: releasedUnitCount,
        explicitCount,
        derivedCount,
        formationCount: releasedFormationCount,
        favourableCount,
        unfavourableCount,
        mixedOrNeutralCount,
      }
      : aggregateScopeStats(spec.scopeFnIds);
    const targetPalaceId = targetPosForFn(spec.targetFunctionId);
    const targetPalace = targetPalaceId ? chart?.palaces?.[targetPalaceId] : null;
    const layerMeta = layerTitleById[spec.targetLayerId] || READING_LAYERS[0];

    const scopeSummaryList = spec.id === 'diem_manh_can_luu_y'
      ? [
        readingsReady
          ? `Toàn bàn 12 cung (${releasedPalaceCount}/12 cung có diễn giải đã phát hành)`
          : `Toàn bàn 12 cung (${readingsStatus === 'loading' ? 'đang tải diễn giải đã phát hành' : readingsStatus === 'idle' ? 'chưa tải diễn giải' : 'chưa tải được diễn giải'})`,
      ]
      : summarizeScope(spec.scopeFnIds);

    const evidenceSources = readingsReady
      ? [
        'Cấu trúc tọa thủ & hình học 12 cung từ máy chủ',
        ...(scopeStats.explicitCount > 0 ? [`${scopeStats.explicitCount} diễn giải sách cổ trực tiếp/có điều kiện`] : []),
        ...(scopeStats.derivedCount > 0 ? [`${scopeStats.derivedCount} diễn giải suy dẫn có kiểm soát`] : []),
        ...(scopeStats.formationCount > 0 ? [`${scopeStats.formationCount} diễn giải cách cục song song`] : []),
        `Hệ quy chiếu: ${activeSchool.label}`,
      ]
      : [
        'Cấu trúc tọa thủ & hình học 12 cung từ máy chủ',
        readingsStatus === 'loading'
          ? 'Diễn giải V3: đang tải'
          : readingsStatus === 'idle'
            ? 'Diễn giải V3: chưa tải'
            : 'Diễn giải V3: lỗi tải / tạm chưa khả dụng',
        `Hệ quy chiếu: ${activeSchool.label}`,
      ];

    let missingDetail = spec.missingOrWithheldNoticeVi;
    if (!readingsReady) {
      missingDetail = `${fetchPendingOrFailedNotice} ${spec.missingOrWithheldNoticeVi}`;
    } else if (spec.id !== 'diem_manh_can_luu_y') {
      const missingPalaces = spec.scopeFnIds
        .filter((fnId) => !(byPalaceStats.get(fnId)?.releasedCount > 0))
        .map((fnId) => PALACE_LABELS[fnId] || fnId);
      if (missingPalaces.length > 0) {
        missingDetail = `Chưa có diễn giải phát hành tại: ${missingPalaces.join(', ')}. ${spec.missingOrWithheldNoticeVi}`;
      }
    }

    return {
      id: spec.id,
      title: spec.title,
      targetLayerId: spec.targetLayerId,
      targetLayerLabel: layerMeta.title,
      targetLayerShortLabel: layerMeta.shortTitle,
      targetPalaceId,
      targetFunctionId: spec.targetFunctionId,
      targetPalaceTitle: targetPalace ? palaceTitle(targetPalace) : (PALACE_LABELS[spec.targetFunctionId] || null),
      scopePalacesSummary: scopeSummaryList,
      groundedFacts: [...scopeSummaryList.slice(0, 3), ...spec.extraFacts],
      releasedStats: scopeStats,
      evidenceSources,
      missingOrWithheldNoticeVi: missingDetail,
      readingsReady,
      readingsStatus,
      hasReleasedEvidence: readingsReady && scopeStats.releasedCount > 0,
      polarityNetting: false,
      numericScore: null,
    };
  });

  return {
    schoolViewId: activeSchool.id,
    schoolLabel: activeSchool.label,
    readingsReady,
    readingsStatus,
    vcdStatus: {
      tuTucIsVcd: Boolean(tuTucPalace) && tuTucMajors.length === 0,
      tuTucOppositeMajors: tuTucOppMajors.map((s) => s.name),
      borrowedStarsMutateOccupancy: false,
      universalBorrowingStatus: 'Chưa đủ chứng cứ / chưa xác định',
    },
    axes,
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
    thematicBuckets,
    traceableSummary: {
      releasedUnitCount,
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
