import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import PalaceDetails from './PalaceDetails';
import StarQuickView from './StarQuickView';

// Synthetic transport fixtures exercise the real client boundary, never a grant
// or traditional meaning. Nothing here is imported into production components.
const paragraphs = ['Đoạn tổng quan kiểm thử A.', 'Đoạn tổng quan kiểm thử B.'];
const star = { key: '1:tu_vi', starId: 'tu_vi', name: 'Tử Vi', list: 'major', category: 'chinh_tinh', element: 'Thổ' };
const palace = { id: 1, cungName: 'MỆNH', branchName: 'Tí', stars: [star], isMenh: true };
const chart = { palaces: { 1: palace } };
const released = () => ({ schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi',
  scope: 'general', publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' }, content: { paragraphs }, contentVersion: 'synthetic-v9' });
const transport = body => vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, text: async () => JSON.stringify(body) })));
afterEach(() => vi.unstubAllGlobals());

function Detail() {
  const [starKey, setStarKey] = useState(null);
  return <><PalaceDetails chart={chart} palaceId={1} starKey={starKey} analysisStatus="ready"
    formations={[]} onSelectStar={(_, key) => setStarKey(key)} />
    {starKey && <StarQuickView star={star} palace={palace} />}</>;
}
async function openKnowledge(user) {
  await user.click(screen.getByRole('button', { name: 'Tử Vi', exact: true }));
  const region = await screen.findByRole('region', { name: 'Thông tin nhanh sao Tử Vi' });
  // General knowledge is an optional reference, opened on request.
  await user.click(within(region).getByRole('button', { name: /Kiến thức chung về sao/ }));
  return region;
}
function assertPalaceUnavailable() {
  const region = screen.getByRole('region', { name: 'Luận giải cung' });
  expect(within(region).getByText('Luận giải tổng hợp cho cung này chưa được phát hành.')).toBeVisible();
  paragraphs.forEach(text => expect(region).not.toHaveTextContent(text));
}

it('opens without a star and keeps palace interpretation distinct from structural facts', async () => {
  const user = userEvent.setup();
  render(<Detail />);
  expect(screen.getByRole('heading', { name: 'Sao trong cung' })).toBeVisible();
  await user.click(screen.getByText('Thông tin cung', { selector: 'summary' }));
  expect(screen.getByText('Địa chi')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Xem ý nghĩa sao Tử Vi' })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Lời luận' })).not.toBeInTheDocument();
  assertPalaceUnavailable();
});

it('renders synthetic authorized paragraphs only as general knowledge and restores focus and selection on Escape', async () => {
  transport(released());
  const user = userEvent.setup();
  render(<Detail />);
  const general = await openKnowledge(user);
  const action = within(general).getByRole('button', { name: /Kiến thức chung về sao/ });
  for (const paragraph of paragraphs) expect(await within(general).findByText(paragraph)).toBeVisible();
  assertPalaceUnavailable();
  await user.keyboard('{Escape}');
  expect(action).toHaveFocus();
  expect(action).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('button', { name: 'Tử Vi', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.queryByText(paragraphs[1])).not.toBeInTheDocument();
  await user.click(screen.getByText('Thông tin cung', { selector: 'summary' }));
  expect(screen.getByText('Địa chi')).toBeVisible();
  assertPalaceUnavailable();
});

it.each([
  ['withheld', { state: 'withheld', audience: 'public' }, 'Nội dung ý nghĩa sao này đang được hoàn thiện.'],
  ['missing approval', undefined, 'Thông tin sao tạm chưa khả dụng.'],
  ['private approval', { state: 'released', audience: 'internal' }, 'Thông tin sao tạm chưa khả dụng.']
])('keeps %s content out of every palace region through the actual client', async (_, publication, message) => {
  transport({ ...released(), publication, approved: true, releasePermission: true });
  const user = userEvent.setup();
  render(<Detail />);
  await openKnowledge(user);
  expect(await screen.findByText(message)).toBeVisible();
  paragraphs.forEach(text => expect(document.body).not.toHaveTextContent(text));
  expect(screen.getAllByText('Thổ').length).toBeGreaterThan(0);
  assertPalaceUnavailable();
  expect(fetch).toHaveBeenCalledTimes(1);
});
