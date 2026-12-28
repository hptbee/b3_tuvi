import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { UNVERIFIED_SOURCE_NOTE } from '../tuvi/publicProvenance';
import { KienThuc, TaiLieu, LuanGiai, LienHe } from './Pages';
import { GLOSSARY_MAJOR_STARS, GLOSSARY_SUPPORTING_STARS, GLOSSARY_STARS } from './starGlossaryData';

afterEach(cleanup);
const show = element => render(<MemoryRouter>{element}</MemoryRouter>);

it('offers working calculator guidance with published conventions and limits', async () => {
  show(<KienThuc />);
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getByRole('link', { name: /Lập lá số Tử Vi/ })).toHaveAttribute('href', '/la-so');
  expect(screen.getByRole('link', { name: /Tính chỉ số Thần số học/ })).toHaveAttribute('href', '/than-so-hoc');
  expect(screen.getByText(/Quy ước Pythagorean của ứng dụng/)).toHaveTextContent('cộng toàn bộ chữ số ngày sinh cho Đường đời');
  expect(screen.getByText(/Y luôn là phụ âm/)).toBeVisible();
  const profile = screen.getByText('Hồ sơ pythagorean-vn-v1 1.2.0');
  expect(profile).not.toBeVisible();
  await userEvent.click(screen.getByText('Mã quy ước để đối chiếu'));
  expect(profile).toBeVisible();
  expect(screen.getByText(/chưa được chuyên gia hoặc ấn bản sách xác minh/)).toBeVisible();
  expect(screen.getByRole('region', { name: 'Dữ liệu riêng tư' })).toHaveTextContent('Đường dẫn chia sẻ lá số Tử Vi chứa thông tin sinh');
});

