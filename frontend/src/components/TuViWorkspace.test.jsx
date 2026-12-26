import { openAdvancedTools } from '../test/uxControls';
import { openViewOptions } from '../test/uxControls';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach } from 'vitest';
import TuViWorkspace from './TuViWorkspace';

// Synthetic API responses; the workspace must join them without calling /api/meanings.
const boxes = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, {
  cungName: index === 1 ? 'MỆNH' : `CUNG ${index + 1}`, chiName: `Chi ${index + 1}`, fullCanChi: 'X', daiHan: 6, trangSinh: 'Thai', thang: 1,
  majorStars: [], goodStars: index === 1 ? ['Thiên Khôi'] : index === 7 ? ['Thiên Việt'] : [], badStars: []
}]));
const chartData = { lunarInfo: { lunarDay: 1, lunarMonth: 1, lunarYear: 1990, canName: 'Canh', chiName: 'Ngọ' }, tuviInfo: { menh: 2, than: 12, boxes }, normalizedChart: null };
const userInfo = { name: '', day: 15, month: 6, year: 1990, hour: 9, gender: 1 };
const combination = {
  name: 'Thiên Ất Củng Mệnh', type: 'cat_cach', catalogId: 'thien_at_cung_menh', sourceProfile: 'modern-108s', formulaVersion: 's9-v1',
  verification_status: 'provisional', description: 'Formation identity; catalog interpretation is withheld.', formula_text: 'x', summary: 'Interpretation withheld.',
  disclaimer: 'A structural match is not a prediction.', tags: [], formationStatus: 'matched', gradeStatus: 'not_applicable', certainty: 'unverified',
  placements: [{ star: 'Thiên Khôi', starId: 'thien_khoi', palaces: [2] }, { star: 'Thiên Việt', starId: 'thien_viet', palaces: [8] }],
  evidence: { ruleId: 'thien_at_cung_menh', palaceId: 2, stars: [] }
};
const analysis = {
  ok: true, statements: [{ statementId: 'palace:menh', palaceId: '2', functionId: 'menh', availabilityStatus: 'insufficient_evidence', claimIds: [], prose: null,
    relations: { tamHop: [6, 10], xungChieu: 8, giap: [1, 3] }, stars: [] }],
  time: { capabilities: {} }
};
const json = body => ({ ok: true, status: 200, json: async () => body });

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async url => {
    if (url.endsWith('/api/combinations/match')) return json({ count: 1, combinations: [combination] });
    if (url.endsWith('/api/interpretations/analyze')) return json(analysis);
    throw new Error(`unexpected ${url}`);
  }));
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value() { this.setAttribute('open', ''); } },
    close: { configurable: true, value() { this.removeAttribute('open'); } }
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('highlights a formation chosen in the panel on the chart and clears it from either side', async () => {
  const user = userEvent.setup();
  const { container } = render(<TuViWorkspace chartData={chartData} userInfo={userInfo} />);
  await openAdvancedTools(user);
  const toggle = await screen.findByRole('button', { name: 'Xem trên lá số: Thiên Ất Củng Mệnh' });
  await user.click(toggle);
  expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect([...container.querySelectorAll('.palace-box.is-formation')].map(node => node.dataset.position).sort()).toEqual(['2', '8']);
  expect(screen.getByRole('button', { name: 'Thiên Việt' })).toHaveClass('in-formation');
  await user.click(screen.getByRole('button', { name: 'Bỏ đánh dấu' }));
  expect(container.querySelector('.is-formation')).toBeNull();
  expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(fetch.mock.calls.map(([url]) => url).some(url => url.includes('/api/meanings'))).toBe(false);
});

it('feeds analysis relations and matched formations into the palace details', async () => {
  const user = userEvent.setup();
  render(<TuViWorkspace chartData={chartData} userInfo={userInfo} />);
  await openAdvancedTools(user);
  await screen.findByRole('button', { name: 'Xem trên lá số: Thiên Ất Củng Mệnh' });
  await openAdvancedTools(user);
  await screen.findByRole('heading', { name: 'Vị trí sao theo chi năm xem' });
  await user.click(screen.getByRole('button', { name: /^MỆNH/ }));
  const dialog = screen.getByRole('dialog', { name: 'Cung MỆNH' });
  expect(within(dialog).getByText('Xung chiếu').nextSibling).toHaveTextContent('CUNG 8 (Chi 8)');
  await user.click(within(dialog).getByText('Liên hệ và vị trí', { selector: 'summary' }));
  expect(within(dialog).getByText('Thiên Ất Củng Mệnh')).toBeVisible();
  expect(dialog.textContent).not.toMatch(/Formation identity|claim|thien_at_cung_menh/);
});

