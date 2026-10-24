import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import TuViWorkspace from './TuViWorkspace';
import { birthFixture, contextualItem, contextualPayload } from '../test/contextualFixtures';

const chartData = { lunarInfo: null, tuviInfo: { menh: 5, boxes: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, {
  cungName: i === 4 ? 'MỆNH' : i === 0 ? 'TÀI BẠCH' : `CUNG ${i + 1}`, chiName: 'Tí',
  majorStars: i === 4 ? ['Tử Vi'] : [], goodStars: [], badStars: []
}])) } };
const response = body => new Response(JSON.stringify(body));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function transport(contextual) {
  vi.stubGlobal('fetch', vi.fn(async url => {
    if (url.endsWith('/api/contextual-interpretations')) return response(contextual);
    if (url.endsWith('/api/combinations/match')) return response({ combinations: [] });
    if (url.endsWith('/api/interpretations/analyze')) return response({ ok: true, statements: [], time: { capabilities: {} } });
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
  expect(within(screen.getByRole('dialog')).queryByText('Diễn giải theo sách cổ')).not.toBeInTheDocument();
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
