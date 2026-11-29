import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { KienThuc, TaiLieu, LuanGiai, LienHe } from './Pages';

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
  expect(screen.getByRole('complementary', { name: 'Dữ liệu riêng tư' })).toHaveTextContent('Đường dẫn chia sẻ lá số Tử Vi chứa thông tin sinh');
});

it('links actual primary resources and distinguishes their relevance from approval', () => {
  show(<TaiLieu />);
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  const stems = screen.getByRole('link', { name: 'Can Chi và giờ theo Địa Chi' });
  expect(stems).toHaveAttribute('href', 'https://www.hko.gov.hk/en/gts/time/stemsandbranches.htm');
  expect(stems).toHaveAttribute('rel', 'noopener noreferrer');
  expect(screen.getByRole('link', { name: 'Cách tính theo Hans Decoz' })).toHaveAttribute('href', 'https://www.worldnumerology.com/do-your-own-reading/');
  expect(screen.getByText(/không mặc định bảng Hong Kong trùng/)).toBeVisible();
  expect(screen.getByRole('complementary', { name: 'Trạng thái kiểm chứng' })).toHaveTextContent('chưa chứng minh đúng mọi trường phái');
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
