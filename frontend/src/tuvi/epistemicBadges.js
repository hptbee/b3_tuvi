// 6 distinct plain-Vietnamese epistemic regime badges (zero raw internal IDs).
// Every visible label & short description is safe public text under publicTextGuard.
import { isSafePublicText } from './publicTextGuard.js';

export const EPISTEMIC_BADGE_IDS = Object.freeze([
  'classical_direct',
  'source_conditional',
  'controlled_derived',
  'structural_analysis',
  'school_specific',
  'unresolved',
]);

export const EPISTEMIC_BADGES = Object.freeze({
  classical_direct: Object.freeze({
    id: 'classical_direct',
    label: 'Luận giải cổ điển trực tiếp',
    shortDesc: 'Trích dẫn trực tiếp lời luận theo nguyên văn sách cổ đã đối chiếu và phát hành cho sao tại cung này.',
    tone: 'classical',
  }),
  source_conditional: Object.freeze({
    id: 'source_conditional',
    label: 'Luận giải có điều kiện theo nguyên văn',
    shortDesc: 'Áp dụng khi lá số thỏa điều kiện cụ thể ghi trong sách cổ, kèm điều kiện loại trừ và phạm vi rõ ràng.',
    tone: 'conditional',
  }),
  controlled_derived: Object.freeze({
    id: 'controlled_derived',
    label: 'Suy dẫn có kiểm soát',
    shortDesc: 'Suy dẫn cấu trúc hoặc diễn giải có kiểm soát theo quy tắc minh bạch khi chưa có nguyên văn trực tiếp tại cung này.',
    tone: 'derived',
  }),
  structural_analysis: Object.freeze({
    id: 'structural_analysis',
    label: 'Phân tích cấu trúc (chưa có luận giải)',
    shortDesc: 'Chỉ trình bày vị trí sao, hình học tam hợp – đối xung hoặc đồ thị cấu trúc; không phải lời luận hay dự đoán.',
    tone: 'structural',
  }),
  school_specific: Object.freeze({
    id: 'school_specific',
    label: 'Quan điểm riêng theo trường phái',
    shortDesc: 'Thuộc hệ quy chiếu riêng của một trường phái cụ thể; hệ thống giữ tách biệt và không tự trộn giữa các phái.',
    tone: 'school',
  }),
  unresolved: Object.freeze({
    id: 'unresolved',
    label: 'Chưa đủ chứng cứ / chưa xác định',
    shortDesc: 'Chưa có đủ chứng cứ nguồn đồng thuận hoặc còn dị bản giữa các phái nên giữ trạng thái chưa xác định.',
    tone: 'unresolved',
  }),
});

export function getEpistemicBadge(badgeId) {
  if (typeof badgeId === 'string' && Object.hasOwn(EPISTEMIC_BADGES, badgeId)) {
    return EPISTEMIC_BADGES[badgeId];
  }
  return EPISTEMIC_BADGES.unresolved;
}

/**
 * Classifies a released public V3 reading DTO into one of 3 disjoint regime buckets:
 * 'explicit' (single-star classical), 'derived_rule' (controlled derived or derived_fallback), or 'formation_peer'.
 */
export function classifyV3Regime(reading) {
  if (!reading || typeof reading !== 'object') return 'explicit';
  if (reading.regime === 'formation_peer') return 'formation_peer';
  if (reading.regime === 'derived_rule' || reading.regime === 'derived_fallback') return 'derived_rule';
  return 'explicit';
}

/**
 * Strictly partitions an array of V3 readings into 3 disjoint sets.
 */
export function partitionV3Readings(readings) {
  const explicit = [];
  const derived = [];
  const formation = [];
  for (const item of Array.isArray(readings) ? readings : []) {
    const kind = classifyV3Regime(item);
    if (kind === 'formation_peer') formation.push(item);
    else if (kind === 'derived_rule') derived.push(item);
    else explicit.push(item);
  }
  return { explicit, derived, formation };
}

/**
 * Maps a released public V3 reading DTO to one of the 6 plain-Vietnamese badges.
 */
export function badgeForV3Reading(reading) {
  if (!reading || typeof reading !== 'object') return EPISTEMIC_BADGES.unresolved;
  if (reading.regime === 'derived_rule' || reading.regime === 'derived_fallback') return EPISTEMIC_BADGES.controlled_derived;
  if (reading.regime === 'formation_peer') return EPISTEMIC_BADGES.source_conditional;
  if (reading.regime === 'explicit_rule') return EPISTEMIC_BADGES.source_conditional;
  if (Array.isArray(reading.cohostStarIds) && reading.cohostStarIds.length > 0) {
    return EPISTEMIC_BADGES.source_conditional;
  }
  if (typeof reading.conditionVi === 'string' && reading.conditionVi.trim().length > 0) {
    return EPISTEMIC_BADGES.source_conditional;
  }
  return EPISTEMIC_BADGES.classical_direct;
}

/**
 * Computes all distinct epistemic badge IDs across ALL readings (not items[0] only),
 * prioritizing explicit single-star classical badges, then controlled_derived, then formation_peer.
 */
export function badgeIdsForV3Readings(readings) {
  const { explicit, derived, formation } = partitionV3Readings(readings);
  const ordered = [...explicit, ...derived, ...formation];
  const ids = [];
  for (const item of ordered) {
    const id = badgeForV3Reading(item).id;
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

export function allEpistemicBadgesSafe() {
  return EPISTEMIC_BADGE_IDS.every((id) => {
    const b = EPISTEMIC_BADGES[id];
    return isSafePublicText(b.label, 200) && isSafePublicText(b.shortDesc, 400);
  });
}
