/**
 * Hồ sơ trường phái mặc định của engine.
 * Các khóa là điểm dị bản đã xác nhận trong kiểm toán P0 — không trộn quy tắc mâu thuẫn.
 * Chi tiết nguồn: docs/tuvi/TU_VI_SCHOOL_VARIANTS.md
 */
export const DEFAULT_SCHOOL = {
    id: 'vn-tam-hop-default',
    label: 'Tử Vi Tam Hợp (quy ước Việt Nam — mặc định engine)',
    // Chủ Mệnh: tra theo chi năm sinh (Toàn Tập / Sơn Khiêm). Dị bản: chi cung Mệnh.
    chuMenhBy: 'yearChi',
    // Chủ Thân năm Ngọ: Linh Tinh (không dùng Hỏa Tinh). Không phải dị bản.
    chuThanNgo: 'Linh Tinh',
    // Thiên Đức / Nguyệt Đức an theo chi năm, không theo tháng.
    ducBy: 'yearChi',
    // Phá Toái theo Tứ Chính / Tứ Sinh / Tứ Mộ.
    phaToaiBy: 'tuChinhSinhMo',
    // Đường Phù: từ Lộc Tồn đếm nghịch đến cung thứ 8.
    duongPhuBy: 'locTonReverse8',
    // Văn Tinh: bảng can phổ biến. Can Nhâm lấy Dần (dị bản Dậu ghi trong docs).
    vanTinhNham: 'dan',
    // Tháng nhuận: trước ngày 15 giữ tháng, từ 15 tính tháng sau.
    leapMonth: 'day15',
    // Giờ 23h–0h: canh Tí, giữ ngày dương đã nhập (Tý muộn chưa đổi ngày).
    tyHour: 'keepSolarDate',
    // Thiên Thương / Thiên Sứ: cố định Nô Bộc / Tật Ách (không đổi chỗ Âm nam Dương nữ).
    thienThuongSwap: false,
    // Lưu Hà theo can năm sinh: bảng Tân Biên §8.31 (quyết định OD-CALC-LH-01, issue #236).
    luuHaTable: 't1-tan-bien-8-31'
};

/**
 * Bảng an Lưu Hà theo can năm sinh (Giáp..Quý), giá trị là vị trí ô 1-based (Tí = 1).
 * - 't1-tan-bien-8-31': Vân Đằng Thái Thứ Lang, Tử vi đẩu số tân biên, p.16 §8.31 (bảng và ví dụ Đinh Tý → Thìn).
 *   Mặc định từ OD-CALC-LH-01. Đây là bảng có nguồn duy nhất đã định vị; chưa xác thực bản in gốc.
 * - 'b3-legacy-initial': bảng của engine từ commit đầu tiên, không có nguồn đã biết. Chỉ để tương thích
 *   và đối chiếu; không phải một trường phái đã xác thực. Khác T1 đúng ở Đinh, Canh, Tân.
 * Chi tiết: docs/tuvi/TU_VI_SCHOOL_VARIANTS.md (OD-CALC-LH-01).
 */
export const LUU_HA_TABLES = Object.freeze({
    't1-tan-bien-8-31': Object.freeze([10, 11, 8, 5, 6, 7, 9, 4, 12, 3]),
    'b3-legacy-initial': Object.freeze([10, 11, 8, 9, 6, 7, 4, 5, 12, 3])
});

export function resolveSchool(profile) {
    const school = { ...DEFAULT_SCHOOL, ...(profile || {}) };
    // An unknown table id is rejected: never fall back to another table or blend two tables.
    if (!Object.hasOwn(LUU_HA_TABLES, school.luuHaTable)) throw new RangeError(`Unknown luuHaTable: ${String(school.luuHaTable)}`);
    return school;
}
