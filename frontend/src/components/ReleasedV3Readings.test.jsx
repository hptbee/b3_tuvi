import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReleasedV3Readings, { UNDETERMINED_NOTE } from './ReleasedV3Readings';
import StarQuickView from './StarQuickView';
import { createStarKnowledgeClient } from '../tuvi/starKnowledge';
import { normalizeV3PublicInterpretations } from '../tuvi/v3PublicInterpretations';
import { normalizeChartReadings } from '../tuvi/chartReadings';
import { PALACE_LABELS } from './structuredAnalysisContract';
import { item } from '../test/v3PublicFixtures';
import { committedReleased } from '../test/v3CommittedArtifact';

// SYNTHETIC contract /2 fixtures only: two distinct released readings of Pha Quan in Menh.
const first = () => ({ ...item(), starId: 'pha_quan', palace: 'menh', cohostStarIds: [], paragraphs: ['SYN_FIRST_RELEASED_PARAGRAPH'], conditionVi: 'SYN điều kiện thứ nhất.' });
const second = () => ({ ...first(), paragraphs: ['SYN_SECOND_RELEASED_PARAGRAPH'], conditionVi: 'SYN điều kiện thứ hai.' });
const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
const reading = (undetermined) => ({ schema: 'b3.v3-public-interpretations/2', availability: 'released', selection: { starId: 'pha_quan', palaceId: 'menh' }, interpretations: [first(), second()], undetermined });
const chartBody = undetermined => ({
  schema: 'b3.v3-public-chart-readings/2', availability: 'released', formations: { ...hold }, synthesis: { ...hold },
  palaces: Object.keys(PALACE_LABELS).map(palaceId => ({ palaceId, readings: palaceId === 'menh' ? [reading(undetermined)] : [] }))
});
const star = { key: '1:pq', starId: 'pha_quan', name: 'Phá Quân', list: 'major', category: 'chinh_tinh', brightness: 'M', brightnessLabel: 'Miếu', element: 'Thủy' };
const menh = { id: 1, cungName: 'MỆNH', functionLabel: 'MỆNH', branchName: 'Tí' };
const client = () => createStarKnowledgeClient({ fetcher: vi.fn(() => { throw Error('general knowledge must not load by default'); }), endpointForStar: id => `/synthetic/${id}`, endpointForSupportingStar: id => `/synthetic-supporting/${id}` });
afterEach(cleanup);

