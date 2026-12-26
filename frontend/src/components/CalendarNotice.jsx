import { mapCalendar } from '../tuvi/calendarModel';
import './CalendarNotice.css';

function ownPrimitive(obj, key) {
  if (!obj || typeof obj !== 'object') return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !Object.hasOwn(desc, 'value')) return undefined;
  return desc.value;
}

export default function CalendarNotice({ calendar = null, lunarInfo = null, birthInfo = null, compact = false }) {
  const model = mapCalendar(calendar);
  if (model.status === 'unverified') {
    return (
      <div className={`calendar-notice${compact ? ' calendar-notice-compact' : ''}`} data-calendar-status={model.status} role="note" aria-label="Quy ước lịch">
        <p className="calendar-notice-label">{model.label}</p>
        <p>{compact ? model.shortExplanation : model.explanation}</p>
      </div>
    );
  }

  const isLateTy23 = ownPrimitive(birthInfo, 'hour') === 23;
  const isLeapMonth = ownPrimitive(lunarInfo, 'isLeapMonth') === true;
  const rawLunarDay = ownPrimitive(lunarInfo, 'lunarDay');
  const lunarDay = Number.isInteger(rawLunarDay) && rawLunarDay >= 1 && rawLunarDay <= 30 ? rawLunarDay : null;

  let leapDisclosure = null;
  if (isLeapMonth) {
    if (lunarDay === 15) {
      leapDisclosure = 'Tháng nhuận ngày 15 nằm tại ranh giới tranh chấp giữa các phái (nửa đầu so với nửa sau); một số phần phân tích và vận hạn được tạm giữ để tránh suy đoán.';
    } else if (lunarDay !== null && lunarDay <= 14) {
      leapDisclosure = 'Ngày thuộc nửa đầu tháng nhuận (mùng 1–14): lá số an theo tháng âm gốc; một số phần vận hạn và đối chiếu tháng nhuận được giữ ở trạng thái chờ.';
    } else if (lunarDay !== null && lunarDay >= 16) {
      leapDisclosure = 'Ngày thuộc nửa sau tháng nhuận (16–30): lá số áp dụng quy ước tính sang tháng kế tiếp theo lịch B3; lưu ý các phái có thể khác nhau.';
    } else {
      leapDisclosure = 'Ngày sinh thuộc tháng nhuận âm lịch; quy ước tách nửa đầu (1–14) và nửa sau (15–30) có thể khác nhau giữa các trường phái.';
    }
  }

  return (
    <div className={`calendar-notice${compact ? ' calendar-notice-compact' : ''}`} data-calendar-status={model.status} role="note" aria-label="Quy ước lịch">
      <p className="calendar-notice-label">{model.label}</p>
      <p>{compact ? model.shortExplanation : model.explanation}</p>
      {isLateTy23 && (
        <p className="calendar-notice-detail">Giờ 23:00–23:59 (Tý muộn) được quy ước chung nhãn Tý và giữ nguyên ngày dương lịch đã nhập; một số phân tích ranh giới ngày/giờ được tạm giữ.</p>
      )}
      {leapDisclosure && (
        <p className="calendar-notice-detail">{leapDisclosure}</p>
      )}
    </div>
  );
}
