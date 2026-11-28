import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NumerologyPage from './NumerologyPage';
import NumerologyAdvanced from './NumerologyAdvanced';
import CalculationTrace from './CalculationTrace';
import { calculateRequest, NumerologyRequestError } from './api';

function samplePinnacles(asOf = '2026-10-13') {
  const metric = (value, keepMasters = true) => ({ status: 'available', value, rootValue: value, isMaster: false, keepMasters,
    meaning: null, meaningStatus: 'withheld', parts: [{ label: 'reducedMonth', values: [value], total: value }], steps: [] });
  const period = (id, pinnacle, challengeValue, start, end, active, operands = null) => ({
    id, pinnacle: metric(pinnacle), startAgeInclusive: start, endAgeInclusive: end, active,
    challenge: { status: 'available', value: challengeValue, operands: operands || (challengeValue === 0 ? [6, 6] : [challengeValue, 0]), meaning: null, meaningStatus: 'withheld' },
    startDate: '1990-06-15', endDate: end === null ? null : '2032-06-14'
  });
  return { version: '1.0.0', policy: 'component-reduce-root-age-v1', anniversaryPolicy: 'feb29-mar1-nonleap-v1', asOf, completedAge: 36, lifePathRoot: 4, firstCycleEndAge: 32,
    components: { month: metric(6, false), day: metric(6, false), year: metric(1, false) },
    periods: [period('p1', 3, 0, 0, 32, false), period('p2', 7, 5, 33, 41, true), period('p3', 1, 5, 42, 50, false, [0, 5]), period('p4', 7, 5, 51, null, false)] };
}
function cycleValue(number) {
  return { status: 'available', value: number, rootValue: number, isMaster: false, keepMasters: false,
    meaning: null, meaningStatus: 'withheld', parts: [{ label: 'day', values: [1, 5], total: 6 }], steps: [] };
}
function result(value = 4, normalized = null) {
  const available = number => ({ status: 'available', value: number, rootValue: number, isMaster: false, keepMasters: true,
    meaning: null, meaningStatus: 'withheld', parts: [{ label: 'day', values: [1, 5], total: 6 }], steps: [] });
  const counts = { 1: 2, 2: 0, 3: 0, 4: 0, 5: 1, 6: 1, 7: 0, 8: 0, 9: 2 };
  const nameCounts = { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  const nameChart = normalized ? { status: 'available', version: '1.0.0', policy: 'pythagorean-letter-count-v1', normalized, counts: nameCounts, letters: [{ letter: 'A', value: 1 }], layout: [[3, 6, 9], [2, 5, 8], [1, 4, 7]] }
    : { status: 'unavailable', reason: 'missing_name', version: '1.0.0', policy: 'pythagorean-letter-count-v1', counts: null };
  const combinedChart = normalized ? { status: 'available', version: '1.0.0', policy: 'birth-name-presence-v1', digits: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit => ({ digit, birth: counts[digit], name: nameCounts[digit], presence: counts[digit] > 0 && nameCounts[digit] > 0 ? 'both' : counts[digit] > 0 ? 'birth' : nameCounts[digit] > 0 ? 'name' : 'neither' })) }
    : { status: 'unavailable', reason: 'missing_name', version: '1.0.0', policy: 'birth-name-presence-v1' };
  return { ok: true, schemaVersion: '1.2.0', contentVersion: null, referenceDate: '2026-10-13', profile: { id: 'pythagorean-vn-v1', version: '1.2.0' },
    birthGrid: { layoutVersion: '3-6-9-v1', layout: [[3,6,9],[2,5,8],[1,4,7]], counts, ignoredZeroCount: 2,
      lines: ['1-2-3','4-5-6','7-8-9','1-4-7','2-5-8','3-6-9','1-5-9','3-5-7'].map(id => ({ id, digits: id.split('-').map(Number), state: id === '1-5-9' ? 'present' : 'partial' })) },
    nameChart, combinedChart,
    cycles: { policy: 'calendar-year-v1', bandPolicy: 'personal-year-cycle-containing-target-v1', targetDate: '2026-10-13', year: 2026, month: 10, day: 13,
      personalYear: cycleValue(4), personalMonth: cycleValue(5), personalDay: cycleValue(9),
      yearBand: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((personal, index) => ({ year: 2023 + index, personalYear: cycleValue(personal), selected: personal === 4, viewDate: `${2023 + index}-10-01` })),
      months: Array.from({ length: 12 }, (_, index) => ({ month: index + 1, personalMonth: cycleValue(index === 9 ? 5 : 1), selected: index === 9, viewDate: `2026-${String(index + 1).padStart(2, '0')}-01` })) },
    pinnacles: samplePinnacles(),
    nameAnalysis: normalized ? { normalized, letters: [{ letter: 'A', value: 1 }] } : null,
    indicators: (() => {
      const held = { meaning: null, meaningStatus: 'withheld' };
      const missing = { status: 'unavailable', reason: 'missing_name', value: null, ...held };
      const link = (id, left, right, ready) => ready ? { id, status: 'available', operands: [left, right], value: Math.abs(left - right), ...held } : { id, ...missing };
      return {
        version: '1.0.0', policy: 'decoz-frequency-initials-bridge-v1',
        hiddenPassion: normalized ? { status: 'available', values: [1], count: 1, counts: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 }, ...held } : missing,
        karmicLessons: normalized ? { status: 'available', values: [2], ...held } : missing,
        balance: normalized ? { status: 'available', value: 1, keepMasters: false, isMaster: false, parts: [{ label: 'initials', values: [1], total: 1 }], steps: [], ...held } : missing,
        rationalThought: normalized ? { status: 'available', value: 7, keepMasters: false, isMaster: false, token: 'AN', calendarDay: 15, parts: [{ label: 'firstToken', values: [1], total: 1 }, { label: 'namePlusDay', values: [1, 15], total: 16 }], steps: [{ input: 16, digits: [1, 6], output: 7 }], ...held } : missing,
        bridges: [link('lifePath-expression', value, 3, Boolean(normalized)), link('soulUrge-personality', 1, 5, Boolean(normalized)), link('lifePath-birthday', value, 6, true)]
      };
    })(),
    metrics: {
      lifePath: available(value), birthday: available(6), attitude: available(3),
      expression: { status: 'unavailable', value: null, reason: 'missing_name', meaning: null, meaningStatus: 'withheld' },
      soulUrge: { status: 'unavailable', value: null, reason: 'missing_name', meaning: null, meaningStatus: 'withheld' },
      personality: { status: 'unavailable', value: null, reason: 'missing_name', meaning: null, meaningStatus: 'withheld' },
      maturity: { status: 'unavailable', value: null, reason: 'missing_name', meaning: null, meaningStatus: 'withheld' }
    }
  };
}
const success = body => ({ ok: true, status: 200, json: async () => body });
async function fillDate(user, day = '15') {
  await user.type(screen.getByRole('spinbutton', { name: 'Ngày', exact: true }), day);
  await user.type(screen.getByRole('spinbutton', { name: 'Tháng', exact: true }), '6');
  await user.type(screen.getByRole('spinbutton', { name: 'Năm', exact: true }), '1990');
}
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it('selects the active period for each new viewing date while allowing manual exploration', async () => {
  const data = result();
  const user = userEvent.setup();
  const { rerender } = render(<NumerologyAdvanced {...data} onViewDate={() => {}} />);
  const timeline = screen.getByRole('group', { name: 'Trục tuổi bốn thử thách' });
  const buttons = within(timeline).getAllByRole('button');
  expect(buttons[1]).toHaveAttribute('aria-pressed', 'true');
  await user.click(buttons[0]);
  expect(buttons[0]).toHaveAttribute('aria-pressed', 'true');
  const changed = structuredClone(data);
  changed.pinnacles.asOf = '2040-10-13';
  changed.pinnacles.periods[1].active = false;
  changed.pinnacles.periods[2].active = true;
  rerender(<NumerologyAdvanced {...changed} onViewDate={() => {}} />);
  expect(buttons[2]).toHaveAttribute('aria-pressed', 'true');
  rerender(<NumerologyAdvanced {...data} onViewDate={() => {}} />);
  expect(buttons[1]).toHaveAttribute('aria-pressed', 'true');
});