describe('ReleasedV3Readings (contract /2)', () => {
  it('shows every released item in order, and the undetermined note only when undetermined is true', () => {
    const view = render(<ReleasedV3Readings interpretations={[first(), second()]} starName="Phá Quân" palaceName="Mệnh" undetermined={false} />);
    const panel = screen.getByRole('region', { name: /Phá Quân tại cung Mệnh.*diễn giải đã phát hành/ });
    const texts = within(panel).getAllByText(/SYN_(?:FIRST|SECOND)_RELEASED_PARAGRAPH/).map(node => node.textContent);
    expect(texts).toEqual(['SYN_FIRST_RELEASED_PARAGRAPH', 'SYN_SECOND_RELEASED_PARAGRAPH']);
    expect(screen.queryByText(UNDETERMINED_NOTE)).not.toBeInTheDocument();
    view.rerender(<ReleasedV3Readings interpretations={[first(), second()]} starName="Phá Quân" palaceName="Mệnh" undetermined />);
    expect(screen.getByText(UNDETERMINED_NOTE)).toBeVisible();
    expect(within(screen.getByRole('region', { name: /Phá Quân tại cung Mệnh/ })).getAllByText(/SYN_(?:FIRST|SECOND)_RELEASED_PARAGRAPH/)).toHaveLength(2);
    view.rerender(<ReleasedV3Readings interpretations={[first()]} starName="Phá Quân" palaceName="Mệnh" />);
    expect(screen.queryByText(UNDETERMINED_NOTE)).not.toBeInTheDocument();
  });

  it('keeps long source-supported context and qualifiers visible in full', () => {
    const longRelation = 'SYN_PHAM_VI_CHUA_THONG_NHAT '.repeat(120).trim();
    const content = { ...first(), relationNoticeVi: longRelation };
    const { container } = render(<ReleasedV3Readings interpretations={[content]} starName="Phá Quân" palaceName="Mệnh" />);
    const article = container.querySelector('.released-v3-reading');
    expect(within(article).getByText(content.paragraphs[0])).toBeVisible();
    expect(within(article).getByText(content.conditionVi)).toBeVisible();
    expect(within(article).getByText(content.exclusionVi)).toBeVisible();
    expect(within(article).getByText(content.cautionVi)).toBeVisible();
    expect(article.querySelector('.released-v3-attribution')).toHaveTextContent(content.attributionVi);
    expect(article.querySelector('.released-v3-relation')).toHaveTextContent(longRelation);
    expect(article.querySelector('.released-v3-relation')).toBeVisible();
  });
  it('renders the real committed released Vũ Khúc x Mệnh item with its named co-hosts under Vũ Khúc / Mệnh', () => {
    const real = committedReleased.find(c => c.publicContent.starId === 'vu_khuc' && c.publicContent.palace === 'menh' && c.publicContent.cohostStarIds.includes('hoa_tinh'));
    expect(real).toBeDefined();
    render(<ReleasedV3Readings interpretations={[{ ...real.publicContent, applicability: 'APPLIES', provenance: real.provenance }]} starName="Vũ Khúc" palaceName="Mệnh" />);
    const panel = screen.getByRole('region', { name: /Vũ Khúc tại cung Mệnh.*diễn giải đã phát hành/ });
    expect(within(panel).getByText('Sao nêu trong điều kiện: Tham Lang, Hỏa Tinh.')).toBeVisible();
    expect(within(panel).getByText(real.publicContent.paragraphs[0])).toBeVisible();
  });

  it.each([
    ['cu_mon', 'Cự Môn', 'kinh_duong', 'Sao nêu trong điều kiện: Kình Dương.'],
    ['thien_tuong', 'Thiên Tướng', 'liem_trinh', 'Sao nêu trong điều kiện: Liêm Trinh.']
  ])('renders the real committed released %s x Mệnh item with its named co-host under its star / Mệnh', (starId, starName, cohost, line) => {
    const real = committedReleased.find(c => c.publicContent.starId === starId && c.publicContent.palace === 'menh' && c.publicContent.cohostStarIds.includes(cohost));
    expect(real).toBeDefined();
    render(<ReleasedV3Readings interpretations={[{ ...real.publicContent, applicability: 'APPLIES', provenance: real.provenance }]} starName={starName} palaceName="Mệnh" />);
    const panel = screen.getByRole('region', { name: new RegExp(`${starName} tại cung Mệnh.*diễn giải đã phát hành`) });
    expect(within(panel).getByText(line)).toBeVisible();
    expect(within(panel).getByText(real.publicContent.paragraphs[0])).toBeVisible();
  });

  it.each([['04', 'MDQ'], ['05', 'MDU']])('renders the real committed released cu_mon x Mệnh unit %s (no co-host) with its first paragraph and no co-host line', (suffix, tokenTail) => {
    // candidateId is the opaque token of `M3:menh:cu_mon:<unit>`; its base64 tail identifies the unit.
    const real = committedReleased.find(c => c.publicContent.starId === 'cu_mon' && c.publicContent.palace === 'menh' && c.publicContent.cohostStarIds.length === 0 && c.candidateId.endsWith(tokenTail));
    expect(real).toBeDefined();
    render(<ReleasedV3Readings interpretations={[{ ...real.publicContent, applicability: 'APPLIES', provenance: real.provenance }]} starName="Cự Môn" palaceName="Mệnh" />);
    const panel = screen.getByRole('region', { name: /Cự Môn tại cung Mệnh.*diễn giải đã phát hành/ });
    expect(within(panel).getByText(real.publicContent.paragraphs[0])).toBeVisible();
    expect(within(panel).queryByText(/Sao nêu trong điều kiện/)).not.toBeInTheDocument();
  });

  it.each([
    ['liem_trinh', 'Liêm Trinh', 'OjA4YQ', 'favourable'],
    ['thai_am', 'Thái Âm', 'OjA1YQ', undefined]
  ])('renders the real committed released %s x Mệnh item ending %s (no co-host) with its first paragraph', (starId, starName, tokenTail, polarity) => {
    const real = committedReleased.find(c => c.publicContent.starId === starId && c.publicContent.palace === 'menh' && c.publicContent.cohostStarIds.length === 0 && c.candidateId.endsWith(tokenTail));
    expect(real).toBeDefined();
    if (polarity) expect(real.publicContent.polarity).toBe(polarity);
    render(<ReleasedV3Readings interpretations={[{ ...real.publicContent, applicability: 'APPLIES', provenance: real.provenance }]} starName={starName} palaceName="Mệnh" />);
    const panel = screen.getByRole('region', { name: new RegExp(`${starName} tại cung Mệnh.*diễn giải đã phát hành`) });
    expect(within(panel).getByText(real.publicContent.paragraphs[0])).toBeVisible();
    expect(within(panel).queryByText(/Sao nêu trong điều kiện/)).not.toBeInTheDocument();
  });

  // SYNTHETIC future supporting-star release contract only. This is not a real
  // Giải Thần release, editorial approval, or source-authorized interpretation.
  it.each([
    ['giai_than', 'dien_trach', true],
    ['giai_than', 'tai_bach', false],
    ['thien_quan', 'dien_trach', false]
  ])('keeps synthetic supporting /2 content scoped to selection %s / %s', (starId, palaceId, matches) => {
    const selection = { starId: 'giai_than', palaceId: 'dien_trach' };
    const body = { schema: 'b3.v3-public-interpretations/2', availability: 'released', selection,
      interpretations: [{ ...item(), starId: 'giai_than', palace: 'dien_trach', cohostStarIds: [],
        paragraphs: ['SYN_GIAI_THAN_FUTURE_CONTRACT_ONLY'] }], undetermined: false };
    const normalized = normalizeV3PublicInterpretations(body, selection);
    expect(normalized.status).toBe('available');
    if (!matches) expect(normalizeV3PublicInterpretations(body, { starId, palaceId }).status).toBe('invalid_response');
    const resource = normalizeChartReadings({ ...chartBody(false), palaces: Object.keys(PALACE_LABELS).map(id => ({
      palaceId: id, readings: id === 'dien_trach' ? [body] : []
    })) });
    expect(resource.status).toBe('available');
    render(<StarQuickView
      star={{ key: `synthetic:${starId}`, starId, name: starId === 'giai_than' ? 'Giải Thần' : 'Thiên Quan', list: 'supporting' }}
      palace={{ id: 4, cungName: PALACE_LABELS[palaceId], functionLabel: PALACE_LABELS[palaceId], branchName: 'Dần' }}
      client={client()} releasedChartResource={resource} />);
    if (matches) expect(screen.getByText('SYN_GIAI_THAN_FUTURE_CONTRACT_ONLY')).toBeVisible();
    else {
      expect(screen.queryByText('SYN_GIAI_THAN_FUTURE_CONTRACT_ONLY')).not.toBeInTheDocument();
      expect(screen.getByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).toBeVisible();
    }
    expect(screen.getByRole('button', { name: /Kiến thức chung về sao/ })).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders nothing, not even the note, without a released item', () => {
    const view = render(<ReleasedV3Readings interpretations={[]} starName="Phá Quân" palaceName="Mệnh" undetermined />);
    expect(view.container).toBeEmptyDOMElement();
  });

  it.each([[false, false], [true, true]])('StarQuickView with a released chart resource (undetermined %s) shows both items and the note is %s', (undetermined, noteShown) => {
    const resource = { status: 'available', ...normalizeChartReadings(chartBody(undetermined)) };
    expect(resource.palaces.find(p => p.palaceId === 'menh').readings[0].undetermined).toBe(undetermined);
    render(<StarQuickView star={star} palace={menh} client={client()} releasedChartResource={resource} />);
    const panel = screen.getByRole('region', { name: /Phá Quân tại cung.*diễn giải đã phát hành/ });
    expect(within(panel).getByText('SYN_FIRST_RELEASED_PARAGRAPH')).toBeVisible();
    expect(within(panel).getByText('SYN_SECOND_RELEASED_PARAGRAPH')).toBeVisible();
    if (noteShown) expect(screen.getByText(UNDETERMINED_NOTE)).toBeVisible();
    else expect(screen.queryByText(UNDETERMINED_NOTE)).not.toBeInTheDocument();
  });

  it('renders the controlled-derived Vietnamese badge when regime is derived_rule and classical badge otherwise', () => {
    const view = render(<ReleasedV3Readings interpretations={[{ ...first(), regime: 'derived_rule' }]} starName="Phá Quân" palaceName="Mệnh" />);
    expect(view.container.querySelector('.released-v3-kind')).toHaveTextContent('· Diễn giải suy dẫn có kiểm soát — không có câu sách cổ riêng tại cung này');
    view.rerender(<ReleasedV3Readings interpretations={[first()]} starName="Phá Quân" palaceName="Mệnh" />);
    expect(view.container.querySelector('.released-v3-kind')).toHaveTextContent('· Diễn giải theo sách cổ tại cung đang xem');
  });

  it('resets detail disclosure state when switching stars in ReleasedV3Readings', async () => {
    const user = userEvent.setup();
    const view = render(<ReleasedV3Readings interpretations={[first()]} starName="Phá Quân" palaceName="Mệnh" />);
    const details = () => view.container.querySelector('details.released-v3-details');
    expect(details()).not.toHaveAttribute('open');
    await user.click(within(details()).getByText('Chi tiết và nguồn'));
    expect(details()).toHaveAttribute('open');
    expect(view.container.querySelector('.released-v3-attribution')).toHaveTextContent(first().attributionVi);
    expect(details()).not.toHaveTextContent(first().attributionVi);
    view.rerender(<ReleasedV3Readings interpretations={[{ ...first(), starId: 'tu_vi', palace: 'quan_loc' }]} starName="Tử Vi" palaceName="Quan Lộc" />);
    expect(details()).not.toHaveAttribute('open');
  });
});
