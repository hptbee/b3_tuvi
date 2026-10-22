import { mapCalendar } from '../tuvi/calendarModel';
import './CalendarNotice.css';

export default function CalendarNotice({ calendar = null, compact = false }) {
  const model = mapCalendar(calendar);
  return (
    <div className={`calendar-notice${compact ? ' calendar-notice-compact' : ''}`} data-calendar-status={model.status} role="note" aria-label="Quy ước lịch">
      <p className="calendar-notice-label">{model.label}</p>
      <p>{compact ? model.shortExplanation : model.explanation}</p>
    </div>
  );
}
