import { CONTEXT_STAR_NAMES } from '../../tuvi/publicStarIdentities';

// Hand-authored presentation examples only. These are not domain expectations.
export function syntheticUnit(overrides = {}) {
  return { id: 'SYNTHETIC-UI-001', status: 'APPLIES', text: 'SYNTHETIC: thuận lợi nhưng có trở ngại; không bỏ mệnh đề bất lợi.', polarity: 'mixed',
    conditions: ['Điều kiện giả lập thứ nhất.', 'Điều kiện giả lập thứ hai.'], exclusions: ['Ngoại lệ giả lập đầy đủ.'],
    conventions: ['Quy ước giả lập chưa quyết định.'], cautions: ['Lưu ý giả lập: không phải tiên đoán.'],
    reasons: [], relatedUnitIds: [], sources: [], ...overrides };
}
export function syntheticProps(starId = 'thien_phu', palaceId = 'menh', units = [syntheticUnit()]) {
  const selection = { chartId: 'synthetic-committed-chart-v1', starId, palaceId };
  const star = { starId, name: CONTEXT_STAR_NAMES[starId], brightnessLabel: 'Miếu', element: 'Thổ' };
  const peerId = ({ tu_vi: 'pha_quan', vu_khuc: 'that_sat', liem_trinh: 'tham_lang' })[starId];
  const stars = [star, ...(peerId ? [{ starId: peerId, name: CONTEXT_STAR_NAMES[peerId] }] : [])];
  const palace = { id: 9, functionPalaceId: palaceId, functionLabel: ({ menh: 'Mệnh', phu_the: 'Phu Thê', thien_di: 'Thiên Di', phuc_duc: 'Phúc Đức' })[palaceId], branchName: 'Dậu', stars };
  return { enabled: true, selection, star, palace, resource: { state: 'response', response: { schemaVersion: 'v3-preview/1', selection, state: 'ready', units } } };
}
