import { mapAnalysis, mapChart, palaceTitle } from './chartModel';

// Synthetic fixtures shaped like POST /api/charts/generate and /api/interpretations/analyze.
const box = (cungName, extra = {}) => ({ cungName, chiName: 'Tí', fullCanChi: 'M.Tí', majorStars: [], goodStars: [], badStars: [], daiHan: 6, trangSinh: 'Thai', thang: 1, isTuan: false, isTriet: false, ...extra });
const boxes = () => Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, box(`CUNG ${index + 1}`)]));
const star = (palaceId, starId, canonicalName, extra = {}) => ({
  instanceId: `${palaceId}:${starId}`, starId, canonicalName, displayName: canonicalName, status: 'known', category: 'phu_tinh', list: 'good',
  palaceId: String(palaceId), brightness: null, brightnessStatus: 'none', brightnessLabel: null, element: null, elementStatus: 'unknown', association: null, ...extra
});

describe('mapChart', () => {
  it('prefers normalized stars with category, brightness, element and Tứ Hóa source', () => {
    const info = { boxes: boxes(), menh: 2, than: 12 };
    info.boxes[1] = box('HUYNH ĐỆ', { majorStars: ['Vũ Khúc (V)'], goodStars: ['Hóa Quyền (H)'] });
    const normalizedChart = { ok: true, menhPalaceId: '2', thanPalaceId: '12', cuc: { name: 'Hỏa lục cục', number: 6 }, palaces: [
      { id: '1', functionLabel: 'HUYNH ĐỆ', isMenh: false, isThan: false, stars: [
        star(1, 'vu_khuc', 'Vũ Khúc', { displayName: 'Vũ Khúc (V)', category: 'chinh_tinh', list: 'major', brightness: 'V', element: 'Kim' }),
        star(1, 'hoa_quyen', 'Hóa Quyền', { displayName: 'Hóa Quyền (H)', category: 'tu_hoa', brightness: 'H', association: { type: 'tu_hoa', sourceStarId: 'vu_khuc', sourceName: 'Vũ Khúc', status: 'same_palace' } })
      ] }
    ] };
    const chart = mapChart({ tuviInfo: info, normalizedChart });
    expect(chart.menhId).toBe(2);
    expect(chart.thanId).toBe(12);
    const [vu, quyen] = chart.palaces[1].stars;
    expect(vu).toMatchObject({ starId: 'vu_khuc', name: 'Vũ Khúc', displayName: 'Vũ Khúc (V)', list: 'major', brightness: 'V', brightnessLabel: 'Vượng', category: 'chinh_tinh', element: 'Kim', tuHoa: null });
    expect(quyen).toMatchObject({ category: 'tu_hoa', tuHoaShort: 'Quyền', brightnessLabel: 'Hãm', tuHoa: { sourceStarId: 'vu_khuc', sourceName: 'Vũ Khúc', samePalace: true } });
    // Palaces absent from normalizedChart keep the legacy box data.
    expect(chart.palaces[2]).toMatchObject({ isMenh: true, stars: [] });
    expect(chart.palaces[12].isThan).toBe(true);
  });

  it('falls back to boxes for older responses without inventing categories or unknown brightness', () => {
    const info = { boxes: boxes(), menh: 3 };
    info.boxes[3] = box('PHU THÊ / THÂN', { majorStars: ['Tử Vi (M)', 'Sao lạ (X)'], badStars: ['Hóa Kỵ'] });
    const chart = mapChart({ tuviInfo: info, normalizedChart: null });
    const palace = chart.palaces[3];
    expect(palace).toMatchObject({ functionLabel: 'PHU THÊ', isMenh: true, isThan: true });
    expect(palace.stars.map(item => [item.name, item.brightness, item.category])).toEqual([
      ['Tử Vi', 'M', null], ['Sao lạ', null, null], ['Hóa Kỵ', null, null]
    ]);
    expect(palace.stars[2].tuHoaShort).toBe('Kỵ');
    expect(chart.thanId).toBeNull();
  });

  it('ignores unknown enum values, malformed stars and a failed normalization', () => {
    const info = { boxes: boxes(), menh: 1 };
    info.boxes[1] = box('MỆNH', { goodStars: ['X'] });
    const normalizedChart = { ok: true, palaces: [{ id: '1', stars: [star(1, 'x', 'X', { category: 'secret_tier', brightness: 'Z', list: 'other' })] }] };
    expect(mapChart({ tuviInfo: info, normalizedChart }).palaces[1].stars[0]).toMatchObject({ starId: 'x', category: null, brightness: null, list: 'minor' });
    expect(mapChart({ tuviInfo: info, normalizedChart: { ok: false } }).palaces[1].stars[0]).toMatchObject({ starId: null, list: 'good' });
    expect(mapChart({ tuviInfo: { boxes: { 1: box('MỆNH', { majorStars: [42, 'Tử Vi'] }) } } }).palaces[1].stars.map(item => item.name)).toEqual(['Tử Vi']);
    expect(mapChart(null)).toBeNull();
    expect(mapChart({ tuviInfo: {} })).toBeNull();
  });

  it('falls back to the boxes when normalized stars disagree with them', () => {
    const info = { boxes: boxes(), menh: 1 };
    info.boxes[1] = box('MỆNH', { majorStars: ['Tử Vi (M)', 'Thiên Phủ (Đ)'] });
    const normalizedChart = { ok: true, palaces: [{ id: '1', stars: [star(1, 'tu_vi', 'Tử Vi', { displayName: 'Tử Vi (M)', list: 'major', category: 'chinh_tinh' })] }] };
    const stars = mapChart({ tuviInfo: info, normalizedChart }).palaces[1].stars;
    expect(stars.map(item => [item.displayName, item.starId, item.category])).toEqual([['Tử Vi (M)', null, null], ['Thiên Phủ (Đ)', null, null]]);
  });

  it('matches reordered stars by display name and list when the same label occurs in both lists', () => {
    const tuviInfo = { boxes: { 1: box('MỆNH', { goodStars: ['Sao thử'], badStars: ['Sao thử'] }) } };
    const good = star(1, 'good_example', 'Sao thử');
    const bad = star(1, 'bad_example', 'Sao thử', { list: 'bad' });
    const normalizedChart = { ok: true, palaces: [{ id: '1', stars: [bad, good] }] };
    expect(mapChart({ tuviInfo, normalizedChart }).palaces[1].stars.map(item => item.starId)).toEqual(['good_example', 'bad_example']);
    normalizedChart.palaces[0].stars = [good, good];
    expect(mapChart({ tuviInfo, normalizedChart }).palaces[1].stars.map(item => item.starId)).toEqual([null, null]);
  });

  it('labels a palace from its function, raw name or position', () => {
    expect(palaceTitle({ id: 4, functionLabel: 'TÀI BẠCH', cungName: 'TÀI BẠCH / THÂN' })).toBe('TÀI BẠCH');
    expect(palaceTitle({ id: 4, functionLabel: null, cungName: '' })).toBe('Vị trí 4');
  });
});