it('names cycle controls with their calendar period and personal number', () => {
  const data = result();
  data.cycles.yearBand[0].viewDate = null;
  render(<NumerologyAdvanced {...data} onViewDate={() => {}} />);
  expect(screen.getByRole('button', { name: '2023: Năm cá nhân 1' })).toBeDisabled();
  expect(screen.getByRole('button', { name: '2026: Năm cá nhân 4' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Tháng 10: Tháng cá nhân 5' })).toHaveAttribute('aria-pressed', 'true');
});

it('names each bridge, shows its operands, and explains why a bridge is unavailable', () => {
  const data = result();
  data.indicators.bridges[1].reason = 'no_vowels';
  data.indicators.bridges[2].operands = [11, 11];
  data.indicators.bridges[2].value = 0;
  render(<NumerologyAdvanced {...data} onViewDate={() => {}} />);
  const section = screen.getByRole('region', { name: 'Chỉ số bổ sung' });
  expect(within(section).getByText(/Cầu Đường đời – Biểu đạt/).closest('li').textContent).toContain('Thêm họ tên');
  expect(within(section).getByText(/Cầu Linh hồn – Nhân cách/).closest('li').textContent).toContain('không có nguyên âm');
  expect(within(section).getByText(/Cầu Đường đời – Ngày sinh/).closest('li').textContent).toContain('|11 − 11| = 0');
  expect(section.textContent).not.toContain('lifePath-');
});

it('shows the first-name reduction before using it in the Rational Thought addition', () => {
  const metric = { formulaId: 'first-token-plus-calendar-day-no-master-v1', keepMasters: false,
    parts: [{ label: 'firstToken', values: [8, 9], total: 17 }, { label: 'namePlusDay', values: [8, 15], total: 23 }],
    steps: [{ input: 17, digits: [1, 7], output: 8 }, { input: 23, digits: [2, 3], output: 5 }] };
  const { container } = render(<CalculationTrace label="Tư duy" metric={metric} />);
  expect([...container.querySelectorAll('p')].slice(0, 4).map(p => p.textContent)).toEqual([
    'Phần tên đứng đầu: 8 + 9 = 17', '17 → 1 + 7 = 8',
    'Phần tên đã rút và ngày dương lịch: 8 + 15 = 23', '23 → 2 + 3 = 5'
  ]);
});

it.each([
  [5, 5, [], 20, [{ input: 20, digits: [2, 0], output: 2 }]],
  [99, 9, [{ input: 99, digits: [9, 9], output: 18 }, { input: 18, digits: [1, 8], output: 9 }], 24, [{ input: 24, digits: [2, 4], output: 6 }]]
])('orders Rational Thought stages for first total %i', (total, reduced, firstSteps, sum, lastSteps) => {
  const metric = { formulaId: 'first-token-plus-calendar-day-no-master-v1', keepMasters: false,
    parts: [{ label: 'firstToken', values: [total], total }, { label: 'namePlusDay', values: [reduced, 15], total: sum }],
    steps: [...firstSteps, ...lastSteps] };
  const { container } = render(<CalculationTrace label="Tư duy" metric={metric} />);
  const lines = [...container.querySelectorAll('p')].map(p => p.textContent);
  expect(lines[0]).toContain('Phần tên đứng đầu');
  expect(lines[1 + firstSteps.length]).toContain('Phần tên đã rút và ngày dương lịch');
  expect(lines[2 + firstSteps.length]).toContain(`${sum} →`);
});

it.each([
  ['profile ID', body => { body.profile.id = 'other'; }],
  ['profile version', body => { body.profile.version = '9.0.0'; }],
  ['schema version', body => { body.schemaVersion = '9.0.0'; }],
  ['missing name analysis', body => { delete body.nameAnalysis; }],
  ['incomplete name analysis', body => { delete body.nameAnalysis.letters; }],
  ['missing name chart layout', body => { delete body.nameChart.layout; }],
  ['missing hidden passion counts', body => { delete body.indicators.hiddenPassion.counts; }],
  ['missing balance trace', body => { delete body.indicators.balance.parts; }],
  ['missing rational thought trace', body => { delete body.indicators.rationalThought.steps; }],
  ['invalid rational thought token', body => { body.indicators.rationalThought.token = {}; }],
  ['invalid rational thought day', body => { body.indicators.rationalThought.calendarDay = {}; }],
  ['invalid grid disclaimer', body => { body.birthGrid.lineLayer = { disclaimer: {} }; }],
  ['invalid grid note', body => { body.birthGrid.lines[0].note = {}; }],
  ['null combined chart digit', body => { body.combinedChart.digits[0] = null; }],
  ['null year band entry', body => { body.cycles.yearBand[0] = null; }],
  ['null month entry', body => { body.cycles.months[0] = null; }]
])('rejects incomplete or incompatible responses: %s', async (_label, mutate) => {
  const body = result(4, 'AN');
  mutate(body);
  vi.stubGlobal('fetch', vi.fn(async () => success(body)));
  await expect(calculateRequest({ birthDate: { year: 1990, month: 6, day: 15 } }))
    .rejects.toMatchObject({ message: 'Phản hồi chưa đầy đủ. Vui lòng thử lại.', retryable: true });
  await expect(calculateRequest({ birthDate: { year: 1990, month: 6, day: 15 } }))
    .rejects.toBeInstanceOf(NumerologyRequestError);
});

it('submits date-only without a name and explains unavailable metrics', async () => {
  const fetch = vi.fn(async () => success(result()));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<NumerologyPage />);
  expect(fetch).not.toHaveBeenCalled();
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByRole('status', { name: 'Đường đời', exact: true })).toHaveTextContent('4');
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ birthDate: { year: 1990, month: 6, day: 15 } });
  expect(screen.getAllByText('Thêm họ tên để tính chỉ số này.')).toHaveLength(4);
  expect(screen.getByRole('status', { name: 'Thử thách giai đoạn 1', exact: true })).toHaveTextContent(/^0$/);
  expect(screen.getByRole('listitem', { name: 'Giai đoạn 3' })).toHaveTextContent('Hiệu tuyệt đối của 0 và 5');
  expect(screen.queryByText('0 − 5 = 5')).not.toBeInTheDocument();
  expect(screen.getByText('Đang trong giai đoạn này')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Các chỉ số của bạn' })).toHaveFocus();
  expect(screen.getByText(/Ngày lập 13\/10\/2026/)).toBeVisible();
  expect(screen.getByText(/Quy ước Pythagorean/)).toBeVisible();
  expect(screen.getByText(/Hồ sơ pythagorean-vn-v1 1\.2\.0/)).toBeVisible();
  expect(screen.getByText(/Nhóm này không thay đổi các số đã tính trong báo cáo/)).toBeVisible();
});

