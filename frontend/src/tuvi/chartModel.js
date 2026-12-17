// Single place where chart/analysis API responses become view models. Reads
// server-computed values only; never derives star placement or relations here.

export const POSITIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const BRIGHTNESS_LABELS = { M: 'Miếu', V: 'Vượng', Đ: 'Đắc', B: 'Bình', H: 'Hãm' };
export const CATEGORY_LABELS = { chinh_tinh: 'Chính tinh', phu_tinh: 'Phụ tinh', tu_hoa: 'Tứ Hóa' };
const LIST_LABELS = { major: 'Chính tinh', good: 'Sao tốt', bad: 'Sao xấu', minor: 'Sao phụ' };
const TU_HOA_SHORT = { 'Hóa Lộc': 'Lộc', 'Hóa Quyền': 'Quyền', 'Hóa Khoa': 'Khoa', 'Hóa Kỵ': 'Kỵ' };
const LISTS = [['major', 'majorStars'], ['good', 'goodStars'], ['bad', 'badStars'], ['minor', 'minorStars']];

const text = value => (typeof value === 'string' && value.trim() ? value : null);
const position = value => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 12 ? number : null;
};

// "Thiên Phủ (M)" -> name + trailing marker, for display when no normalized model exists.
function splitDisplay(raw) {
  const match = /^(.*\S)\s+\(([^()]+)\)$/.exec(raw);
  return match ? { name: match[1], marker: match[2] } : { name: raw, marker: null };
}

function legacyStar(raw, list, index) {
  const { name, marker } = splitDisplay(raw);
  return {
    key: `${list}:${index}:${raw}`, starId: null, name, displayName: raw, list,
    brightness: Object.hasOwn(BRIGHTNESS_LABELS, marker) ? marker : null,
    brightnessLabel: BRIGHTNESS_LABELS[marker] || null,
    category: null, element: null, tuHoa: null, tuHoaShort: TU_HOA_SHORT[name] || null
  };
}

function normalizedStar(star, index) {
  const name = text(star?.canonicalName) || splitDisplay(text(star?.displayName) || '').name;
  const association = star?.association?.type === 'tu_hoa' && text(star.association.sourceName)
    ? { sourceStarId: text(star.association.sourceStarId), sourceName: star.association.sourceName, samePalace: star.association.status === 'same_palace' }
    : null;
  return {
    key: text(star?.instanceId) || `${star?.list}:${index}`,
    starId: text(star?.starId), name, displayName: text(star?.displayName) || name,
    list: Object.hasOwn(LIST_LABELS, star?.list) ? star.list : 'minor',
    brightness: Object.hasOwn(BRIGHTNESS_LABELS, star?.brightness) ? star.brightness : null,
    brightnessLabel: Object.hasOwn(BRIGHTNESS_LABELS, star?.brightness) ? BRIGHTNESS_LABELS[star.brightness] : null,
    category: Object.hasOwn(CATEGORY_LABELS, star?.category) ? star.category : null,
    element: text(star?.element),
    tuHoa: association,
    tuHoaShort: TU_HOA_SHORT[name] || null
  };
}

function legacyPalace(box, id, menh, than) {
  const parts = String(box.cungName || '').split('/').map(part => part.trim()).filter(Boolean);
  const stars = LISTS.flatMap(([list, field]) => (Array.isArray(box[field]) ? box[field] : [])
    .filter(raw => typeof raw === 'string').map((raw, index) => legacyStar(raw, list, index)));
  return {
    id, cungName: box.cungName || '', functionLabel: parts.find(part => part !== 'THÂN') || null,
    branchName: text(box.chiName), canChi: text(box.fullCanChi),
    isMenh: id === menh, isThan: id === than || parts.includes('THÂN'),
    daiHan: Number.isInteger(box.daiHan) ? box.daiHan : null, trangSinh: text(box.trangSinh),
    thang: Number.isInteger(box.thang) ? box.thang : null, isTuan: box.isTuan === true, isTriet: box.isTriet === true,
    stars
  };
}

function matchStarOrder(normalized, legacy) {
  if (!Array.isArray(normalized) || normalized.length !== legacy.length) return null;
  const byName = new Map();
  for (const star of normalized) {
    if (!text(star?.displayName)) return null;
    const matches = byName.get(star.displayName) ?? [];
    matches.push(star);
    byName.set(star.displayName, matches);
  }
  const ordered = [];
  for (const { displayName, list } of legacy) {
    const matches = byName.get(displayName);
    if (!matches?.length) return null;
    const index = matches.findIndex(star => star.list === list);
    // Retain metadata for unambiguous names from older responses with an unknown list.
    if (index < 0 && (matches.length !== 1 || Object.hasOwn(LIST_LABELS, matches[0].list))) return null;
    ordered.push(matches.splice(Math.max(0, index), 1)[0]);
  }
  return ordered;
}

