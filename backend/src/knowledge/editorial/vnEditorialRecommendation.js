/**
 * Khuyến nghị biên tập Việt Nam v1 — dữ liệu nội bộ, CHỈ ĐỂ ĐỐI CHIẾU.
 * Đây là đề xuất của nghiên cứu AI (docs/knowledge/research/vietnamese-editorial-adjudication-v1/), không phải hồ sơ
 * đã được duyệt: không engine, route hay pipeline diễn giải nào import module này, và nó không đổi kết quả lá số.
 * Hồ sơ tính toán mặc định vẫn là DEFAULT_SCHOOL ('vn-tam-hop-default').
 */
import { DEFAULT_SCHOOL, resolveSchool } from '../../engine/schoolProfile.js';

const deepFreeze = (value) => {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.freeze(value);
        for (const v of Object.values(value)) deepFreeze(v);
    }
    return value;
};

// Bảng Tứ Hóa khuyến nghị (tuyệt đối): can 0=Giáp … 9=Quý → [Lộc, Quyền, Khoa, Kỵ].
const VN_EDITORIAL_TU_HOA = {
    0: ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'],
    1: ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
    2: ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'],
    3: ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
    4: ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'],
    5: ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
    6: ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'],
    7: ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
    8: ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'],
    9: ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']
};

// Hồ sơ thay thế: chỉ ghi ô khác bảng khuyến nghị, dạng [can, vị trí 0=Lộc 1=Quyền 2=Khoa 3=Kỵ, sao].
const TU_HOA_PROFILES = [
    { id: 'P-VN-EDITORIAL', recommended: true, kind: 'EDITORIAL_SYNTHESIS_LABELLED', overrides: [],
        states: ['AI_RECOMMENDED_FOR_VN_PROFILE'],
        note: 'Bảng Tân Biên (T1), riêng ô Tân-Quyền theo mọi chứng bản khác.',
        cellCaveats: [{ stemIndex: 7, slot: 1, states: ['INSUFFICIENT_EVIDENCE'], note: 'Tân-Quyền: không chứng bản tiếng Việt nào ủng hộ; bản T1 2014 in Thiên Lương.' }] },
    { id: 'P-IZTRO-NANPAI', recommended: false, kind: 'SINGLE_FAMILY', overrides: [], states: ['MULTIPLE_VALID_PROFILES'] },
    { id: 'P-T1-TEXT-LAYER', recommended: false, kind: 'SINGLE_WITNESS', overrides: [[7, 1, 'Thiên Lương']],
        states: ['MULTIPLE_VALID_PROFILES', 'UNRESOLVED_CONFLICT'] },
    { id: 'P-QING-QUANSHU', recommended: false, kind: 'SINGLE_FAMILY', overrides: [[8, 2, 'Thiên Phủ']],
        states: ['MULTIPLE_VALID_PROFILES'] },
    { id: 'P-MING-AI-READ', recommended: false, kind: 'SINGLE_WITNESS_AI_ONLY', overrides: [[6, 2, 'Thiên Đồng'], [6, 3, 'Thiên Tướng'], [8, 2, 'Thiên Phủ']],
        states: ['INSUFFICIENT_EVIDENCE'] }
];

