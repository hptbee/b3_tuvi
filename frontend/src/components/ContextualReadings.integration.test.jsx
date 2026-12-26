import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import TuViWorkspace from './TuViWorkspace';
import { birthFixture } from '../test/contextualFixtures';
import { emptyChartReadings } from '../test/chartReadingFixtures';
import { item as v3Item } from '../test/v3PublicFixtures';

const chartData = {
  lunarInfo: null,
  tuviInfo: {
    menh: 5,
    boxes: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, {
      cungName: i === 4 ? 'MỆNH' : i === 0 ? 'TÀI BẠCH' : `CUNG ${i + 1}`,
      chiName: 'Tí',
      majorStars: i === 4 ? ['Tử Vi', 'Thiên Cơ'] : i === 0 ? ['Thái Âm'] : [],
      goodStars: [],
      badStars: []
    }]))
  }
};
const response = body => new Response(JSON.stringify(body));
const v3Reading = (starId, palaceId, patch = {}) => ({
  schema: 'b3.v3-public-interpretations/2',
  availability: 'released',
  selection: { starId, palaceId },
  interpretations: [{
    ...v3Item(),
    starId,
    palace: palaceId,
    cohostStarIds: [],
    paragraphs: ['Đoạn diễn giải kiểm thử đầy đủ.'],
    conditionVi: 'Điều kiện kiểm thử phải có đủ.',
    cautionVi: 'Đối cách bất lợi kiểm thử không được giấu.',
    ...patch
  }],
  undetermined: false
});
const v3ChartPayload = (...readings) => {
  const payload = emptyChartReadings();
  if (readings.length) payload.availability = 'released';
  for (const reading of readings) {
    const slot = payload.palaces.find(p => p.palaceId === reading.selection.palaceId);
    if (slot) slot.readings.push(reading);
  }
  return payload;
};
const strippedBirth = {
  day: birthFixture.day,
  month: birthFixture.month,
  year: birthFixture.year,
  hour: birthFixture.hour,
  gender: birthFixture.gender
};

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function transport(v3Chart) {
  vi.stubGlobal('fetch', vi.fn(async (url, options) => {
    if (url.endsWith('/api/released-interpretations/v3/chart')) return response(v3Chart);
    if (url.endsWith('/api/released-interpretations/v3')) return response({ schema: 'b3.v3-public-interpretations/2', availability: 'none_released', selection: JSON.parse(options.body).selection, interpretations: [], undetermined: false });
    if (url.endsWith('/api/combinations/match')) return response({ combinations: [] });
    if (url.endsWith('/api/interpretations/analyze')) return response({ ok: true, statements: [], time: { capabilities: {} } });
    if (url.endsWith('/api/stars/thien_co')) return response({ schema: 'b3.public-star-knowledge/1', starId: 'thien_co', displayName: 'Thiên Cơ', scope: 'general', publication: { state: 'withheld', audience: 'public' } });
    if (url.endsWith('/api/stars/tu_vi')) return response({ schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general', publication: { state: 'withheld', audience: 'public' } });
    if (url.endsWith('/api/stars/thai_am')) return response({ schema: 'b3.public-star-knowledge/1', starId: 'thai_am', displayName: 'Thái Âm', scope: 'general', publication: { state: 'withheld', audience: 'public' } });
    throw Error(`Unexpected endpoint: ${url}`);
  }));
}

it('joins functional-palace V3 readings without calling dead V1 contextual endpoint or leaking birth name PII', async () => {
  const user = userEvent.setup();
  transport(v3ChartPayload(
    v3Reading('tu_vi', 'menh'),
    v3Reading('thai_am', 'tai_bach', { conditionVi: 'Tài Bạch condition' })
  ));
  const view = render(<TuViWorkspace chartData={chartData} userInfo={{ ...birthFixture, name: 'Nguyễn Văn A' }} />);
  const v1Requests = () => fetch.mock.calls.filter(([url]) => url.endsWith('/api/contextual-interpretations'));
  const v3Requests = () => fetch.mock.calls.filter(([url]) => url.endsWith('/api/released-interpretations/v3/chart'));
  await waitFor(() => expect(v3Requests()).toHaveLength(1));
  expect(v1Requests()).toHaveLength(0);
  expect(JSON.parse(v3Requests()[0][1].body)).toEqual({ input: strippedBirth });
  expect(v3Requests()[0][1].body).not.toContain('Nguyễn Văn A');
  const readingsRegion = screen.getByRole('region', { name: 'Diễn giải theo cung' });
  expect(await within(readingsRegion).findByText('Điều kiện kiểm thử phải có đủ.')).toBeVisible();
  expect(within(readingsRegion).queryByText('Tài Bạch condition')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /^TÀI BẠCH/ }));
  expect(await within(readingsRegion).findByText('Tài Bạch condition')).toBeVisible();
  await user.keyboard('{Escape}');
  await user.click(view.container.querySelector('[data-position="5"] .major-star'));
  const starPanel = screen.getByRole('dialog');
  expect(starPanel).toHaveAccessibleName('Tử Vi');
  expect(within(starPanel).getByText('Điều kiện kiểm thử phải có đủ.')).toBeVisible();
  expect(within(starPanel).queryByText('Tài Bạch condition')).not.toBeInTheDocument();
  await user.keyboard('{Escape}');
  await user.click(screen.getByText('Cách xem lá số', { selector: 'summary' }));
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục', exact: true }));
  expect(v1Requests()).toHaveLength(0);
  expect(v3Requests()).toHaveLength(1);
});

