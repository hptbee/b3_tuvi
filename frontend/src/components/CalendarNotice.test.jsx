import { render, screen } from '@testing-library/react';
import CalendarNotice from './CalendarNotice';
const calendar = { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null };
it('presents the convention as a static semantic note', () => {
  render(<CalendarNotice calendar={calendar} />);
  expect(screen.getByRole('note', { name: 'Quy ước lịch' })).toHaveTextContent('Lịch Việt Nam UTC+7 · quy ước ứng dụng');
  expect(screen.getByText(/không khẳng định lịch sử dụng tại mọi địa phương/)).toBeVisible();
});
it.each(['NEW_MOON_NEAR_LOCAL_MIDNIGHT', 'PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT'])('explains %s without invalidating the chart', reason => {
  render(<CalendarNotice calendar={{ ...calendar, certainty: 'BOUNDARY_UNCERTAIN', reason }} />);
  expect(screen.getByRole('note')).toHaveTextContent('Ngày âm lịch này nằm gần thời điểm chuyển tháng.');
  expect(screen.getByRole('note')).toHaveTextContent('có thể phụ thuộc vào dữ liệu thiên văn tại ranh giới.');
  expect(screen.getByRole('note')).not.toHaveTextContent(/không hợp lệ|NEW_MOON|PRINCIPAL_TERM/);
});
it('retains a visible uncertainty signal in compact mode', () => {
  render(<CalendarNotice calendar={{ ...calendar, certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }} compact />);
  expect(screen.getByRole('note')).toHaveTextContent('có độ bất định');
  expect(screen.queryByText(/Ngày âm lịch này nằm gần thời điểm chuyển tháng/)).not.toBeInTheDocument();
});
it.each([null, undefined, {}, { ...calendar, certainty: 'PRIVATE_POISON' }, { ...calendar, convention: 'UNKNOWN_CONVENTION' }])('uses an honest unverified fallback for %j', value => {
  const { container } = render(<CalendarNotice calendar={value} />);
  expect(screen.getByRole('note')).toHaveTextContent('Chưa xác nhận quy ước lịch');
  expect(container).not.toHaveTextContent(/UTC\+7|PRIVATE_POISON|UNKNOWN_CONVENTION/);
});
it('does not leak private or unreleased extra fields into DOM attributes or text', () => {
  const { container } = render(<CalendarNotice calendar={{ ...calendar, sourcePin: 'PRIVATE_POISON', approval: 'SECRET_LOCATOR', prose: '<script>UNRELEASED_TEXT</script>' }} />);
  expect(container.innerHTML).not.toMatch(/PRIVATE_POISON|SECRET_LOCATOR|UNRELEASED_TEXT/);
  expect(container.querySelectorAll('button, a, details, [role=status], [role=alert]')).toHaveLength(0);
});

it('discloses late-Tý (23:00) and leap-month boundaries safely using static text only', () => {
  const { container, rerender } = render(
    <CalendarNotice
      calendar={calendar}
      lunarInfo={{ isLeapMonth: true, lunarDay: 15, extra: 'LEAP_POISON' }}
      birthInfo={{ hour: 23, note: 'BIRTH_POISON' }}
    />,
  );
  const note = screen.getByRole('note');
  expect(note).toHaveTextContent(/Giờ 23:00–23:59 \(Tý muộn\)/);
  expect(note).toHaveTextContent(/Tháng nhuận ngày 15/);
  expect(container.innerHTML).not.toMatch(/LEAP_POISON|BIRTH_POISON/);
  expect(container.querySelectorAll('button, a, details, [role=status], [role=alert]')).toHaveLength(0);

  rerender(<CalendarNotice calendar={calendar} lunarInfo={{ isLeapMonth: true, lunarDay: 10 }} birthInfo={{ hour: 8 }} />);
  expect(screen.getByRole('note')).toHaveTextContent(/nửa đầu tháng nhuận \(mùng 1–14\)/);
  expect(screen.getByRole('note')).not.toHaveTextContent(/Tý muộn/);

  rerender(<CalendarNotice calendar={calendar} lunarInfo={{ isLeapMonth: true, lunarDay: 20 }} birthInfo={{ hour: 8 }} />);
  expect(screen.getByRole('note')).toHaveTextContent(/nửa sau tháng nhuận \(16–30\)/);

  // Unverified fallback suppresses extra late-Tý/leap paragraphs
  rerender(<CalendarNotice calendar={null} lunarInfo={{ isLeapMonth: true, lunarDay: 15 }} birthInfo={{ hour: 23 }} />);
  expect(screen.getByRole('note').querySelectorAll('p')).toHaveLength(2);
  expect(screen.getByRole('note')).toHaveTextContent('Chưa xác nhận quy ước lịch');
  expect(screen.getByRole('note')).not.toHaveTextContent(/Tý muộn|Tháng nhuận/);

  // Poison getter is never executed
  const getterObj = {};
  const getterSpy = vi.fn(() => 23);
  Object.defineProperty(getterObj, 'hour', { enumerable: true, get: getterSpy });
  rerender(<CalendarNotice calendar={calendar} birthInfo={getterObj} />);
  expect(getterSpy).not.toHaveBeenCalled();
  expect(screen.getByRole('note')).not.toHaveTextContent(/Tý muộn/);
});
