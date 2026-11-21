// Shared Vietnamese wording for Tử Vi data states. Keep the five states distinct:
// structural data present, interpretation not released, calculation unsupported,
// data missing, and a temporary request failure.
export const STATE_TEXT = Object.freeze({
  structural: 'Có dữ liệu cấu trúc',
  interpretationWithheld: 'Lời luận chưa được phát hành',
  interpretationWithheldLong: 'Lời luận chưa được phát hành công khai. Đây là chủ ý của dự án, không phải lỗi tải dữ liệu. Bạn vẫn có thể xem cấu trúc lá số và vị trí các sao.',
  unsupported: 'Chưa hỗ trợ cách tính này',
  missing: 'Chưa có dữ liệu',
  loading: 'Đang tải…',
  temporaryError: 'Chưa tải được thông tin. Vui lòng thử lại.',
  invalidInput: 'Thông tin gửi lên chưa hợp lệ. Vui lòng kiểm tra các mục đã nhập rồi thử lại.',
  networkError: 'Chưa kết nối được máy chủ. Vui lòng thử lại sau ít phút.',
  retry: 'Thử lại'
});

export const TIME_TEXT = Object.freeze({
  modernConvention: 'Đối chiếu theo quy ước phần mềm hiện đại; lời luận vận hạn chưa được phát hành.',
  clearMinor: 'Xóa lựa chọn Tiểu hạn',
  clearMajor: 'Xóa lựa chọn Đại hạn',
  focusMinor: 'Xem Tiểu hạn trên lá số',
  focusMajor: 'Xem Đại hạn trên lá số',
  applied: 'Đã áp dụng',
  draft: 'Bản nhập chưa áp dụng'
});

const SOURCE_PROFILE_TEXT = Object.freeze({
  'tan-bien': 'Tử Vi Đẩu Số Tân Biên',
  'modern-108s': 'Hồ sơ hiện đại 108 sao'
});

export function sourceProfileText(profile) {
  return typeof profile === 'string' && Object.hasOwn(SOURCE_PROFILE_TEXT, profile)
    ? SOURCE_PROFILE_TEXT[profile] : 'Hồ sơ chưa có tên hiển thị';
}

export function rateLimitText(seconds) {
  return seconds > 0
    ? `Bạn gửi yêu cầu quá nhanh. Vui lòng chờ ${seconds} giây rồi thử lại.`
    : 'Bạn gửi yêu cầu quá nhanh. Vui lòng chờ một lát rồi thử lại.';
}

// Neutral display for an enum value the UI does not recognise. Raw values are never shown.
export const UNKNOWN_VALUE_TEXT = 'Chưa xác định';

// Display labels for structural rule-matching enums. Keys are API values and stay unchanged.
export const MATCH_STATUS_TEXT = Object.freeze({
  matched: 'Có khớp cấu trúc',
  not_matched: 'Không khớp cấu trúc nào'
});
export const FORMATION_CONDITION_TEXT = Object.freeze({
  source_satisfied: 'Đạt theo nguồn',
  source_not_satisfied: 'Không đạt theo nguồn',
  unknown: 'Chưa xác định'
});
export const BREAKING_CONDITION_TEXT = Object.freeze({
  checked_clear: 'Đã kiểm tra, không bị phá',
  checked_broken: 'Đã kiểm tra, có điều kiện phá',
  not_implemented: 'Chưa kiểm tra (chưa có công thức được duyệt)',
  unknown: 'Chưa xác định'
});

// Missing value → "Chưa có dữ liệu"; unrecognised value → "Chưa xác định".
export function enumText(map, value) {
  if (value === undefined || value === null || value === '') return STATE_TEXT.missing;
  return typeof value === 'string' && Object.hasOwn(map, value) ? map[value] : UNKNOWN_VALUE_TEXT;
}

// Accessible name of a palace pick: palace label first, then the release state.
export function palacePickText(palace) {
  return `${palace}: lời luận chưa được phát hành`;
}

// General supporting-star knowledge (Supporting Star Knowledge V1). Section
// titles are the contract's fixed Vietnamese headings; a payload whose title
// differs is rejected by the adapter, never displayed.
export const SUPPORTING_SECTION_TITLES = Object.freeze({
  overview: 'Tổng quan',
  favourable: 'Ý nghĩa cát',
  unfavourable: 'Ý nghĩa hung',
  conditions: 'Điều kiện và tương tác',
  disputes: 'Khác biệt nguồn',
  limitations: 'Giới hạn'
});
export const SUPPORTING_CLASSIFICATION_TEXT = Object.freeze({
  cat_tinh: 'Cát tinh',
  sat_tinh: 'Sát tinh',
  trung_tinh: 'Trung tinh',
  unclassified: 'Chưa phân loại'
});
export const THEME_POLARITY_TEXT = Object.freeze({
  favourable: 'Chủ đề cát',
  cautionary: 'Chủ đề cần lưu ý',
  unfavourable: 'Chủ đề hung',
  neutral: 'Chủ đề trung tính'
});
export const KNOWLEDGE_FLAG_TEXT = Object.freeze({
  disputed: 'các nguồn ghi khác nhau',
  conditional: 'có điều kiện',
  generalOnly: 'Kiến thức chung về sao theo truyền thống, không phải nhận định về người có lá số này.'
});
