// D-6 brightness display labels (owner decision OD-D1D6-P2-01 Q4 = D6-B; contract key MDC-P2BR/1#P2-D6-LABELS).
// Labels and provenance only: the displayed grade letter and its value never change, and no label grants interpretation authority.
//
// INACTIVE. D6_LABELS_ACTIVE stays false until the D-6 key is active on the trusted base through a valid adoption record and pin
// (AUTHORITY_V2 lane). Turning it on is a reviewed code change made only after that; while it is false every view renders exactly as before.
export const D6_LABELS_ACTIVE = false;

export const D6_TAN_BIEN = 'theo Tân Biên';
export const D6_NO_SOURCE = 'chưa có nguồn';

/** The 14 Chính Tinh: their displayed grades are the Tân Biên (T1) table. */
export const D6_TAN_BIEN_STARS = Object.freeze({
  tu_vi: 'Tử Vi', thien_co: 'Thiên Cơ', thai_duong: 'Thái Dương', vu_khuc: 'Vũ Khúc', thien_dong: 'Thiên Đồng', liem_trinh: 'Liêm Trinh',
  thien_phu: 'Thiên Phủ', thai_am: 'Thái Âm', tham_lang: 'Tham Lang', cu_mon: 'Cự Môn', thien_tuong: 'Thiên Tướng', thien_luong: 'Thiên Lương',
  that_sat: 'Thất Sát', pha_quan: 'Phá Quân'
});
/** The 8 displayed rows with no suitable source (Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn and the four Hóa). */
export const D6_UNSOURCED_STARS = Object.freeze({
  van_xuong: 'Văn Xương', van_khuc: 'Văn Khúc', thien_ma: 'Thiên Mã', loc_ton: 'Lộc Tồn',
  hoa_loc: 'Hóa Lộc', hoa_quyen: 'Hóa Quyền', hoa_khoa: 'Hóa Khoa', hoa_ky: 'Hóa Kỵ'
});

const byName = (table, name) => Object.values(table).includes(name);

/**
 * The provenance label of a star's displayed brightness, or null (gate off, no displayed grade, or a star outside both groups).
 * Identity is the star id; a legacy star without an id is matched by its exact canonical name.
 */
export function brightnessProvenance(star, { active = D6_LABELS_ACTIVE } = {}) {
  if (!active || !star || !star.brightness) return null;
  const id = typeof star.starId === 'string' ? star.starId : null;
  if (id ? Object.hasOwn(D6_TAN_BIEN_STARS, id) : byName(D6_TAN_BIEN_STARS, star.name)) return D6_TAN_BIEN;
  if (id ? Object.hasOwn(D6_UNSOURCED_STARS, id) : byName(D6_UNSOURCED_STARS, star.name)) return D6_NO_SOURCE;
  return null;
}

/** "Miếu (M)" plus " · theo Tân Biên" / " · chưa có nguồn" when the gate is on; null when there is no displayed grade. */
export function brightnessText(star, options) {
  if (!star?.brightnessLabel) return null;
  const base = star.brightness ? `${star.brightnessLabel} (${star.brightness})` : star.brightnessLabel;
  const label = brightnessProvenance(star, options);
  return label ? `${base} · ${label}` : base;
}