it.each([
  ['LY', 'soulUrge', 'Linh hồn', 'no_vowels', 'Tên chuẩn hóa không có nguyên âm A, E, I, O, U.', 1, 'Nhân cách', 1, 5],
  ['AE', 'personality', 'Nhân cách', 'no_consonants', 'Tên chuẩn hóa không có phụ âm.', 6, 'Linh hồn', 6, 1],
  ['LY', 'soulUrge', 'Linh hồn', 'constructor', 'Chưa đủ thông tin để tính.', 1, 'Nhân cách', 1, 5]
])('explains unavailable %s name metrics in the overview and relationships: %s', async (name, missingId, label, reason, message, expression, companionLabel, companion, maturity) => {
  const body = result(4, name);
  const available = value => ({ ...body.metrics.lifePath, value, rootValue: value });
  body.metrics.expression = available(expression);
  body.metrics.maturity = available(maturity);
  body.metrics[missingId === 'soulUrge' ? 'personality' : 'soulUrge'] = available(companion);
  body.metrics[missingId] = { status: 'unavailable', value: null, reason, meaning: null, meaningStatus: 'withheld' };
  body.indicators.bridges[1] = { id: 'soulUrge-personality', status: 'unavailable', reason, value: null, meaning: null, meaningStatus: 'withheld' };
  vi.stubGlobal('fetch', vi.fn(async () => success(body)));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.type(screen.getByRole('textbox', { name: /Họ tên khai sinh/ }), name);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('heading', { name: 'Các chỉ số của bạn' });
  const overview = screen.getByRole('region', { name: 'Tổng quan' });
  const missingCard = within(overview).getByText(label, { exact: true }).closest('article');
  expect(within(missingCard).getByText('Chưa tính được')).toBeVisible();
  expect(missingCard).toHaveTextContent(message);
  const companionCard = within(overview).getByText(companionLabel, { exact: true }).closest('article');
  expect(within(companionCard).getByText(String(companion), { exact: true })).toBeVisible();
  expect(screen.getByRole('status', { name: companionLabel, exact: true })).toHaveTextContent(String(companion));
  expect(screen.queryByRole('status', { name: label, exact: true })).not.toBeInTheDocument();
  expect(screen.getByRole('article', { name: label, exact: true })).toHaveTextContent(message);
  const relations = screen.getByRole('region', { name: 'Các mối nối đã định nghĩa' });
  expect(relations).toHaveTextContent(`${label}: ${message.replace(/\.$/, '')}`);
  expect(relations).toHaveTextContent(`${companionLabel} ${companion}`);
  expect(relations).not.toHaveTextContent(/null|undefined/);
});

it('draws pinnacle edges, the challenge timeline, and the selected birth-grid line', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success(result(4, 'AN'))));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.type(screen.getByRole('textbox', { name: /Họ tên khai sinh/ }), 'An');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('heading', { name: 'Biểu đồ ngày sinh' });
  expect(document.querySelector('[data-edge="month-p4"]')).toBeTruthy();
  expect(document.querySelector('[data-edge="year-p4"]')).toBeTruthy();
  expect(document.querySelector('[data-edge="p1-p3"]')).toBeTruthy();
  expect(document.querySelector('[data-edge="p3-p4"]')).toBeNull();
  expect(document.querySelector('.num-diagram svg')).toHaveAttribute('preserveAspectRatio', 'none');
  expect(screen.getByRole('group', { name: /Trục tuổi bốn thử thách/ })).toHaveTextContent('Hiệu 0, không đổi thành 9');
  const track = [...document.querySelectorAll('.num-age-track span')];
  expect(track).toHaveLength(4);
  expect(Number(track[0].style.flexGrow)).toBeGreaterThan(Number(track[1].style.flexGrow));
  expect(track[3]).toHaveClass('is-open');
  expect(screen.getByRole('heading', { name: 'Chỉ số bổ sung' })).toBeVisible();
  expect(screen.getAllByText(/Đam mê ẩn/).length).toBeGreaterThan(0);
  expect(screen.getByRole('table', { name: 'Nguồn của từng chữ số' })).toBeVisible();
  expect(document.querySelector('.num-dual.is-both')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: /1 – 5 – 9/ }));
  expect(screen.getByRole('status', { name: '' })).toHaveTextContent('Đang xem tuyến 1–5–9');
  expect(document.querySelector('.num-line-overlay')).toHaveAttribute('preserveAspectRatio', 'none');
  expect(document.querySelector('.num-line-overlay polyline')).toHaveClass('is-present');
  await user.click(screen.getByRole('button', { name: /1 – 2 – 3/ }));
  expect(document.querySelector('.num-line-overlay polyline')).toHaveClass('is-partial');
});

it('associates a server date error with each date input and clears it on edit', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 400, json: async () => ({ error: {
    message: 'Ngày sinh không hợp lệ', fields: [{ path: 'birthDate', message: 'Ngày dương lịch không tồn tại' }]
  } }) })));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('alert');
  for (const label of ['Ngày', 'Tháng', 'Năm']) {
    expect(screen.getByRole('spinbutton', { name: label, exact: true })).toHaveAccessibleDescription('Ngày dương lịch không tồn tại');
  }
  const day = screen.getByRole('spinbutton', { name: 'Ngày', exact: true });
  expect(day).toHaveFocus();
  await user.clear(day);
  expect(day).not.toHaveAttribute('aria-describedby');
});

