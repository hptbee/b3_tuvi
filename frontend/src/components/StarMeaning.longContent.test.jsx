import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarMeaningPanel from './StarMeaningPanel';
import { createStarKnowledgeClient } from '../tuvi/starKnowledge';

// Synthetic Vietnamese layout/semantics text, never traditional/domain content.
const star = { key: '1:tu_vi', starId: 'tu_vi', name: 'Tử Vi', list: 'major' };
const palace = { id: 1, cungName: 'MỆNH', branchName: 'Tí' };
const paragraph = index => {
  const prefix = `Đoạn mẫu kiểm thử ${index + 1}. `;
  return prefix + 'Đây là văn bản tiếng Việt dùng để kiểm thử giao diện. '.repeat(100).slice(0, 4000 - prefix.length);
};
const load = async paragraphs => createStarKnowledgeClient({
  endpointForStar: () => '/synthetic-proposed-contract/tu_vi',
  fetcher: async () => ({ ok: true, status: 200, text: async () => JSON.stringify({
    schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general',
    publication: { state: 'released', audience: 'public' }, content: { paragraphs },
    sections: [{ title: 'PRIVATE_UNSUPPORTED_SECTION', bullets: ['PRIVATE_UNSUPPORTED_BULLET'] }]
  }) })
}).load('tu_vi');

it('preserves the full 24,000-character general text with semantic paragraphs and a stable heading hierarchy', async () => {
  const paragraphs = Array.from({ length: 6 }, (_, index) => paragraph(index));
  expect(paragraphs.map(text => text.length)).toEqual(Array(6).fill(4000));
  expect(paragraphs.join('').length).toBe(24000);
  const knowledge = await load(paragraphs);
  expect(knowledge.status).toBe('available');
  const onClose = vi.fn();
  render(<StarMeaningPanel star={star} palace={palace} knowledge={knowledge} onClose={onClose} formations={[
    { id: 'synthetic-a', name: 'Nhóm cấu trúc mẫu A', placements: [{ starId: 'tu_vi', palaces: [1] }] },
    { id: 'synthetic-b', name: 'Nhóm cấu trúc mẫu B', placements: [{ starId: 'tu_vi', palaces: [1] }] }
  ]} />);
  const panel = screen.getByRole('region', { name: 'Ý nghĩa sao Tử Vi' });
  const headings = within(panel).getAllByRole('heading');
  expect(headings[0]).toHaveFocus();
  expect(headings.map(heading => heading.tagName)).toEqual(['H3', 'H4', 'H4', 'H4', 'H4']);
  const general = within(panel).getByRole('region', { name: 'Ý nghĩa tổng quan' });
  paragraphs.forEach(text => {
    const node = within(general).getByText(text, { exact: true });
    expect(node.tagName).toBe('P');
    expect(node.textContent).toBe(text);
  });
  expect(general).toHaveTextContent(/không phải nhận định về người có lá số này/);
  const list = within(screen.getByRole('region', { name: 'Trong lá số hiện tại' })).getByRole('list');
  expect(within(list).getAllByRole('listitem').map(item => item.textContent)).toEqual(['Nhóm cấu trúc mẫu A', 'Nhóm cấu trúc mẫu B']);
  expect(panel).not.toHaveTextContent('PRIVATE_UNSUPPORTED_SECTION');
  expect(panel).not.toHaveTextContent('PRIVATE_UNSUPPORTED_BULLET');
  // The proposed contract has paragraphs only: structured sections/bullets cannot
  // silently become approved general content or be fabricated by the frontend.
  expect(within(general).queryByRole('list')).not.toBeInTheDocument();
  const navigation = within(panel).getByRole('navigation', { name: 'Điều hướng thông tin sao' });
  const user = userEvent.setup();
  await user.click(within(navigation).getByRole('button', { name: 'Về đầu thông tin sao' }));
  expect(headings[0]).toHaveFocus();
  await user.click(within(navigation).getByRole('button', { name: 'Trở lại cung đang xem' }));
  expect(onClose).toHaveBeenCalledOnce();
});

it('supports the maximum paragraph count without collapsing adjacent paragraphs into one accessible text node', async () => {
  const paragraphs = Array.from({ length: 24 }, (_, index) => `Đoạn kiểm thử riêng biệt số ${index + 1}.`);
  const knowledge = await load(paragraphs);
  expect(knowledge.status).toBe('available');
  render(<StarMeaningPanel star={star} palace={palace} knowledge={knowledge} />);
  const general = screen.getByRole('region', { name: 'Ý nghĩa tổng quan' });
  paragraphs.forEach(text => expect(within(general).getByText(text).tagName).toBe('P'));
  expect(general.querySelectorAll('.star-meaning-prose > p')).toHaveLength(25); // disclaimer + 24 content paragraphs
});

it('rejects a paragraph beyond the bound before any text reaches the panel, while keeping retry keyboard-operable', async () => {
  const knowledge = await load([`${paragraph(0)}x`]);
  expect(knowledge).toEqual({ status: 'error' });
  const onRetry = vi.fn();
  render(<StarMeaningPanel star={star} palace={palace} knowledge={knowledge} onRetry={onRetry} />);
  expect(document.body).not.toHaveTextContent('Đoạn mẫu kiểm thử 1.');
  expect(screen.getByRole('alert')).toHaveTextContent(/Không thể tải/);
  const retry = screen.getByRole('button', { name: 'Thử lại thông tin sao' });
  retry.focus();
  await userEvent.setup().keyboard('{Enter}');
  expect(onRetry).toHaveBeenCalledOnce();
  expect(screen.getByRole('heading', { name: 'Ý nghĩa sao Tử Vi' })).toHaveFocus();
});
