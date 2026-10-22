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
  expect(container.querySelectorAll('dl dt')).toHaveLength(10);
  expect(screen.getByText('Giờ nhập').nextElementSibling).toHaveTextContent('Việt Nam · UTC+7');
  expect(screen.getByText('Chưa xác nhận quy ước lịch')).toBeVisible();
  for (const value of Object.values(props.tuviInfo).filter(value => typeof value === 'string')) expect(screen.getByText(value)).toBeVisible();
});

it('retains leap month and separate placement-month information without substituting values', () => {
  render(<CenterInfo {...props} lunarInfo={{ ...props.lunarInfo, lunarMonth: 4, isLeapMonth: true }} tuviInfo={{ ...props.tuviInfo, anSaoMonth: 5 }} />);
  expect(screen.getByText('4/4 nhuận/2000')).toBeVisible();
  expect(screen.getByText('Tháng an sao').nextElementSibling).toHaveTextContent('5');
});

it.each([undefined, null, 'true', 'false'])('does not assume an ordinary lunar month when the leap-month flag is %j', isLeapMonth => {
  render(<CenterInfo {...props} lunarInfo={{ ...props.lunarInfo, isLeapMonth }} />);
  expect(screen.getByText('Âm lịch').nextElementSibling).toHaveTextContent('Chưa có dữ liệu');
  expect(screen.getByText('Dương lịch').nextElementSibling).toHaveTextContent('8/2/2000');
  expect(screen.queryByText('4/1/2000')).not.toBeInTheDocument();
});

it('does not show a center panel when chart inputs have not arrived', () => {
  const { container } = render(<CenterInfo lunarInfo={null} tuviInfo={props.tuviInfo} />);
  expect(container).toBeEmptyDOMElement();
});

it('keeps incomplete public metadata neutral rather than printing missing values or deriving dates', () => {
  const { container } = render(<CenterInfo lunarInfo={{ lunarYear: 2000, canName: 'Canh' }} tuviInfo={{ cucInfo: {}, chuThan: null, anSaoMonth: 99 }} userInfo={{ name: {}, day: 8, month: 2 }} chart={{}} />);
  for (const label of ['Dương lịch', 'Âm lịch', 'Năm âm lịch', 'Giờ sinh', 'Âm dương', 'Bản mệnh', 'Cục', 'Chủ Mệnh', 'Chủ Thân']) {
    expect(screen.getByText(label).nextElementSibling).toHaveTextContent('Chưa có dữ liệu');
  }
  expect(screen.queryByText('Tháng an sao')).not.toBeInTheDocument();
  expect(screen.queryByText('Cung Mệnh')).not.toBeInTheDocument();
  expect(container).not.toHaveTextContent(/undefined|NaN|\[object Object\]/);
});

it.each([0, 23])('preserves the supplied clock hour %s without advancing the calendar date', hour => {
  render(<CenterInfo {...props} userInfo={{ ...props.userInfo, day: 31, month: 12, year: 1999, hour }} />);
  expect(screen.getByText('Dương lịch').nextElementSibling).toHaveTextContent('31/12/1999');
  expect(screen.getByText('Giờ sinh').nextElementSibling).toHaveTextContent(`${String(hour).padStart(2, '0')}:00 · Tí`);
  expect(screen.getByText('Âm lịch').nextElementSibling).toHaveTextContent('4/1/2000');
});

it.each([1200, 2199])('does not invent a historical certainty status for year %s', year => {
  const { container } = render(<CenterInfo {...props} userInfo={{ ...props.userInfo, year }} />);
  expect(screen.getByText('Dương lịch').nextElementSibling).toHaveTextContent(`8/2/${year}`);
  expect(container).not.toHaveTextContent(/đã xác thực|đã kiểm chứng|bất định lịch sử|historical|certainty/i);
});

const calendar = { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null };
it('labels the supplied product convention separately from the entered clock timezone', () => {
  render(<CenterInfo {...props} calendar={calendar} />);
  expect(screen.getByRole('note', { name: 'Quy ước lịch' })).toHaveTextContent('Lịch Việt Nam UTC+7 · quy ước ứng dụng');
  expect(screen.getByText('Giờ nhập').nextElementSibling).toHaveTextContent('Việt Nam · UTC+7');
  expect(screen.getByText('23:00 · Tí')).toBeVisible();
  expect(screen.getByText('Âm lịch').nextElementSibling).toHaveTextContent('4/1/2000');
});
it('keeps compact boundary uncertainty visible without printing raw metadata', () => {
  const { container } = render(<CenterInfo {...props} calendar={{ ...calendar, certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT', sourcePin: 'PRIVATE_POISON' }} />);
  expect(screen.getByRole('note')).toHaveTextContent('Gần ranh giới lịch; kết quả âm lịch có độ bất định.');
  expect(container).not.toHaveTextContent(/PRIVATE_POISON|NEW_MOON|BOUNDARY_UNCERTAIN/);
});