it('joins selected-star formations, independent filters and anchor navigation through the same chart selection', async () => {
  const user = userEvent.setup();
  const { container } = render(<TuViWorkspace chartData={chartData} userInfo={userInfo} />);
  await openAdvancedTools(user);
  await screen.findByRole('button', { name: 'Xem trên lá số: Thiên Ất Củng Mệnh' });
  await user.click(container.querySelector('[data-position="2"] .minor-star'));
  const dialog = screen.getByRole('dialog');
  expect(dialog).toHaveAccessibleName('Thiên Khôi');
  await user.click(within(dialog).getByText('Liên hệ trên lá số', { selector: 'summary' }));
  await user.click(within(dialog).getByRole('button', { name: 'Đánh dấu cách cục Thiên Ất Củng Mệnh' }));
  await user.click(within(dialog).getByRole('button', { name: 'Đóng thông tin' }));
  const context = screen.getByRole('button', { name: 'Chỉ hiện cách cục liên quan' });
  await user.click(context);
  await user.selectOptions(screen.getByRole('combobox', { name: 'Lọc theo nhóm' }), 'hung_bai_cach');
  expect(screen.getByText(/Không có cách cục phù hợp bộ lọc/)).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc', exact: true }));
  expect(context).toHaveAttribute('aria-pressed', 'true');
  expect(container.querySelectorAll('.palace-box.is-formation')).toHaveLength(2);
  await user.click(screen.getByRole('button', { name: 'Bỏ lọc theo lựa chọn' }));
  expect(context).toHaveAttribute('aria-pressed', 'false');
  const anchor = screen.getByRole('button', { name: /^Đến cung đối chiếu:/ });
  await user.click(anchor);
  expect(screen.getByRole('dialog', { name: 'Cung MỆNH' })).toBeVisible();
  expect(container.querySelector('[data-position="2"]')).toHaveClass('is-selected', 'is-formation');
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(anchor).toHaveFocus();
});

it('joins only an applied server placement to the chart, clears stale draft focus and returns keyboard focus', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url, init) => {
    if (url.endsWith('/api/combinations/match')) return json({ combinations: [combination] });
    const request = JSON.parse(init.body);
    const option = request.minorPeriod;
    return json({ ...analysis, statements: analysis.statements.map(statement => ({ ...statement, palaceId: '5' })), time: { capabilities: { tieu_han_modern: {
      id: 'tieu_han_modern', publicFortune: false, interpretation: null, interpretationStatus: 'blocked',
      profile: option?.profile ?? null, nominalAge: option?.nominalAge ?? null,
      sourceId: 'iztro-modern-software', sourcePin: '2f00e2ab0c80b1632e55bc362f2ae26e121245cb',
      ageInput: 'caller_supplied', ageDerivation: 'not_applied',
      calendarCompatibility: 'branch_sex_age_projection_not_full_iztro_astrolabe',
      ...(option ? { status: 'branch_placed', branch: 'Thìn', branchPlacement: 'supported',
        palaceMapping: 'mapped', palaceId: '5', functionId: 'menh', functionLabel: 'MỆNH' }
        : { status: 'not_applied', reason: 'missing_explicit_profile_and_nominal_age', branch: null,
          branchPlacement: 'not_applied', palaceMapping: 'not_applied', palaceId: null, functionId: null, functionLabel: null })
    } } } });
  }));
  const user = userEvent.setup();
  const { container } = render(<TuViWorkspace chartData={chartData} userInfo={userInfo} />);
  await openAdvancedTools(user);
  await screen.findByRole('heading', { name: 'Vị trí sao theo chi năm xem' });
  await user.selectOptions(screen.getByLabelText('Hồ sơ Tiểu hạn'), 'iztro-pinned-age1-sex-triad');
  await user.type(screen.getByLabelText('Tuổi mụ nhập trực tiếp'), '1');
  expect(container.querySelector('.is-time-focused')).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Áp dụng tuổi mụ', exact: true }));
  const show = await screen.findByRole('button', { name: 'Xem Tiểu hạn trên lá số' });
  await user.click(show);
  expect(container.querySelector('.is-time-focused')).toHaveAttribute('data-position', '5');
  expect(within(container.querySelector('.is-time-focused')).getByRole('button', { name: /^CUNG 5/ })).toHaveFocus();
  expect(container.querySelector('.chart-time-focus')).toHaveTextContent('tuổi mụ 1');
  await user.click(screen.getByRole('button', { name: 'Bỏ đánh dấu thời gian' }));
  expect(container.querySelector('.is-time-focused')).toBeNull();
  expect(document.getElementById('modern-minor-heading')).toHaveFocus();
  await user.click(show);
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc từng cung' }));
  await user.click(screen.getByRole('button', { name: 'Cung tiếp theo' }));
  expect(container.querySelector('.is-time-focused')).toBeNull();
  expect(screen.getByRole('combobox', { name: 'Cung đang xem' })).not.toHaveValue('5');
  await user.click(show);
  await user.selectOptions(screen.getByRole('combobox', { name: 'Chi năm xem', exact: true }), 'Tí');
  expect(container.querySelector('.is-time-focused')).toBeNull();
  await user.click(await screen.findByRole('button', { name: 'Xem Tiểu hạn trên lá số' }));
  await user.type(screen.getByLabelText('Tuổi mụ nhập trực tiếp'), '2');
  expect(container.querySelector('.is-time-focused')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Xem Tiểu hạn trên lá số' })).not.toBeInTheDocument();
});

