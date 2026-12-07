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

function resolveFormationLifecycle(record) {
  const lc = record?.lifecycle;
  if (!lc || typeof lc !== 'object' || Array.isArray(lc)) {
    return FORMATION_LIFECYCLE_BADGES.unresolved;
  }
  const rawState = String(lc.state || lc.status || lc.id || '').toLowerCase();
  if (Object.hasOwn(FORMATION_LIFECYCLE_BADGES, rawState)) {
    return FORMATION_LIFECYCLE_BADGES[rawState];
  }
  return FORMATION_LIFECYCLE_BADGES.unresolved;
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

/**
 * Layer 10: Đại Vận & Lưu Niên bounded structural display.
 * Adopted Lưu Thái Tuế positional pointer + parallel classical vs modern Đại Vận conventions (winner: null).
 * Explicitly keeps Đẩu Quân, Nguyệt Hạn, and non-natal Tứ Hóa held (unresolved).
 */
export function buildTemporalDisplayModel(chart, viewYearBranch) {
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
    heldItems: Object.freeze([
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
 * and traceable released-unit ledger summary — ZERO polarity netting, ZERO score, ZERO free-form prose!
 */
export function buildControlledSummaryModel(chart, chartReadings) {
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
      palaceA: pA ? { title: palaceTitle(pA), branchName: pA.branchName, majors: majorStarsOf(pA).map((s) => s.name) } : null,
      palaceB: pB ? { title: palaceTitle(pB), branchName: pB.branchName, majors: majorStarsOf(pB).map((s) => s.name) } : null,
    };
  });

  const thanPalace = chart?.thanId ? chart.palaces?.[chart.thanId] : null;
  let releasedUnitCount = 0;
  let favourableCount = 0;
  let unfavourableCount = 0;
  let mixedOrNeutralCount = 0;
  let releasedPalaceCount = 0;

  if (chartReadings?.status === 'available' && Array.isArray(chartReadings.palaces)) {
    for (const p of chartReadings.palaces) {
      let palaceHasReleased = false;
      for (const r of p.readings || []) {
        if (r.availability !== 'released') continue;
        for (const item of r.interpretations || []) {
          palaceHasReleased = true;
          releasedUnitCount += 1;
          if (item.polarity === 'favourable') favourableCount += 1;
          else if (item.polarity === 'unfavourable') unfavourableCount += 1;
          else mixedOrNeutralCount += 1;
        }
      }
      if (palaceHasReleased) releasedPalaceCount += 1;
    }
  }

  return {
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
