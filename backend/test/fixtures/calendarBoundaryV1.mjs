// Manually transcribed published instants; no production output supplies expectations.
// INDEPENDENT_SOURCE_ORACLE for instants; RULE_DERIVED_ORACLE for UTC+7 civil starts.
// Small selected blocks stress 29/30-day intervals and an offset disagreement.
export const blocks = [
    { source: 'https://www.astropixels.com/almanac/almanac21/almanac2025gmt.html',
        instants: ['2025-06-25T10:31:00Z', '2025-07-24T19:11:00Z', '2025-08-23T06:06:00Z'],
        localDates: ['2025-06-25', '2025-07-25', '2025-08-23'], lengths: [30, 29] },
    { source: 'https://www.astropixels.com/almanac/almanac21/almanac2030gmt.html',
        instants: ['2030-01-04T02:49:00Z', '2030-02-02T16:07:00Z', '2030-03-04T06:35:00Z'],
        localDates: ['2030-01-04', '2030-02-02', '2030-03-04'], lengths: [29, 30] }
];
// Modern Vietnamese reporting, not an official astronomical conversion table.
// INDEPENDENT_SOURCE_ORACLE for these exact publicly dated events only.
export const vietnameseDates = [
    { solar: [28, 1, 2025], lunar: [29, 12, 2024],
        source: 'https://baochinhphu.vn/ngay-29-tet-gia-ca-thi-truong-tang-nhe-bao-dam-nguon-cung-xuyen-tet-at-ty-102250128174213859.htm' },
    { solar: [29, 1, 2025], lunar: [1, 1, 2025],
        source: 'https://baochinhphu.vn/nhieu-sieu-thi-cua-hang-tien-loi-mo-cua-xuyen-tet-102250129131152255.htm' }
];
export const provenance = {
    accessed: '2026-10-21', authors: ['Fred Espenak / AstroPixels', 'Báo Điện tử Chính phủ'],
    confidence: 'high for these transcribed modern instants, local-day arithmetic and dated Vietnamese events',
    limits: ['No expert chart validation', 'No independent leap-month labels from instants alone',
        'No historical timezone or supported-range decision', 'Not a universal Vietnam oracle or UTC+8 substitution']
};