it('S6: clears stale formation highlight when navigating to a non-formation anchor from the 11-layer hub', async () => {
  const user = userEvent.setup();
  const { container } = render(<TuViWorkspace chartData={chartData} userInfo={userInfo} />);
  await openAdvancedTools(user);
  const toggle = await screen.findByRole('button', { name: 'Xem trên lá số: Thiên Ất Củng Mệnh' });
  await user.click(toggle);
  expect(container.querySelectorAll('.palace-box.is-formation')).toHaveLength(2);

  const hubTabs = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
  await user.click(within(hubTabs).getByRole('tab', { name: /Tam Phương/ }));
  await user.click(screen.getByRole('button', { name: /Mở cung MỆNH trên lá số/ }));
  expect(container.querySelector('.is-formation')).toBeNull();
});

it('P6C-T004: does not call dead V1 /api/contextual-interpretations with birth.name and syncs PalaceDetails with ChartReadings by canonical palace ID', async () => {
  const user = userEvent.setup();
  const namedBoxes = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, {
    cungName: index === 1 ? 'MỆNH' : index === 4 ? 'QUAN LỘC' : `CUNG ${index + 1}`,
    chiName: `Chi ${index + 1}`,
    fullCanChi: 'X',
    daiHan: 6,
    trangSinh: 'Thai',
    thang: 1,
    majorStars: [],
    goodStars: [],
    badStars: [],
  }]));
  const namedChart = { lunarInfo: { lunarDay: 1, lunarMonth: 1, lunarYear: 1990, canName: 'Canh', chiName: 'Ngọ' }, tuviInfo: { menh: 2, than: 12, boxes: namedBoxes }, normalizedChart: null };
  const namedUser = { name: 'SECRET_PII_NAME', day: 15, month: 6, year: 1990, hour: 9, gender: 1 };
  render(<TuViWorkspace chartData={namedChart} userInfo={namedUser} />);

  // Zero calls to dead V1 contextual endpoint and zero birth.name PII anywhere in outgoing requests
  const urls = fetch.mock.calls.map(([url]) => String(url));
  expect(urls.some(url => url.includes('/api/contextual-interpretations'))).toBe(false);
  for (const [, init] of fetch.mock.calls) {
    expect(String(init?.body ?? '')).not.toContain('SECRET_PII_NAME');
  }

  // Selecting Quan Lộc on the chart syncs ChartReadings combobox to canonical 'quan_loc'
  await user.click(screen.getByRole('button', { name: /^QUAN LỘC/ }));
  const dialog = screen.getByRole('dialog', { name: 'Cung QUAN LỘC' });
  expect(within(dialog).getByText(/Cung Vô Chính Diệu/)).toBeVisible();
  await user.click(within(dialog).getByRole('button', { name: 'Đóng thông tin' }));

  const select = screen.getByRole('combobox', { name: 'Cung đang đọc' });
  expect(select).toHaveValue('quan_loc');

  // Changing ChartReadings to 'menh' and clicking open jumps back to MỆNH on the chart
  await user.selectOptions(select, 'menh');
  await user.click(screen.getByRole('button', { name: 'Mở cung Mệnh trên lá số' }));
  expect(screen.getByRole('dialog', { name: 'Cung MỆNH' })).toBeVisible();
});
