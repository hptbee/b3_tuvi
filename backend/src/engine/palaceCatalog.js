/**
 * Định danh cung chức năng dùng chung (nguồn duy nhất cho palaceId).
 * - `palaceId`: id ổn định, trùng với id trong hồ sơ nghiên cứu (KNOWLEDGE_RECORD_INDEX subject.palaceId).
 * - `chartLabel`: nhãn engine an sao ghi vào lá số và khóa `palaces.palace_name` trong SQLite.
 * - `canonicalName`: tên hiển thị / khóa `stars.palace_meanings` trong dữ liệu legacy.
 * Thân là lớp phủ (overlay) lên một cung chức năng, không phải cung chức năng thứ 13.
 * Vị trí địa chi (Tí…Hợi) là chiều khác, không thuộc định danh này.
 */
const FUNCTION_PALACES = Object.freeze([
    { palaceId: 'menh', canonicalName: 'Mệnh', chartLabel: 'MỆNH' },
    { palaceId: 'phu_mau', canonicalName: 'Phụ Mẫu', chartLabel: 'PHỤ MẪU' },
    { palaceId: 'phuc_duc', canonicalName: 'Phúc Đức', chartLabel: 'PHÚC ĐỨC' },
    { palaceId: 'dien_trach', canonicalName: 'Điền Trạch', chartLabel: 'ĐIỀN TRẠCH' },
    { palaceId: 'quan_loc', canonicalName: 'Quan Lộc', chartLabel: 'QUAN LỘC' },
    { palaceId: 'no_boc', canonicalName: 'Nô Bộc', chartLabel: 'NÔ BỘC' },
    { palaceId: 'thien_di', canonicalName: 'Thiên Di', chartLabel: 'THIÊN DI' },
    { palaceId: 'tat_ach', canonicalName: 'Tật Ách', chartLabel: 'TẬT ÁCH' },
    { palaceId: 'tai_bach', canonicalName: 'Tài Bạch', chartLabel: 'TÀI BẠCH' },
    { palaceId: 'tu_tuc', canonicalName: 'Tử Tức', chartLabel: 'TỬ TỨC' },
    { palaceId: 'phu_the', canonicalName: 'Phu Thê', chartLabel: 'PHU THÊ' },
    { palaceId: 'huynh_de', canonicalName: 'Huynh Đệ', chartLabel: 'HUYNH ĐỆ' }
].map(Object.freeze));

const THAN_OVERLAY = Object.freeze({ palaceId: 'than', canonicalName: 'Thân', chartLabel: 'THÂN', kind: 'overlay' });

export const PALACE_FUNCTION_ORDER = Object.freeze(FUNCTION_PALACES.map((p) => p.palaceId));

const lookupKey = (text) => String(text ?? '').normalize('NFC').trim().toLocaleLowerCase('vi');

/** Dựng chỉ mục tra cứu; ném lỗi khi trùng palaceId hoặc trùng nhãn tra cứu. */
export function buildPalaceLookup(entries) {
    const byKey = new Map();
    const byId = new Map();
    for (const entry of entries) {
        const frozen = Object.freeze({ ...entry });
        if (byId.has(frozen.palaceId)) throw new Error(`Trùng palaceId "${frozen.palaceId}"`);
        byId.set(frozen.palaceId, frozen);
        for (const key of new Set([lookupKey(frozen.canonicalName), lookupKey(frozen.chartLabel)])) {
            if (byKey.has(key)) throw new Error(`Trùng khóa tra cứu cung "${key}"`);
            byKey.set(key, frozen);
        }
    }
    return { byKey, byId };
}

const { byKey, byId } = buildPalaceLookup([...FUNCTION_PALACES.map((p) => ({ ...p, kind: 'function' })), THAN_OVERLAY]);

/** Tra một nhãn cung đơn (không tách "Mệnh / Thân"); không phân biệt hoa thường. */
export function resolvePalace(name) {
    return byKey.get(lookupKey(name)) || null;
}

export function getPalaceById(palaceId) {
    return byId.get(palaceId) || null;
}

export function listFunctionPalaces() {
    return PALACE_FUNCTION_ORDER.map((id) => byId.get(id));
}

/** Nhãn lá số → palaceId cho 12 cung chức năng (không gồm Thân). */
export const FUNCTION_ID_BY_CHART_LABEL = Object.freeze(
    Object.fromEntries(FUNCTION_PALACES.map((p) => [p.chartLabel, p.palaceId]))
);
