// RULE_DERIVED_ORACLE: literal contracts checked against CLAIM_QUALITY_AUDIT.
// No runtime condition tree is imported/interpreted to derive expectations.
// Placements are observations, not independently verified by these predicates.
export const predicateContracts = [
    ['interp-tu-phu-dong-cung-giap-menh', 'menh', ['tu_vi', 'thien_phu'], [3, 9], 'Giáp'],
    ['interp-quanshu-tai-bach-tu-vi-four-adverse-host', 'tai_bach', ['tu_vi'], null, null, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']],
    ['interp-quanshu-phuc-duc-dong-luong-host', 'phuc_duc', ['thien_dong', 'thien_luong']],
    ['interp-quanshu-quan-loc-co-cu-dau-host', 'quan_loc', ['thien_co', 'cu_mon'], [10]],
    ['interp-quanshu-phuc-co-cu-host', 'phuc_duc', ['thien_co', 'cu_mon']],
    ['interp-quanshu-tai-tuvi-pha-quan-host', 'tai_bach', ['tu_vi', 'pha_quan']],
    ['interp-quanshu-quan-co-cu-mao-host', 'quan_loc', ['thien_co', 'cu_mon'], [4]],
    ['interp-quanshu-thien-di-thien-luong-host', 'thien_di', ['thien_luong']],
    ['interp-quanshu-no-boc-thien-luong-host', 'no_boc', ['thien_luong']],
    ['interp-quanshu-thien-di-cu-mon-host', 'thien_di', ['cu_mon']],
    ['interp-quanshu-dien-trach-thien-co-host', 'dien_trach', ['thien_co']],
    ['interp-quanshu-huynh-de-tu-vi-host', 'huynh_de', ['tu_vi']],
    ['interp-quanshu-phu-the-thien-luong-host', 'phu_the', ['thien_luong']],
    ['interp-quanshu-phu-the-thien-tuong-host', 'phu_the', ['thien_tuong']]
];
export function expectedEligibility(contract, chart) {
    const [, target, required, branches, stem, adverse] = contract;
    const palace = chart.palaces.find(p => p.functionId === target);
    const stars = new Set(palace.stars.map(s => s.starId));
    return required.every(id => stars.has(id)) && (!branches || branches.includes(palace.branchId))
        && (!stem || chart.lunar.canName === stem) && (!adverse || adverse.some(id => stars.has(id)));
}
export function cohortInputs() {
    const result = [];
    for (let year = 1984; year <= 1995; year++) for (let month = 1; month <= 12; month++)
        for (const hour of [0, 6, 12, 18]) for (const gender of [-1, 1]) result.push({ day: 15, month, year, hour, gender });
    return result;
}
// INDEPENDENT_SOURCE_ORACLE for Hong Kong calendar only: manually transcribed
// selected HKO 2024e.pdf p1 cells, accessed 2026-10-21. UTC+8 is not Vietnam UTC+7.
export const calendarSource = 'https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/2024e.pdf';
export const calendarCases = [
    [[9, 2, 2024], [30, 12, 2023, false]], [[10, 2, 2024], [1, 1, 2024, false]],
    [[11, 2, 2024], [2, 1, 2024, false]], [[29, 2, 2024], [20, 1, 2024, false]],
    [[9, 3, 2024], [29, 1, 2024, false]], [[10, 3, 2024], [1, 2, 2024, false]],
    [[30, 12, 2024], [30, 11, 2024, false]], [[31, 12, 2024], [1, 12, 2024, false]]
];
