import { openViewOptions } from '../test/uxControls';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach } from 'vitest';
import TuViChart from './TuViChart';
import { mapAnalysis } from '../tuvi/chartModel';

const chart = () => ({ menh: 1, boxes: Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, {
  cungName: index === 0 ? 'MỆNH' : index === 1 ? 'TÀI BẠCH' : `Cung ${index + 1}`, majorStars: index === 0 ? ['Tử Vi'] : index === 1 ? ['Thiên Cơ'] : [],
  goodStars: [], badStars: [], fullCanChi: 'Giáp Tý', chiName: index === 0 ? 'Tí' : `Chi ${index + 1}`, daiHan: 22, trangSinh: 'Tràng Sinh', thang: 1
}])) });
// Synthetic normalized model for palace 1 (Tí): server-provided brightness, category, element and Tứ Hóa link.
const normalized = () => ({ ok: true, menhPalaceId: '1', palaces: [{ id: '1', functionLabel: 'MỆNH', isMenh: true, isThan: false, stars: [
  { instanceId: '1:tu_vi', starId: 'tu_vi', canonicalName: 'Tử Vi', displayName: 'Tử Vi (M)', list: 'major', category: 'chinh_tinh', brightness: 'M', element: 'Thổ', sourceRef: 'SECRET-LOCATOR' },
  { instanceId: '1:hoa_khoa', starId: 'hoa_khoa', canonicalName: 'Hóa Khoa', displayName: 'Hóa Khoa', list: 'good', category: 'tu_hoa', association: { type: 'tu_hoa', sourceStarId: 'tu_vi', sourceName: 'Tử Vi', status: 'same_palace' } }
] }] });
const analysis = () => mapAnalysis({
  statements: [{ palaceId: '1', functionId: 'menh', claimIds: [], relations: { tamHop: [5, 9], xungChieu: 7, giap: [12, 2] } }],
  time: { capabilities: { dai_han_modern: { status: 'branch_placed', palaceMapping: 'mapped', palaceId: '1', nominalAge: 24, decadeStartAge: 22, decadeEndAge: 31, branch: 'Tí' } } }
});
// Boxes matching normalized(), as the server returns them together.
const normalizedBoxes = () => {
  const info = chart();
  Object.assign(info.boxes[1], { majorStars: ['Tử Vi (M)'], goodStars: ['Hóa Khoa'] });
  return info;
};
const show = (props = {}) => render(<TuViChart tuviInfo={props.normalizedChart ? normalizedBoxes() : chart()} lunarInfo={null} userInfo={{ hour: 8 }} {...props} />);
const palace = () => screen.getByRole('button', { name: /^MỆNH/ });
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('unexpected network call'); }));
});

afterEach(() => {
  cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks();
});

const openRelations = async (user, scope = screen.getByRole('dialog')) => {
  const summary = within(scope).getByText('Liên hệ và vị trí', { selector: 'summary' });
  expect(summary.parentElement).not.toHaveAttribute('open');
  await user.click(summary);
};

it('opens structural palace details without calling the withheld meanings API', async () => {
  const user = userEvent.setup(); show();
  const origin = palace();
  await user.click(origin);
  const dialog = screen.getByRole('dialog', { name: 'Cung MỆNH' });
  expect(within(dialog).getByRole('heading', { name: 'Sao trong cung' })).toBeVisible();
  expect(within(dialog).getByText('Tử Vi')).toBeVisible();
  expect(within(dialog).getByRole('heading', { name: 'Luận giải cung' })).toBeVisible();
  expect(within(dialog).getByText(/Luận giải tổng hợp cho cung này chưa được phát hành/)).toBeVisible();
  expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument();
  expect(within(dialog).queryByRole('button', { name: 'Thử lại' })).not.toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(origin).toHaveFocus();
});

