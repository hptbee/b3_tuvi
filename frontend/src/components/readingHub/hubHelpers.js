import { brightnessText } from '../../tuvi/brightnessProvenance.js';
import { formationPeerDedupeKey } from '../../tuvi/readingLayers.js';

export const RETRYABLE_STAR_STATUSES = ['network_failure', 'server_error', 'rate_limited'];
export const ERROR_STAR_STATUSES = ['network_failure', 'server_error', 'rate_limited', 'invalid_response'];
export const HELD_VALUE_VI = 'Chưa xác định — tạm giữ do ranh giới lịch / giờ sinh chưa chắc chắn';
export const HELD_TUAN_TRIET_VI = 'Tạm giữ dấu Tuần / Triệt do ranh giới lịch hoặc giờ sinh chưa chắc chắn';

export function starNameWithBrightness(star) {
  const b = brightnessText(star);
  return b ? `${star.name} — ${b}` : star.name;
}

export function regimeSummaryNoteVi({ hasExplicit, hasDerived, hasFormation }) {
  if (hasExplicit && hasDerived && hasFormation) {
    return 'Gồm luận giải theo sách cổ, suy dẫn có kiểm soát và cách cục hiển thị song song (tách biệt với kiến thức chung bên dưới).';
  }
  if (hasExplicit && hasDerived) {
    return 'Gồm cả luận giải theo sách cổ và suy dẫn có kiểm soát (tách biệt với kiến thức chung bên dưới).';
  }
  if (hasExplicit && hasFormation) {
    return 'Gồm luận giải theo sách cổ và cách cục hiển thị song song (không cộng trừ hay triệt tiêu; tách biệt kiến thức chung).';
  }
  if (hasDerived && hasFormation) {
    return 'Gồm suy dẫn có kiểm soát và cách cục hiển thị song song (chưa có nguyên văn đơn tinh tại cung này; không cộng trừ cát hung).';
  }
  if (hasDerived) {
    return 'Suy dẫn có kiểm soát — không thay thế nguyên văn sách cổ.';
  }
  if (hasFormation) {
    return 'Cách cục theo sách cổ hiển thị song song — chưa có diễn giải đơn tinh riêng tại cung này.';
  }
  return 'Luận giải theo sách cổ cho sao tại cung này (tách biệt với kiến thức chung bên dưới).';
}

export function formatTuanTrietTag(item) {
  const markers = item?.tuanTriet?.markers;
  if (!Array.isArray(markers) || markers.length === 0) return '';
  return ` [${markers.join(' / ')}]`;
}

export function scrollTabIntoView(node) {
  if (typeof node?.scrollIntoView === 'function') {
    node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}

export function handleTabListKeyDown(event, items, currentIndex, onSelect, refs, { scrollOnKey = true } = {}) {
  let next = null;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    next = (currentIndex + 1) % items.length;
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    next = (currentIndex - 1 + items.length) % items.length;
  } else if (event.key === 'Home') {
    next = 0;
  } else if (event.key === 'End') {
    next = items.length - 1;
  }
  if (next === null) return;
  event.preventDefault();
  onSelect(items[next].id);
  refs.current[next]?.focus();
  if (scrollOnKey) scrollTabIntoView(refs.current[next]);
}

export function computePalaceCoverageByFnId(chartReadings, { calendarUncertain, readingsStatus }) {
  const map = new Map();
  if (calendarUncertain || readingsStatus !== 'available' || !Array.isArray(chartReadings?.palaces)) {
    return map;
  }
  for (const p of chartReadings.palaces) {
    const sup = p.supportingSummary || null;
    const supStarIds = new Set((sup?.stars || []).map((s) => s.starId));
    const seenFormations = new Set();
    let majorCount = 0;
    let formationCount = 0;
    for (const r of p.readings || []) {
      if (r.availability !== 'released') continue;
      for (const it of r.interpretations || []) {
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
    });
  }
  return map;
}