/**
 * Maps POST /api/charts/generate into { palaces: {1..12}, menhId, thanId }.
 * Prefers the server's normalizedChart; falls back to tuviInfo.boxes for older,
 * partial or inconsistent responses. Unknown categories/brightness stay null.
 */
export function mapChart(chartData) {
  const info = chartData?.tuviInfo;
  if (!info?.boxes || typeof info.boxes !== 'object') return null;
  const normalized = chartData.normalizedChart?.ok === true && Array.isArray(chartData.normalizedChart.palaces)
    ? chartData.normalizedChart : null;
  const menhId = position(normalized?.menhPalaceId ?? info.menh);
  const thanId = position(normalized?.thanPalaceId ?? info.than);
  const palaces = {};
  for (const id of POSITIONS) {
    const box = info.boxes[id];
    if (!box) continue;
    const palace = legacyPalace(box, id, menhId, thanId);
    const source = normalized?.palaces.find(item => position(item?.id) === id);
    // Match the same inventory and keep the box's display order.
    const ordered = matchStarOrder(source?.stars, palace.stars);
    if (ordered) {
      palace.stars = ordered.map(normalizedStar);
      palace.functionLabel = text(source.functionLabel) || palace.functionLabel;
      palace.isMenh = source.isMenh === true || palace.isMenh;
      palace.isThan = source.isThan === true || palace.isThan;
    }
    palaces[id] = palace;
  }
  return { palaces, menhId, thanId };
}

export function palaceTitle(palace) {
  if (!palace) return '';
  return palace.functionLabel || palace.cungName || `Vị trí ${palace.id}`;
}

export function listLabel(list) {
  return LIST_LABELS[list] || LIST_LABELS.minor;
}

const OVERLAYS = [
  ['dai_han_modern', 'ĐH', 'Đại hạn', 'hồ sơ phần mềm iztro'],
  ['tieu_han_modern', 'TH', 'Tiểu hạn', 'hồ sơ phần mềm iztro'],
  ['thien_duc', 'T.Đức', 'Thiên Đức', 'Toàn Thư quyển 2, theo chi năm xem'],
  ['nguyet_duc', 'N.Đức', 'Nguyệt Đức', 'Toàn Thư quyển 2, theo chi năm xem']
];
const relationIds = values => (Array.isArray(values) ? values.map(position).filter(Boolean) : []);

/**
 * Maps a validated /api/interpretations/analyze body into palace relations and
 * positional overlays. Only server-placed, palace-mapped capabilities are shown.
 */
export function mapAnalysis(body) {
  if (!body || !Array.isArray(body.statements)) return null;
  const relations = {};
  for (const statement of body.statements) {
    const id = position(statement?.palaceId);
    if (!id || statement.thanOverlay || !statement.relations) continue;
    const { tamHop, xungChieu, giap } = statement.relations;
    relations[id] = { tamHop: relationIds(tamHop), xungChieu: position(xungChieu), giap: relationIds(giap) };
  }
  const capabilities = body.time?.capabilities || {};
  const overlays = OVERLAYS.flatMap(([capabilityId, short, label, profile]) => {
    const cap = capabilities[capabilityId];
    const id = position(cap?.palaceId);
    if (!cap || cap.status !== 'branch_placed' || cap.palaceMapping !== 'mapped' || !id) return [];
    const ages = Number.isInteger(cap.decadeStartAge) && Number.isInteger(cap.decadeEndAge) ? `${cap.decadeStartAge}–${cap.decadeEndAge}` : null;
    const detail = [
      Number.isInteger(cap.nominalAge) ? `tuổi mụ ${cap.nominalAge}` : null,
      ages ? `khoảng tuổi mụ ${ages}` : null,
      text(cap.heavenlyStem) ? `can ${cap.heavenlyStem}` : null,
      text(cap.branch) ? `chi ${cap.branch}` : null
    ].filter(Boolean).join(', ');
    return [{ id: capabilityId, palaceId: id, short, label, detail, profile }];
  });
  return { relations, overlays };
}