it('discloses the advanced-indicator sources and application-specific conventions', async () => {
  const user = userEvent.setup();
  render(<NumerologyAdvanced {...result()} onViewDate={() => {}} />);
  const disclosure = screen.getByText('Nguồn và các khác biệt trong cách tính');
  await user.click(disclosure);
  const details = disclosure.closest('details');
  expect(details).toHaveAttribute('open');
  expect(within(details).getByText(/nguồn được tham khảo không quy định rõ cách xử lý master/)).toBeVisible();
  expect(within(details).getByRole('link', { name: /Bridge Numbers/ })).toHaveAttribute('href', 'https://www.worldnumerology.com/numerology-bridge-numbers/');
  expect(within(details).getByText(/không phải chứng nhận chuyên gia/)).toBeVisible();
});

it('retains the submitted snapshot while the form is edited', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success(result(4, 'AN'))));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  const name = screen.getByRole('textbox', { name: /Họ tên khai sinh/ });
  await user.type(name, 'An');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('status', { name: 'Đường đời', exact: true });
  await user.clear(name);
  await user.type(name, 'Bình');
  expect(screen.getByText('An · 15/6/1990')).toBeVisible();
  expect(screen.getByText(/Bạn đang chỉnh sửa thông tin/)).toHaveTextContent('Kết quả vẫn thuộc dữ liệu đã gửi');
});

it('shows field errors and focuses the submitted name field', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 400, json: async () => ({ error: {
    message: 'Tên chứa ký tự chưa hỗ trợ', fields: [{ path: 'fullName', message: 'Chỉ hỗ trợ tên Latin/tiếng Việt' }]
  } }) })));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  const name = screen.getByRole('textbox', { name: /Họ tên khai sinh/ });
  let descriptionAtFocus = '';
  name.addEventListener('focus', () => {
    descriptionAtFocus = (name.getAttribute('aria-describedby') || '').split(' ').map(id => document.getElementById(id)?.textContent || '').join(' ');
  });
  await user.type(name, '漢');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Tên chứa ký tự chưa hỗ trợ');
  expect(name).toHaveFocus();
  expect(name).toHaveAttribute('aria-invalid', 'true');
  expect(descriptionAtFocus).toContain('Chỉ hỗ trợ tên Latin/tiếng Việt');
  expect(screen.queryByRole('button', { name: 'Thử lại' })).not.toBeInTheDocument();
});

it('does not move focus to a stale field error after the user edits the pending input', async () => {
  let resolveResponse;
  vi.stubGlobal('fetch', vi.fn(() => new Promise(resolve => { resolveResponse = resolve; })));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  const name = screen.getByRole('textbox', { name: /Họ tên khai sinh/ });
  await user.type(name, '漢');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await user.clear(name);
  await user.type(name, 'An');
  const day = screen.getByRole('spinbutton', { name: 'Ngày', exact: true });
  await user.click(day);
  await act(async () => resolveResponse({ ok: false, status: 400, json: async () => ({ error: {
    message: 'Tên chứa ký tự chưa hỗ trợ', fields: [{ path: 'fullName', message: 'Chỉ hỗ trợ tên Latin/tiếng Việt' }]
  } }) }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Tên chứa ký tự chưa hỗ trợ');
  expect(day).toHaveFocus();
  expect(name).not.toHaveAttribute('aria-invalid', 'true');
});

it.each(['success', 'field error', 'general error'])('keeps focus where the user moved it while a %s response is pending', async kind => {
  let resolveResponse;
  vi.stubGlobal('fetch', vi.fn(() => new Promise(resolve => { resolveResponse = resolve; })));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  const name = screen.getByRole('textbox', { name: /Họ tên khai sinh/ });
  await user.click(name);
  const response = kind === 'success' ? success(result()) : { ok: false, status: 400, json: async () => ({ error: {
    message: 'Không thể tính', fields: kind === 'field error' ? [{ path: 'birthDate', message: 'Ngày không hợp lệ' }] : []
  } }) };
  await act(async () => { resolveResponse(response); });
  if (kind === 'success') await screen.findByRole('heading', { name: 'Các chỉ số của bạn' });
  else await screen.findByRole('alert');
  expect(name).toHaveFocus();
});

it('focuses the result when the user remains at the submitted request', async () => {
  let resolveResponse;
  vi.stubGlobal('fetch', vi.fn(() => new Promise(resolve => { resolveResponse = resolve; })));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await act(async () => { resolveResponse(success(result())); });
  expect(await screen.findByRole('heading', { name: 'Các chỉ số của bạn' })).toHaveFocus();
});

it('does not move focus after the browser window loses focus during a request', async () => {
  let resolveResponse;
  vi.stubGlobal('fetch', vi.fn(() => new Promise(resolve => { resolveResponse = resolve; })));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  const submit = screen.getByRole('button', { name: 'Đang tính…' });
  window.dispatchEvent(new Event('blur'));
  await act(async () => { resolveResponse(success(result())); });
  expect(await screen.findByRole('heading', { name: 'Các chỉ số của bạn' })).not.toHaveFocus();
  expect(submit).toHaveFocus();
});

it('sends a hidden-only raw name and displays the backend rejection', async () => {
  const fetch = vi.fn(async () => ({ ok: false, status: 400, json: async () => ({ error: {
    message: 'Tên chứa ký tự chưa hỗ trợ', fields: [{ path: 'fullName', message: 'Tên không được chứa ký tự ẩn' }]
  } }) }));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  const name = screen.getByRole('textbox', { name: /Họ tên khai sinh/ });
  await user.type(name, '\uFEFF');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Tên chứa ký tự chưa hỗ trợ');
  expect(JSON.parse(fetch.mock.calls[0][1].body).fullName).toBe('\uFEFF');
  expect(screen.getByText('Tên không được chứa ký tự ẩn')).toBeVisible();
  expect(name).toHaveAttribute('aria-invalid', 'true');
  expect(name).toHaveFocus();
});

it.each([undefined, null, 'true', 1])('rejects a successful response with invalid keepMasters %s', async keepMasters => {
  const body = result();
  if (keepMasters === undefined) delete body.metrics.lifePath.keepMasters;
  else body.metrics.lifePath.keepMasters = keepMasters;
  vi.stubGlobal('fetch', vi.fn(async () => success(body)));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Phản hồi chưa đầy đủ');
  expect(screen.queryByRole('heading', { name: 'Các chỉ số của bạn' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Thử lại' })).toBeVisible();
});

it('retries the failed submitted snapshot rather than unsent edits', async () => {
  const fetch = vi.fn().mockRejectedValueOnce(new TypeError('offline')).mockResolvedValueOnce(success(result()));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('alert');
  const day = screen.getByRole('spinbutton', { name: 'Ngày', exact: true });
  await user.clear(day); await user.type(day, '16');
  await user.click(screen.getByRole('button', { name: 'Thử lại' }));
  await screen.findByRole('status', { name: 'Đường đời', exact: true });
  expect(JSON.parse(fetch.mock.calls[1][1].body).birthDate.day).toBe(15);
  expect(screen.getByText('Theo ngày sinh · 15/6/1990')).toBeVisible();
});

it('does not steal focus after a retry while the user navigates away', async () => {
  let resolveRetry;
  vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new TypeError('offline'))
    .mockImplementationOnce(() => new Promise(resolve => { resolveRetry = resolve; })));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await user.click(await screen.findByRole('button', { name: 'Thử lại' }));
  const name = screen.getByRole('textbox', { name: /Họ tên khai sinh/ });
  await user.click(name);
  await act(async () => { resolveRetry(success(result())); });
  expect(await screen.findByRole('heading', { name: 'Các chỉ số của bạn' })).toBeVisible();
  expect(name).toHaveFocus();
});

it('ignores a stale calculation and aborts it when a changed input is submitted', async () => {
  let firstResolve;
  const first = new Promise(resolve => { firstResolve = resolve; });
  const fetch = vi.fn().mockReturnValueOnce(first).mockResolvedValueOnce(success(result(5)));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(screen.getByRole('button', { name: 'Đang tính…' })).toBeDisabled();
  const day = screen.getByRole('spinbutton', { name: 'Ngày', exact: true });
  await user.clear(day); await user.type(day, '16');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByRole('status', { name: 'Đường đời', exact: true })).toHaveTextContent('5');
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  await act(async () => { firstResolve(success(result(4))); });
  expect(screen.getByRole('status', { name: 'Đường đời', exact: true })).toHaveTextContent('5');
  expect(screen.getByText('Theo ngày sinh · 16/6/1990')).toBeVisible();
});

it('rejects an incomplete successful response and aborts requests on unmount', async () => {
  const fetch = vi.fn(async () => success({ ok: true }));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  const view = render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Phản hồi chưa đầy đủ');
  fetch.mockImplementation(() => new Promise(() => {}));
  await user.click(screen.getByRole('button', { name: 'Thử lại' }));
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  view.unmount();
  expect(fetch.mock.calls[1][1].signal.aborted).toBe(true);
});


it('submits an explicit target date and retains its result while editing', async () => {
  const body = result(); body.cycles.targetDate = '2027-01-01'; body.cycles.year = 2027; body.cycles.month = 1; body.cycles.day = 1; body.pinnacles.asOf = '2027-01-01';
  body.cycles.yearBand.forEach(item => { item.selected = item.year === 2027; if (item.year === 2027) item.personalYear.value = 4; });
  body.cycles.months.forEach(item => { item.selected = item.month === 1; if (item.month === 1) item.personalMonth.value = 5; });
  const fetch = vi.fn(async () => success(body)); vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup(); render(<NumerologyPage />); await fillDate(user);
  const target = screen.getByLabelText(/Ngày xem chu kỳ/);
  await user.type(target, '2027-01-01');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByRole('status', { name: 'Năm cá nhân', exact: true })).toHaveTextContent('4');
  expect(JSON.parse(fetch.mock.calls[0][1].body).targetDate).toBe('2027-01-01');
  expect(screen.getByText('01/01/2027')).toBeVisible();
  expect(screen.getByRole('cell', { name: 'Số 1: 2 lần' })).toBeVisible();
  await user.clear(target); await user.type(target, '2028-01-01');
  expect(screen.getByText('01/01/2027')).toBeVisible();
  expect(screen.getByText(/Bạn đang chỉnh sửa thông tin/)).toBeVisible();
});

it('focuses a rejected target date and links its field error', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 400, json: async () => ({ error: {
    message: 'Ngày xem không được trước ngày sinh.', fields: [{ path: 'targetDate', message: 'Ngày xem không được trước ngày sinh.' }]
  } }) })));
  const user = userEvent.setup(); render(<NumerologyPage />); await fillDate(user);
  const target = screen.getByLabelText(/Ngày xem chu kỳ/); await user.type(target, '1989-01-01');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('alert'); expect(target).toHaveFocus();
  expect(target).toHaveAttribute('aria-invalid', 'true');
  expect(target).toHaveAttribute('aria-describedby', 'num-target-hint num-target-error');
  expect(screen.queryByRole('heading', { name: 'Chu kỳ cá nhân' })).not.toBeInTheDocument();
});

