import { GRADE_LABELS, certaintyLabel, gradeLabel, mapFormations, palacePhrase, palaceText } from './formationModel';

const live = {
  name: 'Thiên Ất Củng Mệnh', type: 'cat_cach', catalogId: 'thien_at_cung_menh', sourceProfile: 'modern-108s',
  formulaVersion: 's9-v1', engineeringState: 'x', identityStatus: 'y', verification_status: 'provisional',
  description: 'Formation identity; catalog interpretation is withheld.',
  formula_text: 'Structural conditions are evaluated under the selected source profile.',
  summary: 'Interpretation withheld. This result describes a structural match only.',
  disclaimer: 'A structural match is not a prediction about a person or their life.',
  tags: [], formationStatus: 'matched', gradeStatus: 'not_applicable', certainty: 'rule_match_only',
  placements: [{ star: 'Thiên Khôi', starId: 'thien_khoi', palaces: [2] }, { star: 'Thiên Việt', starId: 'thien_viet', palaces: [8] }],
  evidence: { ruleId: 'r1', palaceId: 2, stars: [] },
};

it('maps a live-shaped item into a view model without backend prose', () => {
  const [formation] = mapFormations({ count: 1, combinations: [live] });
  expect(formation).toEqual({
    id: 'thien_at_cung_menh', name: 'Thiên Ất Củng Mệnh', type: 'cat_cach', catalogId: 'thien_at_cung_menh',
    sourceProfile: 'modern-108s', formulaVersion: 's9-v1', gradeStatus: 'not_applicable', certainty: 'rule_match_only',
    verificationStatus: 'provisional', anchorPalaceId: 2,
    placements: [{ starId: 'thien_khoi', star: 'Thiên Khôi', palaces: [2] }, { starId: 'thien_viet', star: 'Thiên Việt', palaces: [8] }],
    palaceIds: [2, 8],
  });
  const serialized = JSON.stringify(formation);
  for (const prose of [live.description, live.formula_text, live.summary, live.disclaimer]) expect(serialized).not.toContain(prose);
});

it('tolerates missing optional fields', () => {
  const [formation] = mapFormations({ combinations: [{ name: 'Cách tối thiểu', type: 'hung_bai_cach' }] });
  expect(formation).toEqual({
    id: 'hung_bai_cach:Cách tối thiểu', name: 'Cách tối thiểu', type: 'hung_bai_cach', catalogId: null,
    sourceProfile: null, formulaVersion: null, gradeStatus: null, certainty: null, verificationStatus: null,
    anchorPalaceId: null, placements: [], palaceIds: [],
  });
});

it('derives rule-only certainty from legacy matching_ok when certainty is absent', () => {
  expect(mapFormations({ combinations: [{ name: 'A', type: 'cat_cach', verification_status: 'matching_ok' }] })[0].certainty).toBe('rule_match_only');
});

it('keeps only integer palace numbers 1..12, sorted and unique', () => {
  const [formation] = mapFormations({ combinations: [{ ...live, evidence: { palaceId: 13 }, placements: [
    { star: 'Sao A', palaces: [12, 0, 3, '4', 3.5, -1, 13, 3, null] },
    { star: 'Sao B', palaces: 'x' },
    { starId: 'no_name', palaces: [5] },
    null,
  ] }] });
  expect(formation.anchorPalaceId).toBeNull();
  expect(formation.placements).toEqual([{ starId: null, star: 'Sao A', palaces: [3, 12] }, { starId: null, star: 'Sao B', palaces: [] }]);
  expect(formation.palaceIds).toEqual([3, 12]);
});

it('drops unknown types but keeps the rest; gives duplicates distinct ids', () => {
  const formations = mapFormations({ combinations: [live, { ...live, type: 'constructor' }, { ...live, type: 'other' }, live] });
  expect(formations.map(f => f.id)).toEqual(['thien_at_cung_menh', 'thien_at_cung_menh~1']);
});

it.each([null, undefined, {}, { combinations: {} }, { combinations: [null] }, { combinations: [{ type: 'cat_cach' }] },
  { combinations: [{ name: '  ', type: 'cat_cach' }] }, { combinations: [{ ...live, type: 'constructor' }] }])(
  'signals a malformed body: %j', body => {
  expect(() => mapFormations(body)).toThrow('Invalid combination response');
});

it('accepts an empty list as an empty result', () => {
  expect(mapFormations({ combinations: [] })).toEqual([]);
});

it('labels grades and certainty neutrally, with fallbacks', () => {
  expect(gradeLabel('met')).toBe(GRADE_LABELS.met);
  expect(gradeLabel('not_met')).toBe('Chưa đạt điều kiện phân hạng');
  expect(gradeLabel('constructor')).toBe('Chưa có thông tin phân hạng');
  expect(gradeLabel(null)).toBe('Chưa có thông tin phân hạng');
  expect(certaintyLabel('rule_match_only')).toBe('Chỉ khớp điều kiện sao đã khai báo');
  expect(certaintyLabel('unverified')).toBe('Chưa xác thực — không phải kết luận về cuộc đời');
  expect(certaintyLabel(undefined)).toBe('Chưa xác thực — không phải kết luận về cuộc đời');
});

it('names palaces from boxes, then normalizedChart, then position', () => {
  const chartData = {
    tuviInfo: { boxes: { 3: { cungName: 'MỆNH', chiName: 'Dần' } } },
    normalizedChart: { palaces: [{ id: '5', functionLabel: 'TÀI BẠCH', branchName: 'Thìn' }] },
  };
  expect(palacePhrase(chartData, 3)).toBe('cung MỆNH (Dần)');
  expect(palaceText(chartData, 3, { withBranch: false })).toBe('MỆNH');
  expect(palacePhrase(chartData, 5)).toBe('cung TÀI BẠCH (Thìn)');
  expect(palacePhrase(chartData, 7)).toBe('vị trí 7');
  expect(palaceText({}, 7)).toBe('vị trí 7');
});
