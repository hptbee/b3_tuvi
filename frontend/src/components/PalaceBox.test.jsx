import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PalaceBox from './PalaceBox';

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

it('exposes palace and star controls to the keyboard', async () => {
  const onPalaceClick = vi.fn();
  const onStarClick = vi.fn();
  const user = userEvent.setup();
  render(<PalaceBox data={data} position={1} onPalaceClick={onPalaceClick} onStarClick={onStarClick} />);
  const palace = screen.getByRole('button', { name: /MỆNH/ });
  palace.focus();
  await user.keyboard('{Enter}');
  expect(onPalaceClick).toHaveBeenCalledWith('MỆNH');
  await user.click(screen.getByRole('button', { name: 'Tử Vi' }));
  expect(onStarClick).toHaveBeenCalledWith('Tử Vi', 'MỆNH');
});

it('renders an empty palace when data is missing', () => {
  const { container } = render(<PalaceBox data={null} position={1} />);
  expect(container.querySelector('.empty')).toBeTruthy();
});

it('retains brightness strings, both boundary markers and callbacks in a dense selected palace', async () => {
  const onStarClick = vi.fn();
  const stars = ['Tử Vi (M)', 'Thiên Phủ (Đ)'];
  const { container } = render(<PalaceBox data={{ ...data, majorStars: stars, isTuan: true, isTriet: true }} position={6} selected selectedStar={stars[1]} focused onStarClick={onStarClick} />);
  expect(screen.getByRole('region', { name: 'Cung MỆNH' })).toHaveClass('pos-6', 'is-selected', 'is-focused');
  expect(container.querySelector('.palace-boundary-labels')).toHaveTextContent('TuầnTriệt');
  const star = screen.getByRole('button', { name: 'Thiên Phủ (Đ)', pressed: true });
  await userEvent.click(star);
  expect(onStarClick).toHaveBeenCalledWith('Thiên Phủ (Đ)', 'MỆNH');
  expect(screen.getByRole('button', { name: 'Tử Vi (M)', pressed: false })).toBeVisible();
});

it('distinguishes an empty major-star list without adding an interpreted meaning', () => {
  render(<PalaceBox data={{ ...data, majorStars: [] }} position={1} />);
  expect(screen.getByText('Không có chính tinh')).toBeVisible();
  expect(screen.getAllByRole('button')).toHaveLength(3);
});

it('uses readable element hues without removing any star or brightness text', () => {
  const stars = ['Thiên Cơ (M)', 'Thái Dương (H)', 'Tử Vi (Đ)', 'Vũ Khúc', 'Thái Âm', 'Sao chưa định danh'];
  render(<PalaceBox data={{ ...data, majorStars: stars }} position={1} />);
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
  render(<PalaceBox data={{ ...data, majorStars: ['Tử Vi (M)', 'Thiên Phủ'], goodStars: ['Văn Xương (Đ)'], badStars: ['Hóa Kỵ (H)'] }} position={1} />);
  ['Tử Vi (M)', 'Thiên Phủ', 'Văn Xương (Đ)', 'Hóa Kỵ (H)'].forEach(name => expect(screen.getByRole('button', { name })).toHaveTextContent(name, { normalizeWhitespace: false }));
  expect(screen.getByRole('button', { name: 'Tử Vi (M)' }).querySelector('.star-brightness')).toHaveTextContent('(M)');
  expect(screen.getByRole('button', { name: 'Thiên Phủ' }).querySelector('.star-brightness')).toBeNull();
});