it('shows immediate star facts without exposing source locators and keeps the chart interactive', async () => {
  const user = userEvent.setup(); show({ normalizedChart: normalized() });
  const origin = screen.getByRole('button', { name: 'Tử Vi (M)' });
  await user.click(origin);
  const inspector = screen.getByRole('dialog', { name: 'Tử Vi' });
  expect(inspector).not.toHaveAttribute('aria-modal');
  expect(within(inspector).getByText('Miếu (M) · theo Tân Biên')).toBeVisible();
  expect(within(inspector).getByText('Thổ', { exact: true })).toBeVisible();
  expect(within(inspector).getByText('Mang Hóa Khoa (cùng cung)')).toBeVisible();
  expect(within(inspector).getByText(/Chính tinh/)).toHaveTextContent('Cung MỆNH');
  expect(origin).toHaveAttribute('aria-pressed', 'true');
  expect(document.body.textContent).not.toContain('SECRET-LOCATOR');
  expect(origin.querySelector('.tu-hoa-badge')).toHaveTextContent('Khoa');
  await user.click(screen.getByRole('button', { name: 'Hóa Khoa', exact: true }));
  expect(screen.getAllByRole('dialog')).toHaveLength(1);
  expect(screen.getByRole('dialog', { name: 'Hóa Khoa' })).toHaveTextContent('Gắn với Tử Vi (cùng cung)');
});

it('lists relations, time positions and related formations from API data', async () => {
  const formations = [{ id: 'f1', name: 'Cách cục thử', palaceIds: [1, 5], placements: [] }, { id: 'f2', name: 'Không liên quan', palaceIds: [3], placements: [] }];
  const user = userEvent.setup(); show({ analysis: analysis(), analysisStatus: 'ready', formations });
  expect(screen.getByRole('region', { name: 'Cung MỆNH' })).toHaveTextContent('ĐH');
  await user.click(palace());
  const dialog = screen.getByRole('dialog');
  await openRelations(user, dialog);
  expect(within(dialog).getByText('Tam hợp').nextSibling).toHaveTextContent('Cung 5 (Chi 5), Cung 9 (Chi 9)');
  expect(within(dialog).getByText('Xung chiếu').nextSibling).toHaveTextContent('Cung 7 (Chi 7)');
  expect(within(dialog).getByText('Giáp').nextSibling).toHaveTextContent('Cung 12 (Chi 12), TÀI BẠCH (Chi 2)');
  expect(within(dialog).getByText('Đại hạn: tuổi mụ 24, khoảng tuổi mụ 22–31, chi Tí — hồ sơ phần mềm iztro.')).toBeVisible();
  expect(within(dialog).getByText('Cách cục thử')).toBeVisible();
  expect(within(dialog).queryByText('Không liên quan')).not.toBeInTheDocument();
});

it.each([['loading', 'Đang tải quan hệ cung…'], ['withheld', 'Phần quan hệ cung hiện chưa được cung cấp công khai.'], ['error', /^Quan hệ cung: Chưa tải được thông tin\. Vui lòng thử lại\./], ['ready', 'Quan hệ cung: chưa có dữ liệu.']])(
  'explains missing relations when analysis is %s', async (analysisStatus, message) => {
    const user = userEvent.setup(); show({ analysisStatus });
    await user.click(palace());
    await openRelations(user);
    expect(within(screen.getByRole('dialog')).getByText(message)).toBeVisible();
  });

it('keeps the selection after closing, highlights relations and can clear it', async () => {
  const user = userEvent.setup();
  const { container } = show({ analysis: analysis(), analysisStatus: 'ready' });
  await user.click(palace());
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(container.querySelector('[data-position="1"]')).toHaveClass('is-selected');
  expect(container.querySelector('[data-position="5"]')).toHaveClass('rel-tam-hop');
  expect(container.querySelector('[data-position="7"]')).toHaveClass('rel-xung-chieu');
  expect(container.querySelector('[data-position="2"]')).toHaveClass('rel-giap');
  expect(screen.getByRole('status')).toHaveTextContent('Đang chọn cung MỆNH — tam hợp, xung chiếu và giáp được đánh dấu');
  await user.click(screen.getByRole('button', { name: 'Bỏ chọn cung' }));
  expect(container.querySelector('.is-selected, [class*="rel-"]')).toBeNull();
});

it('highlights a formation on the chart and lets the user clear it', async () => {
  const onClearFormation = vi.fn();
  const formation = { id: 'f1', name: 'Cách cục thử', palaceIds: [1, 2], placements: [{ starId: 'tu_vi', palaces: [1] }] };
  const user = userEvent.setup();
  const { container } = show({ normalizedChart: normalized(), formation, onClearFormation });
  expect(container.querySelector('[data-position="1"]')).toHaveClass('is-formation');
  expect(container.querySelector('[data-position="2"]')).toHaveClass('is-formation');
  expect(container.querySelector('[data-position="3"]')).not.toHaveClass('is-formation');
  expect(screen.getByRole('button', { name: 'Tử Vi (M)' })).toHaveClass('in-formation');
  expect(screen.getByRole('status')).toHaveTextContent('Đang đánh dấu cách cục Cách cục thử');
  await user.click(screen.getByRole('button', { name: 'Bỏ đánh dấu' }));
  expect(onClearFormation).toHaveBeenCalledTimes(1);
});

