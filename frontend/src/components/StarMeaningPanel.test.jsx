import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarMeaningPanel from './StarMeaningPanel';

// Synthetic UI fixtures, not approved traditional knowledge or a publication grant.
const star = { key: '1:tu_vi', starId: 'tu_vi', name: 'Tử Vi', list: 'major', category: 'chinh_tinh', element: 'Thổ', brightness: 'M', brightnessLabel: 'Miếu' };
const palace = { id: 1, cungName: 'MỆNH', branchName: 'Tí', isMenh: true };
const record = { starId: 'tu_vi', displayName: 'Tử Vi', publiclyReleased: true, scope: 'general', paragraphs: ['Đoạn thử nghiệm giao diện thứ nhất.', 'Đoạn thứ hai giữ nguyên cấu trúc.'] };
const show = (props = {}) => render(<StarMeaningPanel star={star} palace={palace} knowledge={{ status: 'withheld' }} {...props} />);

it('shows mapped identity, structural facts and honest withheld content while focusing the heading', () => {
  show();
  expect(screen.getByRole('heading', { name: 'Ý nghĩa sao Tử Vi' })).toHaveFocus();
  expect(screen.getByText('Chính tinh')).toBeVisible();
  expect(screen.getByText('Thổ')).toBeVisible();
  expect(screen.getByText('Miếu (M)')).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('Nội dung luận giải chưa được phát hành.');
  expect(screen.getByText(/Luận giải cá nhân chưa được cung cấp/)).toBeVisible();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it.each([
  ['loading', 'Đang tải thông tin sao…'],
  ['not_found', 'Chưa có thông tin cho sao này.'],
  ['unsupported', 'Thư viện ý nghĩa tổng quan chưa hỗ trợ sao này.'],
  ['error', 'Không thể tải thông tin sao. Vui lòng thử lại.'],
  ['network_failure', 'Chưa kết nối được máy chủ. Vui lòng kiểm tra kết nối rồi thử lại.']
])('distinguishes %s without hiding structural context or leaked content', (status, text) => {
  show({ knowledge: { status, record: { ...record, paragraphs: ['SECRET_UNRELEASED'] } } });
  expect(screen.getByText(text)).toBeVisible();
  expect(screen.getByText('Thổ')).toBeVisible();
  expect(document.body).not.toHaveTextContent('SECRET_UNRELEASED');
});

it('renders released normalized paragraphs as escaped text, separate from personalized interpretation', () => {
  const html = '<img src=x onerror=alert(1)>';
  const { container } = show({ knowledge: { status: 'available', record: { ...record, paragraphs: [...record.paragraphs, html], sourceRef: 'PRIVATE_SOURCE' } } });
  const general = screen.getByRole('region', { name: 'Ý nghĩa tổng quan' });
  record.paragraphs.forEach(paragraph => expect(within(general).getByText(paragraph)).toBeVisible());
  expect(within(general).getByText(html)).toBeVisible();
  expect(container.querySelector('img')).toBeNull();
  expect(container).not.toHaveTextContent('PRIVATE_SOURCE');
  expect(within(screen.getByRole('region', { name: 'Luận giải cá nhân' })).getByText(/chưa được cung cấp/)).toBeVisible();
});

it.each([
  null, { ...record, paragraphs: [] }, { ...record, paragraphs: [' '] },
  { ...record, paragraphs: [null] }, { ...record, starId: 'different_star' },
  { ...record, publiclyReleased: false }, { ...record, publiclyReleased: undefined },
  { ...record, scope: 'personalized' }
])('fails closed on an invalid available record %#', invalid => {
  show({ knowledge: { status: 'available', record: invalid } });
  expect(screen.getByRole('alert')).toHaveTextContent('Không thể tải thông tin sao.');
  expect(document.body).not.toHaveTextContent(record.paragraphs[0]);
});

it('offers retry only for failures and delegates close without changing chart state', async () => {
  const user = userEvent.setup();
  const onClose = vi.fn();
  const onRetry = vi.fn();
  const view = show({ knowledge: { status: 'network_failure' }, onRetry, onClose });
  await user.click(screen.getByRole('button', { name: 'Thử lại thông tin sao' }));
  expect(onRetry).toHaveBeenCalledOnce();
  await user.click(screen.getByRole('button', { name: 'Đóng ý nghĩa sao' }));
  expect(onClose).toHaveBeenCalledOnce();
  view.rerender(<StarMeaningPanel star={star} palace={palace} knowledge={{ status: 'withheld' }} onRetry={onRetry} onClose={onClose} />);
  expect(screen.queryByRole('button', { name: 'Thử lại thông tin sao' })).not.toBeInTheDocument();
});

it('keeps focus on the persistent panel heading while retry replaces the failure control with loading', async () => {
  const user = userEvent.setup();
  const onRetry = vi.fn(() => view.rerender(<StarMeaningPanel star={star} palace={palace}
    knowledge={{ status: 'loading' }} onRetry={onRetry} />));
  const view = show({ knowledge: { status: 'network_failure' }, onRetry });
  await user.click(screen.getByRole('button', { name: 'Thử lại thông tin sao' }));
  expect(screen.queryByRole('button', { name: 'Thử lại thông tin sao' })).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Đang tải thông tin sao…');
  expect(screen.getByRole('heading', { name: 'Ý nghĩa sao Tử Vi' })).toHaveFocus();
  expect(onRetry).toHaveBeenCalledOnce();
});

it('shows only matching physical-star formation names, without raw metadata or prose', () => {
  show({ formations: [
    { id: 'a', name: 'Cách mẫu', sourceRef: 'PRIVATE_SOURCE', description: 'WITHHELD_PROSE', placements: [{ starId: 'tu_vi', palaces: [1] }] },
    { id: 'b', name: 'Sai sao', placements: [{ starId: 'wrong', star: 'Tử Vi', palaces: [1] }] },
    { id: 'c', name: 'Sai cung', placements: [{ starId: 'tu_vi', palaces: [2] }] }
  ] });
  expect(screen.getByText('Cách mẫu')).toBeVisible();
  ['Sai sao', 'Sai cung', 'PRIVATE_SOURCE', 'WITHHELD_PROSE'].forEach(text => expect(document.body).not.toHaveTextContent(text));
});

it('keeps missing properties explicit and does not invent optional classification or associations', () => {
  show({ star: { key: 'x', name: 'Sao mẫu', list: 'good' } });
  expect(screen.getByText('Chưa có phân loại')).toBeVisible();
  expect(screen.getAllByText('Chưa có dữ liệu')).toHaveLength(2);
  expect(screen.getByText('Chưa có dữ liệu liên kết')).toBeVisible();
});

it('shows mapped same-palace Tứ Hóa carried by a source star and rejects conflicting known IDs', () => {
  show({ palace: { ...palace, stars: [
    { name: 'Hóa Khoa', tuHoa: { sourceStarId: 'tu_vi', sourceName: 'Tử Vi', samePalace: true } },
    { name: 'Hóa Lộc', tuHoa: { sourceStarId: 'wrong', sourceName: 'Tử Vi', samePalace: true } },
    { name: 'Hóa Quyền', tuHoa: { sourceStarId: 'tu_vi', sourceName: 'Tử Vi', samePalace: false } }
  ] } });
  expect(screen.getByText('Mang Hóa Khoa (cùng cung)')).toBeVisible();
  expect(document.body).not.toHaveTextContent('Hóa Lộc');
  expect(document.body).not.toHaveTextContent('Hóa Quyền');
});