it.each([
  ['missing grid', body => { body.birthGrid = null; }],
  ['invalid layout', body => { body.birthGrid.layout = [[1]]; }],
  ['missing count', body => { delete body.birthGrid.counts[9]; }],
  ['unknown line', body => { body.birthGrid.lines[0].state = 'unknown'; }],
  ['master cycle', body => { body.cycles.personalYear.value = 11; }],
  ['missing cycle', body => { delete body.cycles.personalDay; }],
  ['missing pinnacles', body => { body.pinnacles = null; }],
  ['challenge zero removed', body => { body.pinnacles.periods[0].challenge.value = null; }],
  ['two active periods', body => { body.pinnacles.periods[0].active = true; }],
  ['closed final period', body => { body.pinnacles.periods[3].endDate = '2090-06-14'; }]
])('rejects malformed advanced response: %s', async (_, corrupt) => {
  const body = result(); corrupt(body);
  vi.stubGlobal('fetch', vi.fn(async () => success(body)));
  const user = userEvent.setup(); render(<NumerologyPage />); await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Phản hồi chưa đầy đủ');
  expect(screen.queryByRole('heading', { name: 'Biểu đồ ngày sinh' })).not.toBeInTheDocument();
});


function readingResult() {
  const body = result(); body.contentVersion = '1.0.0';
  body.metrics.lifePath.meaningStatus = 'experimental_editorial';
  body.metrics.lifePath.meaning = {
    metricId: 'lifePath', value: 4, kind: 'original_editorial', title: 'Đường đời 4 · Nền tảng', summary: 'Gợi ý nhìn lại một thói quen đang giúp bạn tiến lên.',
    reflectionPrompts: ['Thói quen nào bạn muốn giữ?'], limitations: ['Không quyết định tính cách hoặc tương lai.'],
    reviewStatus: 'editorial_reviewed', expertVerified: false, evidenceStatus: 'community_reference',
    sourceReferences: [{ id: 'community', title: 'Nguồn cộng đồng để tham khảo', url: 'https://github.com/evoluteur/motivational-numerology/blob/c0535c9c9e7bcdc340b7eed255f89f64146dd8d5/i18n/meaning_en.js', evidenceClass: 'community_reference', relationship: 'general_number_theme' }]
  };
  return body;
}

it('expands original reflective reading, questions, source and limits', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success(readingResult())));
  const user = userEvent.setup(); render(<NumerologyPage />); await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('status', { name: 'Đường đời', exact: true });
  expect(screen.getByText('Lời luận tham khảo · Đường đời')).toBeVisible();
  expect(screen.getByText('Gợi ý nhìn lại một thói quen đang giúp bạn tiến lên.')).toBeVisible();
  expect(screen.getByText('Thói quen nào bạn muốn giữ?')).toBeVisible();
  await user.click(screen.getByText('Nguồn và giới hạn của lời luận'));
  const source = screen.getByRole('link', { name: 'Nguồn cộng đồng để tham khảo' });
  expect(source).toHaveAttribute('href', expect.stringContaining('/blob/c0535c9'));
  expect(source).toHaveAttribute('rel', 'noopener noreferrer');
  expect(screen.getByText(/đây không phải lời luận đã được chuyên gia xác minh/)).toBeVisible();
});

