import { B3_SUPPORTED_RANGE } from '../calendar/b3Range.js';

// Calendar V4 (OD-CAL-01): ngày sinh hỗ trợ từ 01/01/1960 đến 31/12/2199. Ngoài khoảng này trả mã DATE_OUT_OF_SUPPORTED_RANGE.
export const DATE_OUT_OF_SUPPORTED_RANGE = 'DATE_OUT_OF_SUPPORTED_RANGE';
const formatDmy = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
export const SUPPORTED_RANGE_MESSAGE = `Ngày sinh dương lịch phải từ ${formatDmy(B3_SUPPORTED_RANGE.from)} đến ${formatDmy(B3_SUPPORTED_RANGE.to)}`;
// Numeric yyyymmdd keys, not ISO strings: an extreme year ("1e+308") must compare as a number.
const keyOfIso = (iso) => Number(iso.slice(0, 4)) * 10000 + Number(iso.slice(5, 7)) * 100 + Number(iso.slice(8, 10));
const dateKey = (y, m, d) => y * 10000 + m * 100 + d;
const LEGACY_CONVERTER_RANGE = Object.freeze({ from: keyOfIso('1200-01-31'), to: keyOfIso('2199-12-31') });
const B3_RANGE_KEYS = Object.freeze({ from: keyOfIso(B3_SUPPORTED_RANGE.from), to: keyOfIso(B3_SUPPORTED_RANGE.to) });

function readInt(value) {
    if (typeof value === 'number' && Number.isInteger(value)) return value;
    if (typeof value === 'string' && /^-?\d+$/.test(value.trim())) return Number(value.trim());
    return null;
}

function isRealSolarDate(day, month, year) {
    if (month < 1 || month > 12 || day < 1) return false;
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return day <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

/**
 * A converter result the chart engine can use: integer lunar day 1-30, month 1-12, year > 0.
 * The converter's tables are damaged before 1800 (CONVERTER_AUDIT_V3 CA-11/CA-12): about 6,000 civil days come back
 * with a missing day, a month 13-15 or a day 31-59. Those are refused like an out-of-range date; every in-range
 * well-formed result passes unchanged, so no valid chart changes.
 */
export function isUsableLunarDate(lunar) {
    const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
    return Boolean(lunar) && int(lunar.lunarDay, 1, 30) && int(lunar.lunarMonth, 1, 12) && Number.isInteger(lunar.lunarYear) && lunar.lunarYear > 0;
}

/**
 * Kiểm tra payload lập lá số trước khi đổi lịch và ghi SQLite.
 * hour là giờ đồng hồ 0–23. gender: 1 nam, -1 nữ.
 */
export function validateChartInput(body, options = {}) {
    const errors = [];
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return { ok: false, errors: ['Thiếu dữ liệu lập lá số'] };
    }

    const day = readInt(body.day);
    const month = readInt(body.month);
    const year = readInt(body.year);
    const hour = readInt(body.hour);
    const gender = readInt(body.gender);

    let code;
    if (day === null || month === null || year === null || !isRealSolarDate(day, month, year)) {
        errors.push('Ngày dương lịch không tồn tại');
    } else if (options.legacyConverterRange === true) {
        // Phase 1 only: timeContext / temporalStructure view dates keep the pre-V4 converter range (1200-01-31..2199-12-31) until
        // they are switched to convertB3. Not a birth-date gate.
        const key = dateKey(year, month, day);
        if (key < LEGACY_CONVERTER_RANGE.from || key > LEGACY_CONVERTER_RANGE.to) errors.push(`Ngày dương lịch phải từ 31/01/1200 đến 31/12/2199`);
    } else {
        const key = dateKey(year, month, day);
        if (key < B3_RANGE_KEYS.from || key > B3_RANGE_KEYS.to) {
            errors.push(SUPPORTED_RANGE_MESSAGE);
            code = DATE_OUT_OF_SUPPORTED_RANGE;
        }
    }
    if (hour === null || hour < 0 || hour > 23) {
        errors.push('Giờ phải là số nguyên từ 0 đến 23');
    }
    if (gender !== 1 && gender !== -1) {
        errors.push('Giới tính phải là 1 (nam) hoặc -1 (nữ)');
    }

    let name = '';
    if (body.name !== undefined && body.name !== null && body.name !== '') {
        if (typeof body.name !== 'string') {
            errors.push('Họ tên phải là chuỗi');
        } else if (body.name.trim().length > 100) {
            errors.push('Họ tên tối đa 100 ký tự');
        } else {
            name = body.name.trim();
        }
    }

    if (errors.length > 0) return code ? { ok: false, errors, code } : { ok: false, errors };
    return { ok: true, value: { name, day, month, year, hour, gender } };
}

/** The 400 body of a failed validateChartInput: a range failure carries the Vietnamese range message and its code. */
export function invalidChartInputBody(parsed) {
    if (parsed.code === DATE_OUT_OF_SUPPORTED_RANGE) return { error: SUPPORTED_RANGE_MESSAGE, code: parsed.code, details: parsed.errors };
    return { error: 'Dữ liệu lập lá số không hợp lệ', details: parsed.errors };
}
