import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import ReleasedV3Readings, { UNDETERMINED_NOTE } from './ReleasedV3Readings';
import StarQuickView from './StarQuickView';
import { createStarKnowledgeClient } from '../tuvi/starKnowledge';
import { normalizeChartReadings } from '../tuvi/chartReadings';
import { PALACE_LABELS } from './structuredAnalysisContract';
import { item } from '../test/v3PublicFixtures';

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
});