async function blobText(blob) {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}
const savedReport = (day = 16) => JSON.stringify({
  exportVersion: '1.0.0', schemaVersion: '1.2.0',
  profile: { id: 'pythagorean-vn-v1', version: '1.2.0' },
  birthDate: { year: 1990, month: 6, day },
  metrics: { lifePath: { value: 33 } }, pinnacles: { periods: [] },
  indicators: { balance: { value: 99 } }, nameChart: { normalized: 'FORGED' }
});
const savedFile = (day = 16, name = 'than-so-hoc.json') => new File([savedReport(day)], name, { type: 'application/json' });
it('exports the report without the raw name until the user opts in', async () => {
  const body = result(4, 'AN');
  vi.stubGlobal('fetch', vi.fn(async () => success(body)));
  const blobs = [];
  vi.stubGlobal('URL', { createObjectURL: blob => { blobs.push(blob); return 'blob:numerology'; }, revokeObjectURL: vi.fn() });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.type(screen.getByRole('textbox', { name: /Họ tên khai sinh/ }), 'An');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('status', { name: 'Đường đời', exact: true });
  await user.click(screen.getByRole('button', { name: 'Tải JSON' }));
  const hidden = JSON.parse(await blobText(blobs[0]));
  expect(hidden.fullName).toBeNull();
  expect(hidden.nameAnalysis).toBeUndefined();
  expect(hidden.metrics.lifePath.value).toBe(4);
  expect(hidden.exportVersion).toBe('1.0.0');
  expect(document.querySelector('#bieu-do-ten p')).toHaveClass('num-omit-print');
  expect(document.querySelector('.num-name-trace')).toHaveClass('num-omit-print');
  expect(document.querySelector('.num-indicator-token')).toHaveClass('num-omit-print');
  await user.click(screen.getByRole('checkbox', { name: /Kèm họ tên/ }));
  expect(screen.getByText('An · 15/6/1990')).not.toHaveClass('num-omit-print');
  expect(document.querySelector('#bieu-do-ten p')).not.toHaveClass('num-omit-print');
  expect(document.querySelector('.num-name-trace')).not.toHaveClass('num-omit-print');
  expect(document.querySelector('.num-indicator-token')).not.toHaveClass('num-omit-print');
  await user.click(screen.getByRole('button', { name: 'Tải JSON' }));
  expect(JSON.parse(await blobText(blobs[1])).fullName).toBe('An');
});

it.each(['name', 'birth date', 'import'])('does not carry name-sharing consent to a different %s', async change => {
  vi.stubGlobal('fetch', vi.fn(async () => success(result(4, 'AN'))));
  const blobs = [];
  vi.stubGlobal('URL', { createObjectURL: blob => { blobs.push(blob); return 'blob:report'; }, revokeObjectURL: vi.fn() });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  const name = screen.getByRole('textbox', { name: /Họ tên khai sinh/ });
  await user.type(name, 'An');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('heading', { name: 'Các chỉ số của bạn' });
  await user.click(screen.getByRole('checkbox', { name: /Kèm họ tên/ }));
  if (change === 'name') {
    await user.clear(name); await user.type(name, 'Binh');
    await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  } else if (change === 'birth date') {
    const day = screen.getByRole('spinbutton', { name: 'Ngày', exact: true });
    await user.clear(day); await user.type(day, '16');
    await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  } else {
    await user.upload(screen.getByLabelText('Chọn tệp JSON đã xuất'), savedFile());
  }
  await screen.findByRole('heading', { name: 'Các chỉ số của bạn' });
  expect(screen.getByRole('checkbox', { name: /Kèm họ tên/ })).not.toBeChecked();
  await user.click(screen.getByRole('button', { name: 'Tải JSON' }));
  expect(JSON.parse(await blobText(blobs[0])).fullName).toBeNull();
});

it('keeps name-sharing consent when recalculating the same identity', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success(result(4, 'AN'))));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.type(screen.getByRole('textbox', { name: /Họ tên khai sinh/ }), 'An');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('heading', { name: 'Các chỉ số của bạn' });
  await user.click(screen.getByRole('checkbox', { name: /Kèm họ tên/ }));
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('heading', { name: 'Các chỉ số của bạn' });
  expect(screen.getByRole('checkbox', { name: /Kèm họ tên/ })).toBeChecked();
});