describe('mapAnalysis', () => {
  const body = () => ({
    statements: [
      { palaceId: '2', functionId: 'menh', relations: { tamHop: [6, 10], xungChieu: 8, giap: [1, 3] } },
      { palaceId: '12', thanOverlay: true, relations: { tamHop: [4, 8], xungChieu: 6, giap: [11, 1] } },
      { palaceId: '13', relations: { tamHop: [1] } }
    ],
    time: { capabilities: {
      dai_han_modern: { status: 'branch_placed', palaceMapping: 'mapped', palaceId: '5', nominalAge: 36, decadeStartAge: 36, decadeEndAge: 45, heavenlyStem: 'Mậu', branch: 'Thìn' },
      tieu_han_modern: { status: 'blocked', palaceMapping: 'not_applied', palaceId: null },
      thien_duc: { status: 'branch_placed', palaceMapping: 'mapped', palaceId: '4', branch: 'Mão' },
      nguyet_duc: { status: 'branch_placed', palaceMapping: 'invalid_chart', palaceId: '7' },
      luu_nien: { status: 'branch_placed', palaceMapping: 'mapped', palaceId: '1' }
    } }
  });

  it('keeps physical palace relations and only mapped, supported overlays', () => {
    const result = mapAnalysis(body());
    expect(result.relations).toEqual({ 2: { tamHop: [6, 10], xungChieu: 8, giap: [1, 3] } });
    expect(result.overlays).toEqual([
      { id: 'dai_han_modern', palaceId: 5, short: 'ĐH', label: 'Đại hạn', detail: 'tuổi mụ 36, khoảng tuổi mụ 36–45, can Mậu, chi Thìn', profile: 'hồ sơ phần mềm iztro' },
      { id: 'thien_duc', palaceId: 4, short: 'T.Đức', label: 'Thiên Đức', detail: 'chi Mão', profile: 'Toàn Thư quyển 2, theo chi năm xem' }
    ]);
  });

  it('returns null for an unusable body', () => {
    expect(mapAnalysis(null)).toBeNull();
    expect(mapAnalysis({ statements: 'x' })).toBeNull();
    expect(mapAnalysis({ statements: [] })).toEqual({ relations: {}, overlays: [] });
  });
});
