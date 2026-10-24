import { createElement } from 'react';
import { render, screen, within } from '@testing-library/react';
import StarMeaningPanel from '../components/StarMeaningPanel';
import { createStarKnowledgeClient } from './starKnowledge';

// SYNTHETIC PROPOSED-contract fixtures: this is not a server endpoint, approved
// knowledge, a source oracle, or permission to release production content.
const star = { key: '1:tu_vi', starId: 'tu_vi', name: 'Tử Vi', list: 'major', element: 'Thổ' };
const palace = { id: 1, cungName: 'MỆNH', branchName: 'Tí' };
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

// This matrix exercises the actual transport validator and presentation together,
// rather than declaring records 'available' directly in the component fixture.
describe('PROPOSED contract transport → normalization → public panel', () => {
  it.each([
    ['released general', {}, 'available', null],
    ['withheld carrying poisoned prose', { publication: { state: 'withheld', audience: 'public' }, content: { paragraphs: [privateMarker] } }, 'withheld', /chưa được phát hành/],
    ['unsupported carrying poisoned prose', { publication: { state: 'unsupported', audience: 'public' }, content: { paragraphs: [privateMarker] } }, 'unsupported', /chưa hỗ trợ sao này/],
    ['missing carrying poisoned prose', { publication: { state: 'not_found', audience: 'public' }, content: { paragraphs: [privateMarker] } }, 'not_found', /Chưa có bản ghi công khai/],
    ['legacy approval spoof', { publication: { approved: true }, approved: true }, 'invalid_response', /Thông tin sao hiện chưa khả dụng/],
    ['wrong identity', { starId: 'thien_co', displayName: 'Thiên Cơ' }, 'invalid_response', /Thông tin sao hiện chưa khả dụng/],
    ['personalized masquerading as general', { scope: 'personalized' }, 'invalid_response', /Thông tin sao hiện chưa khả dụng/]
  ])('%s keeps structural facts but only exposes explicitly released general paragraphs', async (_, patch, expected, message) => {
    const fetcher = vi.fn(async () => response(envelope(patch)));
    const client = createStarKnowledgeClient({ fetcher, endpointForStar: id => `/synthetic-proposed-contract/${id}` });
    const knowledge = await client.load('tu_vi');
    expect(knowledge.status).toBe(expected);
    render(createElement(StarMeaningPanel, { star, palace, knowledge, onRetry: vi.fn() }));
    const general = screen.getByRole('region', { name: 'Ý nghĩa tổng quan' });
    expect(screen.getByText('Thổ')).toBeVisible();
    expect(screen.getByRole('region', { name: 'Luận giải cá nhân' })).toHaveTextContent(/Luận giải cá nhân chưa được phát hành/);
    expect(document.body).not.toHaveTextContent(privateMarker);
    expect(JSON.stringify(knowledge)).not.toContain(privateMarker);
    if (expected === 'available') {
      expect(Object.keys(knowledge.record).sort()).toEqual(['displayName', 'paragraphs', 'provenance', 'publiclyReleased', 'scope', 'starId']);
      paragraphs.forEach(text => expect(within(general).getByText(text)).toBeVisible());
      expect(general).toHaveTextContent(/không phải nhận định về người có lá số này/);
    } else {
      expect(within(general).getByRole('status')).toHaveTextContent(message);
      paragraphs.forEach(text => expect(document.body).not.toHaveTextContent(text));
      expect(knowledge).not.toHaveProperty('record');
    }
    expect(fetcher).toHaveBeenCalledOnce();
    const [endpoint, options] = fetcher.mock.calls[0];
    expect(endpoint).toBe('/synthetic-proposed-contract/tu_vi');
    expect(options).not.toHaveProperty('body');
    expect(options.credentials).toBe('omit');
  });

  it('renders a transport failure without reflecting error messages or request details', async () => {
    const client = createStarKnowledgeClient({
      endpointForStar: id => `/synthetic-proposed-contract/${id}`,
      fetcher: async () => { throw new TypeError(privateMarker); }
    });
    const knowledge = await client.load('tu_vi');
    render(createElement(StarMeaningPanel, { star, palace, knowledge, onRetry: vi.fn() }));
    expect(knowledge).toEqual({ status: 'network_failure' });
    expect(screen.getByRole('alert')).toHaveTextContent(/kiểm tra kết nối/);
    expect(screen.getByRole('button', { name: 'Thử lại thông tin sao' })).toBeEnabled();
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
