import { openStarFilters } from '../test/uxControls';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarExplorer from './StarExplorer';

const star = (key, name, category = null, extra = {}) => ({ key, name, category, starId: key, brightness: null, brightnessLabel: null, tuHoa: null, ...extra });
const chart = { palaces: {
  1: { id: 1, functionLabel: 'MỆNH', branchName: 'Tí', stars: [
    star('tu-vi', 'Tử Vi', 'chinh_tinh', { brightness: 'M', brightnessLabel: 'Miếu', sourceRef: 'PRIVATE-LOCATOR' }),
    star('hoa-khoa', 'Hóa Khoa', 'tu_hoa', { tuHoa: { sourceStarId: 'tu-vi', sourceName: 'Tử Vi', samePalace: true } })
  ] },
  7: { id: 7, functionLabel: 'THIÊN DI', branchName: 'Ngọ', stars: [star('dia-kiep', 'Địa Kiếp', 'phu_tinh'), star('other-tu-vi', 'Tử Vi')] }
} };
afterEach(cleanup);

async function open(user) {
  await user.click(screen.getByText('Tìm sao', { selector: 'summary' }));
  return screen.findByRole('searchbox', { name: 'Tìm tên sao' });
}

it('finds Vietnamese names without accents and selects the exact physical instance', async () => {
  const user = userEvent.setup(); const onSelect = vi.fn();
  render(<StarExplorer chart={chart} onSelect={onSelect} />);
  const input = await open(user);
  await user.type(input, 'dia kiep');
  const result = screen.getByRole('button', { name: 'Xem sao Địa Kiếp tại cung THIÊN DI' });
  await user.click(result);
  expect(onSelect).toHaveBeenLastCalledWith(7, 'dia-kiep');
  await user.clear(input);
  await user.type(input, 'tu vi');
  expect(within(screen.getByRole('list', { name: 'Kết quả tìm sao' })).getAllByRole('listitem')).toHaveLength(2);
  await user.click(screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung THIÊN DI' }));
  expect(onSelect).toHaveBeenLastCalledWith(7, 'other-tu-vi');
});

it('filters only mapped categories, keeps unknown category explicit, and clears only its filters', async () => {
  const user = userEvent.setup(); const onSelect = vi.fn();
  const view = render(<StarExplorer chart={chart} selectedPalaceId={1} selectedStarKey="tu-vi" onSelect={onSelect} />);
  const input = await open(user);
  await user.type(input, 'tu vi');
  await openStarFilters(user);
  await user.selectOptions(screen.getByRole('combobox', { name: 'Nhóm sao' }), 'unknown');
  expect(screen.getByRole('status')).toHaveTextContent('Hiển thị 1 / 1 vị trí sao · Chưa có phân loại (tổng 4).');
  expect(screen.queryByRole('button', { name: 'Xem sao Tử Vi tại cung MỆNH' })).not.toBeInTheDocument();
  view.rerender(<StarExplorer chart={chart} selectedPalaceId={7} selectedStarKey="other-tu-vi" onSelect={onSelect} />);
  expect(input).toHaveValue('tu vi');
  expect(screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung THIÊN DI' })).toHaveAttribute('aria-current', 'true');
  await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc sao' }));
  expect(input).toHaveFocus();
  expect(input).toHaveValue('');
  expect(screen.getByRole('combobox', { name: 'Nhóm sao' })).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung THIÊN DI' })).toHaveAttribute('aria-current', 'true');
  expect(onSelect).not.toHaveBeenCalled();
});

it('shows mapped brightness and Tứ Hóa facts without descriptions or source metadata', async () => {
  const user = userEvent.setup(); render(<StarExplorer chart={chart} />); await open(user);
  expect(screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung MỆNH' })).toHaveTextContent('Độ sáng Miếu (M) · Chính tinh · mang Hóa Khoa');
  expect(screen.getByRole('button', { name: 'Xem sao Hóa Khoa tại cung MỆNH' })).toHaveTextContent('Tứ Hóa · gắn với Tử Vi');
  expect(document.body).not.toHaveTextContent('PRIVATE-LOCATOR');
  expect(screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung THIÊN DI' })).not.toHaveTextContent('Miếu');
});

it('bounds the initial result DOM and resets pagination after changing a filter', async () => {
  const user = userEvent.setup();
  const many = { palaces: { 1: { ...chart.palaces[1], stars: Array.from({ length: 55 }, (_, i) => star(`s${i}`, `Sao ${i}`, 'phu_tinh')) } } };
  render(<StarExplorer chart={many} />); const input = await open(user);
  const results = screen.getByRole('list', { name: 'Kết quả tìm sao' });
  expect(within(results).getAllByRole('listitem')).toHaveLength(24);
  await user.click(screen.getByRole('button', { name: 'Xem thêm vị trí sao' }));
  expect(within(results).getAllByRole('listitem')).toHaveLength(48);
  expect(screen.getByRole('button', { name: 'Xem sao Sao 24 tại cung MỆNH' })).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Xem thêm vị trí sao' }));
  expect(within(results).getAllByRole('listitem')).toHaveLength(55);
  expect(screen.getByRole('button', { name: 'Xem sao Sao 48 tại cung MỆNH' })).toHaveFocus();
  expect(screen.queryByRole('button', { name: 'Xem thêm vị trí sao' })).not.toBeInTheDocument();
  await user.type(input, 'Sao');
  expect(within(results).getAllByRole('listitem')).toHaveLength(24);
});

it('distinguishes an empty chart from no search match and resets filters for a new chart', async () => {
  const user = userEvent.setup(); const view = render(<StarExplorer chart={chart} />);
  const input = await open(user); await user.type(input, 'không tồn tại');
  expect(screen.getByText(/Không có sao phù hợp bộ lọc/)).toBeVisible();
  view.rerender(<StarExplorer chart={{ palaces: {} }} />);
  expect(input).toHaveValue('');
  expect(screen.getByText('Chưa có sao trong dữ liệu lá số.')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Xóa bộ lọc sao' })).toBeDisabled();
});

const directoryChart = { palaces: {
  1: { id: 1, functionLabel: 'MỆNH', stars: [
    star('primary', 'Tử Vi', 'chinh_tinh', { starId: 'tu_vi', element: 'Thổ', description: 'PRIVATE-PROSE', sourceProfile: 'PRIVATE-SOURCE' }),
    star('conflict', 'Thiên Cơ', 'chinh_tinh', { starId: 'tu_vi' }),
    star('unknown', 'Tử Vi', 'chinh_tinh', { starId: 'private-id' }),
    star('aux', 'Văn Xương', 'phu_tinh')
  ] },
  7: { id: 7, functionLabel: 'THIÊN DI', stars: [
    star('second-instance', 'Tử Vi', 'chinh_tinh', { starId: 'tu_vi' }),
    star('legacy-name', 'Thiên Cơ', 'chinh_tinh', { starId: null })
  ] }
} };

it('browses real canonical main-star identities and placements without replacing conflicting IDs', async () => {
  const user = userEvent.setup(); render(<StarExplorer chart={directoryChart} />); await open(user);
  await openStarFilters(user);
  expect(screen.getByRole('button', { name: 'Tất cả sao' })).toHaveAttribute('aria-pressed', 'true');
  await openStarFilters(user);
  await user.click(screen.getByRole('button', { name: 'Danh mục chính tinh' }));
  expect(screen.getByRole('button', { name: 'Danh mục chính tinh' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText(/Danh mục trên lá số hiện tại/)).toHaveTextContent('2 / 14 chính tinh, 3 vị trí đã xác định');
  expect(screen.getByText(/Dữ liệu hiện tại chưa có đủ/)).toHaveTextContent('Chọn “Xem ý nghĩa sao” để đọc khi nội dung có sẵn.');
  expect(within(screen.getByRole('list', { name: 'Kết quả tìm sao' })).getAllByRole('listitem')).toHaveLength(3);
  expect(screen.queryByRole('button', { name: 'Xem sao Thiên Cơ tại cung MỆNH' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Xem sao Văn Xương tại cung MỆNH' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung MỆNH' })).toHaveTextContent('Ngũ hành Thổ');
  expect(document.body).not.toHaveTextContent('PRIVATE-PROSE'); expect(document.body).not.toHaveTextContent('PRIVATE-SOURCE');
});

it('keeps directory filters local and opens exact knowledge context without selecting it', async () => {
  const user = userEvent.setup(); const onSelect = vi.fn(); const onOpenKnowledge = vi.fn();
  render(<StarExplorer chart={directoryChart} onSelect={onSelect} onOpenKnowledge={onOpenKnowledge} />);
  const input = await open(user);
  expect(screen.queryByRole('button', { name: /Xem ý nghĩa sao Tử Vi tại/ })).not.toBeInTheDocument();
  await user.type(input, 'tu vi');
  await openStarFilters(user);
  await user.selectOptions(screen.getByRole('combobox', { name: 'Nhóm sao' }), 'phu_tinh');
  await openStarFilters(user);
  await user.click(screen.getByRole('button', { name: 'Danh mục chính tinh' }));
  expect(input).toHaveValue('tu vi'); expect(screen.getByRole('combobox', { name: 'Nhóm sao' })).toHaveValue('');
  await user.click(screen.getByRole('button', { name: 'Xem ý nghĩa sao Tử Vi tại cung THIÊN DI' }));
  expect(onOpenKnowledge).toHaveBeenCalledTimes(1); expect(onOpenKnowledge).toHaveBeenCalledWith(7, 'second-instance'); expect(onSelect).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc sao' })); expect(input).toHaveFocus();
  expect(screen.getByRole('button', { name: 'Danh mục chính tinh' })).toHaveAttribute('aria-pressed', 'true');
  expect(onSelect).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Xem sao Thiên Cơ tại cung THIÊN DI' }));
  expect(onSelect).toHaveBeenCalledTimes(1); expect(onSelect).toHaveBeenCalledWith(7, 'legacy-name');
});

it('describes an empty directory as missing current-chart identities without manufacturing a global catalog', async () => {
  const user = userEvent.setup(); render(<StarExplorer chart={{ palaces: {} }} />); await open(user);
  await openStarFilters(user);
  await user.click(screen.getByRole('button', { name: 'Danh mục chính tinh' }));
  expect(screen.getByText(/Danh mục trên lá số hiện tại/)).toHaveTextContent('0 / 14 chính tinh, 0 vị trí đã xác định');
  expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  expect(screen.getByText('Chưa có sao trong dữ liệu lá số.')).toBeVisible();
});


it('keeps pagination focus on the next placement when directory actions add extra buttons', async () => {
  const user = userEvent.setup();
  const repeated = { palaces: { 1: { id: 1, functionLabel: 'MỆNH', stars: Array.from({ length: 30 }, (_, i) => star(`copy-${i}`, 'Tử Vi', 'chinh_tinh', { starId: 'tu_vi' })) } } };
  render(<StarExplorer chart={repeated} onOpenKnowledge={() => {}} />); await open(user);
  await openStarFilters(user);
  await user.click(screen.getByRole('button', { name: 'Danh mục chính tinh' }));
  expect(screen.getByText(/Danh mục trên lá số hiện tại/)).toHaveTextContent('1 / 14 chính tinh, 30 vị trí đã xác định');
  await user.click(screen.getByRole('button', { name: 'Xem thêm vị trí sao' }));
  expect(screen.getAllByRole('button', { name: 'Xem sao Tử Vi tại cung MỆNH' })[24]).toHaveFocus();
  expect(screen.getAllByRole('button', { name: 'Xem ý nghĩa sao Tử Vi tại cung MỆNH' })).toHaveLength(30);
});
