import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { ReleasedStarKnowledge } from './StarMeaningPanel';
import StarQuickView from './StarQuickView';

// Synthetic UI fixtures, not approved traditional knowledge or a publication grant.
const star = { key: '1:tu_vi', starId: 'tu_vi', name: 'Tử Vi', list: 'major', category: 'chinh_tinh', element: 'Thổ', brightness: 'M', brightnessLabel: 'Miếu' };
const palace = { id: 1, cungName: 'MỆNH', branchName: 'Tí', isMenh: true };
const record = { starId: 'tu_vi', displayName: 'Tử Vi', publiclyReleased: true, provenance: { sourceAuthentication: 'authenticated' }, scope: 'general', paragraphs: ['Đoạn thử nghiệm giao diện thứ nhất.', 'Đoạn thứ hai giữ nguyên cấu trúc.'] };
const emptyReleased = Object.freeze({ status: 'available', availability: 'none_released', palaces: Object.freeze([]) });

async function showExpanded({ star: s = star, palace: p = palace, formations = [], knowledge = { status: 'withheld' } } = {}) {
  const user = userEvent.setup();
  const client = { load: vi.fn(async () => knowledge) };
  const view = render(<StarQuickView star={s} palace={p} formations={formations} client={client} releasedChartResource={emptyReleased} />);
  await user.click(screen.getByRole('button', { name: /Kiến thức chung về sao/ }));
  return { ...view, client, user };
}

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('shows mapped identity, structural facts and honest withheld content on the live StarQuickView', async () => {
  await showExpanded();
  expect(screen.getByText(/Chính tinh/)).toBeVisible();
  expect(screen.getByText('Thổ')).toBeVisible();
  expect(screen.getByText('Miếu (M) · theo Tân Biên')).toBeVisible();
  expect(await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  expect(screen.getByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).toBeVisible();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it.each([
  ['loading', 'Đang tải ý nghĩa sao…'],
  ['not_found', 'Chưa có thông tin công khai cho sao này.'],
  ['invalid_response', 'Thông tin sao tạm chưa khả dụng.'],
  ['network_failure', 'Chưa kết nối được máy chủ. Bạn có thể thử lại.']
])('distinguishes %s without hiding structural context or leaked content', async (status, text) => {
  await showExpanded({ knowledge: { status, record: { ...record, paragraphs: ['SECRET_UNRELEASED'] } } });
  expect(await screen.findByText(text)).toBeVisible();
  expect(screen.getByText('Thổ')).toBeVisible();
  expect(document.body).not.toHaveTextContent('SECRET_UNRELEASED');
});

it('shows unsupported state without loading general knowledge for an unmapped star', () => {
  const client = { load: vi.fn() };
  render(<StarQuickView star={{ key: 'x', name: 'Sao lạ', list: 'good', element: 'Mộc' }} palace={palace} client={client} releasedChartResource={emptyReleased} />);
  expect(screen.getByText('Sao này chưa có trong thư viện ý nghĩa.')).toBeVisible();
  expect(screen.getByText('Mộc')).toBeVisible();
  expect(client.load).not.toHaveBeenCalled();
});

it('renders released normalized paragraphs as escaped text, separate from contextual interpretation', async () => {
  const html = '<img src=x onerror=alert(1)>';
  const { container } = await showExpanded({ knowledge: { status: 'available', record: { ...record, paragraphs: [...record.paragraphs, html], sourceRef: 'PRIVATE_SOURCE' } } });
  for (const paragraph of [...record.paragraphs, html]) {
    expect(await screen.findByText(paragraph)).toBeVisible();
  }
  expect(container.querySelector('img')).toBeNull();
  expect(container).not.toHaveTextContent('PRIVATE_SOURCE');
  expect(screen.getByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).toBeVisible();
});

it.each([
  null, { ...record, paragraphs: [] }, { ...record, paragraphs: [' '] },
  { ...record, paragraphs: [null] }, { ...record, starId: 'different_star' },
  { ...record, publiclyReleased: false }, { ...record, publiclyReleased: undefined },
  { ...record, scope: 'personalized' }
])('fails closed on an invalid available record %#', async invalid => {
  await showExpanded({ knowledge: { status: 'available', record: invalid } });
  expect(await screen.findByText('Thông tin sao tạm chưa khả dụng.')).toBeVisible();
  expect(document.body).not.toHaveTextContent(record.paragraphs[0]);
});

it('keeps focus on the persistent general heading while retry reloads after failure', async () => {
  const user = userEvent.setup();
  let resolveRetry;
  const load = vi.fn()
    .mockResolvedValueOnce({ status: 'network_failure' })
    .mockImplementationOnce(() => new Promise(resolve => { resolveRetry = resolve; }));
  render(<StarQuickView star={star} palace={palace} client={{ load }} releasedChartResource={emptyReleased} />);
  await user.click(screen.getByRole('button', { name: /Kiến thức chung về sao/ }));
  const retry = await screen.findByRole('button', { name: 'Thử lại' });
  await user.click(retry);
  const general = screen.getByRole('region', { name: /Kiến thức chung về sao/ });
  expect(within(general).queryByRole('button', { name: 'Thử lại' })).not.toBeInTheDocument();
  expect(within(general).getByRole('status')).toHaveTextContent('Đang tải ý nghĩa sao…');
  expect(screen.getByRole('heading', { level: 3, name: /Kiến thức chung về sao/ })).toHaveFocus();
  resolveRetry({ status: 'available', record });
  expect(await screen.findByText(record.paragraphs[0])).toBeVisible();
  expect(load).toHaveBeenCalledTimes(2);
});

it('shows only matching physical-star formation names, without raw metadata or prose', async () => {
  const user = userEvent.setup();
  render(<StarQuickView star={star} palace={palace} client={{ load: vi.fn() }} releasedChartResource={emptyReleased} formations={[
    { id: 'a', name: 'Cách mẫu', sourceRef: 'PRIVATE_SOURCE', description: 'WITHHELD_PROSE', placements: [{ starId: 'tu_vi', palaces: [1] }] },
    { id: 'b', name: 'Sai sao', placements: [{ starId: 'wrong', star: 'Tử Vi', palaces: [1] }] },
    { id: 'c', name: 'Sai cung', placements: [{ starId: 'tu_vi', palaces: [2] }] }
  ]} />);
  await user.click(screen.getByText('Liên hệ trên lá số'));
  expect(screen.getByText('Cách mẫu')).toBeVisible();
  ['Sai sao', 'Sai cung', 'PRIVATE_SOURCE', 'WITHHELD_PROSE'].forEach(text => expect(document.body).not.toHaveTextContent(text));
});

it('omits optional fact rows when properties are absent instead of inventing them', () => {
  render(<StarQuickView star={{ key: 'x', name: 'Sao mẫu', list: 'good' }} palace={palace} client={{ load: vi.fn() }} releasedChartResource={emptyReleased} />);
  expect(screen.queryByRole('definition')).not.toBeInTheDocument();
  expect(screen.getByText(/Sao trên lá số/)).toBeVisible();
});

it('shows mapped same-palace Tứ Hóa carried by a source star and rejects conflicting known IDs', () => {
  render(<StarQuickView star={star} client={{ load: vi.fn() }} releasedChartResource={emptyReleased} palace={{ ...palace, stars: [
    { name: 'Hóa Khoa', tuHoa: { sourceStarId: 'tu_vi', sourceName: 'Tử Vi', samePalace: true } },
    { name: 'Hóa Lộc', tuHoa: { sourceStarId: 'wrong', sourceName: 'Tử Vi', samePalace: true } },
    { name: 'Hóa Quyền', tuHoa: { sourceStarId: 'tu_vi', sourceName: 'Tử Vi', samePalace: false } }
  ] }} />);
  expect(screen.getByText('Mang Hóa Khoa (cùng cung)')).toBeVisible();
  expect(document.body).not.toHaveTextContent('Hóa Lộc');
  expect(document.body).not.toHaveTextContent('Hóa Quyền');
});

it.each([
  ['withheld', false], ['not_found', false], ['unsupported', false], ['invalid_response', false],
  ['error', false], ['server_error', true], ['rate_limited', true], ['network_failure', true]
])('offers meaningful retry for %s: %s', async (status, retryable) => {
  await showExpanded({ knowledge: { status } });
  const general = screen.getByRole('region', { name: /Kiến thức chung về sao/ });
  await within(general).findByText(/Nội dung|Chưa có|Sao này chưa có|Thông tin|Chưa tải|Đang có|Chưa kết nối/);
  expect(Boolean(within(general).queryByRole('button', { name: 'Thử lại' }))).toBe(retryable);
});

it('renders authorized structured facts and disputes without duplicating chart element or showing private metadata', async () => {
  await showExpanded({ knowledge: { status: 'available', record: { ...record, facts: [
    { key: 'element', label: 'Ngũ hành', value: 'Thổ', disputed: false },
    { key: 'dipper', label: 'Nam/Bắc đẩu', value: 'Bắc đẩu', disputed: true, locator: 'PRIVATE_SOURCE' },
    { key: 'transformation', label: 'Hóa khí', value: 'Mẫu kiểm thử', disputed: false }
  ] } } });
  expect(await screen.findByText('Bắc đẩu')).toBeVisible();
  expect(screen.getAllByText('Thổ')).toHaveLength(1);
  expect(screen.getByText('Có cách giải thích khác nhau giữa các nguồn')).toBeVisible();
  expect(document.body).not.toHaveTextContent('PRIVATE_SOURCE');
});

it('does not render malformed or withheld structured knowledge even when descriptive fields are present', () => {
  const { container, rerender } = render(<ReleasedStarKnowledge star={star} knowledge={{ status: 'withheld', record: { ...record, facts: [
    { key: 'dipper', label: 'Nam/Bắc đẩu', value: 'PRIVATE_FACT', disputed: true }
  ] } }} />);
  expect(container).toBeEmptyDOMElement();
  rerender(<ReleasedStarKnowledge star={star} knowledge={{ status: 'available', record: {
    ...record, facts: [{ key: 'source', label: 'PRIVATE_LABEL', value: 'PRIVATE_FACT', disputed: true }]
  } }} />);
  expect(container).toBeEmptyDOMElement();
  expect(document.body.textContent).not.toMatch(/PRIVATE_FACT|PRIVATE_LABEL|Đoạn thử nghiệm giao diện/);
});

it('preserves an element dispute notice when its duplicate value is suppressed', async () => {
  await showExpanded({ knowledge: { status: 'available', record: { ...record, facts: [
    { key: 'element', label: 'Ngũ hành', value: 'Thổ', disputed: true }
  ] } } });
  expect(await screen.findByText('Ngũ hành: Có cách giải thích khác nhau giữa các nguồn')).toBeVisible();
  expect(screen.getAllByText('Thổ')).toHaveLength(1);
});

it.each([{ toString: null }, ['dipper']])('rejects malformed normalized fact keys without coercion: %j', async key => {
  await showExpanded({ knowledge: { status: 'available', record: { ...record, facts: [
    { key, label: 'Nam/Bắc đẩu', value: 'PRIVATE_FACT', disputed: false }
  ] } } });
  expect(await screen.findByText('Thông tin sao tạm chưa khả dụng.')).toBeVisible();
  expect(document.body).not.toHaveTextContent('PRIVATE_FACT');
});

it('preserves differing classical multi-element rows and renders grouped major-star themes without duplicating dispute notes', () => {
  const view = render(<ReleasedStarKnowledge
    star={{ ...star, starId: 'that_sat', name: 'Thất Sát', element: 'Kim' }}
    knowledge={{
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
    }}
  />);
  expect(screen.getByText('Hỏa, Kim')).toBeVisible();
  expect(screen.getByText('Chủ đề cát')).toBeVisible();
  expect(screen.getByText('Chủ đề cần lưu ý')).toBeVisible();
  expect(screen.getByText('Dễ gặp hình khắc (các nguồn ghi khác nhau)')).toBeVisible();
  expect(screen.getByText('Chủ đề trung tính')).toBeVisible();

  view.rerender(<ReleasedStarKnowledge
    star={{ ...star, starId: 'tham_lang', name: 'Tham Lang', element: 'Mộc' }}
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

it('renders progressive theme headings at h4/h5 (no heading-level skip under h3) while preserving h5/h6 in non-progressive mode', () => {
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

  const nonProgressive = render(<ReleasedStarKnowledge star={{ ...star, starId: 'that_sat', name: 'Thất Sát' }} knowledge={withThemes} />);
  expect(nonProgressive.container.querySelector('h5')?.textContent).toBe('Chủ đề theo nguồn');
  expect([...nonProgressive.container.querySelectorAll('h6')].map(n => n.textContent)).toEqual(['Chủ đề cát', 'Chủ đề cần lưu ý']);
  expect(within(nonProgressive.container).getByText('Dễ gặp hình khắc (các nguồn ghi khác nhau)')).toBeVisible();
});