it('follows the server view date and keeps focus on the selected year', async () => {
  const first = result();
  first.cycles.yearBand[0].year = 1987;
  first.cycles.yearBand[0].viewDate = null;
  const second = result();
  second.cycles.targetDate = '2027-10-01';
  second.cycles.year = 2027;
  second.cycles.personalYear.value = 5;
  second.pinnacles.asOf = '2027-10-01';
  second.cycles.yearBand.forEach(item => { item.selected = item.year === 2027; });
  let call = 0;
  const fetch = vi.fn(async () => success(call++ === 0 ? first : second));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('heading', { name: 'Các chỉ số của bạn' });
  const links = within(screen.getByRole('navigation', { name: 'Mục lục lá số' })).getAllByRole('link');
  const sections = links.map(link => document.querySelector(link.getAttribute('href')));
  sections.slice(1).forEach((section, index) => {
    expect(sections[index].compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  const earlyYear = document.querySelector('.num-year-band button');
  expect(earlyYear).toHaveTextContent('1987');
  expect(earlyYear).toBeDisabled();
  await user.click(screen.getByRole('button', { name: /^2027/ }));
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  expect(JSON.parse(fetch.mock.calls[1][1].body).targetDate).toBe('2027-10-01');
  expect(screen.getByRole('heading', { name: 'Các chỉ số của bạn' })).not.toHaveFocus();
  expect(screen.getByRole('button', { name: /^2027/ })).toHaveFocus();
});

it('exports the committed cycle snapshot while loading, after failure and during retry', async () => {
  const first = result();
  const second = result();
  second.cycles.targetDate = '2027-10-01';
  second.cycles.year = 2027;
  second.cycles.personalYear.value = 5;
  second.pinnacles.asOf = '2027-10-01';
  second.cycles.yearBand.forEach(item => { item.selected = item.year === 2027; });
  let finishYear;
  let finishRetry;
  const fetch = vi.fn().mockResolvedValueOnce(success(first))
    .mockImplementationOnce(() => new Promise(resolve => { finishYear = resolve; }))
    .mockImplementationOnce(() => new Promise(resolve => { finishRetry = resolve; }));
  vi.stubGlobal('fetch', fetch);
  const blobs = [];
  vi.stubGlobal('URL', { createObjectURL: blob => { blobs.push(blob); return 'blob:report'; }, revokeObjectURL: vi.fn() });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('heading', { name: 'Các chỉ số của bạn' });
  await user.click(screen.getByRole('button', { name: /^2027/ }));
  const exportSnapshot = async expected => {
    await user.click(screen.getByRole('button', { name: 'Tải JSON' }));
    const exported = JSON.parse(await blobText(blobs.at(-1)));
    expect(exported.targetDate).toBe(expected);
    expect(exported.cycles.targetDate).toBe(expected);
    expect(exported.pinnacles.asOf).toBe(expected);
  };
  await exportSnapshot('2026-10-13');
  await act(async () => { finishYear({ ok: false, status: 503, json: async () => ({ ok: false, error: { code: 'CALCULATION_FAILED', message: 'Thử lại sau.', fields: [] } }) }); });
  await screen.findByRole('heading', { name: 'Chưa thể tính chỉ số' });
  await exportSnapshot('2026-10-13');
  await user.click(screen.getByRole('button', { name: 'Thử lại' }));
  expect(JSON.parse(fetch.mock.calls[2][1].body).targetDate).toBe('2027-10-01');
  await exportSnapshot('2026-10-13');
  await act(async () => { finishRetry(success(second)); });
  await waitFor(() => expect(screen.queryByText(/Đang tính các chỉ số/)).not.toBeInTheDocument());
  expect(screen.getByRole('button', { name: 'Tải JSON' })).toHaveFocus();
  await exportSnapshot('2027-10-01');
});

it('ignores a stale cycle response and keeps cycle navigation on the committed birth input', async () => {
  const first = result();
  const latest = result();
  latest.cycles.targetDate = '2028-10-01';
  latest.cycles.year = 2028;
  latest.cycles.personalYear.value = 6;
  latest.pinnacles.asOf = '2028-10-01';
  latest.cycles.yearBand.forEach(item => { item.selected = item.year === 2028; });
  let finishOld;
  const fetch = vi.fn().mockResolvedValueOnce(success(first))
    .mockImplementationOnce(() => new Promise(resolve => { finishOld = resolve; }))
    .mockResolvedValueOnce(success(latest));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('heading', { name: 'Các chỉ số của bạn' });
  await user.clear(screen.getByRole('spinbutton', { name: 'Ngày', exact: true }));
  await user.type(screen.getByRole('spinbutton', { name: 'Ngày', exact: true }), '20');
  await user.click(screen.getByRole('button', { name: /^2027/ }));
  await user.click(screen.getByRole('button', { name: /^2028/ }));
  expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({ birthDate: { day: 15, month: 6, year: 1990 }, targetDate: '2028-10-01' });
  expect(fetch.mock.calls[1][1].signal.aborted).toBe(true);
  await waitFor(() => expect(screen.getByRole('button', { name: /^2028/ })).toHaveAttribute('aria-pressed', 'true'));
  await act(async () => { finishOld(success(first)); });
  expect(screen.getByRole('button', { name: /^2028/ })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText('Theo ngày sinh · 15/6/1990')).toBeVisible();
});

it('rejects an oversized import before sending it', async () => {
  const fetch = vi.fn(async () => success(result()));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('status', { name: 'Đường đời', exact: true });
  const file = new File([new Uint8Array(256 * 1024 + 1)], 'big.json', { type: 'application/json' });
  await user.upload(screen.getByLabelText('Chọn tệp JSON đã xuất'), file);
  expect(await screen.findByRole('alert')).toHaveTextContent('256 KB');
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('rejects a response without a schema before displaying it', async () => {
  const body = result();
  delete body.schemaVersion;
  vi.stubGlobal('fetch', vi.fn(async () => success(body)));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Phản hồi chưa đầy đủ');
  expect(screen.queryByRole('status', { name: 'Đường đời', exact: true })).not.toBeInTheDocument();
});

it('offers a retry when calculation is rate limited', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 429, json: async () => ({ error: {
    code: 'RATE_LIMITED', message: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng chờ một lúc rồi thử lại.', fields: []
  } }) })));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('quá nhiều yêu cầu');
  expect(screen.getByRole('button', { name: 'Thử lại' })).toBeVisible();
});

it('explains an unsupported import without sending it', async () => {
  const fetch = vi.fn(async () => success(result()));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('status', { name: 'Đường đời', exact: true });
  const file = new File([JSON.stringify({ exportVersion: '0.9.0' })], 'old.json', { type: 'application/json' });
  await user.upload(screen.getByLabelText('Chọn tệp JSON đã xuất'), file);
  expect(await screen.findByRole('alert')).toHaveTextContent('Phiên bản tệp chưa được hỗ trợ');
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('imports on a fresh page and recalculates without sending tampered results', async () => {
  const fetch = vi.fn(async () => success(result(5)));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<NumerologyPage />);
  expect(screen.getByRole('button', { name: 'Nhập JSON' })).toBeVisible();
  expect(screen.queryByRole('heading', { name: 'Các chỉ số của bạn' })).not.toBeInTheDocument();
  await user.upload(screen.getByLabelText('Chọn tệp JSON đã xuất'), savedFile());
  expect(await screen.findByRole('status', { name: 'Đường đời', exact: true })).toHaveTextContent('5');
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ birthDate: { year: 1990, month: 6, day: 16 } });
  expect(screen.getByRole('spinbutton', { name: 'Ngày', exact: true })).toHaveValue(16);
  expect(screen.getByRole('heading', { name: 'Các chỉ số của bạn' })).toHaveFocus();
});

it('handles a rejected asynchronous file read without exposing its error', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<NumerologyPage />);
  const file = savedFile();
  file.text = () => Promise.reject(new Error('sensitive filesystem error'));
  await user.upload(screen.getByLabelText('Chọn tệp JSON đã xuất'), file);
  expect(await screen.findByRole('alert')).toHaveTextContent('Không đọc được tệp JSON. Vui lòng chọn lại tệp.');
  expect(screen.getByRole('alert')).not.toHaveTextContent('sensitive');
  expect(fetch).not.toHaveBeenCalled();
});

it('keeps focus after the user leaves while an imported file is being read', async () => {
  let finishRead;
  const file = savedFile();
  file.text = () => new Promise(resolve => { finishRead = resolve; });
  vi.stubGlobal('fetch', vi.fn(async () => success(result())));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await user.upload(screen.getByLabelText('Chọn tệp JSON đã xuất'), file);
  const name = screen.getByRole('textbox', { name: /Họ tên khai sinh/ });
  await user.click(name);
  await act(async () => { finishRead(savedReport()); });
  expect(await screen.findByRole('heading', { name: 'Các chỉ số của bạn' })).toBeVisible();
  expect(name).toHaveFocus();
});

