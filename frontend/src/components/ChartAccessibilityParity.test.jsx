import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import PalaceBox from './PalaceBox';
import StarQuickView from './StarQuickView';
import ChartReadings from './ChartReadings';
import { mapChart } from '../tuvi/chartModel';
import { createStarKnowledgeClient } from '../tuvi/starKnowledge';
import { normalizeChartReadings } from '../tuvi/chartReadings';
import { PALACE_LABELS } from './structuredAnalysisContract';
import { item } from '../test/v3PublicFixtures';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const AXE_OPTIONS = {
  rules: {
    'color-contrast': { enabled: false },
    region: { enabled: false },
    'scrollable-region-focusable': { enabled: false },
    'target-size': { enabled: false },
    'css-orientation-lock': { enabled: false }
  }
};

const HOLD = { availability: 'withheld', interpretation: null, method: 'NONE' };
const STAR_TU_VI = {
  key: '1:tu_vi',
  starId: 'tu_vi',
  name: 'Tử Vi',
  list: 'major',
  category: 'chinh_tinh',
  brightness: 'M',
  brightnessLabel: 'Miếu',
  element: 'Thổ'
};
const STAR_THIEN_CO = {
  key: '1:thien_co',
  starId: 'thien_co',
  name: 'Thiên Cơ',
  list: 'major',
  category: 'chinh_tinh',
  brightness: 'V',
  brightnessLabel: 'Vượng',
  element: 'Mộc'
};
const PALACE_MENH = { id: 1, cungName: 'MỆNH', functionLabel: 'MỆNH', branchName: 'Tí', canChi: 'Giáp Tí' };

function makeReleasedResource() {
  const releasedReading = {
    schema: 'b3.v3-public-interpretations/2',
    availability: 'released',
    undetermined: false,
    selection: { starId: 'tu_vi', palaceId: 'menh' },
    interpretations: [{
      ...item(),
      starId: 'tu_vi',
      palace: 'menh',
      cohostStarIds: [],
      paragraphs: ['SYN_A11Y_RELEASED_CONTEXTUAL_READING'],
      attributionVi: 'Tử Vi Đẩu Số Toàn Thư (Phái Nam Phái — tổng hợp đối chiếu)'
    }]
  };
  return normalizeChartReadings({
    schema: 'b3.v3-public-chart-readings/2',
    availability: 'released',
    formations: { ...HOLD },
    synthesis: { ...HOLD },
    palaces: Object.keys(PALACE_LABELS).map(palaceId => ({
      palaceId,
      readings: palaceId === 'menh' ? [releasedReading] : []
    }))
  });
}

function makeGeneralEnvelope(star = STAR_TU_VI) {
  return {
    schema: 'b3.public-star-knowledge/1',
    starId: star.starId,
    displayName: star.name,
    scope: 'general',
    publication: { state: 'released', audience: 'public' },
    provenance: { sourceAuthentication: 'authenticated' },
    content: { paragraphs: ['SYN_GENERAL_PROSE_NEVER_SUBSTITUTED'] }
  };
}

function makeClient(fetcher) {
  return createStarKnowledgeClient({
    fetcher,
    endpointForStar: id => `/synthetic/${id}`,
    endpointForSupportingStar: id => `/synthetic-supporting/${id}`
  });
}

