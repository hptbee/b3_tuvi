import { validateBirthInput } from '../../tuvi/birthInput.js';

export const clockLabel = (hour) => `${String(hour).padStart(2, '0')}:00`;
export const BIRTH_HOURS = Object.freeze([
  ['ty', 'Tý'], ['suu', 'Sửu'], ['dan', 'Dần'], ['mao', 'Mão'],
  ['thin', 'Thìn'], ['ty2', 'Tỵ'], ['ngo', 'Ngọ'], ['mui', 'Mùi'],
  ['than', 'Thân'], ['dau', 'Dậu'], ['tuat', 'Tuất'], ['hoi', 'Hợi'],
].map(([id, label], index) => {
  const hour = index === 0 ? 0 : index * 2 - 1;
  const range = index === 0 ? '23:00–00:59' : `${clockLabel(hour)}–${String(hour + 1).padStart(2, '0')}:59`;
  return Object.freeze({ id, label, range, hour });
}));

const validClock = (hour) => Number.isInteger(hour) && hour >= 0 && hour < 24;

export function hourBranch(hour) {
  return validClock(hour) ? BIRTH_HOURS[Math.floor((hour + 1) / 2) % 12] : null;
}

export function validateComparisonBirth({ year, month, day, gender }) {
  return validateBirthInput({ year, month, day, gender, hour: 0, name: '' });
}

export function buildScenarios({ mode, start, end, selected } = {}) {
  if (mode === 'all') return [...BIRTH_HOURS];
  if (mode === 'specific') {
    const branches = BIRTH_HOURS.filter(({ id }) => selected?.includes(id));
    if (branches.length < 2) throw new Error('Chọn ít nhất hai giờ sinh để đối chiếu.');
    return branches;
  }
  if (mode === 'range') {
    if (!validClock(start) || !validClock(end)) throw new Error('Chọn giờ bắt đầu và giờ kết thúc.');
    // Both displayed clock hours are included, including when the range wraps.
    const count = (end - start + 24) % 24 + 1;
    const included = Array.from({ length: count }, (_, index) => hourBranch((start + index) % 24));
    return [...new Set(included)];
  }
  throw new Error('Chọn cách xác định giờ sinh.');
}
