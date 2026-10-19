/**
 * Khuyến nghị biên tập Việt Nam v1 — dữ liệu nội bộ, CHỈ ĐỂ ĐỐI CHIẾU.
 * Đây là đề xuất của nghiên cứu AI (docs/knowledge/research/vietnamese-editorial-adjudication-v1/), không phải hồ sơ
 * đã được duyệt: không engine, route hay pipeline diễn giải nào import module này, và nó không đổi kết quả lá số.
 * Hồ sơ tính toán mặc định vẫn là DEFAULT_SCHOOL ('vn-tam-hop-default').
 */

const deepFreeze = (value) => {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.freeze(value);
        for (const v of Object.values(value)) deepFreeze(v);
    }
    return value;
};

// Ô Tứ Hóa: [chỉ số can 0=Giáp … 9=Quý, vị trí 0=Lộc 1=Quyền 2=Khoa 3=Kỵ] → sao. Chỉ ghi phần khác bảng runtime.
const TU_HOA_PROFILES = [
    { id: 'P-VN-EDITORIAL', recommended: true, kind: 'EDITORIAL_SYNTHESIS_LABELLED', overrides: [],
        states: ['AI_RECOMMENDED_FOR_VN_PROFILE'], note: 'Bảng Tân Biên (T1), riêng ô Tân-Quyền theo mọi chứng bản khác; trùng bảng runtime 40/40.' },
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
        // Đo được: chỉ hai khóa hồ sơ này thực sự đổi lá số; các khóa còn lại mô tả quy tắc đã cài cứng trong engine.
        wiredSchoolKeys: ['vanTinhNham', 'chuMenhBy'],
        descriptiveSchoolKeys: ['chuThanNgo', 'ducBy', 'phaToaiBy', 'duongPhuBy', 'leapMonth', 'tyHour', 'thienThuongSwap']
    },
    tuHoa: { recommendedProfileId: 'P-VN-EDITORIAL', profiles: TU_HOA_PROFILES,
        scopedEvaluationMode: { id: 'P-SCOPED-QUANSHU', displayProfileId: 'P-VN-EDITORIAL', clauseProfileId: 'P-QING-QUANSHU', states: ['AI_SELECTED_PROVISIONAL', 'REQUIRES_POLICY_CHANGE'] } },
    brightness: { displayScale: ['M', 'V', 'Đ', 'B', 'H'], scaleSource: 'backend/src/data/starStatus.json',
        sourceGradeCrosswalk: false, blockedOperands: ['brightness', 'xian_gong'] },
    calendar: {
        natalYearBoundary: { recommended: 'tet', alternatives: ['lap_xuan'], states: ['AI_RECOMMENDED_FOR_VN_PROFILE'] },
        leapMonth: { recommended: 'day15', alternatives: ['ordinary_month', 'always_next', 'after_day15'], states: ['AI_SELECTED_PROVISIONAL', 'UNRESOLVED_CONFLICT'] },
        tyHour: { recommended: 'keepSolarDate', alternatives: ['rollAt23'], states: ['AI_RECOMMENDED_FOR_VN_PROFILE'] },
        ageConvention: { recommended: 'tuoi_mu_if_ever_derived', states: ['ENGINEERING_SAFE_TO_PREPARE'] }
    },
    supportClassification: { r10Method: 'ATTRIBUTE_CLASS_WITH_ENTRY_FLAG', states: ['AI_SELECTED_PROVISIONAL', 'REQUIRES_POLICY_CHANGE'] },
    // Sao Tứ Hóa trong catalog lấy vị trí từ bảng runtime; điều kiện dùng chúng ngầm theo P-VN-EDITORIAL.
    runtimeTableBoundStarIds: ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']
});

const profileById = (id) => VN_EDITORIAL_RECOMMENDATION.tuHoa.profiles.find((p) => p.id === id);

/** Trả về BẢN SAO bảng Tứ Hóa theo một hồ sơ (chỉ để đối chiếu); không sửa bảng đầu vào. */
export function tuHoaTableForProfile(runtimeTable, profileId) {
    const profile = profileById(profileId);
    if (!profile) throw new Error(`unknown Tứ Hóa profile: ${profileId}`);
    const table = Object.fromEntries(Object.entries(runtimeTable).map(([stem, row]) => [stem, [...row]]));
    for (const [stem, slot, star] of profile.overrides) table[stem][slot] = star;
    return table;
}

/** Liệt kê các nút điều kiện dùng sao Tứ Hóa của catalog — chúng lặng lẽ theo bảng runtime, không theo hồ sơ nguồn. */
export function findRuntimeTableBoundOperands(expression) {
    const bound = new Set(VN_EDITORIAL_RECOMMENDATION.runtimeTableBoundStarIds), found = [];
    (function walk(node, at) {
        if (!node || typeof node !== 'object') return;
        const ids = [node.starId, ...(Array.isArray(node.starIds) ? node.starIds : [])].filter((id) => bound.has(id));
        for (const id of ids) found.push({ path: at, op: node.op, starId: id });
        if (Array.isArray(node.items)) node.items.forEach((item, i) => walk(item, `${at}.items[${i}]`));
        if (node.item) walk(node.item, `${at}.item`);
    })(expression, '$');
    return found;
}

/** Chẩn đoán chỉ đọc: khuyến nghị khác dữ liệu runtime ở đâu. Không ghi, không kích hoạt gì. */
export function diagnoseEditorialCompatibility({ tuHoaTable, school, starStatus }) {
    const rec = VN_EDITORIAL_RECOMMENDATION;
    const tuHoa = rec.tuHoa.profiles.map((p) => {
        const table = tuHoaTableForProfile(tuHoaTable, p.id);
        const differingCells = Object.keys(tuHoaTable).flatMap((stem) => tuHoaTable[stem]
            .map((star, slot) => (table[stem][slot] === star ? null : { stemIndex: Number(stem), slot, runtime: star, profile: table[stem][slot] }))
            .filter(Boolean));
        return { profileId: p.id, recommended: p.recommended, differingCells };
    });
    const codes = [...new Set(Object.values(starStatus).flatMap((row) => Object.values(row)))].sort();
    return deepFreeze({
        recommendationId: rec.id,
        appliedToCalculation: false,
        baselineKept: school?.id === rec.calculation.baselineSchoolId,
        tuHoa,
        brightness: { codes, outsideDisplayScale: codes.filter((c) => !rec.brightness.displayScale.includes(c)) }
    });
}