it('does not let an earlier calculation consume the focus intent of a pending import', async () => {
  let finishCalculation, finishRead;
  vi.stubGlobal('fetch', vi.fn().mockImplementationOnce(() => new Promise(resolve => { finishCalculation = resolve; }))
    .mockResolvedValueOnce(success(result(5))));
  const file = savedFile();
  file.text = () => new Promise(resolve => { finishRead = resolve; });
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  const input = screen.getByLabelText('Chọn tệp JSON đã xuất');
  await user.upload(input, file);
  await act(async () => { finishCalculation(success(result())); });
  expect(input).toHaveFocus();
  await act(async () => { finishRead(savedReport()); });
  await waitFor(() => expect(screen.getByRole('status', { name: 'Đường đời', exact: true })).toHaveTextContent('5'));
  expect(screen.getByRole('heading', { name: 'Các chỉ số của bạn' })).toHaveFocus();
});

it.each(['error', 'abort'])('handles FileReader %s and permits a later import', async outcome => {
  vi.stubGlobal('FileReader', class {
    readAsText() { this[`on${outcome}`](); }
  });
  const fetch = vi.fn(async () => success(result(5)));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await user.upload(screen.getByLabelText('Chọn tệp JSON đã xuất'), savedFile());
  expect(await screen.findByRole('alert')).toHaveTextContent('Không đọc được tệp JSON');
  expect(fetch).not.toHaveBeenCalled();
  const valid = savedFile();
  valid.text = async () => savedReport();
  await user.upload(screen.getByLabelText('Chọn tệp JSON đã xuất'), valid);
  expect(await screen.findByRole('status', { name: 'Đường đời', exact: true })).toHaveTextContent('5');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it.each(['edit', 'submit', 'cycle', 'newer file', 'unmount'].flatMap(action => ['resolve', 'reject'].map(outcome => [action, outcome])))('ignores a delayed import after %s when the read later %s', async (action, outcome) => {
  const fetch = vi.fn(async () => success(result()));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  const view = render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await screen.findByRole('heading', { name: 'Các chỉ số của bạn' });
  let finishRead;
  let failRead;
  const pending = savedFile();
  pending.text = () => new Promise((resolve, reject) => { finishRead = resolve; failRead = reject; });
  await user.upload(screen.getByLabelText('Chọn tệp JSON đã xuất'), pending);
  let calls = 1;
  let expectedDay = 15;
  if (action === 'edit') {
    const day = screen.getByRole('spinbutton', { name: 'Ngày', exact: true });
    await user.clear(day); await user.type(day, '20');
    expectedDay = 20;
  } else if (action === 'submit') {
    await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
    calls = 2;
  } else if (action === 'cycle') {
    await user.click(screen.getByRole('button', { name: /^2027/ }));
    calls = 2;
  } else if (action === 'newer file') {
    const newer = savedFile(17, 'newer.json');
    newer.text = async () => savedReport(17);
    await user.upload(screen.getByLabelText('Chọn tệp JSON đã xuất'), newer);
    calls = 2; expectedDay = 17;
  } else view.unmount();
  await act(async () => {
    if (outcome === 'resolve') finishRead(savedReport());
    else failRead(new Error('stale error'));
  });
  expect(fetch).toHaveBeenCalledTimes(calls);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  if (action !== 'unmount') expect(screen.getByRole('spinbutton', { name: 'Ngày', exact: true })).toHaveValue(expectedDay);
  if (action === 'cycle') expect(screen.getByLabelText(/Ngày xem chu kỳ/)).toHaveValue('2027-10-01');
});

it('shows master33 withholding without displaying a root6 substitute', async () => {
  const body = result(33); body.metrics.lifePath.rootValue = 6; body.metrics.lifePath.isMaster = true;
  body.metrics.lifePath.meaningReason = 'source_unavailable';
  vi.stubGlobal('fetch', vi.fn(async () => success(body)));
  const user = userEvent.setup(); render(<NumerologyPage />); await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByText('Chưa có lời luận đủ căn cứ cho số 33.')).toBeVisible();
  expect(screen.queryByText('Lời luận tham khảo · Đường đời')).not.toBeInTheDocument();
});

it.each([
  ['unsafe source', body => { body.metrics.lifePath.meaning.sourceReferences[0].url = 'javascript:alert(1)'; }],
  ['expert flag', body => { body.metrics.lifePath.meaning.expertVerified = true; }],
  ['wrong metric', body => { body.metrics.lifePath.meaning.metricId = 'soulUrge'; }],
  ['wrong number', body => { body.metrics.lifePath.meaning.value = 6; }],
  ['unreviewed status', body => { body.metrics.lifePath.meaning.reviewStatus = 'draft'; }],
  ['missing prompts', body => { body.metrics.lifePath.meaning.reflectionPrompts = []; }],
  ['missing content version', body => { body.contentVersion = null; }],
  ['withheld but nonnull', body => { body.metrics.lifePath.meaningStatus = 'withheld'; }]
])('rejects malformed or ineligible reading: %s', async (_, corrupt) => {
  const body = readingResult(); corrupt(body); vi.stubGlobal('fetch', vi.fn(async () => success(body)));
  const user = userEvent.setup(); render(<NumerologyPage />); await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Phản hồi chưa đầy đủ');
  expect(screen.queryByText('Lời luận tham khảo · Đường đời')).not.toBeInTheDocument();
});

it('imports during a pending calculation and ignores its late aborted response', async () => {
  let finishOld;
  const fetch = vi.fn().mockImplementationOnce(() => new Promise(resolve => { finishOld = resolve; }))
    .mockResolvedValueOnce(success(result(5)));
  vi.stubGlobal('fetch', fetch);
  const blobs = [];
  vi.stubGlobal('URL', { createObjectURL: blob => { blobs.push(blob); return 'blob:report'; }, revokeObjectURL: vi.fn() });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  await user.upload(screen.getByLabelText('Chọn tệp JSON đã xuất'), savedFile(16));
  expect(await screen.findByRole('status', { name: 'Đường đời', exact: true })).toHaveTextContent('5');
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ birthDate: { year: 1990, month: 6, day: 16 } });
  await act(async () => { finishOld(success(result(4))); });
  expect(screen.getByRole('status', { name: 'Đường đời', exact: true })).toHaveTextContent('5');
  await user.click(screen.getByRole('button', { name: 'Tải JSON' }));
  const report = JSON.parse(await blobText(blobs[0]));
  expect(report.birthDate).toEqual({ year: 1990, month: 6, day: 16 });
  expect(report.metrics.lifePath.value).toBe(5);
});

it('treats whitespace-only fullName consistently as missing name in the overview copy', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success(result(4, null))));
  const user = userEvent.setup();
  render(<NumerologyPage />);
  await fillDate(user);
  await user.type(screen.getByRole('textbox', { name: /Họ tên khai sinh/ }), '   ');
  await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
  expect(await screen.findByText(/15\/6\/1990 · Chưa nhập tên\. Nhóm chỉ số từ tên không được tính\./)).toBeVisible();
  expect(screen.queryByText(/Tên đã nhập được chuẩn hóa/)).not.toBeInTheDocument();
});
