// Display-only adapter for the versioned public Calendar V4 block.
// Every string is application-owned; raw metadata is never forwarded to the view.
const UNVERIFIED = Object.freeze({
  status: 'unverified',
  label: 'Chưa xác nhận quy ước lịch',
  explanation: 'Phản hồi chưa có thông tin quy ước lịch hợp lệ. Ngày âm lịch được giữ nguyên theo kết quả máy chủ.',
  shortExplanation: 'Giữ nguyên ngày âm lịch từ máy chủ.'
});
const LABEL = 'Lịch Việt Nam UTC+7 · quy ước ứng dụng';
const ownValue = (object, key) => Object.getOwnPropertyDescriptor(object, key)?.value;

export function mapCalendar(calendar) {
  if (!calendar || typeof calendar !== 'object' || Array.isArray(calendar)) return UNVERIFIED;
  const convention = ownValue(calendar, 'convention');
  const certainty = ownValue(calendar, 'certainty');
  const reason = ownValue(calendar, 'reason');
  if (convention !== 'b3-vietnamese-utc7/v1') return UNVERIFIED;
  if (certainty === 'COMPUTED' && reason === null) {
    return {
      status: 'computed', label: LABEL,
      explanation: 'Ngày âm lịch được tính theo quy ước lịch Việt Nam UTC+7 của ứng dụng; không khẳng định lịch sử dụng tại mọi địa phương trong lịch sử.',
      shortExplanation: 'Ngày âm lịch theo quy ước ứng dụng.'
    };
  }
  if (certainty === 'BOUNDARY_UNCERTAIN' && ['NEW_MOON_NEAR_LOCAL_MIDNIGHT', 'PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT'].includes(reason)) {
    return {
      status: 'uncertain', label: LABEL,
      explanation: 'Ngày âm lịch này nằm gần thời điểm chuyển tháng. Kết quả được tính theo quy ước lịch Việt Nam UTC+7 của ứng dụng và có thể phụ thuộc vào dữ liệu thiên văn tại ranh giới.',
      shortExplanation: 'Gần ranh giới lịch; kết quả âm lịch có độ bất định.'
    };
  }
  return UNVERIFIED;
}