export const VN_EDITORIAL_RECOMMENDATION = deepFreeze({
    id: 'vn-editorial-recommendation-v1',
    status: 'AI_PROPOSAL_NOT_APPLIED',
    appliedToCalculation: false,
    grantsRelease: false,
    researchPacket: 'docs/knowledge/research/vietnamese-editorial-adjudication-v1',
    calculation: {
        baselineSchoolId: 'vn-tam-hop-default',
        keepBaseline: true,
        // Đo được: chỉ ba khóa hồ sơ này thực sự đổi lá số (luuHaTable từ OD-CALC-LH-01); các khóa còn lại mô tả quy tắc đã cài cứng trong engine.
        wiredSchoolKeys: ['vanTinhNham', 'chuMenhBy', 'luuHaTable'],
        descriptiveSchoolKeys: ['chuThanNgo', 'ducBy', 'phaToaiBy', 'duongPhuBy', 'leapMonth', 'tyHour', 'thienThuongSwap']
    },
    tuHoa: { recommendedProfileId: 'P-VN-EDITORIAL', recommendedTable: VN_EDITORIAL_TU_HOA, profiles: TU_HOA_PROFILES,
        scopedEvaluationMode: { id: 'P-SCOPED-QUANSHU', displayProfileId: 'P-VN-EDITORIAL', clauseProfileId: 'P-QING-QUANSHU', states: ['AI_SELECTED_PROVISIONAL', 'REQUIRES_POLICY_CHANGE'] } },
    brightness: { displayScale: ['M', 'V', 'Đ', 'B', 'H'], scaleSource: 'backend/src/data/starStatus.json',
        sourceGradeCrosswalk: false, blockedOperands: ['brightness', 'xian_gong'] },
    calendar: {
        natalYearBoundary: { decisionRecord: 'A9-02', recommended: 'tet', alternatives: ['lap_xuan'], states: ['AI_RECOMMENDED_FOR_VN_PROFILE', 'MULTIPLE_VALID_PROFILES'] },
        leapMonth: { decisionRecord: 'A9-04', recommended: 'day15', alternatives: ['ordinary_month', 'always_next', 'after_day15'],
            states: ['AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES', 'UNRESOLVED_CONFLICT', 'REQUIRES_POLICY_CHANGE'] },
        // Giờ Tý của nhánh T1 + ngày dương của Toàn Thư: không chứng bản nào nêu đúng cặp này; giữ mặc định để liên tục.
        tyHour: { decisionRecord: 'A9-07', recommended: 'keepSolarDate', alternatives: ['rollAt23', 'hoiSameDate'],
            states: ['AI_RECOMMENDED_FOR_VN_PROFILE', 'TEXTUALLY_SUPPORTED', 'MULTIPLE_VALID_PROFILES', 'UNRESOLVED_CONFLICT'],
            statesScope: { TEXTUALLY_SUPPORTED: 'each witness reading separately, not the combined pair' } },
        ageConvention: { decisionRecord: 'A9-06', recommended: 'tuoi_mu_if_ever_derived', requiresInput: 'view.date or an explicit lunar year, never a civil year alone',
            states: ['AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES'] }
    },
    supportClassification: { r10Method: 'ATTRIBUTE_CLASS_WITH_ENTRY_FLAG', states: ['AI_SELECTED_PROVISIONAL', 'REQUIRES_POLICY_CHANGE'] },
    // Sao Tứ Hóa trong catalog lấy vị trí từ bảng runtime; điều kiện nguồn khác không được dùng chúng làm toán hạng.
    runtimeTableBoundStarIds: ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']
});

/** Bảng Tứ Hóa của một hồ sơ (bản sao mới, chỉ để đối chiếu). */
export function tuHoaTableForProfile(profileId) {
    const profile = VN_EDITORIAL_RECOMMENDATION.tuHoa.profiles.find((p) => p.id === profileId);
    if (!profile) throw new Error(`unknown Tứ Hóa profile: ${profileId}`);
    const table = Object.fromEntries(Object.entries(VN_EDITORIAL_TU_HOA).map(([stem, row]) => [stem, [...row]]));
    for (const [stem, slot, star] of profile.overrides) table[stem][slot] = star;
    return table;
}

/** Chẩn đoán chỉ đọc: khuyến nghị và các hồ sơ thay thế khác dữ liệu runtime ở đâu. Không ghi, không kích hoạt gì. */
export function diagnoseEditorialCompatibility({ tuHoaTable, school, starStatus }) {
    const rec = VN_EDITORIAL_RECOMMENDATION;
    const stems = Object.keys(VN_EDITORIAL_TU_HOA);
    const tuHoa = rec.tuHoa.profiles.map((p) => {
        const table = tuHoaTableForProfile(p.id);
        const differingCells = stems.flatMap((stem) => table[stem]
            .map((star, slot) => (tuHoaTable?.[stem]?.[slot] === star ? null : { stemIndex: Number(stem), slot, runtime: tuHoaTable?.[stem]?.[slot] ?? null, profile: star }))
            .filter(Boolean));
        return { profileId: p.id, recommended: p.recommended, differingCells };
    });
    const resolved = resolveSchool(school);
    const codes = [...new Set(Object.values(starStatus).flatMap((row) => Object.values(row)))].sort();
    return deepFreeze({
        recommendationId: rec.id,
        appliedToCalculation: false,
        baselineKept: Object.keys({ ...DEFAULT_SCHOOL, ...resolved }).every((k) => resolved[k] === DEFAULT_SCHOOL[k]),
        tuHoa,
        brightness: { codes, outsideDisplayScale: codes.filter((c) => !rec.brightness.displayScale.includes(c)) }
    });
}
