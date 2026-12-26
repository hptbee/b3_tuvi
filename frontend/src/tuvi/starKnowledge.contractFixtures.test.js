import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarQuickView from '../components/StarQuickView';
import { createStarKnowledgeClient } from './starKnowledge';

// SYNTHETIC PROPOSED-contract fixtures: this is not a server endpoint, approved
// knowledge, a source oracle, or permission to release production content.
const star = { key: '1:tu_vi', starId: 'tu_vi', name: 'Tử Vi', list: 'major', element: 'Thổ' };
const palace = { id: 1, cungName: 'MỆNH', branchName: 'Tí' };
const emptyReleased = Object.freeze({ status: 'available', availability: 'none_released', palaces: Object.freeze([]) });
const privateMarker = 'SYNTHETIC_PRIVATE_DO_NOT_PUBLISH';
const paragraphs = ['Đoạn giao diện tổng quan mẫu thứ nhất.', 'Đoạn giao diện mẫu thứ hai, không đánh giá cá nhân.'];
const envelope = patch => ({
  schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general',
  publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' }, content: { paragraphs },
  claimIds: [privateMarker], sources: [{ locator: privateMarker }], semanticProfile: privateMarker,
  researchNotes: privateMarker, personalized: privateMarker, releasePermission: true,
  ...patch
});
const response = body => ({ ok: true, status: 200, text: async () => JSON.stringify(body) });

// This matrix exercises the actual transport validator and live StarQuickView together.
describe('PROPOSED contract transport → normalization → StarQuickView', () => {
  it.each([
    ['released general', {}, 'available', null],
    ['withheld carrying poisoned prose', { publication: { state: 'withheld', audience: 'public' }, content: { paragraphs: [privateMarker] } }, 'withheld', /đang được hoàn thiện/],
    ['unsupported carrying poisoned prose', { publication: { state: 'unsupported', audience: 'public' }, content: { paragraphs: [privateMarker] } }, 'unsupported', /chưa có trong thư viện/],
    ['missing carrying poisoned prose', { publication: { state: 'not_found', audience: 'public' }, content: { paragraphs: [privateMarker] } }, 'not_found', /Chưa có thông tin công khai/],
    ['legacy approval spoof', { publication: { approved: true }, approved: true }, 'invalid_response', /Thông tin sao tạm chưa khả dụng/],
    ['wrong identity', { starId: 'thien_co', displayName: 'Thiên Cơ' }, 'invalid_response', /Thông tin sao tạm chưa khả dụng/],
    ['personalized masquerading as general', { scope: 'personalized' }, 'invalid_response', /Thông tin sao tạm chưa khả dụng/]
  ])('%s keeps structural facts but only exposes explicitly released general paragraphs', async (_, patch, expected, message) => {
    const user = userEvent.setup();
    const fetcher = vi.fn(async () => response(envelope(patch)));
    const client = createStarKnowledgeClient({ fetcher, endpointForStar: id => `/synthetic-proposed-contract/${id}` });
    const knowledge = await client.load('tu_vi');
    expect(knowledge.status).toBe(expected);
    expect(JSON.stringify(knowledge)).not.toContain(privateMarker);
    if (expected === 'available') {
      expect(Object.keys(knowledge.record).sort()).toEqual(['displayName', 'paragraphs', 'provenance', 'publiclyReleased', 'scope', 'starId']);
    } else {
      expect(knowledge).not.toHaveProperty('record');
    }
    const uiClient = createStarKnowledgeClient({ fetcher, endpointForStar: id => `/synthetic-proposed-contract/${id}` });
    render(createElement(StarQuickView, { star, palace, client: uiClient, releasedChartResource: emptyReleased }));
    await user.click(screen.getByRole('button', { name: /Kiến thức chung về sao/ }));
    expect(screen.getByText('Thổ')).toBeVisible();
    if (expected === 'available') {
      for (const text of paragraphs) {
        expect(await screen.findByText(text)).toBeVisible();
      }
      expect(document.body).toHaveTextContent(/không phải nhận định về người có lá số này/);
    } else {
      expect(await screen.findByText(message)).toBeVisible();
      paragraphs.forEach(text => expect(document.body).not.toHaveTextContent(text));
    }
    expect(document.body).not.toHaveTextContent(privateMarker);
    expect(fetcher).toHaveBeenCalledTimes(2);
    const [endpoint, options] = fetcher.mock.calls[0];
    expect(endpoint).toBe('/synthetic-proposed-contract/tu_vi');
    expect(options).not.toHaveProperty('body');
    expect(options.credentials).toBe('omit');
  });

  it('renders a transport failure without reflecting error messages or request details', async () => {
    const user = userEvent.setup();
    const client = createStarKnowledgeClient({
      endpointForStar: id => `/synthetic-proposed-contract/${id}`,
      fetcher: async () => { throw new TypeError(privateMarker); }
    });
    const knowledge = await client.load('tu_vi');
    expect(knowledge).toEqual({ status: 'network_failure' });
    render(createElement(StarQuickView, { star, palace, client, releasedChartResource: emptyReleased }));
    await user.click(screen.getByRole('button', { name: /Kiến thức chung về sao/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Chưa kết nối được máy chủ/);
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeEnabled();
    expect(document.body).not.toHaveTextContent(privateMarker);
  });

  it('keeps every supported identity withheld without enabling any default transport', async () => {
    const identities = [
      'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
      'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'
    ];
    const fetcher = vi.fn(() => { throw new Error('Default transport must stay disabled'); });
    const client = createStarKnowledgeClient({ fetcher });
    for (const id of identities) expect(await client.load(id)).toEqual({ status: 'withheld' });
    expect(fetcher).not.toHaveBeenCalled();
  });
});