describe('Chart UI accessibility & OD-UX-01 parity', () => {
  it('displays released contextual reading with source/school attribution and zero axe violations', async () => {
    const fetcher = vi.fn(() => { throw new Error('general knowledge must not auto-load'); });
    const { container } = render(
      <StarQuickView
        star={STAR_TU_VI}
        palace={PALACE_MENH}
        client={makeClient(fetcher)}
        releasedChartResource={makeReleasedResource()}
      />
    );
    const region = screen.getByRole('region', { name: /Tử Vi tại cung MỆNH.*diễn giải đã phát hành/ });
    expect(within(region).getByText('SYN_A11Y_RELEASED_CONTEXTUAL_READING')).toBeVisible();
    const attribution = region.querySelector('.released-v3-attribution');
    expect(attribution).toBeVisible();
    expect(attribution).toHaveTextContent(/Tử Vi Đẩu Số Toàn Thư/);
    expect(screen.getByRole('button', { name: /Kiến thức chung về sao/ })).toHaveAttribute('aria-expanded', 'false');
    expect(fetcher).not.toHaveBeenCalled();

    const result = await axe.run(container, AXE_OPTIONS);
    expect(result.violations).toEqual([]);
  });

  it('shows neutral unavailable status with aria-live="polite" and never substitutes general star prose when no reading is released', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify(makeGeneralEnvelope(STAR_THIEN_CO)), { status: 200 }));
    render(
      <StarQuickView
        star={STAR_THIEN_CO}
        palace={PALACE_MENH}
        client={makeClient(fetcher)}
        releasedChartResource={makeReleasedResource()}
      />
    );
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Chưa có diễn giải theo sách cổ cho sao này tại cung này.');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(screen.queryByText('SYN_GENERAL_PROSE_NEVER_SUBSTITUTED')).not.toBeInTheDocument();
    await act(async () => {});
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('starts "Kiến thức chung về sao" collapsed and toggles cleanly via keyboard Enter and Space', async () => {
    const user = userEvent.setup();
    const fetcher = vi.fn(async () => new Response(JSON.stringify(makeGeneralEnvelope(STAR_THIEN_CO)), { status: 200 }));
    render(
      <StarQuickView
        star={STAR_THIEN_CO}
        palace={PALACE_MENH}
        client={makeClient(fetcher)}
        releasedChartResource={makeReleasedResource()}
      />
    );
    const toggle = screen.getByRole('button', { name: /Kiến thức chung về sao/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).not.toHaveAttribute('aria-controls');

    toggle.focus();
    await user.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const controlsId = toggle.getAttribute('aria-controls');
    expect(controlsId).toBeTruthy();
    expect(document.getElementById(controlsId)).toBeInTheDocument();
    expect(await screen.findByText('SYN_GENERAL_PROSE_NEVER_SUBSTITUTED')).toBeVisible();

    toggle.focus();
    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('SYN_GENERAL_PROSE_NEVER_SUBSTITUTED')).not.toBeInTheDocument();
  });

  it('exposes role="status"/aria-busy on loading and role="alert"/aria-live="assertive" on errors in StarQuickView and ChartReadings', () => {
    const retry = vi.fn();
    const view = render(
      <StarQuickView
        star={STAR_TU_VI}
        palace={PALACE_MENH}
        client={makeClient(vi.fn())}
        releasedChartResource={{ status: 'loading' }}
      />
    );
    const loadingStatus = screen.getByRole('status');
    expect(loadingStatus).toHaveTextContent('Đang tải diễn giải theo sách cổ…');
    expect(loadingStatus).toHaveAttribute('aria-live', 'polite');
    expect(loadingStatus.closest('section')).toHaveAttribute('aria-busy', 'true');

    view.rerender(
      <StarQuickView
        star={STAR_TU_VI}
        palace={PALACE_MENH}
        client={makeClient(vi.fn())}
        releasedChartResource={{ status: 'unavailable', retry }}
      />
    );
    const errorAlert = screen.getByRole('alert');
    expect(errorAlert).toHaveTextContent('Chưa tải được diễn giải theo sách cổ cho lá số này.');
    expect(errorAlert).toHaveAttribute('aria-live', 'assertive');

    cleanup();
    const chartView = render(<ChartReadings resource={{ status: 'loading' }} />);
    const panel = screen.getByRole('region', { name: 'Diễn giải theo cung' });
    expect(panel).toHaveAttribute('aria-busy', 'true');
    const chartLoading = screen.getByRole('status');
    expect(chartLoading).toHaveTextContent('Đang tải diễn giải đã phát hành…');
    expect(chartLoading).toHaveAttribute('aria-live', 'polite');

    chartView.rerender(<ChartReadings resource={{ status: 'unavailable', retry }} />);
    expect(panel).toHaveAttribute('aria-busy', 'false');
    const chartError = screen.getByRole('alert');
    expect(chartError).toHaveTextContent('Chưa tải được diễn giải cho lá số này.');
    expect(chartError).toHaveAttribute('aria-live', 'assertive');
  });

  it('exposes descriptive palace aria-label, aria-pressed, and keyboard Enter/Space support on PalaceBox buttons', async () => {
    const user = userEvent.setup();
    const onPalaceClick = vi.fn();
    const onStarClick = vi.fn();
    const model = mapChart({
      tuviInfo: {
        menh: 1,
        boxes: {
          1: {
            cungName: 'MỆNH',
            fullCanChi: 'Giáp Tý',
            chiName: 'Tý',
            majorStars: ['Tử Vi (M)'],
            goodStars: ['Tả Phù'],
            badStars: [],
            trangSinh: 'Tràng Sinh',
            daiHan: 22,
            thang: 1
          }
        }
      }
    }).palaces[1];

    render(
      <PalaceBox
        palace={model}
        position={1}
        selected
        onPalaceClick={onPalaceClick}
        onStarClick={onStarClick}
      />
    );
    const palaceBtn = screen.getByRole('button', { name: 'MỆNH, đại hạn 22' });
    expect(palaceBtn).toHaveAttribute('aria-pressed', 'true');
    expect(palaceBtn).toHaveAttribute('aria-haspopup', 'dialog');

    palaceBtn.focus();
    await user.keyboard(' ');
    expect(onPalaceClick).toHaveBeenCalledWith(1);

    const starBtn = screen.getByRole('button', { name: 'Tử Vi (M)' });
    starBtn.focus();
    await user.keyboard('{Enter}');
    expect(onStarClick).toHaveBeenCalledWith(1, model.stars[0].key);
  });

  it('describes a displayed Tứ Hóa marker without changing the star button name', () => {
    const model = mapChart({
      tuviInfo: {
        menh: 1,
        boxes: { 1: { cungName: 'MỆNH', fullCanChi: 'Giáp Tý', chiName: 'Tý', majorStars: ['Tử Vi (M)'], goodStars: [], badStars: [] } }
      }
    }).palaces[1];
    const star = model.stars[0];
    const sourceKey = star.starId || star.name;
    const { rerender } = render(<PalaceBox palace={model} position={1} tuHoaBySource={{ [sourceKey]: 'Quyền' }} />);
    expect(screen.getByRole('button', { name: 'Tử Vi (M)' })).toHaveAccessibleDescription('Hóa Quyền');

    rerender(<PalaceBox palace={model} position={1} />);
    expect(screen.getByRole('button', { name: 'Tử Vi (M)' })).toHaveAccessibleDescription('Độ sáng theo Tân Biên');

    rerender(<><PalaceBox palace={model} position={1} tuHoaBySource={{ [sourceKey]: 'Quyền' }} /><PalaceBox palace={model} position={1} tuHoaBySource={{ [sourceKey]: 'Khoa' }} /></>);
    const buttons = screen.getAllByRole('button', { name: 'Tử Vi (M)' });
    expect(buttons[0]).toHaveAccessibleDescription('Hóa Quyền');
    expect(buttons[1]).toHaveAccessibleDescription('Hóa Khoa');
    expect(buttons[0].getAttribute('aria-describedby')).not.toBe(buttons[1].getAttribute('aria-describedby'));
  });
});
