import { render, screen } from '@testing-library/react';
import CenterInfo from './CenterInfo';

const props = {
  userInfo: { name: 'Nguyễn An', day: 8, month: 2, year: 2000, hour: 23 },
  lunarInfo: { lunarDay: 4, lunarMonth: 1, lunarYear: 2000, canName: 'Canh', chiName: 'Thìn', isLeapMonth: false },
  tuviInfo: { textAmDuong: 'Dương Nam', nguHanhBanMenh: 'Bạch Lạp Kim', cucInfo: 'Thủy nhị cục', chuMenh: 'Tham Lang', chuThan: 'Văn Xương', thuanLy: 'Âm Dương thuận lý', cucKhacMenh: 'Cục sinh Mệnh', anSaoMonth: 1 }
};

it('separates solar and lunar dates and preserves chart metadata in semantic rows', () => {
  const { container } = render(<CenterInfo {...props} />);
  expect(screen.getByRole('heading', { level: 2, name: 'Lá số Tử Vi' })).toBeVisible();
  expect(screen.getByText('Nguyễn An')).toBeVisible();
  expect(screen.getByText('Dương lịch').nextElementSibling).toHaveTextContent('8/2/2000');
  expect(screen.getByText('Âm lịch').nextElementSibling).toHaveTextContent('4/1/2000');
  expect(screen.getByText('23:00 · Tí')).toBeVisible();
  expect(container.querySelectorAll('dl dt')).toHaveLength(9);
  for (const value of Object.values(props.tuviInfo).filter(value => typeof value === 'string')) expect(screen.getByText(value)).toBeVisible();
});

it('retains leap month and separate placement-month information without substituting values', () => {
  render(<CenterInfo {...props} lunarInfo={{ ...props.lunarInfo, lunarMonth: 4, isLeapMonth: true }} tuviInfo={{ ...props.tuviInfo, anSaoMonth: 5 }} />);
  expect(screen.getByText('4/4 nhuận/2000')).toBeVisible();
  expect(screen.getByText('Tháng an sao').nextElementSibling).toHaveTextContent('5');
});

it('does not show a center panel when chart inputs have not arrived', () => {
  const { container } = render(<CenterInfo lunarInfo={null} tuviInfo={props.tuviInfo} />);
  expect(container).toBeEmptyDOMElement();
});
