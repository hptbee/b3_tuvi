import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PalaceBox from './PalaceBox';
import { mapChart } from '../tuvi/chartModel';

const data = {
  cungName: 'MỆNH',
  fullCanChi: 'Giáp Tý',
  chiName: 'Tý',
  majorStars: ['Tử Vi'],
  goodStars: ['Tả Phù'],
  badStars: ['Kình Dương'],
  trangSinh: 'Tràng Sinh',
  daiHan: 22,
  thang: 1,
  isTuan: false,
  isTriet: false
};
const palace = (box = data, normalizedChart = null) => mapChart({ tuviInfo: { boxes: { 1: box }, menh: 1 }, normalizedChart }).palaces[1];
const keyOf = (item, name) => item.stars.find(star => star.displayName === name).key;

it('marks dense print cells without removing any screen star controls', () => {
  const names = Array.from({ length: 18 }, (_, index) => `Phụ tinh ${index}`);
  const { container } = render(<PalaceBox palace={palace({ ...data, goodStars: names })} position={1} />);
  expect(container.querySelector('.palace-box')).toHaveClass('print-dense-palace');
  expect(container.querySelector('.print-density-note')).toHaveTextContent('Danh sách sao đầy đủ ở phần chi tiết');
  names.forEach(name => expect(screen.getByRole('button', { name })).toBeInTheDocument());
  expect(screen.getByRole('button', { name: 'Tử Vi' })).toBeInTheDocument();
});

it('also moves unusually long major-star lists to the complete print appendix', () => {
  const names = Array.from({ length: 6 }, (_, index) => `Chính tinh ${index} (M)`);
  const { container } = render(<PalaceBox palace={palace({ ...data, majorStars: names })} position={1} />);
  expect(container.querySelector('.palace-box')).toHaveClass('print-dense-palace', 'print-stars-in-appendix');
  names.forEach(name => expect(screen.getByRole('button', { name })).toBeInTheDocument());
});

it('keeps ordinary print cells intact without a density notice', () => {
  const { container } = render(<PalaceBox palace={palace()} position={1} />);
  expect(container.querySelector('.palace-box')).not.toHaveClass('print-dense-palace');
  expect(container.querySelector('.print-density-note')).toBeNull();
});

it('exposes palace and star controls to the keyboard', async () => {
  const onPalaceClick = vi.fn();
  const onStarClick = vi.fn();
  const user = userEvent.setup();
  const model = palace();
  render(<PalaceBox palace={model} position={1} onPalaceClick={onPalaceClick} onStarClick={onStarClick} />);
  const button = screen.getByRole('button', { name: /MỆNH/ });
  expect(button).toHaveAttribute('aria-haspopup', 'dialog');
  button.focus();
  await user.keyboard('{Enter}');
  expect(onPalaceClick).toHaveBeenCalledWith(1);
  await user.click(screen.getByRole('button', { name: 'Tử Vi' }));
  expect(onStarClick).toHaveBeenCalledWith(1, keyOf(model, 'Tử Vi'));
});

it('renders an empty palace when data is missing', () => {
  const { container } = render(<PalaceBox palace={null} position={1} />);
  expect(container.querySelector('.empty')).toBeTruthy();
});

it('retains brightness strings, both boundary markers and callbacks in a dense selected palace', async () => {
  const onStarClick = vi.fn();
  const stars = ['Tử Vi (M)', 'Thiên Phủ (Đ)'];
  const model = palace({ ...data, majorStars: stars, isTuan: true, isTriet: true });
  const { container } = render(<PalaceBox palace={model} position={6} selected selectedStar={keyOf(model, stars[1])} focused onStarClick={onStarClick} />);
  expect(screen.getByRole('region', { name: 'Cung MỆNH' })).toHaveClass('pos-6', 'is-selected', 'is-focused', 'is-menh');
  expect(container.querySelector('.palace-boundary-labels')).toHaveTextContent('TuầnTriệt');
  const star = screen.getByRole('button', { name: 'Thiên Phủ (Đ)', pressed: true });
  await userEvent.click(star);
  expect(onStarClick).toHaveBeenCalledWith(1, keyOf(model, 'Thiên Phủ (Đ)'));
  expect(screen.getByRole('button', { name: 'Tử Vi (M)', pressed: false })).toBeVisible();
});

it('distinguishes an empty major-star list without adding an interpreted meaning', () => {
  render(<PalaceBox palace={palace({ ...data, majorStars: [] })} position={1} />);
  expect(screen.getByText('Không có chính tinh')).toBeVisible();
  expect(screen.getAllByRole('button')).toHaveLength(3);
});

