import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarMeaningPanel, { ReleasedStarKnowledge } from './StarMeaningPanel';

// Synthetic UI fixtures, not approved traditional knowledge or a publication grant.
const star = { key: '1:tu_vi', starId: 'tu_vi', name: 'Tử Vi', list: 'major', category: 'chinh_tinh', element: 'Thổ', brightness: 'M', brightnessLabel: 'Miếu' };
const palace = { id: 1, cungName: 'MỆNH', branchName: 'Tí', isMenh: true };
const record = { starId: 'tu_vi', displayName: 'Tử Vi', publiclyReleased: true, provenance: { sourceAuthentication: 'authenticated' }, scope: 'general', paragraphs: ['Đoạn thử nghiệm giao diện thứ nhất.', 'Đoạn thứ hai giữ nguyên cấu trúc.'] };
const show = (props = {}) => render(<StarMeaningPanel star={star} palace={palace} knowledge={{ status: 'withheld' }} {...props} />);

it('shows mapped identity, structural facts and honest withheld content while focusing the heading', () => {
  show();
  expect(screen.getByRole('heading', { name: 'Ý nghĩa sao Tử Vi' })).toHaveFocus();
  expect(screen.getByText('Chính tinh')).toBeVisible();
  expect(screen.getByText('Thổ')).toBeVisible();
  expect(screen.getByText('Miếu (M) · theo Tân Biên')).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('Ý nghĩa tổng quan của sao này chưa được phát hành.');
  expect(screen.getByText(/Luận giải cá nhân chưa được phát hành/)).toBeVisible();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it.each([
  ['loading', 'Đang tải thông tin sao…'],
  ['not_found', 'Chưa có bản ghi công khai cho sao này.'],
  ['unsupported', 'Thư viện ý nghĩa tổng quan chưa hỗ trợ sao này.'],
  ['invalid_response', 'Thông tin sao hiện chưa khả dụng.'],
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
  expect(within(screen.getByRole('region', { name: 'Luận giải cá nhân' })).getByText(/Luận giải cá nhân chưa được phát hành/)).toBeVisible();
});

it.each([
  null, { ...record, paragraphs: [] }, { ...record, paragraphs: [' '] },
  { ...record, paragraphs: [null] }, { ...record, starId: 'different_star' },
  { ...record, publiclyReleased: false }, { ...record, publiclyReleased: undefined },
  { ...record, scope: 'personalized' }
])('fails closed on an invalid available record %#', invalid => {
  show({ knowledge: { status: 'available', record: invalid } });
  expect(screen.getByRole('status')).toHaveTextContent('Thông tin sao hiện chưa khả dụng.');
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


it.each([
  ['withheld', false], ['not_found', false], ['unsupported', false], ['invalid_response', false],
  ['error', false], ['server_error', true], ['rate_limited', true], ['network_failure', true]
])('offers meaningful retry for %s: %s', (status, retryable) => {
  show({ knowledge: { status }, onRetry: vi.fn() });
  expect(Boolean(screen.queryByRole('button', { name: 'Thử lại thông tin sao' }))).toBe(retryable);
});

it('renders authorized structured facts and disputes without duplicating chart element or showing private metadata', () => {
  show({ knowledge: { status: 'available', record: { ...record, facts: [
    { key: 'element', label: 'Ngũ hành', value: 'Thổ', disputed: false },
    { key: 'dipper', label: 'Nam/Bắc đẩu', value: 'Bắc đẩu', disputed: true, locator: 'PRIVATE_SOURCE' },
    { key: 'transformation', label: 'Hóa khí', value: 'Mẫu kiểm thử', disputed: false }
  ] } } });
  expect(screen.getAllByText('Thổ')).toHaveLength(1);
  expect(screen.getByText('Bắc đẩu')).toBeVisible();
  expect(screen.getByText('Có cách giải thích khác nhau giữa các nguồn')).toBeVisible();
  expect(document.body).not.toHaveTextContent('PRIVATE_SOURCE');
});

it('does not render malformed or withheld structured knowledge even when descriptive fields are present', () => {
  const view = show({ knowledge: { status: 'withheld', record: { ...record, facts: [
    { key: 'dipper', label: 'Nam/Bắc đẩu', value: 'PRIVATE_FACT', disputed: true }
  ] } } });
  expect(document.body).not.toHaveTextContent('PRIVATE_FACT');
  view.rerender(<StarMeaningPanel star={star} palace={palace} knowledge={{ status: 'available', record: {
    ...record, facts: [{ key: 'source', label: 'PRIVATE_LABEL', value: 'PRIVATE_FACT', disputed: true }]
  } }} />);
  expect(screen.getByRole('status')).toHaveTextContent('Thông tin sao hiện chưa khả dụng.');
  expect(document.body.textContent).not.toMatch(/PRIVATE_FACT|PRIVATE_LABEL|Đoạn thử nghiệm giao diện/);
});


it('preserves an element dispute notice when its duplicate value is suppressed', () => {
  show({ knowledge: { status: 'available', record: { ...record, facts: [
    { key: 'element', label: 'Ngũ hành', value: 'Thổ', disputed: true }
  ] } } });
  expect(screen.getAllByText('Thổ')).toHaveLength(1);
  expect(screen.getByText('Ngũ hành: Có cách giải thích khác nhau giữa các nguồn')).toBeVisible();
});


it.each([{ toString: null }, ['dipper']])('rejects malformed normalized fact keys without coercion: %j', key => {
  show({ knowledge: { status: 'available', record: { ...record, facts: [
    { key, label: 'Nam/Bắc đẩu', value: 'PRIVATE_FACT', disputed: false }
  ] } } });
  expect(screen.getByRole('status')).toHaveTextContent('Thông tin sao hiện chưa khả dụng.');
  expect(document.body).not.toHaveTextContent('PRIVATE_FACT');
});

it('preserves differing classical multi-element rows and renders grouped major-star themes without duplicating dispute notes', () => {
  const view = show({
    star: { ...star, starId: 'that_sat', name: 'Thất Sát', element: 'Kim' },
    knowledge: {
      status: 'available',
      record: {
        ...record,
        starId: 'that_sat',
        displayName: 'Thất Sát',
        facts: [{ key: 'element', label: 'Ngũ hành', value: 'Hỏa, Kim', disputed: false }],
        themes: [
          { key: 'quyen_uy', labelVi: 'Uy quyền quyết đoán', polarity: 'favourable', disputed: false },
          { key: 'hinh_khac', labelVi: 'Dễ gặp hình khắc', polarity: 'cautionary', disputed: true },
          { key: 'co_loc', labelVi: 'Trung tính cần xét cung', polarity: 'neutral', disputed: false }
        ]
      }
    }
  });
  expect(screen.getByText('Hỏa, Kim')).toBeVisible();
  expect(screen.getByText('Chủ đề cát')).toBeVisible();
  expect(screen.getByText('Chủ đề cần lưu ý')).toBeVisible();
  expect(screen.getByText('Dễ gặp hình khắc (các nguồn ghi khác nhau)')).toBeVisible();
  expect(screen.getByText('Chủ đề trung tính')).toBeVisible();

  view.rerender(<StarMeaningPanel
    star={{ ...star, starId: 'tham_lang', name: 'Tham Lang', element: 'Mộc' }}
    palace={palace}
    knowledge={{
      status: 'available',
      record: {
        ...record,
        starId: 'tham_lang',
        displayName: 'Tham Lang',
        facts: [{ key: 'element', label: 'Ngũ hành', value: 'Thủy, Mộc', disputed: true }]
      }
    }}
  />);
  expect(screen.getByText('Thủy, Mộc')).toBeVisible();
  expect(screen.getAllByText('Có cách giải thích khác nhau giữa các nguồn')).toHaveLength(1);
});

it('renders progressive theme headings at h4/h5 (no heading-level skip under h3) while preserving h5/h6 in legacy mode', () => {
  const withThemes = {
    status: 'available',
    record: {
      ...record,
      starId: 'that_sat',
      displayName: 'Thất Sát',
      themes: [
        { key: 'quyen_uy', labelVi: 'Uy quyền quyết đoán', polarity: 'favourable', disputed: false },
        { key: 'hinh_khac', labelVi: 'Dễ gặp hình khắc', polarity: 'cautionary', disputed: true }
      ]
    }
  };
  const { container } = render(
    <div>
      <h3>Kiến thức chung về sao</h3>
      <ReleasedStarKnowledge star={{ ...star, starId: 'that_sat', name: 'Thất Sát' }} knowledge={withThemes} progressive showProvenance={false} />
    </div>
  );
  expect(container.querySelector('h4')?.textContent).toBe('Chủ đề theo nguồn');
  expect([...container.querySelectorAll('h5')].map(n => n.textContent)).toEqual(['Chủ đề cát', 'Chủ đề cần lưu ý']);
  expect(container.querySelector('h6')).toBeNull();

  const panel = show({
    star: { ...star, starId: 'that_sat', name: 'Thất Sát' },
    knowledge: withThemes
  });
  expect(panel.container.querySelector('h5')?.textContent).toBe('Chủ đề theo nguồn');
  expect([...panel.container.querySelectorAll('h6')].map(n => n.textContent)).toEqual(['Chủ đề cát', 'Chủ đề cần lưu ý']);
});