it.each([
  emptyChartReadings(),
  { ...v3ChartPayload(v3Reading('tu_vi', 'menh')), trace: 'PRIVATE' }
])('adds no leaked text for empty/invalid V3 chart data and never calls V1 contextual endpoint', async payload => {
  const user = userEvent.setup();
  transport(payload);
  render(<TuViWorkspace chartData={chartData} userInfo={birthFixture} />);
  await user.click(screen.getByRole('button', { name: /^MỆNH/ }));
  await waitFor(() => expect(fetch.mock.calls.some(([url]) => url.endsWith('/api/released-interpretations/v3/chart'))).toBe(true));
  expect(fetch.mock.calls.some(([url]) => url.endsWith('/api/contextual-interpretations'))).toBe(false);
  expect(document.body.textContent).not.toContain('PRIVATE');
  expect(screen.getByRole('dialog')).toBeVisible();
});

it('selected star: only its V3 readings in the selected function palace; general knowledge only on demand; one V3 chart request', async () => {
  const user = userEvent.setup();
  transport(v3ChartPayload(
    v3Reading('tu_vi', 'menh', { paragraphs: ['SYN Tử Vi tại Mệnh.'], conditionVi: 'SYN điều kiện Mệnh.' }),
    v3Reading('thien_co', 'menh', { paragraphs: ['SYN Thiên Cơ tại Mệnh.'], conditionVi: 'SYN điều kiện Thiên Cơ.' }),
    v3Reading('thai_am', 'tai_bach', { paragraphs: ['SYN Thái Âm tại Tài Bạch.'], conditionVi: 'SYN điều kiện Tài Bạch.', cautionVi: 'SYN lưu ý Tài Bạch.' })
  ));
  const view = render(<TuViWorkspace chartData={chartData} userInfo={birthFixture} />);
  const v1Requests = () => fetch.mock.calls.filter(([url]) => url.endsWith('/api/contextual-interpretations'));
  const v3Requests = () => fetch.mock.calls.filter(([url]) => url.endsWith('/api/released-interpretations/v3/chart'));
  const general = () => fetch.mock.calls.filter(([url]) => url.includes('/api/stars/'));
  await waitFor(() => expect(v3Requests()).toHaveLength(1));
  const pick = async (position, name) => {
    await user.click([...view.container.querySelectorAll(`[data-position="${position}"] .major-star`)].find(node => node.textContent.includes(name)));
    return screen.getByRole('dialog');
  };
  let panel = await pick(5, 'Tử Vi');
  expect(await within(panel).findByText('SYN Tử Vi tại Mệnh.')).toBeVisible();
  expect(within(panel).queryByText(/SYN Thái Âm tại Tài Bạch|SYN Thiên Cơ/)).not.toBeInTheDocument();
  panel = await pick(5, 'Thiên Cơ');
  expect(await within(panel).findByText('SYN Thiên Cơ tại Mệnh.')).toBeVisible();
  expect(within(panel).queryByText(/SYN Tử Vi|SYN Thái Âm/)).not.toBeInTheDocument();
  await user.keyboard('{Escape}');
  panel = await pick(1, 'Thái Âm');
  expect(await within(panel).findByText('SYN Thái Âm tại Tài Bạch.')).toBeVisible();
  expect(within(panel).getByText('SYN lưu ý Tài Bạch.')).toBeVisible();
  expect(within(panel).queryByText(/SYN Tử Vi tại Mệnh|SYN Thiên Cơ/)).not.toBeInTheDocument();
  expect(general()).toHaveLength(0);
  await user.click(within(panel).getByRole('button', { name: /Kiến thức chung về sao/ }));
  await waitFor(() => expect(general()).toHaveLength(1));
  expect(v1Requests()).toHaveLength(0);
  expect(v3Requests()).toHaveLength(1);
});

it('never presents a pending or failed V3 chart request as "nothing exists" for the selected star', async () => {
  const user = userEvent.setup();
  let finish;
  vi.stubGlobal('fetch', vi.fn((url, options) => {
    if (url.endsWith('/api/released-interpretations/v3/chart')) return new Promise(resolve => { finish = resolve; });
    if (url.endsWith('/api/released-interpretations/v3')) return Promise.resolve(response({ schema: 'b3.v3-public-interpretations/2', availability: 'none_released', selection: JSON.parse(options.body).selection, interpretations: [], undetermined: false }));
    if (url.endsWith('/api/combinations/match')) return Promise.resolve(response({ combinations: [] }));
    if (url.endsWith('/api/interpretations/analyze')) return Promise.resolve(response({ ok: true, statements: [], time: { capabilities: {} } }));
    throw Error(`Unexpected endpoint: ${url}`);
  }));
  const view = render(<TuViWorkspace chartData={chartData} userInfo={birthFixture} />);
  await user.click(view.container.querySelector('[data-position="5"] .major-star'));
  const panel = screen.getByRole('dialog');
  expect(within(panel).getByRole('status')).toHaveTextContent('Đang tải diễn giải theo sách cổ…');
  expect(within(panel).queryByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).not.toBeInTheDocument();
  await act(async () => finish(new Response('{}', { status: 503 })));
  expect(await within(panel).findByText('Chưa tải được diễn giải theo sách cổ cho lá số này.')).toBeVisible();
  expect(within(panel).queryByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).not.toBeInTheDocument();
  expect(panel.querySelector('.star-quick-context')).toHaveTextContent('Cung MỆNH');
});
