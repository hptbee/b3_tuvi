// Public Gregorian request contract. No lunar conversion or Date serialization.
export const DEFAULT_BIRTH_INPUT = Object.freeze({ name: '', day: 1, month: 1, year: 1990, hour: 1, gender: 1 });
export const EMPTY_BIRTH_INPUT = Object.freeze({ name: '', day: '', month: '', year: '', hour: '', gender: '' });
export const BIRTH_RANGE_TEXT = 'Phạm vi ngày dương lịch: 01/01/1960 – 31/12/2199.';
export const BIRTH_RANGE_ERROR = `Ngày sinh nằm ngoài phạm vi hỗ trợ. ${BIRTH_RANGE_TEXT}`;
const DATE_KEYS = ['day', 'month', 'year'];
const CALENDAR_OPTIONS = ['calendar', 'calendarMode', 'dateType', 'isLunar', 'isLeapMonth', 'leapMonth'];

export function hasBirthQuery(params) {
  return [...DATE_KEYS, ...CALENDAR_OPTIONS].some(key => params.has(key));
}

function integerValue(value) {
  if (typeof value === 'number') return value;
  return typeof value === 'string' && /^-?\d+$/.test(value.trim()) ? Number(value) : value;
}

export function readBirthInput(params) {
  if (!hasBirthQuery(params)) return {
    ...EMPTY_BIRTH_INPUT,
    name: params.get('name') ?? '',
    hour: params.has('hour') ? integerValue(params.get('hour')) : '',
    gender: params.has('gender') ? integerValue(params.get('gender')) : ''
  };
  const hasDate = DATE_KEYS.some(key => params.has(key));
  return Object.fromEntries(Object.entries(DEFAULT_BIRTH_INPUT).map(([key, fallback]) => [key,
    key === 'name' ? (params.get(key) ?? fallback)
      : params.has(key) ? integerValue(params.get(key)) : hasDate && DATE_KEYS.includes(key) ? '' : fallback
  ]));
}

export function unsupportedCalendarQuery(params) {
  return CALENDAR_OPTIONS.some(key => params.has(key))
    ? { field: 'calendar', message: 'Liên kết có tùy chọn lịch chưa được hỗ trợ. Chỉ nhập ngày dương lịch; chưa nhận ngày âm lịch hoặc lựa chọn tháng nhuận. Kiểm tra các mục rồi chọn “Lập Lá Số” để xác nhận ngày dương lịch.' }
    : null;
}

export function legacyBirthDefaults(params) {
  return DATE_KEYS.some(key => params.has(key)) && (!params.has('hour') || !params.has('gender'));
}

export function birthQueryIssue(params) {
  const unsupported = unsupportedCalendarQuery(params);
  if (unsupported) return unsupported;
  if (!params.has('hour')) return { field: 'hour', message: 'Liên kết thiếu giờ sinh. Kiểm tra lựa chọn đang hiển thị và chọn “Lập Lá Số” để xác nhận; chưa gửi yêu cầu tính lá số.' };
  if (!params.has('gender')) return { field: 'gender', message: 'Liên kết thiếu giới tính để lập lá số. Kiểm tra lựa chọn đang hiển thị và chọn “Lập Lá Số” để xác nhận; chưa gửi yêu cầu tính lá số.' };
  return validateBirthInput(readBirthInput(params));
}

export function validateBirthInput(input) {
  for (const [field, label] of [['day', 'ngày sinh'], ['month', 'tháng sinh'], ['year', 'năm sinh'], ['hour', 'giờ sinh'], ['gender', 'giới tính để lập lá số']]) {
    if (input[field] === '' || input[field] === undefined || input[field] === null) return { field, message: `Vui lòng nhập hoặc chọn ${label}.` };
  }
  if (!Number.isInteger(input.year)) return { field: 'year', message: 'Nhập năm sinh bằng số nguyên từ 1960 đến 2199.' };
  if (input.year < 1960 || input.year > 2199) return { field: 'year', message: BIRTH_RANGE_ERROR };
  if (!Number.isInteger(input.month) || input.month < 1 || input.month > 12) return { field: 'month', message: 'Nhập tháng sinh từ 1 đến 12.' };
  const leap = input.year % 4 === 0 && (input.year % 100 !== 0 || input.year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (!Number.isInteger(input.day) || input.day < 1 || input.day > days[input.month - 1]) return { field: 'day', message: 'Ngày sinh không tồn tại trong tháng đã chọn. Vui lòng kiểm tra lại.' };
  if (!Number.isInteger(input.hour) || input.hour < 0 || input.hour > 23) return { field: 'hour', message: 'Chọn giờ sinh từ 00:00 đến 23:00.' };
  if (![1, -1].includes(input.gender)) return { field: 'gender', message: 'Chọn giới tính để lập lá số.' };
  if (typeof input.name !== 'string' || input.name.length > 100) return { field: 'name', message: 'Họ tên không được dài quá 100 ký tự.' };
  return null;
}

// The only submitted fields are the six public fields, kept as date parts.
export function birthQuery(input) {
  return new URLSearchParams(Object.entries(DEFAULT_BIRTH_INPUT).map(([key]) => [key, input[key]]));
}
