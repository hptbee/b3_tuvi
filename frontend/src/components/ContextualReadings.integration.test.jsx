import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import TuViWorkspace from './TuViWorkspace';
import { birthFixture, contextualItem, contextualPayload } from '../test/contextualFixtures';
import {emptyChartReadings} from '../test/chartReadingFixtures';

const chartData = { lunarInfo: null, tuviInfo: { menh: 5, boxes: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, {
  cungName: i === 4 ? 'MỆNH' : i === 0 ? 'TÀI BẠCH' : `CUNG ${i + 1}`, chiName: 'Tí',
  majorStars: i === 4 ? ['Tử Vi', 'Thiên Cơ'] : i === 0 ? ['Tử Vi'] : [], goodStars: [], badStars: []
}])) } };
const response = body => new Response(JSON.stringify(body));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function transport(contextual) {
  vi.stubGlobal('fetch', vi.fn(async (url, options) => {
    if (url.endsWith('/api/released-interpretations/v3/chart')) return response(emptyChartReadings());
    if (url.endsWith('/api/released-interpretations/v3')) return response({ schema: 'b3.v3-public-interpretations/2', availability: 'none_released', selection: JSON.parse(options.body).selection, interpretations: [], undetermined: false });
    if (url.endsWith('/api/contextual-interpretations')) return response(contextual);
    if (url.endsWith('/api/combinations/match')) return response({ combinations: [] });
    if (url.endsWith('/api/interpretations/analyze')) return response({ ok: true, statements: [], time: { capabilities: {} } });
    if (url.endsWith('/api/stars/thien_co')) return response({ schema: 'b3.public-star-knowledge/1', starId: 'thien_co', displayName: 'Thiên Cơ', scope: 'general', publication: { state: 'withheld', audience: 'public' } });
    if (url.endsWith('/api/stars/tu_vi')) return response({ schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general', publication: { state: 'withheld', audience: 'public' } });
    throw Error('Unexpected endpoint');
  }));
}

it('joins functional-palace readings to the correct physical palace without refetching on star, palace or mode changes', async () => {
  const user = userEvent.setup();
  transport(contextualPayload(contextualItem(), contextualItem({ palace: 'tai_bach', conditionVi: 'Tài Bạch condition' })));
  const view = render(<TuViWorkspace chartData={chartData} userInfo={birthFixture} />);
  const requests = () => fetch.mock.calls.filter(([url]) => url.endsWith('/api/contextual-interpretations'));
  await waitFor(() => expect(requests()).toHaveLength(1));
  expect(JSON.parse(requests()[0][1].body)).toEqual(birthFixture);
  await user.click(screen.getByRole('button', { name: /^MỆNH/ }));
  const panel = screen.getByRole('dialog');
  expect(await within(panel).findByText('Điều kiện kiểm thử phải có đủ.')).toBeVisible();
  expect(within(panel).queryByText('Tài Bạch condition')).not.toBeInTheDocument();
  expect(within(panel).getByText('Đối cách bất lợi kiểm thử không được giấu.')).toBeVisible();
  await user.click(within(panel).getByRole('button', { name: 'Đóng thông tin' }));
  await user.click(screen.getByRole('button', { name: /^TÀI BẠCH/ }));
  expect(within(screen.getByRole('dialog')).getByText('Tài Bạch condition')).toBeVisible();
  await user.keyboard('{Escape}');
  await user.click(view.container.querySelector('[data-position="5"] .major-star'));
  expect(screen.getByRole('dialog')).toHaveAccessibleName('Tử Vi');
  // The star inspector shows this star's reading for this function palace only.
  expect(within(screen.getByRole('dialog')).getByText('Điều kiện kiểm thử phải có đủ.')).toBeVisible();
  expect(within(screen.getByRole('dialog')).queryByText('Tài Bạch condition')).not.toBeInTheDocument();
  await user.keyboard('{Escape}');
  await user.click(screen.getByText('Cách xem lá số', { selector: 'summary' }));
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục', exact: true }));
  expect(screen.getByRole('region', { name: 'Đọc cấu trúc lá số' })).toHaveTextContent('Điều kiện kiểm thử phải có đủ.');
  expect(requests()).toHaveLength(1);
});

it.each([
  { schema: 'b3.public-contextual/1', availability: 'none_released', interpretations: [] },
  contextualPayload(), { ...contextualPayload(contextualItem()), trace: 'PRIVATE' }
])('adds no contextual placeholder or leaked text for empty/invalid public data', async payload => {
  const user = userEvent.setup(); transport(payload);
  render(<TuViWorkspace chartData={chartData} userInfo={birthFixture} />);
  await user.click(screen.getByRole('button', { name: /^MỆNH/ }));
  await waitFor(() => expect(fetch.mock.calls.some(([url]) => url.endsWith('/api/contextual-interpretations'))).toBe(true));
  expect(screen.queryByRole('region', { name: 'Diễn giải theo sách cổ' })).not.toBeInTheDocument();
  expect(document.body.textContent).not.toContain('PRIVATE');
  expect(screen.getByRole('dialog')).toBeVisible();
});

it('selected star: only its readings in the selected function palace; general knowledge only on demand; one contextual request per chart', async () => {
  const user = userEvent.setup();
  transport(contextualPayload(
    contextualItem({ paragraphs: ['SYN Tử Vi tại Mệnh.'], conditionVi: 'SYN điều kiện Mệnh.' }),
    contextualItem({ palace: 'tai_bach', paragraphs: ['SYN Tử Vi tại Tài Bạch.'], conditionVi: 'SYN điều kiện Tài Bạch.', cautionVi: 'SYN lưu ý Tài Bạch.' }),
    contextualItem({ starId: 'thien_co', paragraphs: ['SYN Thiên Cơ tại Mệnh.'], conditionVi: 'SYN điều kiện Thiên Cơ.' })
  ));
  const view = render(<TuViWorkspace chartData={chartData} userInfo={birthFixture} />);
  const requests = () => fetch.mock.calls.filter(([url]) => url.endsWith('/api/contextual-interpretations'));
  const general = () => fetch.mock.calls.filter(([url]) => url.includes('/api/stars/'));
  await waitFor(() => expect(requests()).toHaveLength(1));
  const pick = async (position, name) => {
    await user.click([...view.container.querySelectorAll(`[data-position="${position}"] .major-star`)].find(node => node.textContent.includes(name)));
    return screen.getByRole('dialog');
  };
  let panel = await pick(5, 'Tử Vi');
  expect(await within(panel).findByText('SYN Tử Vi tại Mệnh.')).toBeVisible();
  expect(within(panel).queryByText(/SYN Tử Vi tại Tài Bạch|SYN Thiên Cơ/)).not.toBeInTheDocument();
  panel = await pick(5, 'Thiên Cơ');
  expect(await within(panel).findByText('SYN Thiên Cơ tại Mệnh.')).toBeVisible();
  expect(within(panel).queryByText(/SYN Tử Vi/)).not.toBeInTheDocument();
  await user.keyboard('{Escape}');
  panel = await pick(1, 'Tử Vi');
  expect(await within(panel).findByText('SYN Tử Vi tại Tài Bạch.')).toBeVisible();
  expect(within(panel).getByText('SYN lưu ý Tài Bạch.')).toBeVisible();
  expect(within(panel).queryByText(/SYN Tử Vi tại Mệnh|SYN Thiên Cơ/)).not.toBeInTheDocument();
  expect(general()).toHaveLength(0);
  await user.click(within(panel).getByRole('button', { name: /Kiến thức chung về sao/ }));
  await waitFor(() => expect(general()).toHaveLength(1));
  expect(requests()).toHaveLength(1);
});

it('never presents a pending or failed contextual request as "nothing exists" for the selected star', async () => {
  const user = userEvent.setup();
  let finish;
  vi.stubGlobal('fetch', vi.fn((url, options) => {
    if (url.endsWith('/api/released-interpretations/v3/chart')) return Promise.resolve(response(emptyChartReadings()));
    if (url.endsWith('/api/released-interpretations/v3')) return Promise.resolve(response({ schema: 'b3.v3-public-interpretations/2', availability: 'none_released', selection: JSON.parse(options.body).selection, interpretations: [], undetermined: false }));
    if (url.endsWith('/api/contextual-interpretations')) return new Promise(resolve => { finish = resolve; });
    if (url.endsWith('/api/combinations/match')) return Promise.resolve(response({ combinations: [] }));
    if (url.endsWith('/api/interpretations/analyze')) return Promise.resolve(response({ ok: true, statements: [], time: { capabilities: {} } }));
    throw Error('Unexpected endpoint');
  }));
  const view = render(<TuViWorkspace chartData={chartData} userInfo={birthFixture} />);
  await user.click(view.container.querySelector('[data-position="5"] .major-star'));
  const panel = screen.getByRole('dialog');
  expect(within(panel).getByRole('status')).toHaveTextContent('Đang tải diễn giải theo sách cổ…');
  expect(within(panel).queryByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).not.toBeInTheDocument();
  await act(async () => finish(new Response('{}', { status: 503 })));
  expect(await within(panel).findByText('Chưa tải được diễn giải theo sách cổ cho lá số này.')).toBeVisible();
  expect(within(panel).queryByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).not.toBeInTheDocument();
  // Chart properties stay in place.
  expect(panel.querySelector('.star-quick-context')).toHaveTextContent('Cung MỆNH');
});