it('uses readable element hues without removing any star or brightness text', () => {
  const stars = ['Thiên Cơ (M)', 'Thái Dương (H)', 'Tử Vi (Đ)', 'Vũ Khúc', 'Thái Âm', 'Sao chưa định danh'];
  render(<PalaceBox palace={palace({ ...data, majorStars: stars })} position={1} />);
  const linear = value => { const channel = value / 255; return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4; };
  const luminance = ([red, green, blue]) => .2126 * linear(red) + .7152 * linear(green) + .0722 * linear(blue);
  const paper = luminance([255, 253, 248]);
  const selected = luminance([231, 238, 228]); // --selected in index.css
  stars.forEach(name => {
    const channels = screen.getByRole('button', { name }).style.color.match(/\d+/g).map(Number);
    const ink = luminance(channels);
    expect((paper + .05) / (ink + .05)).toBeGreaterThanOrEqual(4.5);
    expect((selected + .05) / (ink + .05)).toBeGreaterThanOrEqual(4.5);
  });
});

it('typesets brightness markers separately while keeping each star name and marker text intact', () => {
  render(<PalaceBox palace={palace({ ...data, majorStars: ['Tử Vi (M)', 'Thiên Phủ'], goodStars: ['Văn Xương (Đ)'], badStars: ['Hóa Kỵ (H)'] })} position={1} />);
  ['Tử Vi (M)', 'Thiên Phủ', 'Văn Xương (Đ)', 'Hóa Kỵ (H)'].forEach(name => expect(screen.getByRole('button', { name })).toHaveTextContent(name, { normalizeWhitespace: false }));
  expect(screen.getByRole('button', { name: 'Tử Vi (M)' }).querySelector('.star-brightness')).toHaveTextContent('(M)');
  expect(screen.getByRole('button', { name: 'Thiên Phủ' }).querySelector('.star-brightness')).toBeNull();
  expect(screen.getByRole('button', { name: 'Hóa Kỵ (H)' })).toHaveClass('tu-hoa-star');
});

it('marks the Tứ Hóa source star, time overlays, formation stars and relation role without changing star names', () => {
  const model = palace({ ...data, majorStars: ['Vũ Khúc (V)'], goodStars: ['Hóa Quyền (H)', 'Thiên Khôi'], badStars: [] }, {
    ok: true, menhPalaceId: '1', palaces: [{ id: '1', stars: [
      { instanceId: 'a', starId: 'vu_khuc', canonicalName: 'Vũ Khúc', displayName: 'Vũ Khúc (V)', list: 'major', category: 'chinh_tinh', brightness: 'V' },
      { instanceId: 'b', starId: 'hoa_quyen', canonicalName: 'Hóa Quyền', displayName: 'Hóa Quyền (H)', list: 'good', category: 'tu_hoa', brightness: 'H', association: { type: 'tu_hoa', sourceStarId: 'vu_khuc', sourceName: 'Vũ Khúc', status: 'same_palace' } },
      { instanceId: 'c', starId: 'thien_khoi', canonicalName: 'Thiên Khôi', displayName: 'Thiên Khôi', list: 'good', category: 'phu_tinh' }
    ] }]
  });
  const overlays = [{ id: 'dai_han_modern', palaceId: 1, short: 'ĐH', label: 'Đại hạn', detail: 'tuổi mụ 36', profile: 'hồ sơ phần mềm iztro' }];
  render(<PalaceBox palace={model} position={1} overlays={overlays} relation="xungChieu" formationStars={new Set([keyOf(model, 'Thiên Khôi')])} tuHoaBySource={{ vu_khuc: 'Quyền' }} />);
  const region = screen.getByRole('region', { name: 'Cung MỆNH' });
  expect(region).toHaveClass('is-formation', 'rel-xung-chieu');
  // The visible badge is also identified in the star's accessible description.
  const source = screen.getByRole('button', { name: 'Vũ Khúc (V)' });
  expect(source).toHaveAccessibleDescription('Hóa Quyền');
  expect(source.querySelector('.tu-hoa-badge')).toHaveTextContent('Quyền');
  expect(screen.getByRole('button', { name: 'Thiên Khôi' })).toHaveClass('in-formation');
  expect(screen.getByRole('button', { name: 'Vũ Khúc (V)' })).not.toHaveClass('in-formation');
  expect(screen.getByText('Đại hạn')).toHaveClass('visually-hidden');
  expect(screen.getByText('ĐH').parentElement).toHaveAttribute('title', 'Đại hạn: tuổi mụ 36 (hồ sơ phần mềm iztro)');
  expect(screen.getByText('Cách cục')).toBeVisible();
});

it('labels the fixed branch-month footer as Tháng chi with clarifying title', () => {
  render(<PalaceBox palace={palace({ ...data, thang: 7 })} position={1} />);
  const monthEl = screen.getByText('Tháng chi 7');
  expect(monthEl).toBeVisible();
  expect(monthEl).toHaveAttribute('title', 'Tháng âm cố định theo chi (kiến Dần), không phải Nguyệt hạn');
});