it('closes on Escape from the chart and resets when the committed chart changes', async () => {
  const user = userEvent.setup();
  const view = show();
  const origin = palace();
  await user.click(origin);
  origin.focus();
  fireEvent.keyDown(origin, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(origin).toHaveFocus();
  await user.click(palace());
  view.rerender(<TuViChart tuviInfo={chart()} lunarInfo={null} userInfo={{ hour: 10 }} />);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(view.container.querySelector('.is-selected')).toBeNull();
});

it('preserves traditional palace geometry and offers a single reusable focused view', async () => {
  const user = userEvent.setup();
  const { container } = show();
  expect([...container.querySelectorAll('[data-position]')].map(node => Number(node.dataset.position)))
    .toEqual([6, 7, 8, 9, 5, 10, 4, 11, 3, 2, 1, 12]);
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc từng cung' }));
  expect(container.querySelector('.chart-focused .is-focused')).toHaveAttribute('data-position', '1');
  await user.click(screen.getByRole('button', { name: 'Cung tiếp theo' }));
  expect(screen.getByRole('combobox', { name: 'Cung đang xem' })).toHaveValue('12');
  await user.click(screen.getByRole('button', { name: 'Cung tiếp theo' }));
  expect(screen.getByRole('combobox', { name: 'Cung đang xem' })).toHaveValue('6');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Cung đang xem' }), '2');
  expect(container.querySelector('.chart-focused .is-focused')).toHaveAttribute('data-position', '2');
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Toàn bộ 12 cung' }));
  expect(container.querySelectorAll('.palace-box')).toHaveLength(12);
  expect(container.querySelector('.chart-focused')).toBeNull();
});

it('defaults small screens to focused reading and preserves background scrolling while inspecting', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const user = userEvent.setup();
  const { container } = show();
  expect(container.querySelector('.chart-mode-focused')).toBeInTheDocument();
  document.body.style.overflow = 'auto';
  await user.click(screen.getByRole('button', { name: 'Tử Vi' }));
  expect(document.body.style.overflow).toBe('auto');
  expect(container.querySelector('[data-position="1"]')).toHaveClass('is-selected');
  expect(screen.getByRole('dialog', { name: 'Tử Vi' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(document.body.style.overflow).toBe('auto');
  document.body.style.overflow = '';
});

it('starts with the natal Mệnh even when it is also labeled Thân', async () => {
  const info = chart();
  info.menh = 7;
  info.boxes[7].cungName = 'MỆNH / THÂN';
  const user = userEvent.setup();
  const { container } = render(<TuViChart tuviInfo={info} lunarInfo={null} userInfo={{ hour: 8 }} />);
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc từng cung' }));
  expect(container.querySelector('.chart-focused .is-focused')).toHaveAttribute('data-position', '7');
});

it('falls back to an existing palace in focused view when the Mệnh box is missing', async () => {
  const info = chart();
  delete info.boxes[1];
  const user = userEvent.setup();
  const { container } = render(<TuViChart tuviInfo={info} lunarInfo={null} userInfo={{ hour: 8 }} />);
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc từng cung' }));
  expect(container.querySelector('.chart-focused .is-focused')).toHaveAttribute('data-position', '6');
});

it('labels relation roles in text and returns focus after clearing the selection', async () => {
  const user = userEvent.setup();
  const { container } = show({ analysis: analysis(), analysisStatus: 'ready' });
  await user.click(palace());
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(container.querySelector('[data-position="7"] .relation-label')).toHaveTextContent('Xung chiếu');
  expect(container.querySelector('[data-position="5"] .relation-label')).toHaveTextContent('Tam hợp');
  expect(container.querySelector('[data-position="12"] .relation-label')).toHaveTextContent('Giáp');
  await user.click(screen.getByRole('button', { name: 'Bỏ chọn cung' }));
  expect(palace()).toHaveFocus();
});

it('offers a traditional 12-palace overview in single-palace reading that moves the focused palace', async () => {
  const user = userEvent.setup();
  const { container } = show({ analysis: analysis(), analysisStatus: 'ready' });
  expect(screen.queryByRole('group', { name: 'Sơ đồ 12 cung' })).not.toBeInTheDocument();
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc từng cung' }));
  await user.click(screen.getByText('Cách xem lá số', { selector: 'summary' }));
  const overview = screen.getByRole('group', { name: 'Sơ đồ 12 cung' });
  expect(overview).toBeVisible();
  const cells = within(overview).getAllByRole('button');
  expect(cells).toHaveLength(12);
  const boardOrder = [...container.querySelectorAll('.grid-container > .palace-box')].map(node => node.dataset.position);
  const overviewOrder = cells.map(node => node.className.match(/overview-pos-(\d+)/)?.[1]);
  expect(boardOrder).toEqual(['6', '7', '8', '9', '5', '10', '4', '11', '3', '2', '1', '12']);
  expect(overviewOrder).toEqual(boardOrder);
  // Traditional order: Tị (6) first, Hợi (12) last; centre label stays decorative.
  expect(cells[0]).toHaveAccessibleName(/^Cung 6, Chi 6/);
  expect(cells.at(-1)).toHaveAccessibleName(/^Cung 12, Chi 12/);
  expect(within(overview).getByRole('button', { name: /^MỆNH, Tí/ })).toHaveAttribute('aria-current', 'true');
  expect(within(overview).getByRole('button', { name: /^MỆNH, Tí/ })).toHaveTextContent('ĐH');
  await user.click(within(overview).getByRole('button', { name: /^TÀI BẠCH, Chi 2/ }));
  expect(container.querySelector('.chart-focused .is-focused')).toHaveAttribute('data-position', '2');
  expect(screen.getByRole('combobox', { name: 'Cung đang xem' })).toHaveValue('2');
  // Relation roles are named in the overview once a palace is selected.
  await user.click(container.querySelector('[data-position="1"] .cung-name-group'));
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(within(overview).getByRole('button', { name: /^Cung 7, Chi 7, Xung chiếu/ })).toBeInTheDocument();
  expect(container.querySelector('.chart-focused .center-wrapper')).not.toBeNull();
});

it('marks the selected palace with text, not only colour', async () => {
  const user = userEvent.setup();
  const { container } = show();
  await user.click(palace());
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(container.querySelector('[data-position="1"] .selected-label')).toHaveTextContent('Đang chọn');
});

it('navigates an API relation inside the dialog and restores the current visible palace on close', async () => {
  const user = userEvent.setup();
  const { container } = show({ analysis: analysis(), analysisStatus: 'ready' });
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc từng cung' }));
  await user.click(container.querySelector('[data-position="1"] .cung-name-group'));
  await openRelations(user);
  const relation = screen.getByRole('button', { name: 'Đi đến cung Cung 7 — Xung chiếu' });
  await user.click(relation);
  const dialog = screen.getByRole('dialog', { name: 'Cung Cung 7' });
  expect(within(dialog).getByRole('heading', { level: 2 })).toHaveFocus();
  expect(container.querySelector('.is-focused')).toHaveAttribute('data-position', '7');
  await user.click(within(dialog).getByRole('button', { name: 'Đóng thông tin' }));
  expect(container.querySelector('[data-position="7"] .cung-name-group')).toHaveFocus();
  expect(container.querySelector('[data-position="7"]')).toHaveClass('is-selected');
  await user.click(screen.getByRole('button', { name: 'Bỏ chọn cung' }));
  expect(container.querySelector('.is-selected')).toBeNull();
});

it('keeps selected palace and formation when a time overlay moves the reading position', async () => {
  const user = userEvent.setup();
  const info = chart();
  const formation = { id: 'synthetic', name: 'Cách thử', palaceIds: [1, 7], placements: [] };
  const props = { tuviInfo: info, lunarInfo: null, userInfo: { hour: 8 }, formation };
  const view = render(<TuViChart {...props} />);
  await user.click(palace());
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  view.rerender(<TuViChart {...props} timeFocus={{ id: 'dai_han_modern', palaceId: 7, label: 'Đại hạn', detail: 'tuổi mụ 24' }} />);
  expect(view.container.querySelector('[data-position="1"]')).toHaveClass('is-selected', 'is-formation');
  expect(view.container.querySelector('[data-position="7"]')).toHaveClass('is-time-focused', 'is-formation');
});

it('switches stars without clearing an independent time placement', async () => {
  const user = userEvent.setup();
  const onClearTimeFocus = vi.fn();
  const props = { tuviInfo: chart(), lunarInfo: null, onClearTimeFocus };
  const view = render(<TuViChart {...props} />);
  await user.click(screen.getByRole('button', { name: 'Tử Vi', exact: true }));
  view.rerender(<TuViChart {...props} timeFocus={{ id: 'dai_han_modern', palaceId: 7, label: 'Đại hạn', detail: 'tuổi mụ 24' }} />);
  onClearTimeFocus.mockClear();
  await user.click(screen.getByRole('button', { name: 'Thiên Cơ', exact: true }));
  expect(screen.getByRole('dialog', { name: 'Thiên Cơ' })).toBeVisible();
  expect(view.container.querySelector('[data-position="2"]')).toHaveClass('is-selected', 'is-focused');
  expect(view.container.querySelector('[data-position="7"]')).toHaveClass('is-time-focused');
  expect(onClearTimeFocus).not.toHaveBeenCalled();
});

it('never highlights a same-name star with a conflicting known formation identity', () => {
  const formation = { id: 'synthetic', name: 'Cách thử', palaceIds: [1],
    placements: [{ starId: 'wrong_id', star: 'Tử Vi', palaces: [1] }] };
  const { container } = show({ normalizedChart: normalized(), formation });
  expect(container.querySelector('[data-position="1"]')).toHaveClass('is-formation');
  expect(screen.getByRole('button', { name: 'Tử Vi (M)' })).not.toHaveClass('in-formation');
});

it('uses one selection and one inspector for direct stars, search results and palace overview', async () => {
  const user = userEvent.setup();
  const onSelectionChange = vi.fn();
  show({ onSelectionChange });
  await user.click(screen.getByRole('button', { name: 'Tử Vi', exact: true }));
  expect(screen.getByRole('dialog', { name: 'Tử Vi' })).toBeVisible();
  await user.click(palace());
  expect(screen.getByRole('dialog', { name: 'Cung MỆNH' })).toBeVisible();
  expect(onSelectionChange).toHaveBeenLastCalledWith({ palaceId: 1, star: null });
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Tử Vi', exact: true }));
  expect(screen.getByRole('dialog', { name: 'Tử Vi' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Thiên Cơ', exact: true }));
  expect(screen.getByRole('dialog', { name: 'Thiên Cơ' })).toBeVisible();
  expect(screen.getAllByRole('dialog')).toHaveLength(1);
  await user.click(screen.getByText('Tìm sao', { selector: 'summary' }));
  await user.type(screen.getByRole('searchbox', { name: 'Tìm tên sao' }), 'tu vi');
  await user.click(screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung MỆNH' }));
  expect(screen.getByRole('dialog', { name: 'Tử Vi' })).toBeVisible();
  expect(screen.getAllByRole('dialog')).toHaveLength(1);
  expect(onSelectionChange.mock.calls.map(([selection]) => selection.palaceId)).toEqual([1, 1, 1, 2, 1]);
});

it('keeps star, formation and independent time context when entering and leaving continuous reading', async () => {
  const user = userEvent.setup();
  const props = { tuviInfo: chart(), formation: { id: 'fixture', name: 'Cách thử', palaceIds: [1] } };
  const view = render(<TuViChart {...props} />);
  await user.click(screen.getByRole('button', { name: 'Tử Vi', exact: true }));
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  view.rerender(<TuViChart {...props} timeFocus={{ id: 'dai_han_modern', palaceId: 7, label: 'Đại hạn', detail: 'tuổi mụ 24' }} />);
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục' }));
  const reading = screen.getByRole('region', { name: 'Đọc cấu trúc lá số' });
  expect(within(reading).getByRole('heading', { level: 2 })).toHaveFocus();
  expect(reading.querySelector('[aria-current="true"]')).not.toBeNull();
  expect(view.container.querySelector('[data-position="1"]')).toHaveClass('is-selected', 'is-formation');
  expect(view.container.querySelector('[data-position="7"]')).toHaveClass('is-time-focused');
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Toàn bộ 12 cung' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(view.container.querySelector('[data-position="1"] .is-selected')).not.toBeNull();
});

it('navigates continuous reading with one detail instance and distinguishes unavailable optional data', async () => {
  const user = userEvent.setup();
  const view = show({ analysisStatus: 'error', formationsStatus: 'error' });
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục' }));
  await user.click(screen.getByRole('button', { name: 'Cung tiếp theo', exact: true }));
  const reading = screen.getByRole('region', { name: 'Đọc cấu trúc lá số' });
  expect(within(reading).getByRole('heading', { level: 2, name: 'Cung Cung 12' })).toHaveFocus();
  await openRelations(user, reading);
  expect(within(reading).getByText(/Thông tin cách cục tạm chưa có sẵn/)).toBeVisible();
  expect(within(reading).getByText('Vị trí thời gian tạm chưa có sẵn.')).toBeVisible();
  await user.selectOptions(screen.getByRole('combobox', { name: 'Cung đang xem' }), '2');
  expect(within(reading).getByRole('heading', { level: 2, name: 'Cung TÀI BẠCH' })).toHaveFocus();
  expect(view.container.querySelectorAll('#palace-detail-stars')).toHaveLength(1);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('explains empty and partial chart responses without inventing missing palaces', async () => {
  const view = render(<TuViChart tuviInfo={{ boxes: {} }} />);
  expect(screen.getByRole('status')).toHaveTextContent('Chưa có dữ liệu cung');
  view.rerender(<TuViChart tuviInfo={{ menh: 1, boxes: { 1: chart().boxes[1] } }} />);
  expect(screen.getByText(/Dữ liệu lá số chưa đủ 12 cung/)).toBeVisible();
  const user = userEvent.setup();
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục' }));
  expect(screen.getByRole('region', { name: 'Đọc cấu trúc lá số' })).toBeVisible();
  expect(screen.getByRole('combobox', { name: 'Cung đang xem' }).options).toHaveLength(1);
});

// SYNTHETIC chart/API contract: exercise the actual inspector propagation boundary.
it.each(['COMPUTED','BOUNDARY_UNCERTAIN'])('propagates natal %s certainty to the selected supporting resource',async certainty=>{
 const info=chart();info.boxes[1].majorStars=[];info.boxes[1].goodStars=['Tướng Quân'];
 const model={ok:true,menhPalaceId:'1',palaces:[{id:'1',functionLabel:'MỆNH',isMenh:true,stars:[
  {instanceId:'1:tuong_quan',starId:'tuong_quan',canonicalName:'Tướng Quân',displayName:'Tướng Quân',list:'good',category:'phu_tinh'}
 ]}]};
 const fetcher=vi.fn(async()=>new Response(JSON.stringify({schema:'b3.v3-public-interpretations/2',availability:'no_applicable',selection:{starId:'tuong_quan',palaceId:'menh'},interpretations:[],undetermined:false}),{status:200}));
 vi.stubGlobal('fetch',fetcher);
 render(<TuViChart tuviInfo={info} normalizedChart={model} userInfo={{year:1985,month:3,day:10,hour:16,gender:-1}}
  calendar={{certainty}} releasedChartResource={{status:'available',availability:'released',palaces:[]}}/>);
 const user=userEvent.setup();await user.click(screen.getByRole('button',{name:'Tướng Quân',exact:true}));
 if(certainty==='BOUNDARY_UNCERTAIN'){
  expect(await screen.findByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
  expect(fetcher).not.toHaveBeenCalled();
 }else{
  expect(await screen.findByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).toBeVisible();
  expect(fetcher).toHaveBeenCalledTimes(1);
 }
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
});

it('marks the chart toolbar with role="region" and forwards calendarConvention to ChartPrintSummary', () => {
  render(<TuViChart tuviInfo={chart()} calendar={{ convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED' }} />);
  expect(screen.getByRole('region', { name: 'Cách xem lá số' })).toHaveClass('chart-toolbar');
  expect(screen.getByText('Quy ước lịch: b3-vietnamese-utc7/v1')).toBeInTheDocument();
});

it('forwards lunarInfo.yearCertainty UNCERTAIN to StarQuickView without firing supporting POST or showing stale prose', async () => {
  const info = chart();
  info.boxes[1].majorStars = [];
  info.boxes[1].goodStars = ['Tướng Quân'];
  const model = {
    ok: true,
    menhPalaceId: '1',
    palaces: [{
      id: '1',
      functionLabel: 'MỆNH',
      isMenh: true,
      stars: [{ instanceId: '1:tuong_quan', starId: 'tuong_quan', canonicalName: 'Tướng Quân', displayName: 'Tướng Quân', list: 'good', category: 'phu_tinh' }],
    }],
  };
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  render(
    <TuViChart
      tuviInfo={info}
      normalizedChart={model}
      lunarInfo={{ yearCertainty: 'UNCERTAIN' }}
      userInfo={{ year: 1985, month: 3, day: 10, hour: 16, gender: -1 }}
      calendar={{ certainty: 'COMPUTED' }}
      releasedChartResource={{ status: 'available', availability: 'released', palaces: [] }}
    />,
  );
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Tướng Quân', exact: true }));
  expect(await screen.findByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
  expect(fetcher).not.toHaveBeenCalled();
});

it('honors navigation.starKey to open the requested star inspector directly and report it in onSelectionChange', () => {
  const info = chart();
  info.boxes[1].majorStars = ['Tử Vi', 'Thiên Phủ'];
  info.boxes[1].goodStars = [];
  info.boxes[1].badStars = [];
  const model = {
    ok: true,
    menhPalaceId: '1',
    palaces: [{
      id: '1',
      functionLabel: 'MỆNH',
      isMenh: true,
      stars: [
        { instanceId: '1:tu_vi', starId: 'tu_vi', canonicalName: 'Tử Vi', displayName: 'Tử Vi', list: 'major', category: 'chinh_tinh' },
        { instanceId: '1:thien_phu', starId: 'thien_phu', canonicalName: 'Thiên Phủ', displayName: 'Thiên Phủ', list: 'major', category: 'chinh_tinh' },
      ],
    }],
  };
  const onSelectionChange = vi.fn();
  render(
    <TuViChart
      tuviInfo={info}
      normalizedChart={model}
      calendar={{ certainty: 'COMPUTED' }}
      releasedChartResource={{ status: 'available', availability: 'no_applicable', palaces: [] }}
      onSelectionChange={onSelectionChange}
      navigation={{ palaceId: 1, starKey: '1:thien_phu', sequence: 1 }}
    />,
  );
  expect(screen.getByRole('dialog', { name: 'Thiên Phủ' })).toBeVisible();
  expect(onSelectionChange).toHaveBeenCalledWith(expect.objectContaining({
    palaceId: 1,
    star: expect.objectContaining({ key: '1:thien_phu', starId: 'thien_phu' }),
  }));
});

it('P6C-T005: forwards onReadPalace through both inspector and continuous reading-mode PalaceDetails', async () => {
  const user = userEvent.setup();
  const onReadPalace = vi.fn();
  show({ onReadPalace });

  // Inspector mode
  await user.click(screen.getByRole('button', { name: /^TÀI BẠCH/ }));
  const dialog = screen.getByRole('dialog', { name: 'Cung TÀI BẠCH' });
  await user.click(within(dialog).getByRole('button', { name: 'Xem diễn giải cung TÀI BẠCH' }));
  expect(onReadPalace).toHaveBeenLastCalledWith('tai_bach');
  await user.click(within(dialog).getByRole('button', { name: 'Đóng thông tin' }));

  // Continuous reading mode
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục', exact: true }));
  const readingPanel = screen.getByRole('region', { name: 'Đọc cấu trúc lá số' });
  await user.click(within(readingPanel).getByRole('button', { name: 'Xem diễn giải cung TÀI BẠCH' }));
  expect(onReadPalace).toHaveBeenCalledTimes(2);
  expect(onReadPalace).toHaveBeenLastCalledWith('tai_bach');
});

it('P6D-T003: renders a single non-live chart-dai-han-legend for Mốc Mệnh (DV-4) outside palace boxes and aligns chart-legend copy', () => {
  const { container } = show();
  const legends = container.querySelectorAll('.chart-dai-han-legend');
  expect(legends).toHaveLength(1);
  expect(legends[0]).toHaveTextContent('Mốc Mệnh (DV-4');
  expect(legends[0]).not.toHaveAttribute('role');
  expect(legends[0]).not.toHaveAttribute('aria-live');
  for (const box of container.querySelectorAll('.palace-box')) {
    expect(box.querySelector('.chart-dai-han-legend')).toBeNull();
    expect(box.textContent).not.toContain('Mốc Mệnh (DV-4');
  }
  const detailsLegend = container.querySelector('.chart-legend');
  expect(detailsLegend?.textContent).toContain('DV-4');
  expect(detailsLegend?.textContent).toContain('DV-1');
  expect(detailsLegend?.textContent).not.toContain('(E-4b)');
});