it('renders a chart-free 93-star glossary (14 major + 79 supporting) with lazy loading, diacritic-insensitive search, retry and focus return', async () => {
  const user = userEvent.setup();
  expect(GLOSSARY_MAJOR_STARS).toHaveLength(14);
  expect(GLOSSARY_SUPPORTING_STARS).toHaveLength(79);
  expect(GLOSSARY_STARS).toHaveLength(93);

  const load = vi.fn()
    .mockResolvedValueOnce({
      status: 'available',
      record: {
        starId: 'tu_vi',
        displayName: 'Tử Vi',
        scope: 'general',
        publiclyReleased: true,
        provenance: { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE },
        paragraphs: ['Đoạn kiến thức chung mẫu cho Tử Vi.'],
        themes: [{ key: 'quyen_uy', labelVi: 'Chủ đề mẫu', polarity: 'favourable', disputed: false }],
      },
    })
    .mockResolvedValueOnce({ status: 'network_failure' })
    .mockResolvedValueOnce({
      status: 'available',
      record: {
        kind: 'supporting',
        starId: 'kinh_duong',
        displayName: 'Kình Dương',
        scope: 'general',
        publiclyReleased: true,
        provenance: { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE },
        classification: { value: 'sat_tinh', label: 'Sát tinh', groupVi: 'Lục sát', disputed: false },
        aliases: [],
        attributes: [],
        sections: [
          { key: 'overview', titleVi: 'Tổng quan', paragraphs: ['Tổng quan Kình Dương mẫu.'] },
          { key: 'favourable', titleVi: 'Ý nghĩa cát', paragraphs: ['Mặt cát mẫu.'] },
          { key: 'unfavourable', titleVi: 'Ý nghĩa hung', paragraphs: ['Mặt hung mẫu.'] },
          { key: 'conditions', titleVi: 'Điều kiện và tương tác', paragraphs: ['Điều kiện mẫu.'] },
          { key: 'limitations', titleVi: 'Giới hạn', paragraphs: ['Giới hạn mẫu.'] },
        ],
        themes: [{ key: 'sat_khi', labelVi: 'Chủ đề phụ tinh mẫu', polarity: 'unfavourable', conditional: true, disputed: false }],
      },
    });
  show(<KienThuc client={{ load }} />);
  expect(load).not.toHaveBeenCalled();
  expect(screen.getByText('Hiển thị 93/93 sao')).toBeVisible();

  const filterGroup = screen.getByRole('group', { name: 'Nhóm sao' });
  await user.click(within(filterGroup).getByRole('button', { name: 'Chính tinh (14)' }));
  expect(screen.getByText('Hiển thị 14/93 sao')).toBeVisible();
  await user.click(within(filterGroup).getByRole('button', { name: 'Phụ tinh (79)' }));
  expect(screen.getByText('Hiển thị 79/93 sao')).toBeVisible();
  await user.click(within(filterGroup).getByRole('button', { name: 'Tất cả (93)' }));

  const search = screen.getByRole('searchbox', { name: 'Tìm tên sao trong 93 sao' });
  await user.type(search, 'da la');
  expect(screen.getByRole('button', { name: /Đà La/ })).toBeVisible();
  await user.clear(search);
  await user.type(search, 'tu vi');
  const tuViBtn = screen.getByRole('button', { name: /Tử Vi/ });
  await user.click(tuViBtn);
  expect(load).toHaveBeenCalledWith('tu_vi', expect.objectContaining({ signal: expect.any(AbortSignal) }));
  const detail = screen.getByRole('region', { name: /Tử Vi · Chính tinh/ });
  expect(await within(detail).findByText('Đoạn kiến thức chung mẫu cho Tử Vi.')).toBeVisible();
  // progressive mode keeps heading levels h4/h5 under h3
  expect(detail.querySelector('h3')).not.toBeNull();
  expect(detail.querySelector('h4')?.textContent).toBe('Chủ đề theo nguồn');
  await user.click(within(detail).getByRole('button', { name: 'Đóng mục sao đang xem' }));
  await vi.waitFor(() => expect(tuViBtn).toHaveFocus());

  await user.clear(search);
  await user.type(search, 'kinh duong');
  await user.click(screen.getByRole('button', { name: /Kình Dương/ }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/Chưa kết nối được máy chủ/);
  await user.click(screen.getByRole('button', { name: 'Thử lại tải thông tin sao' }));
  expect(await screen.findByText('Tổng quan Kình Dương mẫu.')).toBeVisible();
});

it('shows invalid_response message and falls back focus cleanly when a malformed record is returned or filtered out', async () => {
  const user = userEvent.setup();
  const load = vi.fn(async () => ({
    status: 'available',
    record: { starId: 'wrong_star', displayName: 'Sai sao', scope: 'general', publiclyReleased: true },
  }));
  show(<KienThuc client={{ load }} />);
  await user.click(screen.getByRole('button', { name: /Tử Vi/ }));
  const detail = screen.getByRole('region', { name: /Tử Vi · Chính tinh/ });
  expect(await within(detail).findByRole('status')).toHaveTextContent('Thông tin sao hiện chưa khả dụng.');
  // Filter out selected star so its button unmounts, then close detail card.
  const search = screen.getByRole('searchbox', { name: 'Tìm tên sao trong 93 sao' });
  await user.type(search, 'kinh duong');
  await user.click(screen.getByRole('button', { name: 'Đóng mục sao đang xem' }));
  await vi.waitFor(() => expect(search).toHaveFocus());
});

it('links actual primary resources and distinguishes their relevance from approval', () => {
  show(<TaiLieu />);
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  const stems = screen.getByRole('link', { name: 'Can Chi và giờ theo Địa Chi' });
  expect(stems).toHaveAttribute('href', 'https://www.hko.gov.hk/en/gts/time/stemsandbranches.htm');
  expect(stems).toHaveAttribute('rel', 'noopener noreferrer');
  expect(screen.getByRole('link', { name: 'Cách tính theo Hans Decoz' })).toHaveAttribute('href', 'https://www.worldnumerology.com/do-your-own-reading/');
  expect(screen.getByText(/không mặc định bảng Hong Kong trùng/)).toBeVisible();
  expect(screen.getByRole('region', { name: 'Trạng thái kiểm chứng' })).toHaveTextContent('chưa chứng minh đúng mọi trường phái');
});

it('explains conditional availability of released Tu Vi readings', () => {
  show(<LuanGiai />);
  expect(screen.getByText(/Một số diễn giải đã phát hành/)).toHaveTextContent('hiển thị khi lá số đáp ứng các điều kiện áp dụng cho sao và cung');
  expect(screen.getByText(/Một số diễn giải đã phát hành/)).toHaveTextContent('Khi chưa có diễn giải phù hợp, ứng dụng sẽ thông báo');
  expect(screen.getByRole('link', { name: 'Mở lá số và diễn giải' })).toHaveAttribute('href', '/la-so');
  expect(screen.getByRole('link', { name: 'Mở báo cáo Thần số học' })).toHaveAttribute('href', '/than-so-hoc');
});

it('uses the repository feedback destination without an invented private inbox', () => {
  show(<LienHe />);
  expect(screen.getByRole('link', { name: 'Mở trang góp ý trên GitHub' })).toHaveAttribute('href', 'https://github.com/hptbee/b3_tuvi/issues');
  expect(screen.getByText(/Trang góp ý công khai/)).toHaveTextContent('Không cần gửi họ tên, ngày giờ sinh thật');
  expect(document.body.textContent).not.toContain('contact@tuvivietnam.vn');
});
